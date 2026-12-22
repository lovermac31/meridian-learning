import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAID_OFFERS, paymentAmount } from '../src/config/payment';
import { orderSummary } from '../src/lib/orderSummary';
import { isPriceBarHidden } from '../src/lib/zaloFloat';

test('every product checkout has a complete order summary in both languages', () => {
  for (const offer of PAID_OFFERS.filter((entry) => entry.id !== 'story-club')) {
    for (const locale of ['en', 'vi'] as const) {
      const summary = orderSummary(offer.id, locale);
      assert.ok(summary, `${offer.id} ${locale}`);
      assert.deepEqual(summary.rows.map((row) => row.key), ['item', 'inside', 'price', 'delivery', 'refund']);
      for (const row of summary.rows) assert.ok(row.value.trim(), `${offer.id} ${locale} ${row.key}`);
      assert.ok(summary.rows[2].value.startsWith(paymentAmount(offer.amount, locale)));
      assert.equal(summary.needsTime, offer.id === 'one-to-one');
    }
  }
  assert.equal(orderSummary('story-club', 'en'), null);
  assert.equal(orderSummary('phonics-b1', 'en'), null);
});

test('the digital refund line is the published terms sentence, word for word', () => {
  for (const [file, locale] of [['src/lib/legalContent.ts', 'en'], ['src/i18n/content/legal.ts', 'vi']] as const) {
    assert.ok(readFileSync(file, 'utf8').includes(orderSummary('mango-l2', locale)!.t.refundDigital), locale);
  }
});

test('the summary sits before the payment code button', () => {
  const page = readFileSync('src/components/StoryClubReservePage.tsx', 'utf8');
  assert.ok(page.indexOf('<OrderSummary') > 0 && page.indexOf('<OrderSummary') < page.indexOf('data-get-payment-code'));
});

test('the phone price bar is off on pay steps only', () => {
  for (const [path, search] of [['/products/mango-l2', '?checkout=1'], ['/vi/products/one-to-one', '?checkout=1'], ['/story-club/reserve', ''], ['/vi/live-speaking-check', '']]) assert.equal(isPriceBarHidden(path, search), true, path);
  for (const [path, search] of [['/products', ''], ['/products/mango-l2', ''], ['/', ''], ['/business-english/checkout', '']]) assert.equal(isPriceBarHidden(path, search), false, path);
});

test('the checkout shows the order ticket and how paying works before any payment step, in both languages', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { createElement } = await import('react');
  const { CheckoutPage: StoryClubReservePage } = await import('../src/components/StoryClubReservePage');
  for (const locale of ['en', 'vi'] as const) for (const productId of ['teacher-pack-l1', 'one-to-one', 'story-club']) {
    const html = renderToStaticMarkup(createElement(StoryClubReservePage, { locale, productId }));
    const at = (needle: string) => { const i = html.indexOf(needle); assert.ok(i > 0, `${locale} ${productId}: ${needle}`); return i; };
    const pay = at('data-get-payment-code');
    assert.ok(at('class="cp-ticket"') < pay && at('data-reserve-price') < pay && at('data-checkout-care') < pay);
    // Story Club has no order summary until its refund wording is settled.
    assert.equal(html.includes('data-order-summary'), productId !== 'story-club');
  }
});
