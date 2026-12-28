import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { paymentAmount } from '../../src/config/payment';
import { STORY_CLUB_ENROLMENT_OPEN, STORY_CLUB_WAITING, storyClubPriceAt } from '../../src/config/storyClubOffer';
import { PRODUCTS } from '../../src/i18n/content/products';
import { expectedInLocale } from '../helpers/starters-locale';
import { shopFacts } from '../../src/lib/shopCatalogue';

// Synthetic form responses below override this guard; every other API or
// third-party request is blocked, even if a local backend happens to be running.
test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== new URL(baseURL!).origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/go/')) return route.abort();
    return route.fallback();
  });
});

async function checkAccessibility(page: import('@playwright/test').Page) {
  await expect(page.locator('h1')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const result = await new AxeBuilder({ page }).withRules(['color-contrast', 'label', 'image-alt', 'button-name', 'link-name', 'select-name']).analyze();
  expect(result.violations).toEqual([]);
}


test('products keep named controls, labelled sample forms and a contained mobile sample dialog', async ({ page }) => {
  test.setTimeout(90_000); // four viewport/locale passes with accessibility scans; the 30 s default is too tight on the CI runner (3 Nov 2026)
  for (const locale of ['en', 'vi']) for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(locale === 'vi' ? '/vi/products' : '/products');
    const shown = PRODUCTS.filter((p) => p.live && p.section !== 'ielts' && expectedInLocale(p.id, locale as 'en' | 'vi'));
    const forTeachers = shown.filter((p) => shopFacts(p.id).audiences.includes('teachers')).length;
    const teachers = page.locator('[data-shop-filter="for"] [data-value="teachers"]');
    await expect(teachers).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-products-count]')).toHaveAttribute('data-products-count', String(shown.length));
    await expect(page.locator('.products-page li[id]')).toHaveCount(PRODUCTS.filter((p) => p.live && p.section !== 'ielts' && expectedInLocale(p.id, locale as 'en' | 'vi')).length); // one card per live non-IELTS product, read from the data (37 on 17 Nov 2026 with Thinking Expeditions Level 1, #355). 16 Nov 2026: + The Wind, the Sun and the Yellow Coat (#350), 35 -> 36. IELTS migration P6 (15 Nov 2026): the 14 IELTS cards moved to jurassicielts.com, 49 -> 35; + Phonics Books 1 and 2 (15 Nov 2026); + Mango single workbook (11 Nov 2026); + IELTS Diagnostic Mock (9 Nov 2026); 35 plus the five Story Workbooks, IELTS Reading and Listening (3 Nov 2026) and the three IELTS bundles (5 Nov 2026)
    await checkAccessibility(page);
    if (width === 375) {
      await mkdir(resolve('docs/qa/site-quality'), { recursive: true });
      await page.screenshot({ path: resolve('docs/qa/site-quality', `375-products-${locale}.png`), fullPage: true });
    }
    // The finder narrows the catalogue to one kind of reader, the count line follows and the choice is in the address; "Clear all" shows everything.
    if (width === 375) await page.locator('.shop-filters-toggle').click();
    await teachers.click();
    await expect(teachers).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/[?&]for=teachers\b/);
    await expect(page.locator('#families')).toHaveCount(0);
    await expect(page.locator('[data-shop-results] li[id]')).toHaveCount(forTeachers);
    await expect(page.locator('[data-products-count]')).toHaveAttribute('data-products-count', String(forTeachers));
    await checkAccessibility(page);
    if (width === 375) {
      await page.keyboard.press('Escape'); // closes the panel and gives the focus back to "Filters"
      await expect(page.locator('.shop-filters-toggle')).toBeFocused();
      await expect(page.locator('.shop-filters-toggle')).toHaveAttribute('aria-expanded', 'false');
    }
    await page.locator('[data-shop-clear]').first().click();
    await expect(page.locator('#families')).toBeVisible();
    await expect(page.locator('[data-products-count]')).toHaveAttribute('data-products-count', String(shown.length));
    await expect(page).not.toHaveURL(/for=/);
    await checkAccessibility(page);
    const opener = page.locator('[data-sample-open="story-club"]');
    await opener.click();
    await expect(page.locator('[data-sample-viewer="story-club"]')).toBeVisible();
    await checkAccessibility(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-sample-viewer]')).toHaveCount(0);
    await expect(opener).toBeFocused();
  }
});

