const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const { pick, parsePagination, queryString, paginationMeta } = require('../utils/http');
const { DEMO_LIMITS, READ_ONLY_MESSAGE, isDemoCatalogEdit } = require('../config/demoLimits');

// Fields a business owner may set. status / ownerId / isActive are server-managed.
const RESTAURANT_FIELDS = [
  'name', 'description', 'address', 'city', 'kosherLevel', 'logo',
  'coverImage', 'phone', 'website', 'cuisineType', 'priceRange',
];

// Only approved restaurants are public. Owners see theirs via /my-restaurants.
const PUBLIC_FILTER = { isActive: true, status: 'approved' };
// Never expose owner e-mails on public endpoints.
const OWNER_PUBLIC_FIELDS = 'name avatar';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Find by Mongo ObjectId or by slug, so /restaurants/ocd-tel-aviv works too. */
function byIdOrSlug(idOrSlug) {
  return mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: String(idOrSlug).toLowerCase() };
}

async function uniqueSlug(name, city) {
  const base = slugify(`${name} ${city || ''}`) || 'restaurant';
  let slug = base;
  for (let i = 2; await Restaurant.exists({ slug }); i += 1) slug = `${base}-${i}`;
  return slug;
}

exports.createRestaurant = async (req, res) => {
  try {
    if (req.user.isDemo) {
      const count = await Restaurant.countDocuments({ ownerId: req.userId, source: { $ne: 'seed' }, isActive: true });
      if (count >= DEMO_LIMITS.restaurants) {
        return res.status(429).json({ message: `Demo limit reached (${DEMO_LIMITS.restaurants} restaurants).` });
      }
    }
    const data = pick(req.body, RESTAURANT_FIELDS);
    const restaurant = await Restaurant.create({
      ...data,
      slug: await uniqueSlug(data.name, data.city),
      ownerId: req.userId,
      // Admin-created restaurants skip moderation; others wait for approval.
      status: req.user.isAdmin ? 'approved' : 'pending',
    });

    res.status(201).json({ message: 'Restaurant created successfully', restaurant });
  } catch (error) {
    res.status(500).json({ message: 'Error creating restaurant' });
  }
};

exports.getAllRestaurants = async (req, res) => {
  try {
    const pagination = parsePagination(req.query, { defaultLimit: 12, maxLimit: 60 });
    const filter = { ...PUBLIC_FILTER };

    const city = queryString(req.query.city);
    const kosherLevel = queryString(req.query.kosherLevel);
    const cuisine = queryString(req.query.cuisine);
    const q = queryString(req.query.q);

    if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, 'i');
    if (kosherLevel) filter.kosherLevel = kosherLevel;
    if (cuisine) filter.cuisineType = new RegExp(`^${escapeRegex(cuisine)}$`, 'i');
    if (q) {
      const rx = new RegExp(escapeRegex(q.slice(0, 60)), 'i');
      filter.$or = [{ name: rx }, { cuisineType: rx }, { tags: rx }, { city: rx }];
    }

    const [restaurants, total] = await Promise.all([
      Restaurant.find(filter)
        .select('-imageAttributions -googleMapsUri -__v')
        .sort({ 'demoRating.average': -1, createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Restaurant.countDocuments(filter),
    ]);

    res.json({ restaurants, pagination: paginationMeta(total, pagination) });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching restaurants' });
  }
};

exports.getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ...byIdOrSlug(req.params.id), isActive: true })
      .populate('ownerId', OWNER_PUBLIC_FIELDS)
      .lean();

    const isOwnerOrAdmin =
      req.user && restaurant &&
      (req.user.isAdmin || String(restaurant.ownerId?._id) === String(req.user._id));

    if (!restaurant || (restaurant.status !== 'approved' && !isOwnerOrAdmin)) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const dishes = await Dish.find({ restaurantId: restaurant._id, isActive: true })
      .select('-likes')
      .lean();

    res.json({ restaurant, dishes });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching restaurant' });
  }
};

exports.updateRestaurant = async (req, res) => {
  try {
    // Ownership is enforced by isOwnerOrAdmin(Restaurant) in the route.
    if (isDemoCatalogEdit(req.user, req.resource)) {
      return res.status(403).json({ message: READ_ONLY_MESSAGE });
    }
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      pick(req.body, RESTAURANT_FIELDS),
      { returnDocument: 'after', runValidators: true }
    );
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json({ message: 'Restaurant updated successfully', restaurant });
  } catch (error) {
    res.status(500).json({ message: 'Error updating restaurant' });
  }
};

exports.deleteRestaurant = async (req, res) => {
  try {
    if (isDemoCatalogEdit(req.user, req.resource)) {
      return res.status(403).json({ message: READ_ONLY_MESSAGE });
    }
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { returnDocument: 'after' }
    );
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    await Dish.updateMany({ restaurantId: restaurant._id }, { isActive: false });
    res.json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting restaurant' });
  }
};

exports.getMyRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ ownerId: req.userId, isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ restaurants });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching restaurants' });
  }
};

module.exports.slugify = slugify;
module.exports.escapeRegex = escapeRegex;
