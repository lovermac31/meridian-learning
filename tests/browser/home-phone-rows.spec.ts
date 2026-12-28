import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Design review DR-9 (28 Dec 2026): on phones two long parts of the home page wait behind one row each: the worked example
// of Read, Think, Explain, and what a family can expect from Mr. Jay. Nothing is lost: the words stay in the page, from 768px
// both parts are simply open, and without scripts they are open on a phone too.
const PARTS = ['method-read method-think method-explain', 'jay-expect'];
const own = (origin: string) => (address: string) => {
  const url = new URL(address);
  return url.origin === new URL(origin).origin && !/^\/(api|go)\//.test(url.pathname);
};

/** Both rows are out of sight and every part is open. */
async function open(page: Page) {
  for (const ids of PARTS) {
    await expect(page.locator(`#${ids.split(' ')[0]}`)).toBeVisible();
    for (const id of ids.split(' ')) await expect(page.locator(`#${id}`)).toBeVisible();
    await expect(page.locator(`button[aria-controls="${ids}"]`)).toBeHidden();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

for (const path of ['/', '/vi']) {
  test(`phone rows of the home page open and close by keyboard and keep the focus, ${path}`, async ({ page, baseURL }) => {
    await page.route('**/*', (route) => (own(baseURL!)(route.request().url()) ? route.continue() : route.abort()));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expect(page.locator('#free-sample-pack button[type="submit"]')).toBeEnabled(); // the page is ready for keys
    for (const ids of PARTS) {
      const row = page.locator(`button[aria-controls="${ids}"]`);
      const parts = ids.split(' ').map((id) => page.locator(`#${id}`));
      await expect(row).toBeVisible();
      expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      for (const [key, state] of [['', 'false'], ['Enter', 'true'], ['Space', 'false'], ['Enter', 'true']]) {
        if (key) {
          await row.focus();
          await page.keyboard.press(key);
          await expect(row).toBeFocused();
        }
        await expect(row).toHaveAttribute('aria-expanded', state);
        for (const part of parts) {
          await expect(part).toBeVisible({ visible: state === 'true' });
          expect((await part.textContent())!.length, 'the words stay in the page').toBeGreaterThan(80);
        }
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const found = await new AxeBuilder({ page }).include('section[aria-labelledby="lesson-heading"]').include('#meet-mr-jay').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });

  test(`from 768px, and on a phone without scripts, both parts are simply open, ${path}`, async ({ page, browser, baseURL }) => {
    await page.route('**/*', (route) => (own(baseURL!)(route.request().url()) ? route.continue() : route.abort()));
    for (const width of [1280, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await open(page);
    }
    // The page's own HTML, as the built site sends it, in a phone browser that runs no scripts.
    const html = await page.content();
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
    const quiet = await context.newPage();
    await quiet.route('**/*', (route) => (route.request().resourceType() === 'document' ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }) : own(baseURL!)(route.request().url()) ? route.continue() : route.abort()));
    await quiet.goto(path);
    await open(quiet);
    await context.close();
  });
}
