const mongoose = require('mongoose');
const catalog = require('../../data/demo-catalog.json');
const { toRestaurantDoc, toDishDoc } = require('../../lib/catalogMapper');
const Restaurant = require('../../models/Restaurant');
const Dish = require('../../models/Dish');

describe('demo catalog -> Mongoose documents', () => {
  const ownerId = new mongoose.Types.ObjectId();

  test('every restaurant passes schema validation', () => {
    const failures = catalog.restaurants
      .map((r) => [r.slug, new Restaurant(toRestaurantDoc(r, ownerId)).validateSync()])
      .filter(([, err]) => err);
    expect(failures).toEqual([]);
  });

  test('every dish passes schema validation and references a restaurant', () => {
    const keys = new Set(catalog.restaurants.map((r) => r.key));
    const failures = catalog.dishes
      .map((d) => [d.slug, keys.has(d.restaurantKey), new Dish(toDishDoc(d, ownerId)).validateSync()])
      .filter(([, hasParent, err]) => !hasParent || err);
    expect(failures).toEqual([]);
  });

  test('slugs are unique', () => {
    const slugs = [...catalog.restaurants, ...catalog.dishes].map((x) => x.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test('seeded documents are flagged as demo data', () => {
    const doc = toRestaurantDoc(catalog.restaurants[0], ownerId);
    expect(doc.isDemoData).toBe(true);
    expect(doc.status).toBe('approved');
    expect(doc).not.toHaveProperty('phone');
  });
});
