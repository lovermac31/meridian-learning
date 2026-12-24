import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { DIGITAL_PRODUCTS } from '../../api/_lib/digitalDelivery';
import { receiptHtml } from '../../api/_lib/digitalReceipt';

// Paid order to files on the page, with a synthetic order. No real payment code, bank, email or file store is reached.
const PRODUCT = 'rr-l1-wind-sun-yellow-coat';
const CODE = 'PR1B-SAMPL0';
const TOKEN = 'S'.repeat(43);
const SHOTS = resolve(process.env.DIGITAL_SHOTS_DIR ?? 'test-results/digital-delivery');
mkdirSync(SHOTS, { recursive: true });
const receipt = receiptHtml({ code: CODE, product: DIGITAL_PRODUCTS[0]!, amount: 49_000, paidAt: new Date('2026-12-24T00:37:00Z'), name: 'Sample Buyer', linkUntil: new Date('2027-06-22T00:00:00Z') });
const SIZES = [{ name: 'desktop', width: 1280, height: 900 }, { name: 'phone', width: 390, height: 844 }, { name: 'small-phone', width: 320, height: 640 }];

type State = { pay: 'waiting' | 'received'; order: 'off' | 'waiting' | 'ready' | 'not_found'; email: 'needed' | 'sent' };
async function setup(page: Page, state: State) {
  const seen = { order: [] as any[], contact: [] as any[], urls: [] as string[], prepared: 0 };
  page.on('request', r => seen.urls.push(r.url()));
  await page.addInitScript(() => {
    const real = window.setTimeout.bind(window);
    window.setTimeout = ((h: TimerHandler, ms?: number, ...a: unknown[]) => real(h, [3_000, 5_000, 6_000, 12_000, 20_000].includes(ms ?? 0) ? 150 : ms, ...a)) as typeof window.setTimeout;
  });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'qr.sepay.vn') return route.fulfill({ path: resolve('docs/qa/pay-everywhere/qr-fixtures/printable-pack.png'), contentType: 'image/png' });
    if (url.hostname !== '127.0.0.1') return route.abort();
    if (url.pathname === '/ai-speaking/api/pay/status') return route.fulfill({ json: { status: state.pay } });
    if (url.pathname === '/api/sample-pack') {
      const body = route.request().postDataJSON();
      if (body.intent === 'prepare_payment') { seen.prepared++; return route.fulfill({ json: { ok: true, submissionId: `JE-PR1B-${body.submissionKey}`, memo: CODE, amount: 49_000 } }); }
      seen.contact.push(body); state.email = 'sent';
      return route.fulfill({ json: { ok: true, submissionId: `JE-PR1B-${body.submissionKey}`, memo: CODE } });
    }
    if (url.pathname === '/api/order-download') {
      seen.order.push(route.request().postDataJSON());
      if (state.order === 'off') return route.fulfill({ status: 503, json: { error: 'unavailable' } });
      if (state.order === 'not_found') return route.fulfill({ status: 404, json: { error: 'not_found' } });
      if (state.order === 'waiting') return route.fulfill({ json: { status: 'waiting' } });
      return route.fulfill({ json: { status: 'ready', order: { code: CODE, title: DIGITAL_PRODUCTS[0]!.title }, files: DIGITAL_PRODUCTS[0]!.files.map((f: any) => ({ label: f.label, url: `/sample-file/${encodeURIComponent(f.label)}.pdf` })), receipt, email: state.email } });
    }
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/go/')) return route.abort();
    return route.fallback();
  });
  return seen;
}
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

