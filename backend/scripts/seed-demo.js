#!/usr/bin/env node
/**
 * Seed (or reset) the public demo environment.
 *
 *   npm run seed:demo
 *
 * Idempotent: safe to run on every deploy or from a scheduled job.
 * - Upserts the catalog (restaurants + dishes) from data/demo-catalog.json
 * - Recreates the two shared demo accounts (user, business owner) with random
 *   passwords; visitors get sessions through POST /api/demo/session instead
 * - Gives the business demo account two catalog restaurants and one pending
 *   submission, so the owner dashboard and the moderation queue have content
 * - Deletes content created by demo accounts since the last reset
 *
 * It never creates an administrator.
 */
require('dotenv').config();
const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const CommunityPost = require('../models/CommunityPost');
const catalog = require('../data/demo-catalog.json');
const { DEMO_ACCOUNTS } = require('../config/demo');
const { toRestaurantDoc, toDishDoc } = require('../lib/catalogMapper');

const CATALOG_OWNER = {
  name: 'Flavors of Israel Catalog',
  email: 'catalog@system.flavors-of-israel.app',
};
const OWNER_DEMO_RESTAURANTS = ['machneyuda-jerusalem', 'habasta-tel-aviv'];

const randomPassword = () => crypto.randomBytes(24).toString('base64url');

async function upsertUser({ name, email, isBusiness = false }, isDemo) {
  let user = await User.findOne({ email });
  if (!user) user = new User({ name, email });
  Object.assign(user, { name, isBusiness, isAdmin: false, isDemo, loginAttempts: 0 });
  user.lockUntil = undefined;
  user.password = randomPassword(); // hashed by the pre-save hook
  await user.save();
  return user;
}

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const catalogOwner = await upsertUser({ ...CATALOG_OWNER, isBusiness: true }, false);
  const demoUser = await upsertUser(DEMO_ACCOUNTS.user, true);
  const demoOwner = await upsertUser(DEMO_ACCOUNTS.business, true);

  // Reset what demo visitors created or changed since the last run.
  const demoIds = [demoUser._id, demoOwner._id];
  const removedPosts = await CommunityPost.deleteMany({ userId: { $in: demoIds } });
  const removedRestaurants = await Restaurant.deleteMany({ ownerId: demoOwner._id, source: { $ne: 'seed' } });
  await User.updateMany({ _id: { $in: demoIds } }, { $set: { favoriteRecipes: [], likedDishes: [] } });

  const restaurantIdByKey = {};
  for (const item of catalog.restaurants) {
    const ownerId = OWNER_DEMO_RESTAURANTS.includes(item.slug) ? demoOwner._id : catalogOwner._id;
    const doc = toRestaurantDoc(item, ownerId);
    const saved = await Restaurant.findOneAndUpdate({ slug: doc.slug }, doc, {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    restaurantIdByKey[item.key] = saved._id;
  }

  let dishCount = 0;
  for (const item of catalog.dishes) {
    const restaurantId = restaurantIdByKey[item.restaurantKey];
    if (!restaurantId) continue;
    const doc = toDishDoc(item, restaurantId);
    await Dish.findOneAndUpdate({ slug: doc.slug }, { ...doc, likes: [] }, {
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    dishCount += 1;
  }

  // One submission waiting for moderation, owned by the business demo account.
  await Restaurant.create({
    name: 'Demo Bistro (pending review)',
    slug: `demo-bistro-${Date.now().toString(36)}`,
    description: 'A sample submission created by the demo seed to show the approval workflow.',
    address: 'Demo Street 1, Tel Aviv',
    city: 'Tel Aviv',
    cuisineType: 'Bistro',
    ownerId: demoOwner._id,
    status: 'pending',
    source: 'manual',
    isDemoData: true,
  });

  console.log(`Catalog: ${catalog.restaurants.length} restaurants, ${dishCount} dishes`);
  console.log(`Reset: ${removedPosts.deletedCount} demo posts, ${removedRestaurants.deletedCount} demo restaurants removed`);
  console.log(`Demo accounts ready: ${DEMO_ACCOUNTS.user.email}, ${DEMO_ACCOUNTS.business.email}`);
}

seed()
  .then(() => mongoose.disconnect())
  .catch(async (err) => {
    console.error('Seed failed:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  });