// 5 Nov 2026: the reserve page shows the written summary (what, when, who, rules, refund) before "Pay now", in both
// languages, and the amount stays 590000. The payment is prepared ONLY after a click on "Get my payment code", which sits
// after the summary: a page load alone sends no non-GET request. Every network call is a synthetic fixture; nothing is
// sent to production.
const TINY_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
for (const [locale, path, payNow, refundWord, getCode] of [
  ['en', '/en/story-club/reserve', 'Pay now', 'within 24 hours of paying', 'Get my payment code'],
  ['vi', '/story-club/reserve', 'Thanh toán ngay', 'trong vòng 24 giờ', 'Lấy mã thanh toán của tôi'],
] as const) {
  test(`reserve page ${locale}: no request on load, payment prepared only after the click, summary precedes Pay now, amount follows the dated launch offer`, async ({ page }) => {
    test.skip(!STORY_CLUB_ENROLMENT_OPEN, 'Story Club enrolment is closed: the page is a waiting list');
    let qrAmount = '';
    const nonGet: string[] = [];
    const prepareBodies: Array<Record<string, unknown>> = [];
    // POST /api/event is the existing anonymous reserve_view analytics beacon, unchanged by this PR; it is the only allowed non-GET on load.
    page.on('request', request => { const call = `${request.method()} ${new URL(request.url()).pathname}`; if (request.method() !== 'GET' && call !== 'POST /api/event') nonGet.push(call); });
    await page.route('**/api/sample-pack', route => { prepareBodies.push(route.request().postDataJSON()); return route.fulfill({ json: { ok: true, memo: 'SC-AB12CD' } }); });
    await page.route('**/api/event', route => route.fulfill({ status: 204 }));
    await page.route('https://qr.sepay.vn/img?**', route => { qrAmount = new URL(route.request().url()).searchParams.get('amount') ?? ''; return route.fulfill({ body: TINY_PNG, contentType: 'image/png' }); });
    for (const width of [375, 1440]) {
      nonGet.length = 0; prepareBodies.length = 0; qrAmount = '';
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const button = page.getByRole('button', { name: getCode });
      await expect(button).toBeVisible();
      // The old page POSTed prepare_payment about 2 s after load. Wait past that: nothing may be sent without a click.
      await page.waitForTimeout(3_500);
      expect(nonGet, `${locale} ${width}: no non-GET request on page load (other than the analytics beacon)`).toEqual([]);
      expect(prepareBodies).toEqual([]);
      await expect(page.locator('[data-payment-instructions]')).toHaveCount(0);
      // Order: summary, then the button, then (after the click) Pay now.
      const gate = await page.evaluate(() => {
        const summaryEl = document.querySelector('[data-reserve-summary]')!;
        const buttonEl = document.querySelector('[data-get-payment-code]')!;
        return !!(summaryEl.compareDocumentPosition(buttonEl) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
      expect(gate, `${locale} ${width}: the button comes after the written summary`).toBe(true);
      await expect(page.locator('[data-reserve-summary]')).toContainText(refundWord);
      await button.click();
      await expect(page.locator('[data-payment-instructions]')).toBeVisible({ timeout: 15_000 });
      expect(prepareBodies.length, `${locale} ${width}: exactly one request after the click`).toBe(1);
      expect(prepareBodies[0]).toMatchObject({ intent: 'prepare_payment', product: 'story-club', website: '' });
      expect(prepareBodies[0].submissionKey).toMatch(/^[a-f0-9-]{36}$/);
      expect(nonGet).toEqual(['POST /api/sample-pack']);
      const order = await page.evaluate((label) => {
        const summaryEl = document.querySelector('[data-reserve-summary]')!;
        const payHeading = [...document.querySelectorAll('h2')].find(h => h.textContent?.trim() === label)!;
        return { before: !!(summaryEl.compareDocumentPosition(payHeading) & Node.DOCUMENT_POSITION_FOLLOWING), summaryBottom: summaryEl.getBoundingClientRect().bottom + scrollY, payTop: payHeading.getBoundingClientRect().top + scrollY };
      }, payNow);
      expect(order.before, `${locale} ${width}: summary is before the Pay now heading in the DOM`).toBe(true);
      expect(order.summaryBottom, `${locale} ${width}: and above it on the page`).toBeLessThanOrEqual(order.payTop);
      const expected = storyClubPriceAt(new Date()).priceVnd; // the dated price in src/config/storyClubOffer.ts, not a hard-coded 590000
      await expect(page.locator('[data-payment-amount]')).toHaveText(paymentAmount(expected, locale));
      await expect.poll(() => qrAmount).toBe(String(expected));
      if (storyClubPriceAt(new Date()).tier) await expect(page.locator('[data-payment-valid-until]')).toContainText(locale === 'vi' ? 'có hiệu lực đến' : 'valid until');
      await expect(page.locator('[data-reserve-price]')).toContainText(paymentAmount(expected, locale));
      await checkAccessibility(page);
    }
  });
}

// 23 Dec 2026: while enrolment is closed the same URLs show the waiting list and ask for no payment.
for (const [locale, path] of [['en', '/en/story-club/reserve'], ['vi', '/story-club/reserve']] as const) for (const width of [320, 390, 1440]) {
  test(`reserve page ${locale} ${width}: waiting list, no payment step and no order request`, async ({ page }) => {
    test.skip(STORY_CLUB_ENROLMENT_OPEN, 'Story Club enrolment is open');
    const orders: string[] = [];
    page.on('request', request => { if (/\/api\/sample-pack|qr\.sepay\.vn/.test(request.url())) orders.push(request.url()); });
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    await expect(page.locator('[data-story-club-waiting]').first()).toContainText(STORY_CLUB_WAITING[locale].line);
    const join = page.locator('[data-cta="story-club-waiting-list"]').first();
    await expect(join).toBeVisible();
    await expect(join).toHaveText(STORY_CLUB_WAITING[locale].cta);
    await expect(join).toHaveAttribute('href', /^\/go\/zalo\?/);
    await expect(page.locator('[data-already-paid]')).toBeVisible();
    await expect(page.locator('[data-get-payment-code], [data-payment-qr], [data-reserve-form]')).toHaveCount(0);
    await checkAccessibility(page);
    expect(orders).toEqual([]);
  });
}
