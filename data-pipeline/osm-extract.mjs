// Extracts real restaurants (and cafés for the evening planner) from
// OpenStreetMap through the Overpass API, then checks each candidate's
// official website and looks up a freely licensed photo on Wikimedia Commons
// when the OSM entry links to Wikidata.
//
// Network step: runs in GitHub Actions (.github/workflows/osm-extract.yml).
// Output: data-pipeline/raw/osm-<date>.json, consumed offline by build-catalog.mjs.
//
// Data © OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CITIES } from './cities.mjs';

const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const UA = 'FlavorsOfIsrael-portfolio/3.0 (https://github.com/shay-acoca/restaurant_app)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const today = new Date().toISOString().slice(0, 10);

async function overpass(query) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const url = OVERPASS[attempt % OVERPASS.length];
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
        body: new URLSearchParams({ data: query }),
      });
      const text = await res.text();
      if (res.ok && text.trimStart().startsWith('{')) return JSON.parse(text).elements;
      console.log(`overpass ${res.status} on ${url}, retrying`);
    } catch (e) {
      console.log(`overpass error ${e.message}, retrying`);
    }
    await sleep(10000 + 5000 * attempt);
  }
  throw new Error('Overpass unavailable');
}

function cityQuery({ bbox }) {
  const b = bbox.join(',');
  return `[out:json][timeout:120];
(
  nwr["amenity"="restaurant"]["name"](${b});
  nwr["amenity"="fast_food"]["name"]["cuisine"~"falafel|shawarma|hummus|sabich|kebab|middle_eastern|israeli|bagel|burek",i](${b});
  nwr["amenity"~"^(cafe|ice_cream)$"]["name"]["opening_hours"](${b});
);
out center tags;`;
}

// Official website check: does it answer, and where does it land?
async function checkUrl(url) {
  if (!url) return null;
  const target = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  for (const method of ['HEAD', 'GET']) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(target, { method, redirect: 'follow', signal: ctrl.signal, headers: { 'User-Agent': UA } });
      clearTimeout(t);
      if (res.status < 400 || method === 'GET') return { url: target, status: res.status, finalUrl: res.url, checked: today };
    } catch (e) {
      if (method === 'GET') return { url: target, status: 0, error: e.name, checked: today };
    }
  }
  return null;
}

// Wikidata P18 → Wikimedia Commons file with its licence and author.
async function commonsPhoto(qid) {
  try {
    const entity = await (await fetch(`https://www.wikidata.org/wiki/Special:EntityData/${qid}.json`, { headers: { 'User-Agent': UA } })).json();
    const file = entity.entities?.[qid]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    if (!file) return null;
    const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&titles=${encodeURIComponent(`File:${file}`)}`;
    const data = await (await fetch(api, { headers: { 'User-Agent': UA } })).json();
    const info = Object.values(data.query.pages)[0]?.imageinfo?.[0];
    if (!info) return null;
    const meta = info.extmetadata || {};
    const strip = (s) => String(s || '').replace(/<[^>]+>/g, '').trim();
    return {
      file,
      thumb: info.thumburl,
      page: info.descriptionurl,
      license: strip(meta.LicenseShortName?.value),
      licenseUrl: strip(meta.LicenseUrl?.value),
      artist: strip(meta.Artist?.value),
    };
  } catch {
    return null;
  }
}

// Each city is cached as soon as it is fetched, so a rerun after an Overpass
// outage only asks for the cities still missing.
const cacheDir = 'data-pipeline/raw/cities';
mkdirSync(cacheDir, { recursive: true });
const out = { source: 'OpenStreetMap contributors (ODbL 1.0) via Overpass API', extracted: today, cities: {} };
for (const city of CITIES) {
  const cached = `${cacheDir}/${city.key}.json`;
  if (existsSync(cached)) {
    out.cities[city.key] = JSON.parse(readFileSync(cached, 'utf8'));
    console.log(`${city.key}: ${out.cities[city.key].length} places (cached)`);
    continue;
  }
  const elements = await overpass(cityQuery(city));
  const places = elements.map((e) => ({
    osm: `${e.type}/${e.id}`,
    lat: e.lat ?? e.center?.lat,
    lon: e.lon ?? e.center?.lon,
    tags: e.tags,
  }));
  console.log(`${city.key}: ${places.length} places`);
  writeFileSync(cached, JSON.stringify(places));
  out.cities[city.key] = places;
  await sleep(8000);
}

// Check websites and photos only for places worth considering (name + a way to reach them).
const candidates = Object.values(out.cities).flat().filter((p) =>
  p.tags.website || p.tags['contact:website'] || p.tags.phone || p.tags['contact:phone'] || p.tags.wikidata);
console.log(`checking ${candidates.length} candidates`);
let i = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (i < candidates.length) {
    const p = candidates[i++];
    p.websiteCheck = await checkUrl(p.tags.website || p.tags['contact:website']);
    if (p.tags.wikidata) p.photo = await commonsPhoto(p.tags.wikidata);
  }
}));

mkdirSync('data-pipeline/raw', { recursive: true });
writeFileSync(`data-pipeline/raw/osm-${today}.json`, JSON.stringify(out));
console.log('done', Object.entries(out.cities).map(([k, v]) => `${k}=${v.length}`).join(' '));
