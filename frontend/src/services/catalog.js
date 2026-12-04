/**
 * Catalog data layer (restaurants + dishes).
 *
 * Source of truth at runtime:
 *   1. the REST API (MongoDB, seeded from the same dataset), when it answers;
 *   2. the bundled demo dataset in src/data, as an offline fallback.
 *
 * Both sources are normalised to ONE shape whose `id` is the slug, so links
 * such as /restaurants/ocd-tel-aviv work whichever source served the page.
 *
 * The API is raced against a short timer: on a Render free-tier cold start the
 * page renders instantly from the bundled data, then switches to API data when
 * it arrives (components subscribed to the store re-render).
 */
import { create } from 'zustand';
import api from './api';
import { getSafeImage } from '../data/images.registry';

const FIRST_PAINT_BUDGET_MS = 1500;

const toList = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);
const unique = (list) => Array.from(new Set(list));

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/* ------------------------------------------------------------------ */
/* Normalisers                                                         */
/* ------------------------------------------------------------------ */

export function normalizeRestaurant(raw, source) {
  if (!raw) return null;
  const slug = raw.slug || slugify(`${raw.name} ${raw.city}`);
  const street = raw.street || raw.address?.street || '';
  const kosherLevel = raw.kosherLevel || raw.cacherout || 'None';
  const rating = raw.rating || raw.demoRating || null;
  const description = raw.descriptionMultilingual?.en
    ? raw.descriptionMultilingual
    : raw.description;

  return {
    id: slug,
    _id: slug,
    slug,
    apiId: source === 'api' ? raw._id : null,
    legacyId: source === 'local' ? raw.id : null, // old URLs used /restaurants/rest_001
    name: raw.name,
    city: raw.city || raw.address?.city || '',
    street,
    address: { city: raw.city || raw.address?.city || '', street },
    cuisineType: raw.cuisineType || toList(raw.cuisine)[0] || '',
    cuisine: unique([raw.cuisineType, ...toList(raw.cuisine), ...toList(raw.tags)].filter(Boolean)),
    tags: toList(raw.tags),
    kosherLevel,
    cacherout: kosherLevel,
    priceRange: raw.priceRange || '₪₪',
    rating: rating
      ? { average: Number(rating.average) || 0, count: Number(rating.count) || 0 }
      : null,
    description: description || '',
    coverImage: getSafeImage(raw.coverImage || raw.imageUrl, 'restaurant'),
    gallery: toList(raw.gallery),
    coordinates: raw.coordinates?.lat ? raw.coordinates : null,
    openingHours: raw.openingHours || null,
    reservationAvailable: raw.reservationAvailable !== false,
    isFeatured: !!raw.isFeatured,
    isPopular: !!raw.isPopular,
    isNew: !!raw.isNew,
    // Every catalog entry ships with the demo dataset (see README > Demo data).
    isDemoData: source === 'local' ? true : raw.isDemoData !== false,
    source,
  };
}

export function normalizeDish(raw, source, restaurantsByKey = {}) {
  if (!raw) return null;
  const slug = raw.slug || slugify(typeof raw.name === 'string' ? raw.name : raw.name?.en);

  // API: restaurantId is a populated document. Local: an id such as "rest_007".
  const parent =
    raw.restaurantId && typeof raw.restaurantId === 'object'
      ? raw.restaurantId
      : restaurantsByKey[raw.restaurantId] || null;
  const restaurantSlug = parent?.slug || null;
  const name = raw.nameMultilingual?.en ? raw.nameMultilingual : raw.name || raw.title;
  const description = raw.descriptionMultilingual?.en
    ? raw.descriptionMultilingual
    : raw.description;
  const rating = raw.rating || raw.demoRating || null;

  return {
    id: slug,
    _id: slug,
    slug,
    apiId: source === 'api' ? raw._id : null,
    legacyId: source === 'local' ? raw.id : null,
    name,
    description: description || '',
    category: raw.category || '',
    price: Number(raw.price) || 0,
    image: getSafeImage(raw.image, 'dish'),
    ingredients: toList(raw.ingredients),
    allergens: toList(raw.allergens),
    isVegetarian: !!raw.isVegetarian,
    isVegan: !!raw.isVegan,
    isGlutenFree: !!raw.isGlutenFree,
    spicyLevel: Number(raw.spicyLevel) || 0,
    season: raw.season || '',
    rating: rating
      ? { average: Number(rating.average) || 0, count: Number(rating.count) || 0 }
      : null,
    cacherout: parent?.kosherLevel || parent?.cacherout || raw.cacherout || 'None',
    restaurantId: restaurantSlug,
    restaurant: parent
      ? { _id: restaurantSlug, slug: restaurantSlug, name: parent.name, city: parent.city }
      : null,
    isPopular: !!raw.isPopular,
    isChefChoice: !!raw.isChefChoice,
    isNew: !!raw.isNew,
    isDemoData: true,
    source,
  };
}

