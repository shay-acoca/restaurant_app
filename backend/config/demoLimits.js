/**
 * Guards for the shared demo accounts. Demo visitors may create their own
 * content (removed at the next reset) but cannot alter the public catalog.
 */
const DEMO_LIMITS = {
  restaurants: 5, // own submissions per demo owner
  dishes: 20, // dishes across those submissions
};

const READ_ONLY_MESSAGE =
  'Catalog content is read-only in the demo. Create your own restaurant to try editing.';

const isDemoCatalogEdit = (user, doc) => !!(user && user.isDemo && doc && doc.isDemoData);

module.exports = { DEMO_LIMITS, READ_ONLY_MESSAGE, isDemoCatalogEdit };
