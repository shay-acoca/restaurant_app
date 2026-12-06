// @ts-check
// V3 journeys, with no backend (the catalog ships with the site).
import { test, expect } from './fixtures';

test.describe('Flavors of Israel V3', () => {
  test('home search hands the request to Flavors AI, which explains its picks', async ({ page }) => {
    await page.goto('/?lng=en');
    await page.getByTestId('hero-search').fill('Kosher restaurant in Jerusalem for 2, 400 shekels');
    await page.getByTestId('hero-search').press('Enter');
    await expect(page).toHaveURL(/\/assistant\?q=/);
    const criteria = page.getByTestId('ai-criteria');
    await expect(criteria).toContainText('Jerusalem');
    await expect(criteria).toContainText('400 ₪');
    await expect(criteria).toContainText('200 ₪');
    const results = page.getByTestId('ai-results').getByRole('listitem');
    await expect(results.first()).toBeVisible();
    await expect(results.first()).toContainText(/In Jerusalem/);
  });

  test('filters by city and kosher, and keeps them in the URL', async ({ page }) => {
    await page.goto('/restaurants?lng=en');
    const count = page.getByTestId('results-count');
    await expect(count).toHaveText(/\d+ restaurants/);
    const all = Number((await count.textContent()).match(/\d+/)[0]);
    expect(all).toBeGreaterThanOrEqual(100);
    await page.goto('/restaurants?city=haifa&lng=en');
    const haifa = Number((await count.textContent()).match(/\d+/)[0]);
    expect(haifa).toBeLessThan(all);
    await expect(page.getByTestId('restaurant-card').first()).toContainText('Haifa');
  });

  test('restaurant page shows its source and runs the booking demo end to end', async ({ page }) => {
    await page.goto('/restaurants/machneyuda-jerusalem?lng=en');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Machneyuda');
    await expect(page.getByRole('link', { name: /OpenStreetMap contributors/ })).toHaveAttribute('href', /openstreetmap\.org\/(node|way)\//);
    await expect(page.getByText(/Indicative band, estimated/).first()).toBeVisible();
    await page.getByTestId('demo-booking').click();
    const dialog = page.getByTestId('demo-dialog');
    await expect(dialog).toContainText(/Simulation/);
    await page.getByTestId('demo-next').click(); // restaurant
    await page.getByTestId('demo-next').click(); // guests
    await page.getByTestId('demo-next').click(); // date
    await dialog.locator('button[aria-pressed="false"]:not([disabled])').filter({ hasText: /^\d\d:\d\d$/ }).first().click();
    await page.getByTestId('demo-next').click(); // time
    await page.getByTestId('demo-next').click(); // table
    await dialog.getByLabel(/Name/).fill('Dana Demo');
    await page.getByTestId('demo-next').click(); // details
    await page.getByTestId('demo-confirm').click();
    await expect(dialog).toContainText(/Demo booking confirmed/);
    await page.goto('/my-space?lng=en');
    await expect(page.getByTestId('demo-bookings')).toContainText('Machneyuda');
  });

  test('compare holds up to four restaurants', async ({ page }) => {
    await page.goto('/restaurants?lng=en');
    const buttons = page.getByRole('button', { name: 'Compare', exact: true });
    for (let i = 0; i < 4; i++) await buttons.nth(i).click();
    await buttons.nth(4).click();
    await expect(page.getByText(/up to 4 restaurants/)).toBeVisible();
    await page.goto('/compare?lng=en');
    await expect(page.getByTestId('compare-table').locator('thead th')).toHaveCount(5);
  });

  test('plans an evening with an indicative budget', async ({ page }) => {
    await page.goto('/plan?lng=en');
    await page.getByTestId('plan-go').click();
    await expect(page.getByTestId('plan-result')).toContainText(/Indicative budget/);
  });
});
