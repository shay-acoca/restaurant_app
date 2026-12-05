/**
 * HTTP-level tests that never reach MongoDB (validation, auth guards, CORS,
 * error format). They run everywhere, including offline sandboxes.
 */
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_with_at_least_32_chars';
process.env.CLIENT_URL = 'https://flavors.example.com';
delete process.env.DEMO_MODE;

const { createApp } = require('../../app');

const app = createApp();

describe('public API surface (no database)', () => {
  test('GET /api/health reports status and database state', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', database: 'disconnected', demoMode: false });
  });

  test('unknown API routes return JSON 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });

  test('login validates the payload before touching the database', async () => {
    const res = await request(app).post('/api/users/login').send({ email: 'not-an-email', password: 'x' });
    expect(res.status).toBe(400);
  });

  test('register rejects passwords shorter than 8 characters', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Dana', email: 'dana@example.com', password: 'short' });
    expect(res.status).toBe(400);
  });

  test('register rejects unknown fields such as isAdmin', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Mallory', email: 'm@example.com', password: 'password123', isAdmin: true });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/isAdmin/);
  });

  test.each([
    ['get', '/api/users/profile'],
    ['put', '/api/users/profile'],
    ['delete', '/api/dishes/507f1f77bcf86cd799439011'],
    ['delete', '/api/upload'],
    ['get', '/api/admin/stats'],
  ])('%s %s requires a bearer token', async (method, path) => {
    const res = await request(app)[method](path);
    expect(res.status).toBe(401);
  });

  test('operator payloads are stripped before validation', async () => {
    const res = await request(app).post('/api/users/login').send({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });

  test('query strings cannot carry operators', async () => {
    const res = await request(app).get('/api/health?status[$ne]=x');
    expect(res.status).toBe(200);
  });

  test('a forged token is rejected', async () => {
    const res = await request(app)
      .get('/api/users/profile')
      .set('Authorization', 'Bearer eyJhbGciOiJub25lIn0.eyJfaWQiOiIxIn0.');
    expect(res.status).toBe(401);
  });

  test('demo session is disabled unless DEMO_MODE=true', async () => {
    const res = await request(app).post('/api/demo/session').send({ role: 'user' });
    expect(res.status).toBe(404);
  });

  test('CORS allows the configured origin and refuses others', async () => {
    const ok = await request(app).get('/api/health').set('Origin', 'https://flavors.example.com');
    expect(ok.headers['access-control-allow-origin']).toBe('https://flavors.example.com');

    const blocked = await request(app).get('/api/health').set('Origin', 'https://evil.example.net');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('security headers are set and x-powered-by is hidden', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
