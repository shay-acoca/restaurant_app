/**
 * Regression tests for the authorization fixes (run against a real MongoDB in CI).
 */
const request = require('supertest');
const { connectDB, closeDB, clearDB, describeDb } = require('./setup');
const { createApp } = require('../../app');
const User = require('../../models/User');
const Restaurant = require('../../models/Restaurant');
const Dish = require('../../models/Dish');
const CommunityPost = require('../../models/CommunityPost');
const { DEMO_ACCOUNTS } = require('../../config/demo');

const app = createApp();

const register = async (email, isBusiness = false) => {
  const res = await request(app)
    .post('/api/users')
    .send({ name: email.split('@')[0], email, password: 'password123', isBusiness });
  return { token: res.body.token, id: res.body.user._id };
};

describeDb('authorization & data exposure', () => {
  beforeAll(async () => connectDB());
  afterEach(async () => clearDB());
  afterAll(async () => closeDB());

  test('a business user cannot delete a dish from another owner restaurant', async () => {
    const owner = await register('owner@test.com', true);
    const attacker = await register('attacker@test.com', true);
    const restaurant = await Restaurant.create({
      name: 'Owner Place', description: 'A restaurant owned by owner.', address: 'Street 1',
      city: 'Tel Aviv', ownerId: owner.id, status: 'approved',
    });
    const dish = await Dish.create({
      title: 'Hummus', description: 'Creamy hummus with tahini.', price: 30, restaurantId: restaurant._id,
    });

    const denied = await request(app)
      .delete(`/api/dishes/${dish._id}`)
      .set('Authorization', `Bearer ${attacker.token}`);
    expect(denied.status).toBe(403);
    expect((await Dish.findById(dish._id)).isActive).toBe(true);

    const allowed = await request(app)
      .delete(`/api/dishes/${dish._id}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(allowed.status).toBe(200);
  });

  test('profile updates ignore role and lockout fields', async () => {
    const user = await register('plain@test.com');
    const res = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ name: 'Renamed', isAdmin: true, isBusiness: true, loginAttempts: -100 });
    expect(res.status).toBe(200);
    const stored = await User.findById(user.id);
    expect(stored.name).toBe('Renamed');
    expect(stored.isAdmin).toBe(false);
    expect(stored.isBusiness).toBe(false);
    expect(stored.loginAttempts).toBe(0);
  });

  test('public restaurant list hides pending restaurants and owner e-mails', async () => {
    const owner = await register('hidden@test.com', true);
    await Restaurant.create([
      { name: 'Approved', slug: 'approved', description: 'Visible to everyone.', address: 'A', city: 'Haifa', ownerId: owner.id, status: 'approved' },
      { name: 'Pending', slug: 'pending', description: 'Waiting for moderation.', address: 'B', city: 'Haifa', ownerId: owner.id, status: 'pending' },
    ]);

    const res = await request(app).get('/api/restaurants');
    expect(res.status).toBe(200);
    expect(res.body.restaurants.map((r) => r.name)).toEqual(['Approved']);
    expect(JSON.stringify(res.body)).not.toContain('hidden@test.com');

    const bySlug = await request(app).get('/api/restaurants/approved');
    expect(bySlug.status).toBe(200);
    expect(bySlug.body.restaurant.name).toBe('Approved');
  });

  test('a comment can be deleted by its author', async () => {
    const author = await register('author@test.com');
    const post = await CommunityPost.create({
      title: 'Shakshuka', description: 'My weekend shakshuka.', image: 'https://example.com/a.jpg', userId: author.id,
    });
    const added = await request(app)
      .post(`/api/community-posts/${post._id}/comments`)
      .set('Authorization', `Bearer ${author.token}`)
      .send({ text: 'Delicious!' });
    expect(added.status).toBe(201);

    const removed = await request(app)
      .delete(`/api/community-posts/${post._id}/comments/${added.body.comment._id}`)
      .set('Authorization', `Bearer ${author.token}`);
    expect(removed.status).toBe(200);
  });

  test('demo sessions work only in demo mode and demo accounts cannot change their e-mail', async () => {
    await User.create({ ...DEMO_ACCOUNTS.user, password: 'irrelevant-password', isDemo: true });

    process.env.DEMO_MODE = 'true';
    const session = await request(app).post('/api/demo/session').send({ role: 'user' });
    delete process.env.DEMO_MODE;

    expect(session.status).toBe(200);
    expect(session.body.user.isDemo).toBe(true);

    const res = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${session.body.token}`)
      .send({ email: 'stolen@test.com' });
    expect(res.status).toBe(403);
  });

  test('responses never include password hashes', async () => {
    const user = await register('hash@test.com');
    const res = await request(app).get('/api/users/profile').set('Authorization', `Bearer ${user.token}`);
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toMatch(/\$2[aby]\$/);
  });
});
