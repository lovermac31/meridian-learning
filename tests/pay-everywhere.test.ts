import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PAID_OFFERS, BANK_CONFIG, canonicalPaymentMemo, paymentQrUrl, paymentHref } from '../src/config/payment';
import { PROVEN_DELIVERY_IDS } from '../src/config/pausedProducts';
import { BUSINESS_FORMATS } from '../src/config/businessEnglish';
import { digitalProduct } from '../api/_lib/digitalDelivery';
import { PAUSED_PRODUCTS, createPaidMemo, coerceSampleInput, toSampleLead } from '../api/sample-pack';
import { PRODUCTS } from '../src/i18n/content/products';
import { sampleLeadNotes } from '../api/_lib/notionCrmWriter';
import { PayStep } from '../src/components/PayStep';
import { validateStoryClubReserve } from '../src/lib/storyClubReserve';
import { resolveLocalizedRoute } from '../src/i18n/routing';

const amounts: Record<string, number> = {
  'story-club': 590000, baseline: 690000, 'one-to-one': 5600000, 'printable-pack': 149000,
  'parent-pack-l1': 249000, 'parent-pack-l2': 249000, 'parent-pack-l3': 249000,
  'holiday-reading-challenge': 149000, 'story-workbooks-l1': 290000, 'story-workbooks-l2': 290000, 'story-workbooks-l3': 290000,
  'story-workbooks-l4': 290000, 'story-workbooks-l5': 290000, 'teacher-pack-l1': 690000, 'teacher-pack-l2': 690000,
  'teacher-pack-l3': 690000, 'teacher-pack-l4': 690000, 'teacher-pack-l5': 690000, 'teacher-bundle': 2900000,
  'student-workbook-l1': 190000, 'student-workbook-l2': 190000, 'student-workbook-l3': 190000,
  'student-workbook-l4': 190000, 'student-workbook-l5': 190000, 'word-fossil-flashcards-l1': 190000,
  'thinking-cycle-set': 490000, 'thinking-cycle-posters': 149000, 'reasoning-assessment-kit': 390000,
  'centre-licence': 4900000, 'teacher-training-course': 1490000, 'pilot-class-kit': 690000,
  'curriculum-overview': 290000, 'ielts-speaking-ladder': 299000, 'ielts-one-to-one-starter': 149000,
  'ielts-cue-card-bank': 199000, 'writing-baseline': 79000, 'ielts-writing-ladder-task2': 299000,
  'ielts-writing-task1-method': 199000, 'ielts-essay-bank-task2': 199000, 'ielts-writing-teacher-pack': 690000,
  'ielts-reading-ladder': 250000, 'ielts-listening-profiler': 299000, 'ielts-diagnostic-mock': 199000,
  'ielts-writing-band-up': 499000, 'ielts-speaking-band-up': 449000, 'ielts-four-skill-kit': 999000,
  // Mango pilot single workbook (Jay, 11 Nov 2026: "Yes, 49k").
  'mango-l2': 49000,
  'rr-l1-wind-sun-yellow-coat': 49000,
  // Thinking Expeditions Level 1 (Jay's "GO 190k", relayed by the master, 17 Nov 2026).
  'thinking-expeditions-l1': 190000,
  // Thinking Expeditions Level 2 (17 Nov 2026): the master's proposal, 190.000₫ as Level 1; approved by Jay merging the site PR.
  'thinking-expeditions-l2': 190000,
};

test('every priced offer has an approved price and a unique stable memo namespace', () => {
  assert.deepEqual(PAID_OFFERS.map(o => o.id).sort(), Object.keys(amounts).sort());
  assert.equal(new Set(PAID_OFFERS.map(o => o.prefix)).size, PAID_OFFERS.length);
  assert.equal(BANK_CONFIG.bank, 'MBBank');
  assert.equal(BANK_CONFIG.account, '0269494315526');
});

