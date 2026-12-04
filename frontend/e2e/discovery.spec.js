// @ts-check
import { test, expect } from './fixtures';

test.describe('Discovery (offline catalog)', () => {
  test('landing page search opens filtered restaurants', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Carmel');

    const search = page.getByRole('searchbox').first();
    await search.fill('hummus');
    await search.press('Enter');

    await expect(page).toHaveURL(/\/restaurants\?search=hummus/);
    await expect(page.locator('article').first()).toBeVisible();
  });

  test('city filter is driven by the URL and can be cleared', async ({ page }) => {
    await page.goto('/restaurants?city=Jerusalem');
    const counter = page.getByText(/^\d+ restaurants?$/);
    await expect(page.locator('article').first()).toContainText('Jerusalem');
    const filtered = await counter.textContent();

    await page
      .getByRole('button', { name: /clear filters/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/restaurants$/);
    await expect(counter).not.toHaveText(filtered || '');
  });

  test('restaurant and dish pages resolve by slug, including legacy ids', async ({ page }) => {
    await page.goto('/restaurants/machneyuda-jerusalem');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Machneyuda');

    await page.goto('/dishes/hummus-abu-hassan');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Hummus');

    // Old links used internal ids (rest_001); they still resolve.
    await page.goto('/restaurants/rest_001');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('OCD');
  });

  test('favorites persist across pages and reloads without an account', async ({ page }) => {
    await page.goto('/restaurants?city=Haifa');
    const first = page.locator('article').first();
    const name = (await first.getByRole('heading').textContent())?.trim() || '';
    await first.getByRole('button', { name: /save to favorites/i }).click();

    await page.goto('/favorites');
    await expect(page.getByRole('heading', { name })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name })).toBeVisible();
  });

  test('demo data is disclosed', async ({ page }) => {
    await page.goto('/restaurants');
    await expect(page.getByRole('note').first()).toContainText(/demo data/i);
  });
});
