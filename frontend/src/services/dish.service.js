/**
 * Dish queries. Thin wrappers over the catalog store (services/catalog.js).
 */
import { getCatalog, textOf } from './catalog';

const findBy = (list, idOrSlug) =>
  list.find((d) => d.id === idOrSlug || d.apiId === idOrSlug || d.legacyId === idOrSlug) || null;

export const getAllDishes = async () => (await getCatalog()).dishes;

export const getPopularDishes = async (limit = 8) =>
  [...(await getAllDishes())]
    .sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0))
    .slice(0, limit);

export const getDishById = async (idOrSlug) =>
  idOrSlug ? findBy(await getAllDishes(), idOrSlug) : null;

export const getDishBySlug = getDishById;

export const getDishesByRestaurantId = async (restaurantSlug) =>
  restaurantSlug ? (await getAllDishes()).filter((d) => d.restaurantId === restaurantSlug) : [];

export const filterDishes = async (filters = {}) => {
  const q = String(filters.search || '')
    .trim()
    .toLowerCase();
  return (await getAllDishes()).filter((d) => {
    if (filters.category && d.category !== filters.category) return false;
    if (filters.cacherout && d.cacherout !== filters.cacherout) return false;
    if (filters.isVegetarian && !d.isVegetarian) return false;
    if (filters.isVegan && !d.isVegan) return false;
    if (filters.isGlutenFree && !d.isGlutenFree) return false;
    if (filters.maxPrice && d.price > Number(filters.maxPrice)) return false;
    if (filters.minRating && (d.rating?.average || 0) < Number(filters.minRating)) return false;
    if (q) {
      const haystack = [
        textOf(d.name, 'en'),
        textOf(d.name, 'fr'),
        textOf(d.name, 'he'),
        d.category,
        d.restaurant?.name,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
};

export const getRelatedDishes = async (idOrSlug, limit = 4) => {
  const all = await getAllDishes();
  const target = findBy(all, idOrSlug);
  if (!target) return [];
  return all
    .filter((d) => d.id !== target.id)
    .filter((d) => d.category === target.category || d.restaurantId === target.restaurantId)
    .slice(0, limit);
};

export default {
  getAllDishes,
  getPopularDishes,
  getDishById,
  getDishBySlug,
  getDishesByRestaurantId,
  filterDishes,
  getRelatedDishes,
};
