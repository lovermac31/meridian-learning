import { STORY_CLUB_ENROLMENT_OPEN } from '../../src/config/storyClubOffer';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PAID_OFFERS, paymentAmount, paymentHref, reserveCta } from '../../src/config/payment';
import { AUTO_DELIVERED_PRODUCTS } from '../../src/lib/orderDownload';
import { storyClubPriceAt } from '../../src/config/storyClubOffer';
import { PAUSED_COPY, PRODUCTS } from '../../src/i18n/content/products';
import { HOME_PRIMARY_OPTION, getOverhaulContent } from '../../src/i18n/content/overhaul';

// Paused for sale (audit fix 4, 11 Nov 2026): no checkout at all; covered by their own test below.
const PAUSED = new Set(PRODUCTS.filter(p => p.paused).map(p => p.id));

const shots = resolve('docs/qa/pay-everywhere');
test.beforeEach(async ({ page, baseURL }) => {
  await mkdir(shots, { recursive: true });
  await page.addInitScript(() => window.addEventListener('je:hydrated', () => { document.documentElement.dataset.qaHydrated = 'true'; }, { once: true }));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/ai-speaking/')) return route.abort(); // P5c: the pay-step status proxy, never real network
    if (url.origin !== new URL(baseURL!).origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/go/')) return route.abort();
    return route.fallback();
  });
});

