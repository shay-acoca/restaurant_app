// Filters and free-text search over the catalog. Pure functions: tested in
// __tests__/search.test.js.
import { distanceKm } from './geo';

const fold = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');

export function haystack(r, data) {
  const city = data?.cityByKey?.[r.city];
  const cuisineLabels = r.cuisines.flatMap((c) =>
    Object.values(data?.cuisineByKey?.[c]?.label || {})
  );
  return fold(
    [
      r.name,
      ...Object.values(r.names || {}),
      r.district,
      r.address?.street,
      ...Object.values(city?.name || {}),
      ...cuisineLabels,
      r.cuisineTags,
    ].join(' ')
  );
}

export const FEATURES = [
  'terrace',
  'accessible',
  'vegetarian',
  'vegan',
  'takeaway',
  'delivery',
  'website',
  'phone',
];
const featureTest = {
  terrace: (r) => r.outdoorSeating === true,
  accessible: (r) => r.wheelchair === true,
  vegetarian: (r) => r.vegetarian === true || r.vegan === true || r.cuisines.includes('vegetarian'),
  vegan: (r) => r.vegan === true,
  takeaway: (r) => r.takeaway === true,
  delivery: (r) => r.delivery === true,
  website: (r) => !!r.website,
  phone: (r) => !!r.phone,
};

export function filterRestaurants(list, f = {}, data) {
  const q = fold(f.q).trim();
  const terms = q ? q.split(/\s+/) : [];
  return list.filter((r) => {
    if (f.city && r.city !== f.city) return false;
    if (f.cuisines?.length && !f.cuisines.some((c) => r.cuisines.includes(c))) return false;
    if (f.kosher === 'kosher' && r.kosher !== 'kosher') return false;
    if (f.kosher === 'not-kosher' && r.kosher !== 'not-kosher') return false;
    if (f.tiers?.length && !f.tiers.includes(r.priceTier.level)) return false;
    if (f.features?.length && !f.features.every((k) => featureTest[k]?.(r))) return false;
    if (f.bounds) {
      const { south, west, north, east } = f.bounds;
      const { lat, lon } = r.coordinates;
      if (lat < south || lat > north || lon < west || lon > east) return false;
    }
    if (terms.length) {
      const h = haystack(r, data);
      if (!terms.every((t) => h.includes(t))) return false;
    }
    return true;
  });
}

export function sortRestaurants(list, sort, origin) {
  const out = [...list];
  if (sort === 'distance' && origin)
    out.sort((a, b) => distanceKm(origin, a.coordinates) - distanceKm(origin, b.coordinates));
  else if (sort === 'price-asc') out.sort((a, b) => a.priceTier.level - b.priceTier.level);
  else if (sort === 'price-desc') out.sort((a, b) => b.priceTier.level - a.priceTier.level);
  else if (sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
  else out.sort((a, b) => a.missing.length - b.missing.length || a.name.localeCompare(b.name)); // most complete first
  return out;
}

export { featureTest };