for (const size of SIZES) test(`checkout ${size.name}: files, receipt and email form appear when the payment is confirmed, and survive a reload`, async ({ page }) => {
  await page.setViewportSize(size);
  const state: State = { pay: 'waiting', order: 'ready', email: 'needed' };
  const seen = await setup(page, state);
  await page.goto(`/products/${PRODUCT}?checkout=1`);
  await page.locator('[data-prepare-payment], button:has-text("Get my payment code")').first().click();
  await expect(page.locator('[data-payment-instructions]')).toContainText(CODE);
  await expect(page.locator('[data-order-download]')).toHaveCount(0);
  expect(seen.order).toHaveLength(0);
  await expect(page.locator('[data-order-summary-row="delivery"]')).toHaveCount(1);
  state.pay = 'received';
  const panel = page.locator('[data-order-download]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-order-file]')).toHaveCount(3);
  await expect(page.locator('[data-pay-next]')).toHaveCount(0);
  await expect(page.locator('[data-order-summary-row="delivery"]')).toHaveCount(0);
  await expect(page.locator('[data-order-email]')).toHaveAttribute('data-order-email', 'needed');
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await noSideScroll(page);
  await panel.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/checkout-${size.name}.png`, fullPage: true });
  const [saved] = await Promise.all([page.waitForEvent('download'), page.locator('[data-order-receipt]').click()]);
  expect(saved.suggestedFilename()).toBe(`Jurassic-English-receipt-${CODE}.html`);
  expect(await readFile((await saved.path())!, 'utf8')).toBe(receipt);
  const key = seen.order[0].key;
  await page.reload();
  await expect(panel).toBeVisible();
  expect(seen.prepared).toBe(1);
  expect(seen.order.at(-1)).toEqual({ code: CODE, key });
  expect(seen.urls.filter(u => u.includes(key))).toEqual([]);
});

test('checkout: when delivery is off, the page keeps today\'s next step', async ({ page }) => {
  const seen = await setup(page, { pay: 'received', order: 'off', email: 'needed' });
  await page.goto(`/products/${PRODUCT}?checkout=1`);
  await page.locator('[data-prepare-payment], button:has-text("Get my payment code")').first().click();
  await expect(page.locator('[data-pay-next]')).toBeVisible();
  await expect.poll(() => seen.order.length).toBe(5);
  await expect(page.locator('[data-order-download], [data-order-status]')).toHaveCount(0);
});

for (const size of SIZES) test(`email link ${size.name}: the token leaves the address bar and the files load`, async ({ page }) => {
  await page.setViewportSize(size);
  const seen = await setup(page, { pay: 'received', order: 'ready', email: 'sent' });
  await page.goto(`/my-order#t=${TOKEN}`);
  await expect(page.locator('[data-order-file]')).toHaveCount(3);
  expect(page.url()).toBe('http://127.0.0.1:4179/my-order');
  expect(seen.order[0]).toEqual({ token: TOKEN });
  expect(seen.urls.filter(u => u.includes(TOKEN))).toEqual([]);
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/my-order-${size.name}.png`, fullPage: true });
  await page.reload();
  await expect(page.locator('[data-order-file]')).toHaveCount(3);
});

test('email link: no link and an expired link each say what to do', async ({ page }) => {
  await setup(page, { pay: 'received', order: 'not_found', email: 'sent' });
  await page.goto('/my-order');
  await expect(page.locator('[data-order-status="no_link"]')).toBeVisible();
  await page.goto('about:blank');
  await page.goto(`/my-order#t=${TOKEN}`);
  await expect(page.locator('[data-order-status="not_found"]')).toBeVisible();
});

for (const size of SIZES) test(`receipt ${size.name}: fits the screen`, async ({ page }) => {
  await page.setViewportSize(size);
  await page.route('**/*', route => route.request().url().includes('jurassic-english-logo') ? route.fulfill({ path: 'public/jurassic-english-logo-200.png' }) : route.abort());
  await page.setContent(receiptHtml({ code: CODE, product: DIGITAL_PRODUCTS[0]!, amount: 49_000, paidAt: new Date('2026-12-24T00:37:00Z'), name: 'Sample Buyer', orderUrl: 'https://jurassicenglish.com/my-order#t=sample', linkUntil: new Date('2027-06-22T00:00:00Z') }));
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/receipt-${size.name}.png`, fullPage: true });
});
