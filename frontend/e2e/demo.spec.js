// @ts-check
import { test, expect } from './fixtures';

test.describe('Explore live demo', () => {
  test('starts a labelled offline demo session when the API is asleep', async ({
    page,
    isMobile,
  }) => {
    // V3 home has no demo-account button: the launcher lives in the navbar (desktop) and on /login.
    await page.goto(isMobile ? '/login' : '/');
    await page
      .getByRole('button', { name: /explore live demo/i })
      .last()
      .click();

    await expect(page).toHaveURL(/\/user-dashboard\?demo=offline/);
    if (!isMobile) {
      await expect(page.getByRole('banner').getByText(/offline demo/i)).toBeVisible();
    }
    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('auth-storage') || '{}')
    );
    expect(stored.state.user.isDemo).toBe(true);
    expect(stored.state.user.isAdmin).toBe(false);
  });

  test('owner workspace explains that management needs the live API when offline', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /restaurant owner/i }).click();
    await expect(page).toHaveURL(/\/user-dashboard/);
    await page.goto('/my-restaurants');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/manage my restaurants/i);
    await expect(page.getByRole('main').getByRole('note').first()).toContainText(/live API/i);
    await expect(page.getByRole('button', { name: /restart the live demo/i })).toBeVisible();
  });

  test('login never succeeds with made-up credentials when the API is down', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('random@example.com');
    await page
      .getByLabel(/password/i)
      .first()
      .fill('whatever123');
    await page.getByRole('button', { name: /^login/i }).click();
    await expect(page).toHaveURL(/\/login/);
    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('auth-storage') || '{}')
    );
    expect(stored.state?.isAuthenticated ?? false).toBe(false);
  });
});
