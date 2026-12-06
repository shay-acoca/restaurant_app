/**
 * V3 catalog API: served from the versioned catalog file, no database needed.
 */
const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_with_at_least_32_chars';
const { createApp } = require('../../app');

const app = createApp();

describe('GET /api/v3', () => {
  test('meta describes the catalog and its attribution', async () => {
    const res = await request(app).get('/api/v3/meta');
    expect(res.status).toBe(200);
    expect(res.body.count).toBeGreaterThanOrEqual(100);
    expect(res.body.attribution).toMatch(/OpenStreetMap/);
  });

  test('every restaurant has a dated OpenStreetMap source and coordinates', async () => {
    const res = await request(app).get('/api/v3/restaurants?limit=100&page=1');
    const all = [...res.body.items, ...(await request(app).get('/api/v3/restaurants?limit=100&page=2')).body.items];
    expect(all.length).toBe(res.body.total);
    for (const r of all) {
      expect(r.sources[0]).toMatchObject({ name: 'OpenStreetMap', license: 'ODbL 1.0' });
      expect(r.sources[0].retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof r.coordinates.lat).toBe('number');
      expect(r.priceTier.estimated).toBe(true);
      expect(r).not.toHaveProperty('rating');
    }
  });

  test('filters by city, kosher and tier', async () => {
    const res = await request(app).get('/api/v3/restaurants?city=jerusalem&kosher=kosher');
    expect(res.status).toBe(200);
    expect(res.body.items.every((r) => r.city === 'jerusalem' && r.kosher === 'kosher')).toBe(true);
    const tier = await request(app).get('/api/v3/restaurants?tier=1');
    expect(tier.body.items.every((r) => r.priceTier.level === 1)).toBe(true);
  });

  test('rejects an invalid kosher filter and unknown ids', async () => {
    expect((await request(app).get('/api/v3/restaurants?kosher=maybe')).status).toBe(400);
    expect((await request(app).get('/api/v3/restaurants/nope')).status).toBe(404);
  });

  test('returns one restaurant by id', async () => {
    const first = (await request(app).get('/api/v3/restaurants?limit=1')).body.items[0];
    const res = await request(app).get(`/api/v3/restaurants/${first.id}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe(first.name);
  });
});
