// @ts-check
import { test, expect } from './fixtures';

const WIDTHS = [375, 390, 768, 1024, 1440, 1920];
const ROUTES = [
  '/',
  '/restaurants',
  '/restaurants/machneyuda-jerusalem',
  '/assistant?q=sushi%20tel%20aviv',
  '/plan',
  '/compare',
  '/login',
  '/favorites',
];

/**
 * body has overflow-x: hidden, so document.scrollWidth cannot reveal content
 * that is cut off. Instead, look for visible elements that end past the
 * viewport and are not inside a clipping or horizontally scrollable container.
 */
const findOverflow = () => {
  const vw = document.documentElement.clientWidth;
  const TEXT_OR_CONTROL = 'H1,H2,H3,H4,P,A,BUTTON,INPUT,SELECT,LABEL,FORM,LI,SPAN';
  // Content inside an intentionally scrollable rail (overflow-x: auto/scroll) is fine.
  const inScroller = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === 'auto' || ox === 'scroll') return true;
    }
    return false;
  };
  // Decorative layers (images, aria-hidden compositions) may bleed off-screen.
  const decorative = (el) => !el.matches(TEXT_OR_CONTROL) || !!el.closest('[aria-hidden="true"]');
  return [...document.querySelectorAll('main *, header *, footer *')]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.width > 0 &&
        r.height > 0 &&
        (r.right > vw + 1 || r.left < -1) &&
        !decorative(el) &&
        !inScroller(el)
      );
    })
    .slice(0, 5)
    .map((el) => `${el.tagName}.${String(el.className).slice(0, 60)}`);
};

test.describe('Responsive layout', () => {
  test.skip(({ isMobile }) => isMobile, 'widths are set explicitly in the desktop project');

  for (const width of WIDTHS) {
    test(`nothing is cut off at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ROUTES) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        const offenders = await page.evaluate(findOverflow);
        expect(offenders, `${route} at ${width}px`).toEqual([]);
      }
    });
  }

  test('Hebrew switches the document to RTL', async ({ page }) => {
    await page.goto('/?lng=he');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });
});
