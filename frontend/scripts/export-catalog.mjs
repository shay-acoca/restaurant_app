#!/usr/bin/env node
/**
 * Export the demo catalog (frontend/src/data) to backend/data/demo-catalog.json.
 *
 * The frontend data files are the single source of truth for the demo catalog.
 * The backend seed (backend/scripts/seed-demo.js) loads this JSON snapshot so the
 * API and the offline fallback always serve the same restaurants and dishes.
 *
 * Usage: npm run export:catalog
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { restaurants } from '../src/data/restaurants.data.js';
import { dishes } from '../src/data/dishes.data.js';

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, '../../backend/data/demo-catalog.json');

const catalog = {
  generatedFrom: 'frontend/src/data (restaurants.data.js, dishes.data.js)',
  notice:
    'Demo dataset. Some venues are real Israeli restaurants, others are fictional. ' +
    'Ratings, review counts, prices, opening hours and menus are illustrative only.',
  restaurants: restaurants.map((r) => ({
    key: r.id,
    slug: r.slug,
    name: r.name,
    city: r.city,
    street: r.street || '',
    cuisineType: r.cuisineType,
    tags: Array.from(new Set([...(r.cuisine || []), ...(r.tags || [])])),
    kosherLevel: r.kosherLevel,
    priceRange: r.priceRange,
    rating: r.rating,
    description: r.description,
    coverImage: r.coverImage,
    gallery: r.gallery || [],
    coordinates: r.coordinates || null,
    reservationAvailable: !!r.reservationAvailable,
  })),
  dishes: dishes.map((d) => ({
    key: d.id,
    slug: d.slug,
    restaurantKey: d.restaurantId,
    name: d.name,
    description: d.description,
    category: d.category,
    price: d.price,
    image: d.image,
    ingredients: d.ingredients || [],
    allergens: d.allergens || [],
    isVegetarian: !!d.isVegetarian,
    isVegan: !!d.isVegan,
    isGlutenFree: !!d.isGlutenFree,
    spicyLevel: d.spicyLevel || 0,
    season: d.season,
    rating: d.rating,
  })),
};

writeFileSync(target, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Exported ${catalog.restaurants.length} restaurants and ${catalog.dishes.length} dishes to ${target}`);