/** The bundled dataset is code-split: it only downloads when it is needed. */
async function loadLocalCatalog() {
  const [{ restaurants }, { dishes }] = await Promise.all([
    import('../data/restaurants.data'),
    import('../data/dishes.data'),
  ]);
  const byKey = Object.fromEntries(restaurants.map((r) => [r.id, r]));
  return {
    restaurants: restaurants.map((r) => normalizeRestaurant(r, 'local')),
    dishes: dishes.map((d) => normalizeDish(d, 'local', byKey)),
  };
}

async function fetchApiCatalog() {
  const [r, d] = await Promise.all([
    api.get('/restaurants', { params: { limit: 60 } }),
    api.get('/dishes', { params: { limit: 60 } }),
  ]);
  const restaurants = toList(r?.data?.restaurants).map((x) => normalizeRestaurant(x, 'api'));
  const dishes = toList(d?.data?.dishes).map((x) => normalizeDish(x, 'api'));
  if (!restaurants.length) throw new Error('API catalog is empty');
  return { restaurants, dishes };
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

let inflight = null;

export const useCatalogStore = create((set, get) => ({
  restaurants: [],
  dishes: [],
  /** 'local' (bundled demo data) | 'api' (served by the backend) */
  source: 'local',
  status: 'idle', // idle | loading | ready

  load: () => {
    if (inflight) return inflight;
    set({ status: 'loading' });

    let localPromise = null;
    const useLocal = async () => {
      localPromise = localPromise || loadLocalCatalog();
      const catalog = await localPromise;
      if (get().source !== 'api') set({ ...catalog, source: 'local', status: 'ready' });
    };

    const apiPromise = fetchApiCatalog()
      .then((catalog) => set({ ...catalog, source: 'api', status: 'ready' }))
      .catch(useLocal);

    // Cold start: do not keep the visitor waiting for a sleeping server.
    const budget = new Promise((resolve) => setTimeout(resolve, FIRST_PAINT_BUDGET_MS)).then(
      () => get().status !== 'ready' && useLocal()
    );

    inflight = Promise.race([apiPromise, budget]).then(async () => {
      if (get().status !== 'ready') await useLocal();
    });
    return inflight;
  },
}));

/** Resolve once the first paint can happen (API data or local fallback). */
export async function getCatalog() {
  await useCatalogStore.getState().load();
  const { restaurants, dishes, source } = useCatalogStore.getState();
  return { restaurants, dishes, source };
}

/* ------------------------------------------------------------------ */
/* Pure selectors (unit-tested)                                        */
/* ------------------------------------------------------------------ */

export const textOf = (value, lang = 'en') =>
  typeof value === 'string' ? value : value?.[lang] || value?.en || value?.fr || '';

export function filterRestaurantList(list, filters = {}) {
  const q = String(filters.search || '')
    .trim()
    .toLowerCase();
  return list.filter((r) => {
    if (filters.city && r.city.toLowerCase() !== String(filters.city).toLowerCase()) return false;
    if (filters.cacherout && r.cacherout !== filters.cacherout) return false;
    if (filters.cuisine && !r.cuisine.includes(filters.cuisine)) return false;
    if (filters.priceRange && r.priceRange !== filters.priceRange) return false;
    if (q) {
      const haystack = [
        r.name,
        r.city,
        r.cuisineType,
        ...r.cuisine,
        textOf(r.description, 'en'),
        textOf(r.description, 'fr'),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Recommendations for the current filters: places that do NOT already appear in
 * the results but are close to them (same city, shared cuisines, same kashrut),
 * ranked by that similarity, then by score.
 */
export function recommendRestaurants(list, filters = {}, limit = 3) {
  const results = filterRestaurantList(list, filters);
  const shown = new Set(results.map((r) => r.id));
  const cuisines = new Set(results.flatMap((r) => r.cuisine));
  const cities = new Set(results.map((r) => r.city));

  return list
    .filter((r) => !shown.has(r.id))
    .map((r) => {
      let similarity = 0;
      if (filters.city && r.city.toLowerCase() === String(filters.city).toLowerCase())
        similarity += 3;
      else if (cities.has(r.city)) similarity += 1;
      similarity += r.cuisine.filter((c) => cuisines.has(c)).length * 2;
      if (filters.cacherout && r.cacherout === filters.cacherout) similarity += 2;
      return { r, similarity };
    })
    .filter((x) => x.similarity > 0)
    .sort(
      (a, b) =>
        b.similarity - a.similarity || (b.r.rating?.average || 0) - (a.r.rating?.average || 0)
    )
    .slice(0, limit)
    .map((x) => x.r);
}

export function citySummaries(restaurants) {
  const byCity = new Map();
  for (const r of restaurants) {
    const entry = byCity.get(r.city) || {
      city: r.city,
      count: 0,
      cover: r.coverImage,
      cuisines: new Set(),
    };
    entry.count += 1;
    r.cuisine.slice(0, 2).forEach((c) => entry.cuisines.add(c));
    byCity.set(r.city, entry);
  }
  return [...byCity.values()]
    .map((e) => ({ ...e, cuisines: [...e.cuisines].slice(0, 3) }))
    .sort((a, b) => b.count - a.count);
}
