/**
 * V3 catalog API: real restaurants from OpenStreetMap, read from the same
 * versioned file the web app ships with (frontend/src/data/v3/catalog.json).
 * Read-only and database-free, so it answers even if MongoDB is unreachable.
 */
const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const FILE = path.join(__dirname, '../../frontend/src/data/v3/catalog.json');

let cache = null;
function catalog() {
  if (!cache) {
    const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    cache = { ...data, byId: new Map([...data.restaurants, ...data.afterDinner].map((r) => [r.id, r])) };
  }
  return cache;
}

const fold = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const list = (v) => (v ? String(v).split(',').map((x) => x.trim()).filter(Boolean) : []);

router.get('/meta', (req, res) => {
  const c = catalog();
  res.json({ version: c.version, generated: c.generated, attribution: c.attribution, count: c.restaurants.length, cities: c.cities, cuisines: c.cuisines, priceTiers: c.priceTiers });
});

router.get('/restaurants', (req, res) => {
  const c = catalog();
  const { city, kosher, q } = req.query;
  const cuisines = list(req.query.cuisine);
  const tiers = list(req.query.tier).map(Number);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 24, 1), 100);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  if (kosher && !['kosher', 'not-kosher', 'unknown'].includes(kosher)) return res.status(400).json({ message: 'kosher must be kosher, not-kosher or unknown' });
  const terms = fold(q).split(/\s+/).filter(Boolean).slice(0, 8);
  const items = c.restaurants.filter((r) => {
    if (city && r.city !== city) return false;
    if (kosher && r.kosher !== kosher) return false;
    if (cuisines.length && !cuisines.some((k) => r.cuisines.includes(k))) return false;
    if (tiers.length && !tiers.includes(r.priceTier.level)) return false;
    if (terms.length) {
      const h = fold([r.name, ...Object.values(r.names || {}), r.district, r.address?.street, r.cuisineTags].join(' '));
      if (!terms.every((t) => h.includes(t))) return false;
    }
    return true;
  });
  res.set('Cache-Control', 'public, max-age=300');
  res.json({ total: items.length, page, limit, items: items.slice((page - 1) * limit, page * limit) });
});

router.get('/restaurants/:id', (req, res) => {
  const r = catalog().byId.get(req.params.id);
  if (!r) return res.status(404).json({ message: 'Restaurant not found' });
  res.set('Cache-Control', 'public, max-age=300');
  res.json(r);
});

module.exports = router;
module.exports.__reset = () => { cache = null; };
