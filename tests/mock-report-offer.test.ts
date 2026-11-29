import assert from 'node:assert/strict';
import test from 'node:test';
import { HOLIDAY_OFFERS, LIVE_CHECK_OFFER, MOCK_REPORT_OFFER, PAID_OFFERS, PRODUCT_MEMO_CODES, canonicalPaymentMemo, paidOffer, paymentQrUrl } from '../src/config/payment';
import { PRODUCTS } from '../src/i18n/content/products';
import { createPaidMemo, isMisroutableMemo } from '../api/sample-pack';

test('Mock report pass: 237.000 VND, its own prefix PR1L, unlisted', () => {
  assert.equal(MOCK_REPORT_OFFER.amount, 237_000);
  assert.equal(MOCK_REPORT_OFFER.prefix, 'PR1L');
  assert.equal(paidOffer(MOCK_REPORT_OFFER.id), MOCK_REPORT_OFFER);
  assert.ok(!PRODUCTS.some((p) => p.id === MOCK_REPORT_OFFER.id), 'not a PRODUCTS entry: no card, sitemap URL, llms line or Product JSON-LD');
  assert.ok(!PAID_OFFERS.some((o) => o.id === MOCK_REPORT_OFFER.id), 'stays out of the priced product list');
});

test('Mock report pass: PR1L collides with no other payment prefix (PR0M, the Reasoning Assessment Kit, is deliberately not used)', () => {
  const others = [...PAID_OFFERS.map((o) => o.prefix), ...HOLIDAY_OFFERS.map((o) => o.prefix), LIVE_CHECK_OFFER.prefix, 'SC', 'BL', '1T'];
  assert.ok(!others.includes(MOCK_REPORT_OFFER.prefix));
  assert.equal(PRODUCT_MEMO_CODES['reasoning-assessment-kit'], 'PR0M');
  assert.notEqual(MOCK_REPORT_OFFER.prefix, 'PR0M');
});

test('Mock report pass: server memo, QR amount and bank-stripped reconciliation (mock data only)', () => {
  const memo = createPaidMemo(MOCK_REPORT_OFFER.id, 'JE-PR1L-11111111-1111-4111-8111-111111111111');
  assert.match(memo, /^PR1L-[A-Z0-9]{6}$/);
  assert.equal(isMisroutableMemo('PR1L', memo.slice(5)), false, 'the issued suffix is not misroutable');
  const qr = new URL(paymentQrUrl(237_000, memo)!);
  assert.equal(qr.searchParams.get('amount'), '237000');
  assert.equal(qr.searchParams.get('des'), memo);
  assert.equal(canonicalPaymentMemo(`MBVCB.123 ${memo.replace('-', '')} chuyen khoan`), memo);
  assert.equal(canonicalPaymentMemo('PR0M-ABC123'), 'PR0M-ABC123', 'the Reasoning Assessment Kit code still parses as itself');
  assert.equal(canonicalPaymentMemo('BL1A2B3C'), 'BL-1A2B3C', 'Baseline memos still parse as BL');
});

test('Mock report pass page: payment-only, noindex, not in the sitemap, not localised, and no IELTS-moved redirect applies to it', async () => {
  const { MOCK_REPORT_PATH, paymentHref } = await import('../src/config/payment');
  const { resolveRouteMetadata, getExpectedPublicIndexableRoutes } = await import('../src/lib/routeMetadata');
  const vercel = (await import('../vercel.json', { with: { type: 'json' } })).default as { redirects: { source: string }[] };
  assert.equal(MOCK_REPORT_PATH, '/mock-report-pass');
  assert.doesNotMatch(MOCK_REPORT_PATH, /ielts/i, 'a neutral path: IELTS pages were moved to jurassicielts.com');
  assert.match(resolveRouteMetadata(MOCK_REPORT_PATH).robots ?? '', /noindex/);
  assert.ok(!getExpectedPublicIndexableRoutes().includes(MOCK_REPORT_PATH), 'not in the sitemap list');
  assert.ok(!vercel.redirects.some((r) => r.source.replace(/\/$/, '') === MOCK_REPORT_PATH), 'no redirect sends it away');
  assert.equal(paymentHref(MOCK_REPORT_OFFER.id, 'en'), '/mock-report-pass');
  assert.equal(paymentHref(MOCK_REPORT_OFFER.id, 'vi'), '/mock-report-pass?lang=vi');
});

test('Mock report pass: PR1L polls the AI Speaking status route and gets its own next-step wording (never the Zalo files line), EN and VI', async () => {
  const { payStatusSource, AIS_STATUS_PATH } = await import('../src/lib/payStatus');
  const { PAY_STATUS_COPY } = await import('../src/components/PayStep');
  const source = payStatusSource('PR1L-AB12CD');
  assert.equal(source.kind, 'auto');
  if (source.kind === 'auto') { assert.equal(source.family, 'mock-report'); assert.ok(source.url.startsWith(`${AIS_STATUS_PATH}?code=PR1L-AB12CD`)); }
  assert.equal((payStatusSource('PR0M-AB12CD') as { family?: string }).family, 'product', 'the Reasoning Assessment Kit is unchanged');
  for (const locale of ['en', 'vi'] as const) {
    const next = PAY_STATUS_COPY[locale].next['mock-report'];
    assert.equal(next.zalo, null);
    assert.match(next.sent, /jurassicielts\.com/);
    assert.doesNotMatch(next.sent + next.form, /Zalo/);
  }
});
