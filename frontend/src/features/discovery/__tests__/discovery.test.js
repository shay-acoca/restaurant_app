import { describe, it, expect } from 'vitest';
import { interpret, recommend } from '../assistant';
import { filterRestaurants, sortRestaurants } from '../search';
import { distanceKm, routeLinks } from '../geo';
import { demoSlots } from '../stores';
import { planEvening } from '../evening';

const tier = (level) => ({
  level,
  key: ['street', 'budget', 'classic', 'premium', 'gastronomic'][level - 1],
  range: [
    [0, 50],
    [50, 100],
    [100, 180],
    [180, 300],
    [300, 500],
  ][level - 1],
  estimated: true,
});
const base = {
  names: {},
  district: null,
  address: { street: 'A 1' },
  phone: null,
  website: null,
  missing: [],
  openingHours: { raw: 'Mo-Su 12:00-23:00' },
  vegetarian: null,
  vegan: null,
  wheelchair: null,
  outdoorSeating: null,
};
const R = [
  {
    ...base,
    id: 'a',
    name: 'Alpha Sushi',
    city: 'tel-aviv',
    cuisines: ['japanese'],
    kosher: 'kosher',
    priceTier: tier(3),
    coordinates: { lat: 32.08, lon: 34.78 },
    outdoorSeating: true,
  },
  {
    ...base,
    id: 'b',
    name: 'Beta Falafel',
    city: 'jerusalem',
    cuisines: ['street-food'],
    kosher: 'kosher',
    priceTier: tier(1),
    coordinates: { lat: 31.78, lon: 35.22 },
  },
  {
    ...base,
    id: 'c',
    name: 'Gamma Bistro',
    city: 'jerusalem',
    cuisines: ['french'],
    kosher: 'not-kosher',
    priceTier: tier(4),
    coordinates: { lat: 31.77, lon: 35.21 },
    outdoorSeating: true,
    missing: ['phone'],
  },
  {
    ...base,
    id: 'd',
    name: 'Delta Grill',
    city: 'jerusalem',
    cuisines: ['steak'],
    kosher: 'unknown',
    priceTier: tier(4),
    coordinates: { lat: 31.79, lon: 35.2 },
  },
];
const data = {
  cityByKey: {
    jerusalem: { name: { en: 'Jerusalem', fr: 'Jérusalem', he: 'ירושלים' } },
    'tel-aviv': { name: { en: 'Tel Aviv-Yafo' } },
  },
  cuisineByKey: { japanese: { label: { en: 'Japanese & sushi', fr: 'Japonaise et sushis' } } },
};

describe('Flavors AI interpret', () => {
  it('reads the brief example in French', () => {
    const c = interpret(
      'Nous sommes deux personnes à Jérusalem, nous voulons un restaurant romantique, casher, avec un budget total de 350 ₪.'
    );
    expect(c).toMatchObject({
      people: 2,
      city: 'jerusalem',
      occasion: 'romantic',
      kosher: true,
      budgetTotal: 350,
      budgetPerPerson: 175,
    });
  });
  it('reads English and Hebrew', () => {
    expect(interpret('Sushi in Tel Aviv for 4 people under 600 shekels')).toMatchObject({
      city: 'tel-aviv',
      people: 4,
      cuisines: ['japanese'],
      budgetTotal: 600,
      budgetPerPerson: 150,
    });
    expect(interpret('מסעדה כשרה בירושלים עם ישיבה בחוץ')).toMatchObject({
      city: 'jerusalem',
      kosher: true,
      features: ['terrace'],
    });
  });
  it('understands per-person budgets and "not kosher"', () => {
    expect(interpret('anniversaire à moins de 150 ₪ par personne, non casher')).toMatchObject({
      occasion: 'birthday',
      budgetPerPerson: 150,
      kosher: false,
    });
  });
});

describe('Flavors AI recommend', () => {
  it('excludes places that contradict a criterion and flags unknowns', () => {
    const out = recommend(R, interpret('restaurant casher à Jérusalem'));
    const ids = out.map((x) => x.restaurant.id);
    expect(ids).not.toContain('c'); // listed as not kosher
    expect(ids).not.toContain('a'); // other city
    expect(out.find((x) => x.restaurant.id === 'd').unknown).toContain('kosher');
  });
  it('respects the budget with the indicative band', () => {
    const ids = recommend(R, {
      city: 'jerusalem',
      cuisines: [],
      features: [],
      budgetPerPerson: 60,
    }).map((x) => x.restaurant.id);
    expect(ids).toEqual(['b']);
  });
});

describe('search and sort', () => {
  it('filters by city, cuisine, kosher, tier and features', () => {
    expect(filterRestaurants(R, { city: 'jerusalem' }, data).map((r) => r.id)).toEqual([
      'b',
      'c',
      'd',
    ]);
    expect(filterRestaurants(R, { kosher: 'kosher' }, data).map((r) => r.id)).toEqual(['a', 'b']);
    expect(filterRestaurants(R, { tiers: [4] }, data).map((r) => r.id)).toEqual(['c', 'd']);
    expect(filterRestaurants(R, { features: ['terrace'] }, data).map((r) => r.id)).toEqual([
      'a',
      'c',
    ]);
  });
  it('searches names, cities and cuisine labels in any language', () => {
    expect(filterRestaurants(R, { q: 'sushi' }, data).map((r) => r.id)).toEqual(['a']);
    expect(filterRestaurants(R, { q: 'jérusalem grill' }, data).map((r) => r.id)).toEqual(['d']);
  });
  it('sorts by distance and by completeness', () => {
    const origin = { lat: 31.78, lon: 35.22 };
    expect(sortRestaurants(R, 'distance', origin)[0].id).toBe('b');
    expect(sortRestaurants(R, 'default').at(-1).id).toBe('c');
  });
});

describe('geo and demo helpers', () => {
  it('computes straight-line distances and route links', () => {
    expect(
      distanceKm({ lat: 31.7683, lon: 35.2137 }, { lat: 32.0853, lon: 34.7818 })
    ).toBeGreaterThan(50);
    expect(routeLinks({ lat: 1, lon: 2 }).waze).toContain('ll=1,2');
  });
  it('gives the same fictitious slots for the same day', () => {
    expect(demoSlots('a', '2026-12-24')).toEqual(demoSlots('a', '2026-12-24'));
  });
  it('plans an evening with an indicative budget', () => {
    const plan = planEvening(
      {
        restaurants: R,
        afterDinner: [
          {
            ...base,
            id: 'x',
            name: 'Cafe X',
            city: 'jerusalem',
            cuisines: ['bakery'],
            kosher: 'kosher',
            priceTier: tier(2),
            coordinates: { lat: 31.781, lon: 35.221 },
          },
        ],
      },
      { city: 'jerusalem', people: 2, kosher: true }
    );
    expect(plan.dinner.restaurant.city).toBe('jerusalem');
    expect(plan.desserts[0].place.id).toBe('x');
    expect(plan.budget.estimated).toBe(true);
  });
});
