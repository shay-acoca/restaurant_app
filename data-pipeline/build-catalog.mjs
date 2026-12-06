// Builds the V3 catalog from the OpenStreetMap extract, offline and
// deterministically. Nothing here is invented: every field comes from OSM tags
// or from the website check. A field OSM does not have stays null, and the
// entry's `missing` list says so. Two fields are derived and marked as such:
//   - priceTier: an indicative budget band inferred from the kind of place;
//   - description: a factual sentence assembled from the verified fields.
//
// Usage: node data-pipeline/build-catalog.mjs data-pipeline/raw/osm-<date>.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { CITIES } from './cities.mjs';
import { CUISINES, cuisineKey } from './cuisines.mjs';
import { parseOpeningHours } from './opening-hours.mjs';
import { describe } from './describe.mjs';
import { pickIllustration } from './illustrations.mjs';

const input = process.argv[2];
const raw = JSON.parse(readFileSync(input, 'utf8'));
const retrieved = raw.extracted;

const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const yes = (v) => v === 'yes' || v === 'only' || v === 'designated';
const tri = (v) => (v == null ? null : yes(v) ? true : v === 'no' ? false : null);
const hasLatin = (s) => /[a-z]/i.test(s || '');

// Known names from the V2 catalog: real places, kept when OSM has them.
const V2_NAMES = ['machneyuda', 'abu hassan', 'ocd', 'habasta', 'claro', 'mashya', 'port said', 'hakosem', 'dr shakshuka',
  'mona', 'eucalyptus', 'azura', 'herbert samuel', 'shila', 'taizu', 'popina', 'onza', 'miznon', 'mizlala', 'pua',
  'sabich frishman', 'manta ray', 'the eucalyptus', 'chakra', 'anna', 'adom', 'pasta basta', 'hamotzi', 'hummus ben sira',
  'lina', 'shaul', 'fattoush', 'hanamal 24', 'douzan', 'ein el wadi', 'abu shaker'];

function kosher(tags) {
  const v = tags['diet:kosher'] ?? tags.kosher;
  if (v == null) return { status: 'unknown', certification: null };
  return {
    status: v === 'only' || v === 'yes' ? 'kosher' : v === 'no' ? 'not-kosher' : 'unknown',
    certification: tags['diet:kosher:certification'] || tags['kosher:certification'] || null,
  };
}

// Indicative budget band per person (₪), from the kind of place only.
const TIERS = [
  { level: 1, key: 'street', range: [0, 50] },
  { level: 2, key: 'budget', range: [50, 100] },
  { level: 3, key: 'classic', range: [100, 180] },
  { level: 4, key: 'premium', range: [180, 300] },
  { level: 5, key: 'gastronomic', range: [300, 500] },
];
function priceTier(amenity, cuisines) {
  let level = 3;
  let basis = 'restaurant';
  if (amenity === 'fast_food') { level = 1; basis = 'fast_food'; }
  else if (amenity === 'cafe' || amenity === 'ice_cream') { level = 2; basis = amenity; }
  else if (cuisines.some((c) => ['street-food', 'burger', 'pizza', 'sandwich', 'bakery'].includes(c))) { level = 2; basis = 'cuisine'; }
  else if (cuisines.some((c) => ['fine-dining'].includes(c))) { level = 5; basis = 'cuisine'; }
  else if (cuisines.some((c) => ['steak', 'seafood', 'french'].includes(c))) { level = 4; basis = 'cuisine'; }
  return { ...TIERS[level - 1], estimated: true, basis };
}

function score(p) {
  const t = p.tags;
  let s = 0;
  if (p.websiteCheck?.status && p.websiteCheck.status < 400) s += 4;
  else if (t.website || t['contact:website']) s += 1;
  if (t.phone || t['contact:phone']) s += 2;
  if (t.opening_hours) s += 2;
  if (t['addr:street'] && t['addr:housenumber']) s += 2;
  if (t.cuisine) s += 1.5;
  if (t['name:en'] || hasLatin(t.name)) s += 1;
  if (t['name:he']) s += 0.5;
  if (t['diet:kosher'] || t.kosher) s += 1;
  if (t.outdoor_seating || t.wheelchair) s += 0.5;
  if (p.photo?.thumb) s += 2;
  if (V2_NAMES.includes((t['name:en'] || t.name).toLowerCase())) s += 3;
  if (t.brand || t['brand:wikidata']) s -= 4; // chains add little to a discovery guide
  if (t['disused:amenity'] || t.opening_hours === 'closed') s -= 10;
  return s;
}

