/**
 * Maps the exported demo catalog (data/demo-catalog.json) to Mongoose documents.
 * Pure functions: unit-tested without a database (tests/catalogMapper.test.js).
 */

const KOSHER_LEVELS = ['Rabbanout', 'Mehadrin', 'Badatz', 'None'];
const SEASONS = { 'all year': 'All Year', spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };

const pickText = (value, lang = 'en') =>
  typeof value === 'string' ? value : value?.[lang] || value?.en || value?.fr || '';

const ensureMinLength = (text, fallback, min = 10) =>
  text && text.length >= min ? text : `${text || ''} ${fallback}`.trim().padEnd(min, '.');

function toRestaurantDoc(item, ownerId) {
  const description = ensureMinLength(pickText(item.description), `${item.name}, ${item.city}.`);
  return {
    slug: item.slug,
    name: item.name,
    description,
    descriptionMultilingual: typeof item.description === 'object' ? item.description : undefined,
    address: [item.street, item.city].filter(Boolean).join(', '),
    city: item.city,
    kosherLevel: KOSHER_LEVELS.includes(item.kosherLevel) ? item.kosherLevel : 'None',
    priceRange: item.priceRange || '₪₪',
    cuisineType: item.cuisineType,
    tags: item.tags || [],
    coverImage: item.coverImage,
    logo: item.coverImage,
    gallery: item.gallery || [],
    coordinates: item.coordinates || undefined,
    reservationAvailable: !!item.reservationAvailable,
    demoRating: item.rating ? { average: item.rating.average, count: item.rating.count } : undefined,
    ownerId,
    status: 'approved',
    isActive: true,
    source: 'seed',
    isDemoData: true,
  };
}

function toDishDoc(item, restaurantId) {
  const title = pickText(item.name);
  return {
    slug: item.slug,
    title,
    nameMultilingual: typeof item.name === 'object' ? item.name : undefined,
    description: ensureMinLength(pickText(item.description), title),
    descriptionMultilingual: typeof item.description === 'object' ? item.description : undefined,
    price: Number(item.price) || 0,
    category: item.category,
    image: item.image,
    ingredients: item.ingredients || [],
    allergens: item.allergens || [],
    isVegetarian: !!item.isVegetarian,
    isVegan: !!item.isVegan,
    isGlutenFree: !!item.isGlutenFree,
    spicyLevel: Math.min(3, Math.max(0, Number(item.spicyLevel) || 0)),
    season: SEASONS[String(item.season || '').toLowerCase()] || 'All Year',
    demoRating: item.rating ? { average: item.rating.average, count: item.rating.count } : undefined,
    restaurantId,
    isActive: true,
    isDemoData: true,
  };
}

module.exports = { toRestaurantDoc, toDishDoc, pickText };
