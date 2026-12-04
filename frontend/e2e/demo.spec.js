// @ts-check
import { test, expect } from './fixtures';

test.describe('Explore live demo', () => {
  test('starts a labelled offline demo session when the API is asleep', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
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
