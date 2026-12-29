import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The oval under the header row of the home page that opens the Interactive Library (owner, 29 Dec 2026).
// Nothing here leaves the test server: the library's address is answered by the test.
const LIBRARY = 'https://books.jurassiclearning.com/';
for (const [path, title, place] of [['/', 'Interactive Library', 'home-header'], ['/vi', 'Thư viện tương tác', 'vi-home-header']] as const) {
  test(`the library oval fits every width and leaves the page in place, ${path}`, async ({ page, baseURL }) => {
    await page.route((url) => url.origin !== new URL(baseURL!).origin || url.pathname.startsWith('/api/'), (route) => route.abort());
    await page.goto(path);
    const oval = page.locator('[data-library-banner]');
    for (const width of [320, 360, 375, 390, 414, 430, 640, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
      await expect(oval).toContainText(title);
      const [box, nav, heading, words] = await Promise.all([oval, page.locator('nav').first(), page.locator('#home-title'), oval.locator('.library-oval-title')].map(async (part) => (await part.boundingBox())!));
      expect(box.height, `${width}px: easy to tap`).toBeGreaterThanOrEqual(44);
      expect(box.height, `${width}px: one line, an oval`).toBeLessThanOrEqual(72);
      expect(box.y, `${width}px: clear of the header row`).toBeGreaterThanOrEqual(nav.y + nav.height);
      expect(box.y + box.height, `${width}px: clear of the title`).toBeLessThanOrEqual(heading.y);
      expect(Math.abs(box.x + box.width / 2 - (await page.evaluate(() => document.documentElement.clientWidth)) / 2), `${width}px: centred`).toBeLessThanOrEqual(1);
      expect(words.x, `${width}px: words inside`).toBeGreaterThan(box.x);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px: nothing sticks out`).toBeLessThanOrEqual(0);
    }
  });

  test(`the library oval opens the library by keyboard and stays still when motion is reduced, ${path}`, async ({ page, baseURL }) => {
    await page.route((url) => url.origin !== new URL(baseURL!).origin || url.pathname.startsWith('/api/'), (route) => (route.request().url().startsWith(LIBRARY)
      ? route.fulfill({ contentType: 'text/html', body: '<title>library</title>' }) : route.abort()));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    const oval = page.locator('[data-library-banner]');
    expect(await oval.evaluate((element) => getComputedStyle(element, '::before').animationName)).toBe('none');
    const found = await new AxeBuilder({ page }).include('[data-library-banner]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(found.violations.map((item) => item.id)).toEqual([]);
    await page.locator('nav button[aria-controls="root-mobile-nav"]').focus();
    for (let i = 0; i < 6 && !(await oval.evaluate((element) => element === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(oval, 'the next stop after the header').toBeFocused();
    expect(await oval.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid');
    await page.keyboard.press('Enter');
    await page.waitForURL(`${LIBRARY}?utm_source=jurassiclearning&utm_medium=internal&utm_content=${place}`);
  });
}
