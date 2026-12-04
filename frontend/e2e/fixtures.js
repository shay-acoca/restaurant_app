import { test as base, expect } from '@playwright/test';

// 1x1 PNG used in place of remote photos (Unsplash) so tests are deterministic offline.
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/images\.unsplash\.com|pravatar\.cc|ui-avatars\.com/, (route) =>
      route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL })
    );
    await page.route(/fonts\.(googleapis|gstatic)\.com|openstreetmap\.org/, (route) =>
      route.abort()
    );
    // No backend in these tests: the API is unreachable, as on a cold start.
    await page.route('**/api/**', (route) => route.abort('connectionrefused'));
    await use(page);
  },
});

export { expect };
