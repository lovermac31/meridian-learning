import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { DIGITAL_PRODUCTS } from '../../api/_lib/digitalDelivery';
import { receiptHtml } from '../../api/_lib/digitalReceipt';

// Paid order, one-time code, then files, with a synthetic order. No real payment code, bank, email or file store is reached.
const PRODUCT = 'rr-l1-wind-sun-yellow-coat';
const CODE = 'PR1B-SAMPL0';
const TOKEN = 'S'.repeat(43);
const GRANT = 'G'.repeat(43);
const EMAIL = 'sample.buyer@example.invalid';
const UNTIL = '2026-12-25T00:38:00.000Z';
const LABELS = DIGITAL_PRODUCTS[0]!.files.map(f => f.label);
const SHOTS = resolve(process.env.DIGITAL_SHOTS_DIR ?? 'test-results/digital-delivery');
mkdirSync(SHOTS, { recursive: true });
const receipt = receiptHtml({ code: CODE, product: DIGITAL_PRODUCTS[0]!, amount: 49_000, paidAt: new Date('2026-12-24T00:37:00Z') });
const at = (minute: number) => new Date(Date.UTC(2026, 11, 24, 0, minute)).toISOString();
const LOG = [{ code: CODE, product: PRODUCT, amount: 49_000, paid_at: at(37), has_email: true, receipt_state: 'sent', receipt_sent_at: at(38), access_until: UNTIL, events: [
  { at: at(41), kind: 'file', file: 0, outcome: 'completed' }, { at: at(41), kind: 'file', file: 0, outcome: 'started' }, { at: at(40), kind: 'code_check', file: null, outcome: 'ok' },
  { at: at(39), kind: 'code_email', file: null, outcome: 'sent' }, { at: at(39), kind: 'code_request', file: null, outcome: 'accepted' }, { at: at(38), kind: 'receipt', file: null, outcome: 'sent' }] }];
const SIZES = [{ name: 'desktop', width: 1280, height: 900 }, { name: 'phone', width: 390, height: 844 }, { name: 'small-phone', width: 320, height: 640 }];

