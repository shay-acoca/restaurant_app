/**
 * NoSQL-injection guard applied to every request.
 *
 * Removes keys that start with "$" or contain "." from req.body and
 * req.params, at any depth, so a payload like { "email": { "$ne": null } }
 * can never reach a Mongoose filter. Query strings are parsed with Express's
 * "simple" parser (see app.js), which cannot build nested objects at all.
 *
 * Server-built queries ({ $in: [...] }, { $gt: Date.now() }) are untouched.
 * (A global mongoose.set('sanitizeFilter', true) was tried first: it also
 * neutralised those legitimate operators and broke password reset, the
 * business dashboard and the demo reset.)
 */
const FORBIDDEN_KEY = /^\$|\./;

function strip(value, depth = 0) {
  if (depth > 20 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => strip(v, depth + 1));
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEY.test(key)) delete value[key];
    else value[key] = strip(value[key], depth + 1);
  }
  return value;
}

const sanitizeInput = (req, res, next) => {
  if (req.body) strip(req.body);
  if (req.params) strip(req.params);
  next();
};

module.exports = { sanitizeInput, strip };
