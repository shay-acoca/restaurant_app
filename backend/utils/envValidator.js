/**
 * Environment variables validator.
 *
 * Runs once at startup. Never prints a secret: API keys and secrets are
 * truncated, and connection strings have their credentials removed
 * (a full MongoDB URI contains the database password).
 */

const ENV_SPEC = {
  MONGODB_URI: { description: 'MongoDB connection string', required: true, kind: 'uri' },
  JWT_SECRET: { description: 'JWT signing secret (32+ characters)', required: true, kind: 'secret' },
  NODE_ENV: { description: 'development | production | test', required: true },
  CLIENT_URL: { description: 'Comma-separated list of allowed frontend origins (CORS)', required: true },
  PORT: { description: 'HTTP port', required: false },
  DEMO_MODE: { description: 'Enables the public demo session endpoint', required: false },
  GOOGLE_PLACES_API_KEY: { description: 'Google Places API key (admin import only)', required: false, kind: 'secret' },
  CLOUDINARY_API_SECRET: { description: 'Cloudinary secret (image uploads)', required: false, kind: 'secret' },
};

const PLACEHOLDER_PATTERN = /(your[_-]|<<|change[_-]?me|example)/i;

function maskSecret(value) {
  if (!value || value.length < 8) return '****';
  return `${value.slice(0, 4)}****`;
}

/** Remove user:password from any URI, keep scheme and host for debugging. */
function maskUri(value) {
  if (!value) return '****';
  return value.replace(/\/\/([^@/]+)@/, '//****:****@').replace(/\?.*$/, '');
}

function displayValue(spec, value) {
  if (spec.kind === 'secret') return maskSecret(value);
  if (spec.kind === 'uri') return maskUri(value);
  return value;
}

/**
 * @param {object} env - defaults to process.env (injectable for tests)
 * @param {{ silent?: boolean }} options
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
function validateEnv(env = process.env, { silent = false } = {}) {
  const errors = [];
  const warnings = [];
  const log = silent ? () => {} : console.log;

  for (const [key, spec] of Object.entries(ENV_SPEC)) {
    const value = env[key];

    if (!value) {
      if (spec.required) errors.push(`${key} is required (${spec.description})`);
      continue;
    }

    log(`  ${key}: ${displayValue(spec, value)}`);

    if (PLACEHOLDER_PATTERN.test(value)) {
      warnings.push(`${key} looks like a placeholder value`);
    }
    if (key === 'JWT_SECRET' && value.length < 32) {
      warnings.push('JWT_SECRET should be at least 32 characters');
    }
    if (key === 'NODE_ENV' && !['development', 'production', 'test'].includes(value)) {
      warnings.push("NODE_ENV should be 'development', 'production' or 'test'");
    }
  }

  if (!silent) {
    warnings.forEach((w) => console.warn(`  warning: ${w}`));
    errors.forEach((e) => console.error(`  error: ${e}`));
  }

  return { valid: errors.length === 0, errors, warnings };
}

module.exports = { validateEnv, maskSecret, maskUri, ENV_SPEC };