function toRestaurant(p, city) {
  const t = p.tags;
  const amenity = t.amenity;
  const cuisines = [...new Set(String(t.cuisine || '').split(/[;,]/).map((c) => cuisineKey(c.trim(), amenity)).filter(Boolean))];
  if (!cuisines.length && amenity === 'fast_food') cuisines.push('street-food');
  const nameEn = t['name:en'] || (hasLatin(t.name) ? t.name : null);
  const name = nameEn || t.name;
  const website = p.websiteCheck?.status && p.websiteCheck.status < 400 ? (p.websiteCheck.finalUrl || p.websiteCheck.url) : null;
  const street = t['addr:street'] ? `${t['addr:street']}${t['addr:housenumber'] ? ` ${t['addr:housenumber']}` : ''}` : null;
  const hours = parseOpeningHours(t.opening_hours);
  const k = kosher(t);
  const r = {
    id: `${slugify(name) || 'place'}-${city.key}`,
    name,
    names: { local: t.name, he: t['name:he'] || (!hasLatin(t.name) ? t.name : null), en: nameEn, ru: t['name:ru'] || null },
    type: amenity,
    city: city.key,
    district: t['addr:suburb'] || t['addr:neighbourhood'] || t['addr:quarter'] || null,
    address: { street, postcode: t['addr:postcode'] || null, city: t['addr:city'] || city.name.en },
    coordinates: { lat: Number(p.lat.toFixed(6)), lon: Number(p.lon.toFixed(6)) },
    phone: t.phone || t['contact:phone'] || null,
    website,
    websiteDeclared: t.website || t['contact:website'] || null,
    reservationUrl: t['reservation:website'] || t['contact:reservation'] || null,
    email: null, // not published: no need to collect it
    cuisines,
    cuisineTags: t.cuisine || null,
    kosher: k.status,
    kosherCertification: k.certification,
    vegetarian: tri(t['diet:vegetarian']),
    vegan: tri(t['diet:vegan']),
    wheelchair: t.wheelchair === 'yes' ? true : t.wheelchair === 'no' ? false : t.wheelchair === 'limited' ? 'limited' : null,
    outdoorSeating: tri(t.outdoor_seating),
    takeaway: tri(t.takeaway),
    delivery: tri(t.delivery),
    airConditioning: tri(t.air_conditioning),
    openingHours: t.opening_hours ? { raw: t.opening_hours, days: hours } : null,
    priceTier: priceTier(amenity, cuisines),
    photo: p.photo?.thumb
      ? { kind: 'commons', src: p.photo.thumb, credit: p.photo.artist, license: p.photo.license, licenseUrl: p.photo.licenseUrl, page: p.photo.page }
      : { kind: 'illustration', ...pickIllustration(cuisines, `${city.key}-${t.name}`) },
    sources: [
      { name: 'OpenStreetMap', url: `https://www.openstreetmap.org/${p.osm}`, license: 'ODbL 1.0', retrieved },
      ...(p.websiteCheck ? [{ name: 'Official website', url: p.websiteCheck.url, status: p.websiteCheck.status, checked: p.websiteCheck.checked }] : []),
    ],
    lastVerified: retrieved,
  };
  r.description = describe(r, city);
  r.missing = ['phone', 'website', 'openingHours', 'district', 'reservationUrl'].filter((f) => !r[f])
    .concat(r.address.street ? [] : ['address'])
    .concat(r.kosher === 'unknown' ? ['kosher'] : [])
    .concat(r.cuisines.length ? [] : ['cuisine']);
  return r;
}

// Pick per city: best scores first, while spreading the cuisines.
function pick(places, n) {
  const sorted = [...places].sort((a, b) => b.score - a.score);
  const chosen = [];
  const perCuisine = {};
  for (const p of sorted) {
    if (chosen.length >= n) break;
    const c = String(p.tags.cuisine || p.tags.amenity).split(';')[0];
    if ((perCuisine[c] || 0) >= Math.max(3, Math.ceil(n / 5))) continue;
    perCuisine[c] = (perCuisine[c] || 0) + 1;
    chosen.push(p);
  }
  for (const p of sorted) if (chosen.length < n && !chosen.includes(p)) chosen.push(p);
  return chosen;
}

const restaurants = [];
const afterDinner = [];
const report = { retrieved, cities: {} };
for (const city of CITIES) {
  const places = (raw.cities[city.key] || []).filter((p) => p.lat && p.tags?.name).map((p) => ({ ...p, score: score(p) }));
  const eat = places.filter((p) => ['restaurant', 'fast_food'].includes(p.tags.amenity) && p.score >= 5);
  const seen = new Set();
  const unique = eat.filter((p) => { const k = (p.tags['name:en'] || p.tags.name).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  const chosen = pick(unique, city.target).map((p) => toRestaurant(p, city));
  restaurants.push(...chosen);
  const cafes = places.filter((p) => ['cafe', 'ice_cream'].includes(p.tags.amenity) && p.score >= 5);
  afterDinner.push(...pick(cafes, 6).map((p) => toRestaurant(p, city)));
  report.cities[city.key] = { osmPlaces: places.length, eligible: unique.length, selected: chosen.length, target: city.target, cafes: Math.min(6, cafes.length) };
}

// Unique ids across the catalog.
const ids = new Set();
for (const r of [...restaurants, ...afterDinner]) {
  let id = r.id; let n = 2;
  while (ids.has(id)) id = `${r.id}-${n++}`;
  r.id = id; ids.add(id);
}

mkdirSync('frontend/src/data/v3', { recursive: true });
const catalog = {
  version: 3,
  generated: retrieved,
  attribution: '© OpenStreetMap contributors, ODbL 1.0',
  cities: CITIES.map(({ key, name, bbox }) => ({ key, name, center: [(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2] })),
  cuisines: CUISINES,
  priceTiers: TIERS,
  restaurants,
  afterDinner,
};
writeFileSync('frontend/src/data/v3/catalog.json', JSON.stringify(catalog));
report.total = restaurants.length;
report.afterDinner = afterDinner.length;
writeFileSync('data-pipeline/catalog-report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