for (const locale of ['vi', 'en'] as const) for (const width of [375, 1440]) for (const offer of PAID_OFFERS.filter(o => !PAUSED.has(o.id))) {
  test(`${offer.id} ${locale} ${width}: checkout QR first → contact details → exact payment instructions`, async ({ page }) => {
    test.skip(offer.id === 'story-club' && !STORY_CLUB_ENROLMENT_OPEN, 'Story Club enrolment is closed');
    await page.setViewportSize({ width, height: 900 });
    const events: string[] = [];
    const memo = `${offer.prefix}-AB12CD`;
    // Story Club's amount is the dated launch-offer price (src/config/storyClubOffer.ts); every other product is its card price.
    const expectedAmount = () => offer.id === 'story-club' ? storyClubPriceAt(new Date()).priceVnd : offer.amount;
    await page.route('**/api/event', route => {
      const body = route.request().postDataJSON();
      if (['reserve_view', 'reserve_submit', 'pay_instructions_shown'].includes(body.event)) { expect(body.product_id).toBe(offer.id); events.push(body.event); }
      return route.fulfill({ status: 204 });
    });
    let submissions = 0;
    await page.route('**/api/sample-pack', route => {
      submissions++;
      const body = route.request().postDataJSON();
      expect(body.product).toBe(offer.id);
      if (body.intent === 'prepare_payment') {
        expect(body).not.toHaveProperty('phone');
        expect(body).not.toHaveProperty('name');
        return route.fulfill({ json: { ok: true, submissionId: `JE-${offer.prefix}-${body.submissionKey}`, memo, ...(offer.id === 'story-club' ? { amount: expectedAmount() } : {}) } });
      }
      expect(body.name).toBe('Synthetic Parent');
      expect(body.phone).toBe('+84396085076');
      expect(body.email).toBe('parent@example.test');
      expect(body.location).toBe('VN');
      expect(body.childAge).toBe('');
      expect(body.group).toBe('');
      expect(body.consent).toBe(true);
      expect(body.submissionKey).toMatch(/^[a-f0-9-]{36}$/);
      return route.fulfill({ json: { ok: true, memo } });
    });
    await page.route('https://qr.sepay.vn/img?**', route => {
      const url = new URL(route.request().url());
      expect(url.searchParams.get('amount')).toBe(String(expectedAmount()));
      expect(url.searchParams.get('des')).toBe(memo);
      expect(url.searchParams.get('bank')).toBe('MBBank');
      expect(url.searchParams.get('acc')).toBe('0269494315526');
      return route.fulfill({ path: resolve(shots, 'qr-fixtures', `${offer.id}.png`), contentType: 'image/png' });
    });
    await page.goto(`${locale === 'vi' ? '/vi' : ''}/products/${offer.id}`);
    const reject = page.getByRole('button', { name: /reject analytics|từ chối phân tích/i });
    if (await reject.isVisible()) await reject.click();
    await page.locator(`[data-buy-now="${offer.id}"]`).click();
    await expect(page).toHaveURL(new RegExp(paymentHref(offer.id, locale).replace(/[?]/g, '\\?') + '$'));
    // Every product prepares the payment only after an explicit click (audit fix 6, 11 Nov 2026; Story Club since 5 Nov).
    await expect(page.locator('[data-get-payment-code]')).toBeVisible();
    expect(submissions, 'no payment code before the click').toBe(0);
    // Files sent by email: the address and consent come before the code, and nothing is sent without them.
    const emailFirst = page.locator('[data-buyer-email-form]');
    await expect(emailFirst).toHaveCount(AUTO_DELIVERED_PRODUCTS.has(offer.id) ? 1 : 0);
    if (AUTO_DELIVERED_PRODUCTS.has(offer.id)) {
      await page.locator('[data-get-payment-code]').click();
      await expect(emailFirst.getByRole('alert')).toBeVisible();
      expect(submissions, 'no payment code without an email').toBe(0);
      await emailFirst.locator('input[type="email"]').fill('parent@example.test');
      await emailFirst.locator('input[type="checkbox"]').check();
    }
    await page.locator('[data-get-payment-code]').click();
    await expect(page.locator('[data-payment-qr]')).toBeVisible();
    const form = page.locator('[data-reserve-form]');
    await expect(form).toHaveCount(0);
    await expect(page.locator('[data-open-contact-form]')).toBeVisible();
    await page.locator('[data-open-contact-form]').click();
    await expect(form).toBeVisible();
    await expect(form.locator('[required]')).toHaveCount(5);
    await expect(form.locator('[name="phone"]')).toHaveValue('');
    if (offer.id === 'story-club') {
      const sampleY = (await page.locator('[data-reserve-sample]').boundingBox())!.y;
      const formY = (await form.boundingBox())!.y;
      expect(sampleY).toBeGreaterThan(formY);
    }
    await form.locator('[type="submit"]').click();
    await expect(page.getByRole('alert')).toBeVisible();
    expect(submissions).toBe(1);
    await form.locator('[name="name"]').fill('Synthetic Parent');
    await form.locator('[name="email"]').fill('parent@example.test');
    await expect(form.locator('[name="location"]')).toHaveValue('VN');
    await form.locator('#reserve-phone').fill('396085076');
    await expect(form.locator('[name="phone"]')).toHaveValue('+84396085076');
    await form.locator('[name="consent"]').check();
    await form.locator('[type="submit"]').click();
    await expect(page.locator('[data-payment-instructions]')).toBeVisible();
    // The transfer amount stays first and exact; the US$ figure follows it.
    await expect(page.locator('[data-payment-amount]')).toHaveText(new RegExp(`^${paymentAmount(expectedAmount(), locale).replace(/\./g, '\\.')}\\s\\((≈\\s)?US\\$[\\d,.]+\\)$`));
    await expect(page.locator('[data-transfer-memo]')).toHaveText(memo);
    const qr = page.locator('[data-payment-qr]');
    await expect(qr).toHaveAttribute('src', /https:\/\/qr.sepay.vn\/img\?/);
    await expect.poll(() => qr.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(submissions).toBe(2);
    await expect.poll(() => events).toEqual(['reserve_view', 'pay_instructions_shown', 'reserve_submit']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    // P5c (15 Nov 2026): one polite status region per pay step. PR/LC/SC codes show the waiting line (status calls are aborted
    // here, which keeps it), 1-to-1 shows the by-hand line, Baseline (BL) has no status source and an empty region.
    await expect(page.locator('[data-payment-instructions] [aria-live="polite"]')).toHaveCount(1);
    const statusLine = page.locator('[data-pay-status]');
    if (offer.prefix === '1T') await expect(statusLine).toHaveText(locale === 'vi' ? /xác nhận thanh toán gói 1-1 thủ công/ : /We confirm 1-to-1 payments by hand/);
    else if (offer.prefix === 'BL') await expect(statusLine).toHaveText('');
    else await expect(statusLine).toHaveText(locale === 'vi' ? 'Đang chờ bạn chuyển khoản… Trang sẽ tự cập nhật, vui lòng giữ trang mở.' : 'Waiting for your transfer… This page updates by itself. Keep it open.');
    // A fast pre-hydration navigation may leave the optional analytics banner unchosen.
    // Dismiss it through the real control before capturing the payment QR.
    const remainingReject = page.getByRole('button', { name: /reject analytics|từ chối phân tích/i });
    if (await remainingReject.isVisible()) { await remainingReject.click(); await expect(remainingReject).toBeHidden(); }
    await page.screenshot({ path: resolve(shots, `${offer.id}-${locale}-${width}.png`), fullPage: false });
    if (offer.id === 'story-club') {
      const axe = await new AxeBuilder({ page }).withRules(['label', 'image-alt', 'button-name', 'link-name', 'select-name', 'color-contrast']).analyze();
      expect(axe.violations).toEqual([]);
    }
  });
}

// File products ask for the delivery email before the payment code is made (24 Dec 2026).
const getPaymentCode = async (page: Page) => {
  await page.waitForFunction(() => document.documentElement.dataset.qaHydrated === 'true');
  const emailFirst = page.locator('[data-buyer-email-form]');
  if (await emailFirst.count()) {
    await emailFirst.locator('input[type="email"]').fill('parent@example.test');
    await emailFirst.locator('input[type="checkbox"]').check();
  }
  await page.locator('[data-get-payment-code]').click();
};

test('reserve checkout accepts a selected non-Vietnam country and submits E.164', async ({ page }) => {
  let submittedPhone = '';
  await page.route('**/api/sample-pack', async route => {
    const body = route.request().postDataJSON();
    if (body.intent === 'prepare_payment') return route.fulfill({ json: { ok: true, memo: 'PR1A-AB12CD' } });
    submittedPhone = body.phone;
    return route.fulfill({ json: { ok: true, memo: 'PR1A-AB12CD' } });
  });
  await page.route('https://qr.sepay.vn/img?**', route => route.fulfill({ path: resolve(shots, 'qr-fixtures', 'story-club.png'), contentType: 'image/png' }));
  await page.goto(paymentHref('mango-l2', 'vi'));
  const reject = page.getByRole('button', { name: /reject analytics|từ chối phân tích/i });
  if (await reject.isVisible()) await reject.click();
  await getPaymentCode(page);
  await expect(page.locator('[data-payment-qr]')).toBeVisible();
  await expect(page.locator('[data-reserve-form]')).toHaveCount(0);
  await page.locator('[data-open-contact-form]').click();
  await page.locator('#reserve-phone-country').focus();
  await page.locator('#reserve-phone-country').selectOption('US');
  await page.locator('#reserve-phone').fill('4155552671');
  await expect(page.locator('[name="phone"]')).toHaveValue('+14155552671');
  await page.locator('[name="name"]').fill('Synthetic Parent');
  await page.locator('[name="email"]').fill('parent@example.test');
  await page.locator('[name="consent"]').check();
  await page.locator('[data-reserve-form] [type="submit"]').click();
  await expect(page.locator('[data-transfer-memo]')).toHaveText('PR1A-AB12CD');
  expect(submittedPhone).toBe('+14155552671');
});

for (const locale of ['vi', 'en'] as const) for (const width of [375, 1440]) {
  test(`hero CTA ${locale} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    // Home (audit fix 2, 11 Nov 2026): the main button leads with what can be bought today, not the Story Club reserve.
    const option = getOverhaulContent(locale).home.hero.primaryOptions[HOME_PRIMARY_OPTION];
    for (const path of locale === 'vi' ? ['/vi'] : ['/', '/en/']) {
      await page.goto(path);
      // Scoped to <main>: the header carries its own "Free sample pack" button, which is not the hero.
      const main = page.locator('main').getByRole('link', { name: option.label, exact: true }).filter({ visible: true }).first();
      await expect(main, `home main button on ${path}`).toBeVisible();
      // An in-page anchor (the sample pack option) is never locale-prefixed; product links are.
      await expect(main).toHaveAttribute('href', option.href.startsWith('#') || locale !== 'vi' ? option.href : `/vi${option.href}`);
      const box = (await main.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(900);
      await expect(page.locator('main').getByRole('link', { name: reserveCta(locale), exact: true })).toHaveCount(0);
      await page.screenshot({ path: resolve(shots, `hero-${path.replace(/\//g, '_') || 'root'}-${width}.png`), fullPage: false });
    }
    for (const path of locale === 'vi' ? ['/vi/story-club', '/vi/products/story-club'] : ['/story-club', '/products/story-club']) {
      await page.goto(path);
      const cta = page.getByRole('link', { name: reserveCta(locale), exact: true }).filter({ visible: true }).first();
      await expect(cta).toHaveAttribute('href', STORY_CLUB_ENROLMENT_OPEN ? paymentHref('story-club', locale) : /^\/go\/zalo\?utm_source=story-club|\/story-club\/reserve$/);
      await expect(cta, `visible Story Club CTA on ${path} at ${width}px`).toBeVisible();
      const box = await cta.boundingBox();
      expect(box, `Story Club CTA must have a rendered box on ${path} at ${width}px`).not.toBeNull();
      if (!box) continue;
      expect(box.y + box.height).toBeLessThanOrEqual(900);
      expect(box.x).toBeGreaterThanOrEqual(0);
      await page.screenshot({ path: resolve(shots, `hero-${path.replace(/\//g, '_') || 'root'}-${width}.png`), fullPage: false });
    }
  });
  test(`QR failure never falls back to a non-prefilled code ${locale} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('https://qr.sepay.vn/**', route => route.abort());
    let failedRequests = 0;
    await page.route('**/api/sample-pack', route => {
      const body = route.request().postDataJSON();
      if (body.intent === 'prepare_payment') return route.fulfill({ json: { ok: true, memo: 'BL-AB12CD' } });
      failedRequests++;
      return route.fulfill({ status: 503, json: { error: 'internal_secret_do_not_show' } });
    });
    await page.goto(paymentHref('baseline', locale));
    await page.waitForFunction(() => document.documentElement.dataset.qaHydrated === 'true');
    const reject = page.getByRole('button', { name: /reject analytics|từ chối phân tích/i });
    if (await reject.isVisible()) await reject.click();
    await page.locator('[data-get-payment-code]').click();
    await expect(page.locator('[data-payment-qr-error]')).toBeVisible();
    await expect(page.locator('[data-reserve-form]')).toHaveCount(0);
    await page.locator('[data-open-contact-form]').click();
    await expect(page.locator('[data-reserve-form]')).toBeVisible();
    await page.locator('[name="email"]').fill('parent@example.test');
    await expect(page.locator('[name="location"]')).toHaveValue('VN');
    await page.locator('[name="name"]').fill('Synthetic Parent');
    await page.locator('#reserve-phone').fill('0396085076');
    await page.locator('[name="consent"]').check();
    const [failedResponse] = await Promise.all([
      page.waitForResponse(response => response.url().endsWith('/api/sample-pack') && response.request().method() === 'POST'),
      page.locator('[type="submit"]').click(),
    ]);
    expect(failedResponse.status()).toBe(503);
    await expect(page.locator('#reserve-error')).toHaveText(locale === 'vi'
      ? 'Chưa gửi được yêu cầu. Vui lòng thử lại hoặc nhắn thầy Jay qua Zalo.'
      : 'We could not send your request. Please try again or message Mr. Jay on Zalo.');
    await expect(page.locator('#reserve-error')).not.toContainText('internal_secret');
    expect(failedRequests).toBe(1);
    await expect(page.locator('[name="name"]')).toHaveValue('Synthetic Parent');
    await expect(page.locator('[name="phone"]')).toHaveValue('+84396085076');
    await expect(page.locator('[data-payment-qr]')).toHaveCount(0);
    let staticQrRequests = 0;
    page.on('request', request => { if (request.url().includes('vietqr-story-club.png')) staticQrRequests++; });
    await page.route('**/api/sample-pack', route => route.fulfill({ json: { ok: true, memo: 'BL-AB12CD' } }));
    await page.locator('[type="submit"]').click();
    await expect(page.locator('[data-payment-qr-error]')).toBeVisible();
    await expect(page.locator('[data-payment-qr]')).toHaveCount(0);
    await expect(page.locator('#payment-qr-unavailable')).toContainText(locale === 'vi' ? 'Không tải được mã QR' : 'automatic payment QR could not be loaded');
    await expect(page.locator('#payment-qr-unavailable')).toContainText(locale === 'vi' ? 'Không quét mã khác hoặc tự nhập số tiền' : 'Do not use a different QR or enter the amount manually');
    await expect(page.locator('[data-transfer-memo]')).toHaveText('BL-AB12CD');
    await expect(page.locator('[data-after-submit-zalo]')).toBeVisible();
    await expect.poll(() => staticQrRequests).toBe(0);
    await page.screenshot({ path: resolve(shots, `qr-unavailable-${locale}-${width}.png`), fullPage: false });
    await expect(page.locator('[data-after-submit-zalo]')).toBeVisible();
  });
}

// 30 Dec 2026: the QR picture is loaded from qr.sepay.vn, so a dropped request must not leave a buyer without a code or with a new memo.
for (const locale of ['vi', 'en'] as const) for (const drops of [1, 3]) test(`a QR picture dropped ${drops} time(s) comes back with the same code ${locale}`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  const asked: string[] = [];
  let prepared = 0;
  await page.route('https://qr.sepay.vn/img?**', route => {
    asked.push(route.request().url());
    return asked.length <= drops ? route.abort('connectionreset') : route.fulfill({ path: resolve(shots, 'qr-fixtures', 'mango-l2.png'), contentType: 'image/png' });
  });
  await page.route('**/api/sample-pack', route => { prepared++; return route.fulfill({ json: { ok: true, memo: 'PR1A-AB12CD' } }); });
  await page.goto(paymentHref('mango-l2', locale));
  await page.waitForFunction(() => document.documentElement.dataset.qaHydrated === 'true');
  const reject = page.getByRole('button', { name: /reject analytics|từ chối phân tích/i });
  if (await reject.isVisible()) await reject.click();
  const email = page.locator('main input[type="email"]').first();
  if (await email.count()) await email.fill('parent@example.test');
  for (const box of await page.locator('main input[type="checkbox"]:visible').all()) await box.check();
  await page.locator('[data-get-payment-code]').click();
  if (drops === 3) {
    await expect(page.locator('[data-payment-qr-error]')).toBeVisible();
    await expect(page.locator('[data-payment-qr]')).toHaveCount(0);
    expect(asked).toHaveLength(3);
    await page.locator('[data-payment-qr-retry]').click();
  }
  await expect.poll(() => page.locator('[data-payment-qr]').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.locator('[data-payment-qr-error]')).toHaveCount(0);
  await expect(page.locator('[data-transfer-memo]')).toHaveText('PR1A-AB12CD');
  expect(new Set(asked).size).toBe(1);
  expect(asked).toHaveLength(drops + 1);
  expect(prepared).toBe(1);
});

// Audit fix 6 (11 Nov 2026): loading a checkout creates no payment code and no CRM lead; only the click does.
for (const id of ['mango-l2', 'story-workbooks-l1', 'baseline']) test(`${id}: no prepare_payment call before "Get my payment code" is pressed`, async ({ page }) => {
  const calls: string[] = [];
  await page.route('**/api/sample-pack', route => { calls.push(route.request().postDataJSON().intent ?? 'form'); return route.fulfill({ json: { ok: true, memo: `${PAID_OFFERS.find(o => o.id === id)!.prefix}-AB12CD` } }); });
  await page.route('https://qr.sepay.vn/img?**', route => route.fulfill({ path: resolve(shots, 'qr-fixtures', `${id}.png`), contentType: 'image/png' }));
  await page.goto(paymentHref(id, 'en'));
  await page.waitForFunction(() => document.documentElement.dataset.qaHydrated === 'true');
  await page.waitForTimeout(3_000);
  expect(calls, 'no call on load (the old flow fired after 2 s)').toEqual([]);
  await expect(page.locator('[data-payment-qr]')).toHaveCount(0);
  await getPaymentCode(page);
  await expect(page.locator('[data-payment-qr]')).toBeVisible();
  expect(calls).toEqual(['prepare_payment']);
});

// Jay, 22 Dec 2026: checkout reads as three steps, and the marked step follows what the buyer has done.
for (const locale of ['en', 'vi'] as const) for (const width of [320, 390, 1280]) test(`three checkout steps follow the buyer ${locale} ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await page.route('**/api/sample-pack', route => route.fulfill({ json: { ok: true, memo: 'BL-AB12CD' } }));
  await page.route('https://qr.sepay.vn/img?**', route => route.fulfill({ path: resolve(shots, 'qr-fixtures', 'baseline.png'), contentType: 'image/png' }));
  await page.goto(paymentHref('baseline', locale));
  await page.waitForFunction(() => document.documentElement.dataset.qaHydrated === 'true');
  const steps = page.locator('[data-checkout-steps]');
  const marked = steps.locator('[aria-current="step"]');
  await expect(steps.locator('li')).toHaveCount(3);
  await expect(marked).toContainText('1.');
  await page.locator('[data-get-payment-code]').click();
  await expect(page.locator('[data-payment-qr]')).toBeVisible();
  await expect(marked).toContainText('2.');
  const paid = page.locator('[data-open-contact-form]');
  await expect(steps.locator('li').nth(2)).toContainText((await paid.innerText()).trim());
  await page.screenshot({ path: resolve(shots, `steps-${locale}-${width}.png`), fullPage: false });
  await paid.click();
  await expect(marked).toContainText('3.');
  await expect(page.locator('[data-reserve-form]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

// Audit fix 4 (11 Nov 2026): a paused product's page stays, but even an old ?checkout=1 link opens no checkout.
for (const id of PAUSED) for (const locale of ['en', 'vi'] as const) test(`${id} ${locale}: paused, waitlist instead of any checkout`, async ({ page }) => {
  let calls = 0;
  await page.route('**/api/sample-pack', route => { calls++; return route.fulfill({ status: 400, json: { ok: false } }); });
  await page.goto(`${locale === 'vi' ? '/vi' : ''}/products/${id}?checkout=1`);
  await page.waitForFunction(() => document.documentElement.dataset.qaHydrated === 'true');
  await expect(page.locator(`[data-paused-waitlist="${id}"]`)).toContainText(PAUSED_COPY[locale].note);
  await expect(page.locator(`[data-buy-now="${id}"], [data-get-payment-code], [data-payment-qr], [data-paypal-link="${id}"]`)).toHaveCount(0);
  expect(calls).toBe(0);
});
