/**
 * Demo environment: seeding, read-only catalog for demo accounts, limits and
 * visibility of dishes that belong to unapproved restaurants.
 */
const request = require('supertest');
const mongoose = require('mongoose');
const { connectDB, closeDB, describeDb } = require('./setup');
const { createApp } = require('../../app');
const { seedDemo, ensureDemoData, RESEED_AFTER_MS } = require('../../lib/demoSeed');
const Restaurant = require('../../models/Restaurant');
const Dish = require('../../models/Dish');
const User = require('../../models/User');
const catalog = require('../../data/demo-catalog.json');

const app = createApp();

const demoSession = async (role) => {
  process.env.DEMO_MODE = 'true';
  const res = await request(app).post('/api/demo/session').send({ role });
  delete process.env.DEMO_MODE;
  return res.body.token;
};

describeDb('demo environment', () => {
  beforeAll(async () => {
    await connectDB();
    await seedDemo({ log: () => {} });
  });
  afterAll(async () => closeDB());

  test('seed loads the whole catalog and never creates an admin', async () => {
    expect(await Restaurant.countDocuments({ source: 'seed' })).toBe(catalog.restaurants.length);
    expect(await Dish.countDocuments({ isDemoData: true })).toBeGreaterThan(0);
    expect(await User.countDocuments({ isAdmin: true })).toBe(0);
  });

  test('ensureDemoData only reseeds when the data is a day old', async () => {
    expect(await ensureDemoData({ log: () => {} })).toBeNull();
    const later = Date.now() + RESEED_AFTER_MS + 1000;
    expect(await ensureDemoData({ now: later, log: () => {} })).toMatchObject({ restaurants: catalog.restaurants.length });
  });

  test('the demo owner cannot edit or delete catalog restaurants and dishes', async () => {
    const token = await demoSession('business');
    const owned = await Restaurant.findOne({ slug: 'machneyuda-jerusalem' });
    const dish = await Dish.findOne({ restaurantId: owned._id, isDemoData: true });

    const edit = await request(app)
      .put(`/api/restaurants/${owned._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Hacked', description: 'This should be refused.', address: 'x', city: 'Jerusalem' });
    expect(edit.status).toBe(403);

    if (dish) {
      const del = await request(app).delete(`/api/dishes/${dish._id}`).set('Authorization', `Bearer ${token}`);
      expect(del.status).toBe(403);
    }
  });

  test('the demo owner can create a restaurant and dishes that stay private until approved', async () => {
    const token = await demoSession('business');
    const created = await request(app)
      .post('/api/restaurants')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Falafel', description: 'A test restaurant from the demo.', address: 'Main St 1', city: 'Haifa' });
    expect(created.status).toBe(201);
    expect(created.body.restaurant.status).toBe('pending');

    const dish = await request(app)
      .post('/api/dishes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Falafel plate', description: 'Six falafel balls with tahini.', price: 32, restaurantId: created.body.restaurant._id });
    expect(dish.status).toBe(201);

    // Not public while the restaurant is pending...
    const anonymous = await request(app).get('/api/dishes?limit=60');
    expect(anonymous.body.dishes.some((d) => d.title === 'Falafel plate')).toBe(false);
    // ...but visible to its owner.
    const mine = await request(app)
      .get(`/api/dishes?restaurantId=${created.body.restaurant._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(mine.body.dishes.map((d) => d.title)).toEqual(['Falafel plate']);
  });

  test('the next reset removes what demo visitors created', async () => {
    await seedDemo({ log: () => {} });
    expect(await Restaurant.exists({ name: 'Test Falafel' })).toBeNull();
    expect(await Dish.exists({ title: 'Falafel plate' })).toBeNull();
    expect(mongoose.connection.readyState).toBe(1);
  });
});
