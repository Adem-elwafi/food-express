const mongoose = require('mongoose');
const request = require('supertest');
const { connectDB, disconnectDB } = require('../config/database');
const app = require('../app');
const User = require('../models/User');

describe('A4: Restaurants, Dishes, Orders & Business Rules API', () => {
  let clientToken;
  let owner1Token;
  let owner2Token;
  let adminToken;
  let pizzaHouseId;
  let burgerLabId;
  let pizzaCatId;
  let pizzaDishId;
  let colaDishId;
  let unavailDishId;
  let createdOrderId;

  beforeAll(async () => {
    await connectDB();
    await mongoose.connection.dropDatabase();

    await User.create([
      {
        nom: 'Ali',
        prenom: 'Ahmed',
        email: 'client.ord@foodexpress.tn',
        telephone: '22111111',
        password: 'Password123!',
        role: 'client',
      },
      {
        nom: 'Salah',
        prenom: 'Youssef',
        email: 'owner1@foodexpress.tn',
        telephone: '22222222',
        password: 'Password123!',
        role: 'restaurateur',
      },
      {
        nom: 'Trabelsi',
        prenom: 'Sami',
        email: 'owner2@foodexpress.tn',
        telephone: '22333333',
        password: 'Password123!',
        role: 'restaurateur',
      },
      {
        nom: 'Admin',
        prenom: 'Nour',
        email: 'admin.ord@foodexpress.tn',
        telephone: '22444444',
        password: 'Password123!',
        role: 'admin',
      },
    ]);

    const login = async (email) =>
      (await request(app).post('/api/auth/login').send({ email, password: 'Password123!' })).body.token;

    clientToken = await login('client.ord@foodexpress.tn');
    owner1Token = await login('owner1@foodexpress.tn');
    owner2Token = await login('owner2@foodexpress.tn');
    adminToken = await login('admin.ord@foodexpress.tn');
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  it('creates restaurants, filters by search/cuisine/open, sorts A-Z, and protects ownership', async () => {
    const r1 = await request(app)
      .post('/api/restaurants')
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({
        nom: 'Pizza House',
        description: 'Spécialités italiennes au feu de bois',
        adresse: 'Centre-ville Tunis',
        typeCuisine: 'Pizza',
        fraisLivraison: 5,
        horaires: '10:00 - 23:00',
        isOpen: true,
      });
    expect(r1.status).toBe(201);
    pizzaHouseId = r1.body.restaurant._id;

    const r2 = await request(app)
      .post('/api/restaurants')
      .set('Authorization', `Bearer ${owner2Token}`)
      .send({
        nom: 'Burger Lab',
        description: 'Burgers smash artisanaux',
        adresse: 'Lac 2, Tunis',
        typeCuisine: 'Burger',
        fraisLivraison: 6,
        horaires: '11:00 - 00:00',
        isOpen: false,
      });
    expect(r2.status).toBe(201);
    burgerLabId = r2.body.restaurant._id;

    // Cross-owner edit forbidden
    const crossEdit = await request(app)
      .put(`/api/restaurants/${pizzaHouseId}`)
      .set('Authorization', `Bearer ${owner2Token}`)
      .send({ nom: 'Hacked' });
    expect(crossEdit.status).toBe(403);

    // Client edit forbidden
    const clientEdit = await request(app)
      .put(`/api/restaurants/${pizzaHouseId}`)
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ nom: 'Hacked' });
    expect(clientEdit.status).toBe(403);

    // Search, open filter, A-Z sort
    const listAll = await request(app).get('/api/restaurants?sort=asc');
    expect(listAll.status).toBe(200);
    expect(listAll.body.data.map((r) => r.nom)).toEqual(['Burger Lab', 'Pizza House']);

    const listOpen = await request(app).get('/api/restaurants?isOpen=true&typeCuisine=Pizza');
    expect(listOpen.body.data.length).toBe(1);
    expect(listOpen.body.data[0].nom).toBe('Pizza House');
  });

  it('creates categories & dishes with owner-only enforcement', async () => {
    const cat = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({ nom: 'Pizzas', type: 'menu', restaurant: pizzaHouseId });
    expect(cat.status).toBe(201);
    pizzaCatId = cat.body.category._id;

    const d1 = await request(app)
      .post('/api/dishes')
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({
        nom: 'Pizza Margherita',
        description: 'Tomate, mozzarella et basilic',
        prix: 15,
        disponible: true,
        categorie: pizzaCatId,
        restaurant: pizzaHouseId,
      });
    expect(d1.status).toBe(201);
    pizzaDishId = d1.body.dish._id;

    const d2 = await request(app)
      .post('/api/dishes')
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({
        nom: 'Coca-Cola',
        description: '33cl',
        prix: 3,
        disponible: true,
        categorie: pizzaCatId,
        restaurant: pizzaHouseId,
      });
    expect(d2.status).toBe(201);
    colaDishId = d2.body.dish._id;

    const d3 = await request(app)
      .post('/api/dishes')
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({
        nom: 'Calzone Épuisée',
        description: 'Indisponible',
        prix: 19,
        disponible: false,
        categorie: pizzaCatId,
        restaurant: pizzaHouseId,
      });
    expect(d3.status).toBe(201);
    unavailDishId = d3.body.dish._id;

    // owner2 cannot add dish to owner1 restaurant
    const crossDish = await request(app)
      .post('/api/dishes')
      .set('Authorization', `Bearer ${owner2Token}`)
      .send({
        nom: 'Illegal Dish',
        prix: 10,
        categorie: pizzaCatId,
        restaurant: pizzaHouseId,
      });
    expect(crossDish.status).toBe(403);
  });

  it('enforces Order rules #2-#6: auth required, available dishes only, server-computed totals & price snapshot', async () => {
    // Rule #2: unauthenticated blocked
    const noAuth = await request(app).post('/api/orders').send({
      restaurant: pizzaHouseId,
      articles: [{ plat: pizzaDishId, quantite: 1 }],
      adresseLivraison: 'Tunis',
    });
    expect(noAuth.status).toBe(401);

    // Rule #4: empty articles blocked
    const emptyOrd = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ restaurant: pizzaHouseId, articles: [], adresseLivraison: 'Tunis' });
    expect(emptyOrd.status).toBe(400);

    // Rule #5: quantity < 1 blocked
    const zeroQty = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        restaurant: pizzaHouseId,
        articles: [{ plat: pizzaDishId, quantite: 0 }],
        adresseLivraison: 'Tunis',
      });
    expect(zeroQty.status).toBe(400);

    // Rule #3: unavailable dish blocked
    const unavailOrd = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        restaurant: pizzaHouseId,
        articles: [{ plat: unavailDishId, quantite: 1 }],
        adresseLivraison: 'Tunis',
      });
    expect(unavailOrd.status).toBe(400);

    // Rule #6: client price/total tampering ignored; server computes 2*15 + 1*3 + 5 = 38 DT
    const validOrd = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        restaurant: pizzaHouseId,
        articles: [
          { plat: pizzaDishId, quantite: 2, prixUnitaire: 0.01 },
          { plat: colaDishId, quantite: 1 },
        ],
        adresseLivraison: 'Avenue Habib Bourguiba',
        remarque: 'Sans oignons',
        modePaiement: 'livraison',
        sousTotal: 1,
        total: 1,
      });

    expect(validOrd.status).toBe(201);
    expect(validOrd.body.order.sousTotal).toBe(33);
    expect(validOrd.body.order.fraisLivraison).toBe(5);
    expect(validOrd.body.order.total).toBe(38);
    expect(validOrd.body.order.statut).toBe('en_attente');
    expect(validOrd.body.order.articles[0].prixUnitaire).toBe(15);
    createdOrderId = validOrd.body.order._id;

    // Even if dish price increases later, order snapshot retains 15 DT
    await request(app)
      .put(`/api/dishes/${pizzaDishId}`)
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({ prix: 20 });

    const myOrders = await request(app)
      .get('/api/orders/my-orders')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(myOrders.status).toBe(200);
    expect(myOrders.body.data[0].articles[0].prixUnitaire).toBe(15);
  });

  it('enforces Order rules #7-#9: owner-only, strict lifecycle transitions, immutable delivered order, and restaurateur stats', async () => {
    // Rule #7: owner2 cannot update owner1's order
    const crossUpd = await request(app)
      .put(`/api/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${owner2Token}`)
      .send({ statut: 'acceptee' });
    expect(crossUpd.status).toBe(403);

    // Rule #8: cannot skip from en_attente directly to livree
    const invalidJump = await request(app)
      .put(`/api/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({ statut: 'livree' });
    expect(invalidJump.status).toBe(400);

    // Valid progression: en_attente -> acceptee -> en_preparation -> en_livraison -> livree
    for (const nextStatus of ['acceptee', 'en_preparation', 'en_livraison', 'livree']) {
      const step = await request(app)
        .put(`/api/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${owner1Token}`)
        .send({ statut: nextStatus });
      expect(step.status).toBe(200);
      expect(step.body.order.statut).toBe(nextStatus);
    }

    // Rule #9: delivered order cannot be modified anymore
    const afterLivree = await request(app)
      .put(`/api/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({ statut: 'annulee' });
    expect(afterLivree.status).toBe(400);

    // Restaurateur KPI stats
    const stats = await request(app)
      .get('/api/orders/restaurant/stats')
      .set('Authorization', `Bearer ${owner1Token}`);
    expect(stats.status).toBe(200);
    expect(stats.body.totalOrders).toBe(1);
    expect(stats.body.acceptedOrders).toBe(1);
    expect(stats.body.revenue).toBe(38);
    expect(stats.body.topDishes[0].nom).toBe('Pizza Margherita');
    expect(stats.body.topDishes[0].totalQuantity).toBe(2);

    // Admin suspend hides restaurant from public listing
    const suspend = await request(app)
      .patch(`/api/restaurants/${burgerLabId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isSuspended: true });
    expect(suspend.status).toBe(200);
    const pubList = await request(app).get('/api/restaurants');
    expect(pubList.body.data.length).toBe(1);
    expect(pubList.body.data[0].nom).toBe('Pizza House');
  });
});
