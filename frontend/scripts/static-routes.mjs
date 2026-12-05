#!/usr/bin/env node
/**
 * Post-build step for static hosting without rewrite rules (Render static sites).
 *
 * A single-page app needs every URL to serve index.html. Instead of relying on a
 * host rewrite, this writes dist/<route>/index.html for every public route of
 * the catalog (with a route-specific <title> and description for sharing and
 * SEO) and dist/404.html as a fallback for anything else.
 *
 * Usage: vite build && node scripts/static-routes.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, '../dist');
const catalog = JSON.parse(readFileSync(resolve(here, '../../backend/data/demo-catalog.json'), 'utf8'));
const shell = readFileSync(resolve(dist, 'index.html'), 'utf8');

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (v) => (typeof v === 'string' ? v : v?.en || v?.fr || '');

function page(title, description) {
  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escape(description).slice(0, 300)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escape(title)}$2`);
}

const BRAND = 'Flavors of Israel';
const routes = [
  ['restaurants', `Restaurants · ${BRAND}`, 'Restaurants in Israel by city, cuisine, kashrut and budget.'],
  ['dishes', `Dishes · ${BRAND}`, 'Signature Israeli dishes and where to eat them.'],
  ['favorites', `Favorites · ${BRAND}`, 'Your saved restaurants and dishes.'],
  ['about-project', `Case study · ${BRAND}`, 'How Flavors of Israel is built: React, Node.js, Express and MongoDB.'],
  ['login', `Log in · ${BRAND}`, 'Log in or explore the live demo.'],
  ['register', `Create an account · ${BRAND}`, 'Create a Flavors of Israel account.'],
  ['forgot-password', `Password reset · ${BRAND}`, 'Reset your password.'],
  ['user-dashboard', `Your space · ${BRAND}`, 'Your favorites, reservations and restaurants.'],
  ['my-restaurants', `Manage my restaurants · ${BRAND}`, 'Restaurant owner workspace.'],
  ['profile', `Profile · ${BRAND}`, 'Your profile.'],
  ['reservations', `Reservations · ${BRAND}`, 'Your simulated reservations.'],
  ['contact', `Contact · ${BRAND}`, 'Contact.'],
  ['privacy', `Privacy · ${BRAND}`, 'Privacy policy.'],
  ['terms', `Terms · ${BRAND}`, 'Terms of use.'],
  ...catalog.restaurants.map((r) => [`restaurants/${r.slug}`, `${r.name}, ${r.city} · ${BRAND}`, text(r.description)]),
  ...catalog.dishes.map((d) => [`dishes/${d.slug}`, `${text(d.name)} · ${BRAND}`, text(d.description)]),
];

for (const [route, title, description] of routes) {
  const dir = resolve(dist, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'index.html'), page(title, description));
}
writeFileSync(resolve(dist, '404.html'), shell);
console.log(`static-routes: ${routes.length} route shells + 404.html`);
