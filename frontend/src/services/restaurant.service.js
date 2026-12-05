/**
 * Restaurant queries. Thin wrappers over the catalog store (services/catalog.js),
 * which serves API data when the backend answers and the bundled demo data otherwise.
 */
import { getCatalog, filterRestaurantList } from './catalog';

const findBy = (list, idOrSlug) =>
  list.find((r) => r.id === idOrSlug || r.apiId === idOrSlug || r.legacyId === idOrSlug) || null;

export const getAllRestaurants = async () => (await getCatalog()).restaurants;

export const getFeaturedRestaurants = async (limit = 6) => {
  const all = await getAllRestaurants();
  const featured = all.filter((r) => r.isFeatured);
  return (featured.length ? featured : all).slice(0, limit);
};

export const getPopularRestaurants = async (limit = 8) =>
  [...(await getAllRestaurants())]
    .sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0))
    .slice(0, limit);

export const getRestaurantById = async (idOrSlug) =>
  idOrSlug ? findBy(await getAllRestaurants(), idOrSlug) : null;

export const getRestaurantBySlug = getRestaurantById;

export const getRestaurantsByCity = async (city) =>
  filterRestaurantList(await getAllRestaurants(), { city });

export const getRestaurantsByKosherLevel = async (cacherout) =>
  filterRestaurantList(await getAllRestaurants(), { cacherout });

export const searchRestaurants = async (search) =>
  search ? filterRestaurantList(await getAllRestaurants(), { search }) : [];

export const filterRestaurants = async (filters = {}) =>
  filterRestaurantList(await getAllRestaurants(), filters);

export const getRelatedRestaurants = async (idOrSlug, limit = 4) => {
  const all = await getAllRestaurants();
  const target = findBy(all, idOrSlug);
  if (!target) return [];
  return all
    .filter((r) => r.id !== target.id)
    .filter((r) => r.city === target.city || r.cuisine.some((c) => target.cuisine.includes(c)))
    .slice(0, limit);
};

export default {
  getAllRestaurants,
  getFeaturedRestaurants,
  getPopularRestaurants,
  getRestaurantById,
  getRestaurantBySlug,
  getRestaurantsByCity,
  getRestaurantsByKosherLevel,
  searchRestaurants,
  filterRestaurants,
  getRelatedRestaurants,
};
