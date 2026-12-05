/**
 * Small request helpers shared by controllers.
 */

/** Copy only the listed keys that are present on `source` (mass-assignment guard). */
function pick(source = {}, keys = []) {
  return keys.reduce((out, key) => {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      out[key] = source[key];
    }
    return out;
  }, {});
}

/**
 * Parse ?page & ?limit safely: integers, page >= 1, 1 <= limit <= maxLimit.
 * Unbounded limits let one request load an entire collection.
 */
function parsePagination(query = {}, { defaultLimit = 12, maxLimit = 50 } = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(Math.max(1, rawLimit), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
}

/** Accept only whitelisted sort keys, e.g. "-createdAt". Falls back to the default. */
function parseSort(value, allowed = [], fallback = '-createdAt') {
  if (typeof value !== 'string') return fallback;
  const field = value.replace(/^-/, '');
  return allowed.includes(field) ? value : fallback;
}

/** Read a query param as a plain string (arrays/objects are rejected). */
function queryString(value) {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function paginationMeta(total, { page, limit }) {
  return { total, page, limit, pages: Math.ceil(total / limit) };
}

module.exports = { pick, parsePagination, parseSort, queryString, paginationMeta };