type State = { pay: 'waiting' | 'received'; order: 'off' | 'waiting' | 'ready' | 'not_found'; email: 'needed' | 'sent'; ended?: boolean; closed?: boolean; limited?: boolean; codeTaken?: boolean; emailUnchanged?: boolean };
async function setup(page: Page, state: State) {
  const seen = { order: [] as any[], steps: [] as any[], contact: [] as any[], urls: [] as string[], prepares: [] as any[], prepared: 0 };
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
      if (body.intent === 'prepare_payment') { seen.prepared++; seen.prepares.push(body); if (state.codeTaken && seen.prepared === 1) return route.fulfill({ status: 409, json: { ok: false, error: 'code_taken' } }); return route.fulfill({ json: { ok: true, submissionId: `JE-PR1B-${body.submissionKey}`, memo: CODE, amount: 49_000 } }); }
      seen.contact.push(body); state.email = 'sent';
      return route.fulfill({ json: { ok: true, submissionId: `JE-PR1B-${body.submissionKey}`, memo: CODE, ...(state.emailUnchanged ? { emailUnchanged: true } : {}) } });
    }
    if (url.pathname === '/api/order-download') {
      const body = route.request().postDataJSON();
      (body.action ? seen.steps : seen.order).push(body);
      const fail = (status: number, error: string) => route.fulfill({ status, json: { error } });
      if (state.order === 'off') return fail(503, 'unavailable');
      if (body.action === 'send_code') return state.limited ? fail(429, 'rate_limited') : route.fulfill({ json: { status: 'code_sent' } });
      if (body.action === 'check_code') {
        if (body.otp !== '123456') return fail(400, body.otp === '000000' ? 'code_expired' : 'code_wrong');
        state.closed = false;
        return route.fulfill({ json: { status: 'open', grant: GRANT } });
      }
      if (body.action === 'files') return state.closed ? fail(404, 'not_found') : route.fulfill({ json: { status: 'open', order: { code: CODE, title: DIGITAL_PRODUCTS[0]!.title }, files: LABELS, until: UNTIL } });
      if (body.action === 'ticket') return state.closed ? fail(404, 'not_found') : route.fulfill({ json: { url: `/api/order-file?ticket=${'T'.repeat(42)}${body.file}` } });
      if (state.order === 'not_found') return fail(404, 'not_found');
      if (state.order === 'waiting') return route.fulfill({ json: { status: 'waiting' } });
      return route.fulfill({ json: { status: 'ready', order: { code: CODE, title: DIGITAL_PRODUCTS[0]!.title }, receipt, email: state.email, accessEnded: Boolean(state.ended) } });
    }
    if (url.pathname === '/api/order-file') return route.fulfill({ body: Buffer.from('%PDF-1.4 sample'), headers: { 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="sample-${url.searchParams.get('ticket')!.at(-1)}.pdf"` } });
    if (url.pathname === '/api/internal/digital-orders') {
      if (route.request().headers().authorization !== 'Bearer sample-operator-key') return route.fulfill({ status: 401, json: { ok: false, error: 'Unauthorized' } });
      return route.fulfill({ json: { ok: true, products: [{ id: PRODUCT, title: DIGITAL_PRODUCTS[0]!.title, files: LABELS }], orders: LOG } });
    }
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/go/')) return route.abort();
    return route.fallback();
  });
  return seen;
}
const enterCode = async (page: Page, otp = '123456') => {
  await page.locator('[data-order-otp]').fill(otp);
  await page.locator('[data-order-check-code]').click();
};
const getCode = async (page: Page, email = EMAIL) => {
  const form = page.locator('[data-buyer-email-form]');
  await form.locator('input[type="email"]').fill(email);
  await form.locator('input[type="checkbox"]').check();
  await form.locator('[data-get-payment-code]').click();
};
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

for (const size of SIZES) test(`checkout ${size.name}: email first, receipt when the payment is confirmed, then code and files, and all survive a reload`, async ({ page }) => {
  await page.setViewportSize(size);
  const state: State = { pay: 'waiting', order: 'ready', email: 'sent' };
  const seen = await setup(page, state);
  await page.goto(`/products/${PRODUCT}?checkout=1`);
  // No email, no consent, no payment code and no QR.
  const form = page.locator('[data-buyer-email-form]');
  await expect(form).toBeVisible();
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/checkout-email-${size.name}.png`, fullPage: true });
  await form.locator('[data-get-payment-code]').click();
  await expect(form.getByRole('alert')).toBeVisible();
  await form.locator('input[type="email"]').fill('not-an-email');
  await form.locator('input[type="checkbox"]').check();
  await form.locator('[data-get-payment-code]').click();
  await expect(form.getByRole('alert')).toBeVisible();
  expect(seen.prepared).toBe(0);
  await expect(page.locator('[data-payment-instructions], [data-payment-qr]')).toHaveCount(0);
  await getCode(page);
  await expect(page.locator('[data-payment-instructions]')).toContainText(CODE);
  await expect(page.locator('[data-order-download]')).toHaveCount(0);
  expect(seen.order).toHaveLength(0);
  await expect(page.locator('[data-order-summary-row="delivery"]')).toHaveCount(1);
  state.pay = 'received';
  const panel = page.locator('[data-order-download]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-order-send-code]')).toBeVisible();
  await expect(panel.locator('[data-order-file]')).toHaveCount(0);
  await expect(page.locator('[data-pay-next]')).toHaveCount(0);
  await expect(page.locator('[data-order-summary-row="delivery"]')).toHaveCount(0);
  expect(seen.prepares[0]).toMatchObject({ email: EMAIL, consent: true });
  await expect(page.locator('[data-order-email]')).toHaveAttribute('data-order-email', 'sent');
  await noSideScroll(page);
  await panel.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/checkout-${size.name}.png`, fullPage: true });
  const [saved] = await Promise.all([page.waitForEvent('download'), page.locator('[data-order-receipt]').click()]);
  expect(saved.suggestedFilename()).toBe(`Jurassic-Learning-receipt-${CODE}.html`);
  expect(await readFile((await saved.path())!, 'utf8')).toBe(receipt);
  const key = seen.order[0].key;
  state.email = 'sent';
  await page.reload();
  await expect(panel).toBeVisible();
  await page.locator('[data-order-send-code]').click();
  await enterCode(page);
  await expect(panel.locator('[data-order-file]')).toHaveCount(3);
  await noSideScroll(page);
  await page.reload();
  await expect(panel.locator('[data-order-file]')).toHaveCount(3);
  expect(seen.steps.filter(b => b.action === 'send_code')).toEqual([{ code: CODE, key, action: 'send_code' }]);
  expect(seen.prepared).toBe(1);
  expect(seen.order.at(-1)).toEqual({ code: CODE, key });
  expect(seen.urls.filter(u => u.includes(key))).toEqual([]);
});

test('checkout: a code that is already taken gives a clear retry with a new order, and never a QR', async ({ page }) => {
  const seen = await setup(page, { pay: 'waiting', order: 'ready', email: 'sent', codeTaken: true });
  await page.goto(`/products/${PRODUCT}?checkout=1`);
  await getCode(page);
  await expect.poll(() => seen.prepared).toBe(1);
  await expect(page.locator('[data-payment-instructions], [data-payment-qr]')).toHaveCount(0);
  await page.locator('[data-buyer-email-form] [data-get-payment-code]').click();
  await expect(page.locator('[data-payment-instructions]')).toContainText(CODE);
  expect(seen.prepares[1].submissionKey).not.toBe(seen.prepares[0].submissionKey);
});

for (const emailUnchanged of [true, false]) test(`checkout: details sent, ${emailUnchanged ? 'and another email after the receipt is said not to have changed the order' : 'and the buyer is thanked'}`, async ({ page }) => {
  await page.setViewportSize(SIZES[2]!);
  await setup(page, { pay: 'waiting', order: 'waiting', email: 'needed', emailUnchanged });
  await page.goto(`/products/${PRODUCT}?checkout=1`);
  await getCode(page);
  await page.getByRole('button', { name: /paid/i }).first().click();
  const form = page.locator('[data-reserve-form]');
  await form.locator('#reserve-name').fill('Test Buyer');
  await form.locator('#reserve-email').fill('second@example.invalid');
  await form.locator('#reserve-location').selectOption('VN');
  await form.locator('#reserve-phone').fill('396085076');
  await form.locator('input[name="consent"]').check();
  await form.locator('button[type="submit"]').click();
  const notice = page.locator('[data-email-unchanged]');
  const thanks = page.getByText('Thank you. Your request has been received.');
  await expect(emailUnchanged ? notice : thanks).toBeVisible();
  await expect(emailUnchanged ? thanks : notice).toHaveCount(0);
  if (emailUnchanged) {
    await expect(notice).toContainText(CODE);
    await expect(notice).not.toContainText('@example');
    await notice.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SHOTS}/email-unchanged.png` });
  }
  await noSideScroll(page);
});

