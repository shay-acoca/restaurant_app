// Downloads every Unsplash photo the app already references and stores it in
// the repository as WebP (1200 px and 480 px), so pages no longer depend on
// hot-linked URLs. Unsplash photos are free to use under the Unsplash License
// (https://unsplash.com/license); they are shown as illustrations, never as a
// photo of a specific restaurant.
// Network step: runs in GitHub Actions (.github/workflows/photo-library.yml).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const SRC = 'frontend/src';
const OUT = 'frontend/public/images/library';
mkdirSync(OUT, { recursive: true });

const files = [];
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) walk(p);
  else if (/\.(jsx?|json)$/.test(f)) files.push(p);
});
walk(SRC);
const ids = new Set();
for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/images\.unsplash\.com\/(photo-[0-9a-f-]+)/g)) ids.add(m[1]);

const manifest = [];
for (const id of ids) {
  try {
    const res = await fetch(`https://images.unsplash.com/${id}?w=1600&q=85&fm=jpg`);
    if (!res.ok) { manifest.push({ id, ok: false, status: res.status }); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    await sharp(buf).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`${OUT}/${id}.webp`);
    await sharp(buf).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 70 }).toFile(`${OUT}/${id}-sm.webp`);
    const meta = await sharp(buf).metadata();
    manifest.push({ id, ok: true, width: meta.width, height: meta.height });
  } catch (e) {
    manifest.push({ id, ok: false, error: e.message });
  }
}
writeFileSync('data-pipeline/raw/photo-library.json', JSON.stringify(manifest, null, 1));
console.log(`photos: ${manifest.filter((m) => m.ok).length}/${manifest.length}`);
