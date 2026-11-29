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