test('checkout: when delivery is off, the page keeps today\'s next step', async ({ page }) => {
  const seen = await setup(page, { pay: 'received', order: 'off', email: 'needed' });
  await page.goto(`/products/${PRODUCT}?checkout=1`);
  await getCode(page);
  await expect(page.locator('[data-pay-next]')).toBeVisible();
  await expect.poll(() => seen.order.length).toBe(5);
  await expect(page.locator('[data-order-download], [data-order-status]')).toHaveCount(0);
});

for (const size of SIZES) test(`email link ${size.name}: address bar is cleaned, the code opens the files, and each file downloads`, async ({ page }) => {
  await page.setViewportSize(size);
  const seen = await setup(page, { pay: 'received', order: 'ready', email: 'sent' });
  await page.goto(`/my-order#t=${TOKEN}`);
  await expect(page.locator('[data-order-code-step="ask"]')).toBeVisible();
  await expect(page.locator('[data-order-file]')).toHaveCount(0);
  expect(page.url()).toBe('http://127.0.0.1:4179/my-order');
  expect(seen.order[0]).toEqual({ token: TOKEN });
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/my-order-ask-${size.name}.png`, fullPage: true });
  await page.locator('[data-order-send-code]').click();
  await expect(page.locator('[data-order-otp]')).toBeFocused();
  await enterCode(page, '12');
  await expect(page.locator('[data-order-message]')).toHaveText('Enter the six numbers from the email.');
  await enterCode(page, '654321');
  await expect(page.locator('[data-order-message]')).toContainText('did not work');
  await enterCode(page, '000000');
  await expect(page.locator('[data-order-message]')).toContainText('has ended');
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/my-order-code-${size.name}.png`, fullPage: true });
  await enterCode(page, '123 456');
  await expect(page.locator('[data-order-file]')).toHaveCount(3);
  await expect(page.locator('[data-order-until]')).toContainText('Friday 25 December at 07:38 (Vietnam time)');
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/my-order-files-${size.name}.png`, fullPage: true });
  for (const n of [0, 1, 2]) {
    const [saved] = await Promise.all([page.waitForEvent('download'), page.locator('[data-order-file]').nth(n).click()]);
    expect(saved.suggestedFilename()).toBe(`sample-${n}.pdf`);
    await expect(page.locator('[data-order-file]').nth(n)).toBeEnabled();
  }
  await page.reload();
  await expect(page.locator('[data-order-file]')).toHaveCount(3);
  expect(seen.urls.filter(u => u.includes(TOKEN) || u.includes(GRANT) || u.includes('123456'))).toEqual([]);
});

test('24 hours over: the page says so, and a new code opens the files again', async ({ page }) => {
  const state: State = { pay: 'received', order: 'ready', email: 'sent', ended: true };
  await setup(page, state);
  await page.goto(`/my-order#t=${TOKEN}`);
  await expect(page.locator('[data-order-ended]')).toBeVisible();
  state.limited = true;
  await page.locator('[data-order-send-code]').click();
  await expect(page.locator('[data-order-message]')).toContainText('wait a minute');
  state.limited = false;
  await page.locator('[data-order-send-code]').click();
  await enterCode(page);
  await expect(page.locator('[data-order-file]')).toHaveCount(3);
  state.closed = true;
  await page.locator('[data-order-file]').first().click();
  await expect(page.locator('[data-order-ended]')).toBeVisible();
  await expect(page.locator('[data-order-file]')).toHaveCount(0);
  await page.locator('[data-order-send-code]').click();
  await enterCode(page);
  await expect(page.locator('[data-order-file]')).toHaveCount(3);
});