for (const offer of PAID_OFFERS) test(`${offer.id}: server memo, exact QR amount and memo, dashless bank reconciliation, two-field intake`, () => {
  const key = '11111111-1111-4111-8111-111111111111';
  const memo = createPaidMemo(offer.id, key);
  assert.equal(offer.amount, amounts[offer.id]);
  assert.match(memo, new RegExp(`^${offer.prefix}-[A-Z0-9]{6}$`));
  assert.equal(createPaidMemo(offer.id, key), memo, 'retry is stable');
  assert.notEqual(createPaidMemo(offer.id, key + '2'), memo, 'different orders have distinct fixtures');
  const qr = new URL(paymentQrUrl(offer.amount, memo)!);
  assert.equal(qr.origin + qr.pathname, 'https://qr.sepay.vn/img');
  assert.equal(qr.searchParams.get('amount'), String(amounts[offer.id]));
  assert.equal(qr.searchParams.get('des'), memo);
  assert.equal(qr.searchParams.get('acc'), '0269494315526');
  assert.equal(qr.searchParams.get('bank'), 'MBBank');
  for (const value of [memo, memo.replace('-', ''), memo.replace('-', ' '), `PAY ${memo.toLowerCase()} thanks`]) assert.equal(canonicalPaymentMemo(value), memo);
  assert.equal(canonicalPaymentMemo(memo + 'X'), null);
  const lead = toSampleLead(coerceSampleInput({ product: offer.id, name: 'Synthetic Parent', phone: '0396085076', email: 'parent@example.test', location: 'VN', consent: true, submissionKey: key, amount: 1, memo: 'SC-HACKED' }));
  // Paused products (audit fix 4, 11 Nov 2026) keep their memo namespace for bank reconciliation but take no new order.
  if (PAUSED_PRODUCTS.has(offer.id)) return assert.deepEqual(lead, { error: 'product' });
  if ('error' in lead) return assert.fail(lead.error);
  assert.equal(lead.product, offer.id);
  assert.equal(lead.childAge, undefined);
  assert.equal(lead.paymentMemo, undefined, 'client cannot supply canonical memo');
  assert.match(sampleLeadNotes(lead), /child age: not given/);
  assert.match(sampleLeadNotes(lead), /preferred group: not given/);
  for (const locale of ['en', 'vi'] as const) {
    const html = renderToStaticMarkup(createElement(PayStep, { locale, amount: offer.amount, memo, productId: offer.id }));
    assert.ok(html.includes('https://qr.sepay.vn/img?'));
    assert.match(html, /data-payment-qr/);
    assert.doesNotMatch(html, /vietqr-story-club\.png|enter the amount|nhập số tiền/i);
    const path = new URL(paymentHref(offer.id, locale), 'https://example.invalid');
    assert.equal(resolveLocalizedRoute(path.pathname).locale, locale);
  }
});

test('optional age/group stay validated when supplied; name and Zalo remain mandatory', () => {
  const values = { name: 'Synthetic', phone: '0396085076', email: 'parent@example.test', location: 'VN', childAge: '', group: '' };
  assert.equal(validateStoryClubReserve(values), null);
  assert.equal(validateStoryClubReserve({ ...values, name: '' }), 'name');
  assert.equal(validateStoryClubReserve({ ...values, phone: '' }), 'phone');
  assert.equal(validateStoryClubReserve({ ...values, childAge: '4' }), 'age');
  assert.equal(validateStoryClubReserve({ ...values, group: 'invented' }), 'group');
  assert.deepEqual(toSampleLead(coerceSampleInput({ product: 'baseline', name: 'Synthetic', email: 'test@example.invalid', consent: true })), { error: 'phone' });
  assert.throws(() => createPaidMemo('unknown', 'id'), /Invalid reservation/);
  assert.equal(canonicalPaymentMemo('PRZZABC123'), null);
});

test('missing bank config disables the dynamic QR; invalid amount or memo cannot produce a URL', () => {
  for (const key of ['bank', 'account', 'name'] as const) assert.equal(paymentQrUrl(590000, 'SC-ABC123', { ...BANK_CONFIG, [key]: '' }), null);
  for (const amount of [0, -1, 1.5, NaN, Infinity]) assert.throws(() => paymentQrUrl(amount, 'SC-ABC123'));
  assert.throws(() => paymentQrUrl(590000, 'SC-BAD&amount=1'));
});

