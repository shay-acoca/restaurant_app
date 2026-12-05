#!/usr/bin/env node
/**
 * Capture README screenshots (desktop 1440x900 and mobile 390x844) into
 * docs/screenshots/. Run against a build with real network access so photos load:
 *
 *   npm --prefix frontend run build
 *   npx --prefix frontend vite preview --port 4173 &
 *   SCREENSHOT_URL=http://localhost:4173 npm run screenshots
 *
 * SCREENSHOT_URL can also point to the deployed site. PW_CHANNEL=chrome uses
 * an installed Google Chrome.
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const base = process.env.SCREENSHOT_URL || 'http://localhost:4173';
const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../docs/screenshots');
mkdirSync(outDir, { recursive: true });

const shots = [
  ['home', '/'],
  ['restaurants', '/restaurants?city=Jerusalem'],
  ['restaurant', '/restaurants/machneyuda-jerusalem'],
  ['dish', '/dishes/hummus-abu-hassan'],
  ['login-demo', '/login'],
  ['home-hebrew', '/?lng=he'],
];
const viewports = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
for (const [device, viewport] of Object.entries(viewports)) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: device === 'mobile' ? 2 : 1 });
  for (const [name, path] of shots) {
    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const file = `${outDir}/${name}-${device}.png`;
    await page.screenshot({ path: file });
    console.log('saved', file);
  }
  await page.close();
}
await browser.close();
