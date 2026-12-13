/**
 * Demo environment seeding (idempotent).
 *
 * - Upserts the catalog (restaurants + dishes) from data/demo-catalog.json
 * - Recreates the two shared demo accounts with random passwords; visitors get
 *   sessions through POST /api/demo/session, never with a password
 * - Gives the business demo account two catalog restaurants (read-only for
 *   demo accounts) and one pending submission it can edit
 * - Removes what demo visitors created since the last run
 *
 * Never creates an administrator. Expects an open mongoose connection.
 */
const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const CommunityPost = require('../models/CommunityPost');
const catalog = require('../data/demo-catalog.json');
const { DEMO_ACCOUNTS } = require('../config/demo');
const { toRestaurantDoc, toDishDoc } = require('./catalogMapper');

const CATALOG_OWNER = {
  name: 'Flavors of Israel Catalog',
  email: 'catalog@system.flavors-of-israel.app',
};
const OWNER_DEMO_RESTAURANTS = ['machneyuda-jerusalem', 'habasta-tel-aviv'];
const STATE_ID = 'demo-seed';
const RESEED_AFTER_MS = 24 * 60 * 60 * 1000;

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

async function seedDemo({ log = console.log } = {}) {
  const catalogOwner = await upsertUser({ ...CATALOG_OWNER, isBusiness: true }, false);
  const demoUser = await upsertUser(DEMO_ACCOUNTS.user, true);
  const demoOwner = await upsertUser(DEMO_ACCOUNTS.business, true);

  // Reset what demo visitors created since the last run.
  const demoIds = [demoUser._id, demoOwner._id];
  const created = await Restaurant.find({ ownerId: demoOwner._id, source: { $ne: 'seed' } }).select('_id');
  const createdIds = created.map((r) => r._id);
  const removedDishes = await Dish.deleteMany({ restaurantId: { $in: createdIds } });
  const removedRestaurants = await Restaurant.deleteMany({ _id: { $in: createdIds } });
  const removedPosts = await CommunityPost.deleteMany({ userId: { $in: demoIds } });
  await User.updateMany({ _id: { $in: demoIds } }, { $set: { favoriteRecipes: [], likedDishes: [] } });

  const restaurantIdByKey = {};
  for (const item of catalog.restaurants) {
    const ownerId = OWNER_DEMO_RESTAURANTS.includes(item.slug) ? demoOwner._id : catalogOwner._id;
    const doc = toRestaurantDoc(item, ownerId);
    const saved = await Restaurant.findOneAndUpdate({ slug: doc.slug }, doc, {
      upsert: true,
      returnDocument: 'after',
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

  // A submission waiting for moderation, editable by the demo owner.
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
    isDemoData: false,
  });

  await mongoose.connection
    .collection('demostate')
    .updateOne({ _id: STATE_ID }, { $set: { seededAt: new Date(), catalogSize: catalog.restaurants.length } }, { upsert: true });

  log(`Demo seed: ${catalog.restaurants.length} restaurants, ${dishCount} dishes`);
  log(
    `Demo reset: ${removedRestaurants.deletedCount} restaurants, ${removedDishes.deletedCount} dishes, ` +
      `${removedPosts.deletedCount} posts created by demo accounts removed`
  );
  return { restaurants: catalog.restaurants.length, dishes: dishCount };
}

/**
 * Called at server start when DEMO_MODE=true: seeds on first boot and resets the
 * demo once a day (a free Render instance restarts after sleeping, so a boot-time
 * check is enough and needs no scheduler or stored database credentials).
 */
async function ensureDemoData({ now = Date.now(), log = console.log } = {}) {
  const state = await mongoose.connection.collection('demostate').findOne({ _id: STATE_ID });
  const demoReady = await User.exists({ email: DEMO_ACCOUNTS.user.email, isDemo: true });
  const stale = !state || now - new Date(state.seededAt).getTime() > RESEED_AFTER_MS;
  const outdated = state && state.catalogSize !== catalog.restaurants.length;
  if (!demoReady || stale || outdated) {
    return seedDemo({ log });
  }
  return null;
}

module.exports = { seedDemo, ensureDemoData, OWNER_DEMO_RESTAURANTS, RESEED_AFTER_MS };