test('meeting CTAs use attributed Zalo links and never render payment instructions', async () => {
  const { readFileSync } = await import('node:fs');
  const { getBotUIPublicDestination } = await import('../src/lib/botUiRoutes');
  for (const key of ['discovery', 'institutionalGetStarted'] as const) assert.match(getBotUIPublicDestination(key).path, /^\/go\/zalo\?utm_source=assistant&utm_content=[a-z-]+$/);
  for (const file of ['WorldWisePage', 'PilotProgrammePage', 'MethodologyPage', 'AuditSprintPage', 'CefrAlignmentPage', 'DiscoveryPage', 'TeacherStandardsPage', 'CompaniesPage']) {
    const source = readFileSync(`src/components/${file}.tsx`, 'utf8');
    assert.match(source, /href="\/go\/zalo\?utm_source=[a-z-]+&utm_content=(discovery-call|book-call)"/);
    assert.doesNotMatch(source, /<PayStep|data-payment-qr|to=\{'\/discovery'\}/);
  }
});

test('paused products: the server list matches products.ts, and no paused product takes a new order (audit fix 4)', () => {
  assert.deepEqual([...PAUSED_PRODUCTS].sort(), PRODUCTS.filter(p => p.paused).map(p => p.id).sort());
  // Jay, 24 Dec 2026: no sale without proven delivery. A product that promises files is either proven or paused, and nothing else is.
  assert.deepEqual([...PAUSED_PRODUCTS].sort(), PRODUCTS.filter(p => p.delivery && !PROVEN_DELIVERY_IDS.includes(p.id)).map(p => p.id).sort());
  for (const id of PROVEN_DELIVERY_IDS) assert.ok(digitalProduct(id), `${id}: proven means the automatic delivery covers it`);
  for (const id of ['story-club', 'baseline', 'one-to-one', 'writing-baseline', 'live-speaking-check', 'ielts-mock-report', ...BUSINESS_FORMATS.map(f => f.id)]) assert.equal(PAUSED_PRODUCTS.has(id), false, `${id}: a service stays on sale`);
});

test('Mango pilot: 49000₫ with order code MANGO-L2 and its own memo namespace (audit fix 1)', async () => {
  const { orderCode } = await import('../src/lib/productsSource');
  const mango = PAID_OFFERS.find(o => o.id === 'mango-l2')!;
  assert.equal(mango.amount, 49000);
  assert.equal(mango.prefix, 'PR1A');
  for (const source of [null, 'products', 'fb-teachers', 'facebook']) assert.equal(orderCode(source, 'mango-l2'), 'MANGO-L2');
  assert.equal(PRODUCTS.find(p => p.id === 'mango-l2')!.price, '49.000₫');
});

test('Mango checkout: every Zalo link carries MANGO-L2, even after first-touch utm is applied; other products unchanged', async () => {
  const { checkoutZaloHref } = await import('../src/lib/productsSource');
  const { withFirstTouch } = await import('../src/lib/utmFirstTouch');
  const { StoryClubReservePage } = await import('../src/components/StoryClubReservePage');
  const touch = { utm_source: 'facebook', utm_content: 'post-12', utm_medium: 'social', utm_campaign: 'mango' } as never;
  for (const content of ['prepayment-question', 'prepare-failed', 'after-submit']) {
    const href = checkoutZaloHref('mango-l2', 'checkout', content);
    assert.match(href, /^\/go\/zalo\/mango-l2\?/);
    assert.match(withFirstTouch(href, touch), /[?&]code=MANGO-L2(&|$)/, `${content}: code survives first-touch`);
  }
  assert.equal(checkoutZaloHref('baseline', 'checkout', 'prepayment-question'), '/go/zalo?utm_source=checkout&utm_content=baseline-prepayment-question');
  for (const locale of ['en', 'vi'] as const) {
    const mango = renderToStaticMarkup(createElement(StoryClubReservePage, { locale, productId: 'mango-l2', initialMemo: 'PR1A-AB12CD' }));
    const links = [...mango.matchAll(/href="([^"]*\/go\/zalo[^"]*)"/g)].map((m) => m[1].replaceAll('&amp;', '&'));
    assert.ok(links.length >= 2, `${locale}: checkout Zalo links rendered`);
    for (const href of links) assert.match(href, /MANGO-L2/, `${locale}: ${href}`);
    assert.match(mango, /data-checkout-order-code="mango-l2"[^>]*>[^<]*<strong>MANGO-L2<\/strong>/);
    const other = renderToStaticMarkup(createElement(StoryClubReservePage, { locale, productId: 'story-workbooks-l1', initialMemo: 'PR0Z-AB12CD' }));
    assert.doesNotMatch(other, /MANGO-L2|data-checkout-order-code/, `${locale}: other products unchanged`);
  }
});
