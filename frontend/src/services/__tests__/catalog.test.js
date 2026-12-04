import { describe, it, expect, vi } from 'vitest';

vi.mock('../api', () => ({ default: { get: vi.fn(() => Promise.reject(new Error('offline'))) } }));

import {
  normalizeRestaurant,
  normalizeDish,
  filterRestaurantList,
  recommendRestaurants,
  citySummaries,
  getCatalog,
} from '../catalog';
import { restaurants as localRestaurants } from '../../data/restaurants.data';
import { dishes as localDishes } from '../../data/dishes.data';

describe('catalog normalisation', () => {
  it('uses the slug as id for local and API restaurants alike', () => {
    const local = normalizeRestaurant(localRestaurants[0], 'local');
    const api = normalizeRestaurant(
      {
        _id: '665f1c',
        slug: local.slug,
        name: local.name,
        city: local.city,
        demoRating: { average: 4.5, count: 10 },
      },
      'api'
    );
    expect(local.id).toBe(local.slug);
    expect(api.id).toBe(local.slug);
    expect(api.apiId).toBe('665f1c');
    expect(api.rating).toEqual({ average: 4.5, count: 10 });
  });

  it('drops unverified contact details from the demo dataset', () => {
    const r = normalizeRestaurant(localRestaurants[0], 'local');
    expect(r).not.toHaveProperty('phone');
    expect(r).not.toHaveProperty('website');
    expect(r.isDemoData).toBe(true);
  });

  it('links API dishes to their restaurant by slug', () => {
    const dish = normalizeDish(
      {
        _id: 'd1',
        slug: 'sabich',
        title: 'Sabich',
        price: 38,
        restaurantId: {
          _id: 'r1',
          slug: 'sabich-frishman',
          name: 'Sabich Frishman',
          city: 'Tel Aviv',
        },
      },
      'api'
    );
    expect(dish.restaurantId).toBe('sabich-frishman');
    expect(dish.restaurant).toMatchObject({ slug: 'sabich-frishman', name: 'Sabich Frishman' });
  });
});

describe('catalog selectors', () => {
  const list = localRestaurants.map((r) => normalizeRestaurant(r, 'local'));

  it('filters by city, kosher level and free text', () => {
    const jerusalem = filterRestaurantList(list, { city: 'jerusalem' });
    expect(jerusalem.length).toBeGreaterThan(0);
    expect(jerusalem.every((r) => r.city === 'Jerusalem')).toBe(true);

    const mehadrin = filterRestaurantList(list, { cacherout: 'Mehadrin' });
    expect(mehadrin.every((r) => r.cacherout === 'Mehadrin')).toBe(true);

    expect(filterRestaurantList(list, { search: 'hummus' }).length).toBeGreaterThan(0);
  });

  it('recommends close matches that are not already in the results', () => {
    const filters = { city: 'Jerusalem', cuisine: 'Market Cuisine' };
    const shown = new Set(filterRestaurantList(list, filters).map((r) => r.id));
    const picks = recommendRestaurants(list, filters, 3);
    expect(picks.length).toBeGreaterThan(0);
    expect(picks.every((r) => !shown.has(r.id))).toBe(true);
    // relaxing the cuisine keeps the city: the closest match is another Jerusalem place
    expect(picks[0].city).toBe('Jerusalem');
  });

  it('summarises cities by number of restaurants', () => {
    const cities = citySummaries(list);
    expect(cities[0].count).toBeGreaterThanOrEqual(cities[cities.length - 1].count);
    expect(cities.reduce((n, c) => n + c.count, 0)).toBe(list.length);
  });

  it('falls back to the bundled dataset when the API is unreachable', async () => {
    const catalog = await getCatalog();
    expect(catalog.source).toBe('local');
    expect(catalog.restaurants).toHaveLength(localRestaurants.length);
    expect(catalog.dishes).toHaveLength(localDishes.length);
    expect(catalog.dishes.every((d) => d.restaurantId)).toBe(true);
  });
});
