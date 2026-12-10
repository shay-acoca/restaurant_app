const mongoose = require('mongoose');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');
const { pick, parsePagination, parseSort, queryString, paginationMeta } = require('../utils/http');
const { DEMO_LIMITS, READ_ONLY_MESSAGE, isDemoCatalogEdit } = require('../config/demoLimits');

const DISH_FIELDS = [
  'title', 'description', 'price', 'season', 'region', 'image',
  'restaurantId', 'category', 'isVegetarian', 'isVegan',
];
const SORTABLE = ['createdAt', 'price', 'title'];

/** True when the authenticated user owns the restaurant (or is an admin). */
/**
 * Dishes are public only when their restaurant is approved and active.
 * Owners (and admins) also see the dishes of their pending restaurants.
 */
async function visibleRestaurantFilter(user) {
  const approved = await Restaurant.find({ isActive: true, status: 'approved' }).distinct('_id');
  if (!user) return { $in: approved };
  if (user.isAdmin) return null;
  const own = await Restaurant.find({ ownerId: user._id, isActive: true }).distinct('_id');
  return { $in: [...approved, ...own] };
}

async function canManageRestaurant(restaurantId, user) {
  if (user.isAdmin) return true;
  if (!mongoose.isValidObjectId(restaurantId)) return false;
  const restaurant = await Restaurant.findById(restaurantId).select('ownerId');
  return !!restaurant && restaurant.ownerId.toString() === user._id.toString();
}

exports.createDish = async (req, res) => {
  try {
    const data = pick(req.body, DISH_FIELDS);
    const restaurant = mongoose.isValidObjectId(data.restaurantId)
      ? await Restaurant.findById(data.restaurantId)
      : null;
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    if (!(await canManageRestaurant(restaurant._id, req.user))) {
      return res.status(403).json({ message: 'Not authorized to add dishes to this restaurant' });
    }
    if (isDemoCatalogEdit(req.user, restaurant)) {
      return res.status(403).json({ message: READ_ONLY_MESSAGE });
    }
    if (req.user.isDemo) {
      const own = await Restaurant.find({ ownerId: req.userId, source: { $ne: 'seed' } }).distinct('_id');
      const count = await Dish.countDocuments({ restaurantId: { $in: own }, isActive: true });
      if (count >= DEMO_LIMITS.dishes) {
        return res.status(429).json({ message: `Demo limit reached (${DEMO_LIMITS.dishes} dishes).` });
      }
    }

    const dish = await Dish.create(data);
    res.status(201).json({ message: 'Dish created successfully', dish });
  } catch (error) {
    res.status(500).json({ message: 'Error creating dish' });
  }
};

exports.getAllDishes = async (req, res) => {
  try {
    const pagination = parsePagination(req.query, { defaultLimit: 12, maxLimit: 60 });
    const filter = { isActive: true };
    for (const key of ['season', 'region', 'category']) {
      const value = queryString(req.query[key]);
      if (value) filter[key] = value;
    }
    const visible = await visibleRestaurantFilter(req.user);
    const restaurantId = queryString(req.query.restaurantId);
    if (restaurantId) {
      const allowed = mongoose.isValidObjectId(restaurantId) &&
        (!visible || visible.$in.some((id) => id.toString() === restaurantId));
      if (!allowed) {
        return res.json({ dishes: [], pagination: paginationMeta(0, pagination) });
      }
      filter.restaurantId = restaurantId;
    } else if (visible) {
      filter.restaurantId = visible;
    }

    const [dishes, total] = await Promise.all([
      Dish.find(filter)
        .populate('restaurantId', 'name slug city kosherLevel logo')
        .sort(parseSort(req.query.sort, SORTABLE))
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Dish.countDocuments(filter),
    ]);

    res.json({ dishes, pagination: paginationMeta(total, pagination) });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dishes' });
  }
};

exports.getDishById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    const visible = await visibleRestaurantFilter(req.user);
    const dish = await Dish.findOne({
      _id: req.params.id,
      isActive: true,
      ...(visible ? { restaurantId: visible } : {}),
    })
      .populate('restaurantId', 'name slug city address kosherLevel logo website')
      .lean();

    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    res.json({ dish: { ...dish, likesCount: (dish.likes || []).length, likes: undefined } });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dish' });
  }
};

exports.updateDish = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    if (!(await canManageRestaurant(dish.restaurantId, req.user))) {
      return res.status(403).json({ message: 'Not authorized to update this dish' });
    }
    if (isDemoCatalogEdit(req.user, dish)) {
      return res.status(403).json({ message: READ_ONLY_MESSAGE });
    }

    const data = pick(req.body, DISH_FIELDS);
    // Moving a dish is only allowed into another restaurant the user also manages.
    if (data.restaurantId && data.restaurantId !== dish.restaurantId.toString()) {
      if (!(await canManageRestaurant(data.restaurantId, req.user))) {
        return res.status(403).json({ message: 'Not authorized to move this dish' });
      }
    }

    const updatedDish = await Dish.findByIdAndUpdate(req.params.id, data, {
      returnDocument: 'after',
      runValidators: true,
    });
    res.json({ message: 'Dish updated successfully', dish: updatedDish });
  } catch (error) {
    res.status(500).json({ message: 'Error updating dish' });
  }
};

exports.deleteDish = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    const dish = await Dish.findById(req.params.id);
    if (!dish || !dish.isActive) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    // Previously any business account could delete any dish (missing ownership check).
    if (!(await canManageRestaurant(dish.restaurantId, req.user))) {
      return res.status(403).json({ message: 'Not authorized to delete this dish' });
    }
    if (isDemoCatalogEdit(req.user, dish)) {
      return res.status(403).json({ message: READ_ONLY_MESSAGE });
    }

    dish.isActive = false; // soft delete keeps likes/favorites history consistent
    await dish.save();
    res.json({ message: 'Dish deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting dish' });
  }
};

exports.likeDish = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }

    const alreadyLiked = dish.likes.some((id) => id.toString() === req.userId.toString());
    const update = alreadyLiked ? '$pull' : '$addToSet';

    const [updated] = await Promise.all([
      Dish.findByIdAndUpdate(dish._id, { [update]: { likes: req.userId } }, { returnDocument: 'after' }),
      User.findByIdAndUpdate(req.userId, { [update]: { likedDishes: dish._id } }),
    ]);

    res.json({
      message: alreadyLiked ? 'Dish unliked' : 'Dish liked',
      likes: updated.likes.length,
      isLiked: !alreadyLiked,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error liking dish' });
  }
};

module.exports.canManageRestaurant = canManageRestaurant;
