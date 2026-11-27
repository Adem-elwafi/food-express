const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const request = require('supertest');
const { connectDB, disconnectDB } = require('../config/database');
const app = require('../app');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Order = require('../models/Order');

describe('A3: Auth, Users, Categories & Admin API', () => {
  let clientToken;
  let clientId;
  let adminToken;
  let adminId;
  let restToken;
  let categoryId;

  beforeAll(async () => {
    await connectDB();
    await mongoose.connection.dropDatabase();

    const admin = await User.create({
      nom: 'Souissi',
      prenom: 'Nour',
      email: 'admin.test@foodexpress.tn',
      telephone: '20111222',
      password: 'Password123!',
      role: 'admin',
      isActive: true,
    });
    adminId = admin._id.toString();

    await User.create({
      nom: 'Ben Salah',
      prenom: 'Youssef',
      email: 'rest.test@foodexpress.tn',
      telephone: '20333444',
      password: 'Password123!',
      role: 'restaurateur',
      isActive: true,
    });

    const loginAdmin = await request(app).post('/api/auth/login').send({
      email: 'admin.test@foodexpress.tn',
      password: 'Password123!',
    });
    adminToken = loginAdmin.body.token;

    const loginRest = await request(app).post('/api/auth/login').send({
      email: 'rest.test@foodexpress.tn',
      password: 'Password123!',
    });
    restToken = loginRest.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('registers a client, forces role=client even if admin passed, and prevents duplicate emails', async () => {
    const mismatch = await request(app).post('/api/auth/register').send({
      nom: 'Ali',
      prenom: 'Ahmed',
      email: 'bad@foodexpress.tn',
      telephone: '22123456',
      password: 'Password123!',
      confirmation: 'WrongPass!',
    });
    expect(mismatch.status).toBe(400);

    const res = await request(app).post('/api/auth/register').send({
      nom: 'Ali',
      prenom: 'Ahmed',
      email: 'ahmed.client@foodexpress.tn',
      telephone: '22123456',
      password: 'Password123!',
      confirmation: 'Password123!',
      role: 'admin', // attempted privilege escalation must be ignored
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('client');
    expect(res.body.user.password).toBeUndefined();
    clientToken = res.body.token;
    clientId = res.body.user._id;

    // Rule #1: duplicate email
    const dup = await request(app).post('/api/auth/register').send({
      nom: 'Ali',
      prenom: 'Ahmed',
      email: 'ahmed.client@foodexpress.tn',
      telephone: '22123456',
      password: 'Password123!',
      confirmation: 'Password123!',
    });
    expect(dup.status).toBe(409);
  });

  it('allows profile read, update, and password change for authenticated user', async () => {
    const prof = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(prof.status).toBe(200);
    expect(prof.body.user.email).toBe('ahmed.client@foodexpress.tn');

    const upd = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ nom: 'Ali-Updated', prenom: 'Ahmed', telephone: '29999888' });
    expect(upd.status).toBe(200);
    expect(upd.body.user.nom).toBe('Ali-Updated');

    const pwd = await request(app)
      .put('/api/users/password')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        currentPassword: 'Password123!',
        newPassword: 'NewPassword456!',
        confirmation: 'NewPassword456!',
      });
    expect(pwd.status).toBe(200);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: 'ahmed.client@foodexpress.tn',
      password: 'NewPassword456!',
    });
    expect(loginNew.status).toBe(200);
    clientToken = loginNew.body.token;
  });

  it('enforces Rule #12 RBAC: client cannot access admin users or stats', async () => {
    const uRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(uRes.status).toBe(403);

    const sRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(sRes.status).toBe(403);

    const rRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${restToken}`);
    expect(rRes.status).toBe(403);
  });

  it('enforces Rule #10: deactivated user is blocked from login AND protected routes', async () => {
    const toggleOff = await request(app)
      .patch(`/api/users/${clientId}/toggle`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(toggleOff.status).toBe(200);
    expect(toggleOff.body.user.isActive).toBe(false);

    const protectedReq = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(protectedReq.status).toBe(403);

    const loginBlocked = await request(app).post('/api/auth/login').send({
      email: 'ahmed.client@foodexpress.tn',
      password: 'NewPassword456!',
    });
    expect(loginBlocked.status).toBe(403);

    // Re-activate
    const toggleOn = await request(app)
      .patch(`/api/users/${clientId}/toggle`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(toggleOn.status).toBe(200);
    expect(toggleOn.body.user.isActive).toBe(true);

    // Admin cannot deactivate self
    const selfToggle = await request(app)
      .patch(`/api/users/${adminId}/toggle`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(selfToggle.status).toBe(400);
  });

  it('allows admin to search users, manage cuisine categories, and view platform stats', async () => {
    const searchRes = await request(app)
      .get('/api/users?search=ahmed')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.length).toBe(1);

    const catCreate = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nom: 'Tunisien', description: 'Cuisine tunisienne', type: 'cuisine', icon: 'flame' });
    expect(catCreate.status).toBe(201);
    categoryId = catCreate.body.category._id;

    const catUpd = await request(app)
      .put(`/api/categories/${categoryId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nom: 'Tunisien Traditionnel' });
    expect(catUpd.status).toBe(200);
    expect(catUpd.body.category.nom).toBe('Tunisien Traditionnel');

    const stats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(stats.status).toBe(200);
    expect(stats.body.totalClients).toBe(1);
    expect(stats.body).toHaveProperty('globalRevenue');
    expect(stats.body).toHaveProperty('totalRestaurants');

    const catDel = await request(app)
      .delete(`/api/categories/${categoryId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(catDel.status).toBe(200);
  });

  it('registers a restaurateur request as client+pending and allows admin approval', async () => {
    const reqRes = await request(app).post('/api/auth/register').send({
      nom: 'Trabelsi',
      prenom: 'Sami',
      email: 'sami.resto@foodexpress.tn',
      telephone: '25111222',
      password: 'Password123!',
      confirmation: 'Password123!',
      requestRestaurateur: true,
    });

    expect(reqRes.status).toBe(201);
    expect(reqRes.body.user.role).toBe('client');
    expect(reqRes.body.user.restaurateurStatus).toBe('pending');
    expect(reqRes.body.message).toContain('en attente de validation');

    const candidateId = reqRes.body.user._id;

    const approveRes = await request(app)
      .patch(`/api/users/${candidateId}/restaurateur-request`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'approve' });

    expect(approveRes.status).toBe(200);
    expect(approveRes.body.user.role).toBe('restaurateur');
    expect(approveRes.body.user.restaurateurStatus).toBe('approved');
  });

  it('allows admin to update any user role, blocks self-role change and client calls', async () => {
    const clientAttempt = await request(app)
      .patch(`/api/users/${clientId}/role`)
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ role: 'admin' });
    expect(clientAttempt.status).toBe(403);

    const selfAttempt = await request(app)
      .patch(`/api/users/${adminId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'client' });
    expect(selfAttempt.status).toBe(400);

    const promoteRes = await request(app)
      .patch(`/api/users/${clientId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'restaurateur' });
    expect(promoteRes.status).toBe(200);
    expect(promoteRes.body.user.role).toBe('restaurateur');
    expect(promoteRes.body.user.restaurateurStatus).toBe('approved');

    // Revert back to client
    const revertRes = await request(app)
      .patch(`/api/users/${clientId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'client' });
    expect(revertRes.status).toBe(200);
    expect(revertRes.body.user.role).toBe('client');
  });

  it('uploads a valid image via POST /api/upload for restaurateur/admin and rejects non-images', async () => {
    const tinyPngDataUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    const okRes = await request(app)
      .post('/api/upload')
      .set('Authorization', `Bearer ${restToken}`)
      .send({ dataUrl: tinyPngDataUrl, filename: 'pixel.png' });

    expect(okRes.status).toBe(201);
    expect(okRes.body.path).toMatch(/^\/uploads\/.+\.png$/);
    expect(okRes.body.url).toContain(okRes.body.path);

    // Clean up uploaded test file
    const savedFile = path.join(__dirname, '..', okRes.body.path.replace(/^\//, ''));
    expect(fs.existsSync(savedFile)).toBe(true);
    fs.unlinkSync(savedFile);

    const badRes = await request(app)
      .post('/api/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ dataUrl: 'data:text/plain;base64,SGVsbG8=', filename: 'hello.txt' });
    expect(badRes.status).toBe(400);
  });
});