test('order code and email: the buyer gets back in without the link', async ({ page }) => {
  const seen = await setup(page, { pay: 'received', order: 'ready', email: 'sent' });
  await page.goto('/my-order');
  const form = page.locator('[data-find-order]');
  await form.locator('button').click();
  await expect(form.getByRole('alert')).toContainText('Check the order code');
  await form.locator('[name="code"]').fill(CODE.toLowerCase());
  await form.locator('[name="email"]').fill('nobody');
  await form.locator('button').click();
  await expect(form.getByRole('alert')).toContainText('Check the email address');
  expect(seen.steps).toEqual([]);
  await form.locator('[name="email"]').fill(EMAIL);
  await form.locator('button').click();
  await enterCode(page);
  await expect(page.locator('[data-order-file]')).toHaveCount(3);
  expect(seen.steps[0]).toEqual({ code: CODE, email: EMAIL, action: 'send_code' });
  expect(seen.urls.filter(u => /sample\.buyer|SAMPL0/i.test(u))).toEqual([]);
});

test('owner record: needs the key, and shows what happened to each paid order', async ({ page }) => {
  await page.setViewportSize(SIZES[1]!);
  await setup(page, { pay: 'received', order: 'ready', email: 'sent' });
  await page.goto('/internal/digital-orders');
  const key = page.locator('input[type="password"]');
  await key.fill('wrong'); await key.press('Enter');
  await expect(page.locator('[data-digital-order]')).toHaveCount(0);
  await key.fill('sample-operator-key'); await key.press('Enter');
  await expect(page.locator(`[data-digital-order="${CODE}"]`)).toContainText('1 of 3 files downloaded');
  await page.locator('[data-digital-order] summary').click();
  await expect(page.locator(`[data-digital-order="${CODE}"]`)).toContainText('“Story reader”, sent in full');
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/owner-record.png`, fullPage: true });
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
  await page.setContent(receiptHtml({ code: CODE, product: DIGITAL_PRODUCTS[0]!, amount: 49_000, paidAt: new Date('2026-12-24T00:37:00Z'), orderUrl: 'https://jurassiclearning.com/my-order#t=sample', openUntil: new Date(UNTIL) }));
  await noSideScroll(page);
  await page.screenshot({ path: `${SHOTS}/receipt-${size.name}.png`, fullPage: true });
});
