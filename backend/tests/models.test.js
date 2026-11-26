const mongoose = require('mongoose');
const request = require('supertest');
const { connectDB, disconnectDB } = require('../config/database');
const app = require('../app');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Dish = require('../models/Dish');
const Order = require('../models/Order');

describe('Phase 0: Mongoose Models & App Health', () => {
  beforeAll(async () => {
    await connectDB();
    await mongoose.connection.dropDatabase();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('responds ok on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('hashes user password on save and omits password in JSON', async () => {
    const user = await User.create({
      nom: 'Ali',
      prenom: 'Ahmed',
      email: 'ahmed.model@foodexpress.tn',
      telephone: '22123456',
      password: 'Password123!',
    });

    expect(user.role).toBe('client');
    expect(user.isActive).toBe(true);
    const withPass = await User.findById(user._id).select('+password');
    expect(withPass.password).not.toBe('Password123!');
    expect(await withPass.comparePassword('Password123!')).toBe(true);
    expect(user.toJSON().password).toBeUndefined();
  });

  it('enforces unique email on User model', async () => {
    await expect(
      User.create({
        nom: 'Test',
        prenom: 'Dup',
        email: 'ahmed.model@foodexpress.tn',
        telephone: '22000000',
        password: 'Password123!',
      })
    ).rejects.toThrow();
  });

  it('validates Order requires at least one article and positive quantities', async () => {
    const owner = await User.create({
      nom: 'Salah',
      prenom: 'Youssef',
      email: 'owner.model@foodexpress.tn',
      telephone: '22999888',
      password: 'Password123!',
      role: 'restaurateur',
    });

    const restaurant = await Restaurant.create({
      nom: 'Pizza House',
      description: 'Artisanal wood-fired pizza',
      adresse: 'Centre-ville Tunis',
      typeCuisine: 'Italienne',
      fraisLivraison: 5,
      horaires: '10:00 - 23:00',
      owner: owner._id,
    });

    const cat = await Category.create({
      nom: 'Pizzas',
      type: 'menu',
      restaurant: restaurant._id,
    });

    const dish = await Dish.create({
      nom: 'Pizza Margherita',
      prix: 15,
      categorie: cat._id,
      restaurant: restaurant._id,
    });

    await expect(
      Order.create({
        client: owner._id,
        restaurant: restaurant._id,
        articles: [],
        adresseLivraison: 'Avenue Habib Bourguiba',
        sousTotal: 0,
        fraisLivraison: 5,
        total: 5,
      })
    ).rejects.toThrow();

    const validOrder = await Order.create({
      client: owner._id,
      restaurant: restaurant._id,
      articles: [{ plat: dish._id, nom: dish.nom, quantite: 2, prixUnitaire: 15 }],
      adresseLivraison: 'Avenue Habib Bourguiba',
      sousTotal: 30,
      fraisLivraison: 5,
      total: 35,
    });

    expect(validOrder.statut).toBe('en_attente');
    expect(validOrder.total).toBe(35);
  });
});
