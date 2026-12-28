import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { samplePackContent } from '../../src/i18n/content/samplePack';

// Design review AC-8 (28 Dec 2026): a refused send marks the wrong box, says why right under it and puts the reader there;
// a send that the server does not take puts the reader at its message. The form's own address is answered here, by hand:
// nothing is ever sent.
test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== new URL(baseURL!).origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/go/')) return route.abort();
    return route.fallback();
  });
});

for (const [path, locale] of [['/', 'en'], ['/vi', 'vi'], ['/products', 'en'], ['/vi/products', 'vi']] as const) for (const width of [390, 1280]) {
  test(`free sample pack form: the first wrong box gets the reader, ${path} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    let answer = 500;
    const sent: { phone: string; email: string; consent: boolean }[] = [];
    await page.route('**/api/sample-pack', (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({ status: answer, json: answer === 200 ? { ok: true } : { error: 'internal_secret_do_not_show' } });
    });
    await page.goto(path);
    const copy = samplePackContent[locale];
    const form = page.locator('#free-sample-pack form');
    const phone = form.locator('#free-sample-pack-phone');
    const email = form.locator('input[name="email"]');
    const consent = form.locator('input[name="consent"]');
    const send = form.locator('button[type="submit"]');
    const wrong = form.locator('[aria-invalid="true"]');
    // The reason stands right under its box, is tied to it, and is the only one.
    const refused = async (box: typeof phone, reason: string, marked: number) => {
      await expect(box).toBeFocused();
      await expect(box).toBeInViewport();
      await expect(box).toHaveAttribute('aria-invalid', 'true');
      await expect(wrong).toHaveCount(marked);
      await expect(box).toHaveAccessibleDescription(reason);
      await expect(form.getByRole('alert')).toHaveText(reason);
      // Both places in one reading, because the page is still gliding to the box. For the tick its whole line counts.
      const gap = await box.evaluate((node) => node.closest('form')!.querySelector('[role="alert"]')!.getBoundingClientRect().top - (node.closest('label') ?? node).getBoundingClientRect().bottom);
      expect(gap, 'the reason is right under its box').toBeLessThan(16);
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const found = await new AxeBuilder({ page }).include('#free-sample-pack').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    };
    await expect(send).toBeEnabled();
    await expect(wrong).toHaveCount(0);

    await send.click();
    await refused(phone, copy.errors.contact, 2); // a number OR an email: both boxes are marked, the first one has the reader
    await phone.fill('123');
    await expect(wrong).toHaveCount(0);
    await send.click();
    await refused(phone, copy.errors.phone, 1);
    await phone.fill('');
    await email.fill('parent');
    await send.click();
    await refused(email, copy.errors.email, 1);
    await email.fill('parent@example.test');
    await send.click();
    await refused(consent, copy.errors.consent, 1);
    await consent.check();
    await expect(form.getByRole('alert')).toHaveCount(0);
    expect(sent, 'nothing leaves the page before every box is right').toEqual([]);

    await send.click();
    const failed = form.getByRole('alert');
    await expect(failed).toHaveText(copy.errors.failed);
    await expect(failed).toBeFocused();
    await expect(failed).toBeInViewport();
    await expect(wrong).toHaveCount(0);
    await expect(email, 'what was typed stays').toHaveValue('parent@example.test');

    answer = 200;
    await send.click();
    const thanks = page.locator('#free-sample-pack [role="status"]');
    await expect(thanks).toContainText(copy.thanks.heading);
    await expect(thanks).toBeFocused();
    await expect(thanks.getByText(copy.thanks.heading)).toBeInViewport();
    expect(sent).toHaveLength(2);
    for (const body of sent) expect(body).toMatchObject({ phone: '', email: 'parent@example.test', consent: true });
  });
}
