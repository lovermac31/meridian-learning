import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAID_OFFERS, paymentAmount } from '../src/config/payment';
import { orderSummary } from '../src/lib/orderSummary';
import { PRODUCTS } from '../src/i18n/content/products';
import { isPriceBarHidden } from '../src/lib/zaloFloat';

test('every product checkout has a complete order summary in both languages', () => {
  for (const offer of PAID_OFFERS.filter((entry) => entry.id !== 'story-club')) {
    for (const locale of ['en', 'vi'] as const) {
      const summary = orderSummary(offer.id, locale);
      assert.ok(summary, `${offer.id} ${locale}`);
      const product = PRODUCTS.find((entry) => entry.id === offer.id)!;
      // Who may use it, and any AI note, are read before paying: the shop's "Buy now" skips the product page (28 Dec 2026).
      assert.deepEqual(summary.rows.map((row) => row.key), ['item', 'inside', 'price', ...(product.licence ? [] : ['use']), ...(product.credit ? ['made'] : []), 'delivery', 'refund']);
      if (!product.licence) assert.equal(summary.rows.find((row) => row.key === 'use')!.value, product[locale].forWho);
      if (product.credit) assert.equal(summary.rows.find((row) => row.key === 'made')!.value, product.credit[locale]);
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

const orderPage = async (productId: string, locale: 'en' | 'vi', page: 'CheckoutPage' | 'StoryClubReservePage' = 'StoryClubReservePage') => {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { createElement } = await import('react');
  const pages = await import('../src/components/StoryClubReservePage');
  return renderToStaticMarkup(createElement(pages[page], { locale, productId }));
};
const NOTICE = { en: '/legal/privacy', vi: '/vi/legal/privacy' } as const;
const count = (html: string, needle: string) => html.split(needle).length - 1;

test('while Story Club is a waiting list, the way onto it comes right after the ticket and the facts of the club after that', async () => {
  for (const locale of ['en', 'vi'] as const) {
    const html = await orderPage('story-club', locale);
    const at = (needle: string) => { const i = html.indexOf(needle); assert.ok(i > 0, `${locale}: ${needle}`); return i; };
    assert.ok(at('class="cp-ticket"') < at('data-cta="story-club-waiting-list"') && at('data-cta="story-club-waiting-list"') < at('id="waiting-session"'), locale);
    for (const payment of ['data-get-payment-code', 'data-payment-gate', 'data-payment-instructions', 'data-payment-qr', 'data-order-summary', 'data-checkout-care', 'type="email"', 'name="consent"']) assert.ok(!html.includes(payment), `${locale}: ${payment}`);
  }
});

test('orders for adults keep the design of 22 December, every other order has the look of the site', async () => {
  const adult = [...PRODUCTS.filter((product) => product.section === 'ielts' && !product.orderOnly).map((product) => product.id), 'live-speaking-check', 'ielts-mock-report'];
  const family = [...PRODUCTS.filter((product) => product.section !== 'ielts' && !product.orderOnly).map((product) => product.id), 'holiday-reading-challenge'];
  assert.ok(adult.length > 2 && family.includes('mango-l2') && family.includes('teacher-pack-l1') && family.includes('one-to-one') && family.includes('story-club'));
  for (const [look, ids] of [['adult', adult], ['family', family]] as const) for (const id of ids) {
    const html = await orderPage(id, 'en');
    assert.equal(html.match(/data-order-look="(\w+)"/)?.[1], look, id);
    assert.equal(count(html, '<h1'), 1, `${id}: one title`);
  }
});

test('only the two pages that keep their language in ?lang=vi bring their own language switch', async () => {
  for (const locale of ['en', 'vi'] as const) {
    for (const id of ['mango-l2', 'teacher-pack-l1', 'one-to-one', 'ielts-speaking-ladder', 'story-club', 'holiday-reading-challenge']) assert.ok(!(await orderPage(id, locale)).includes('class="cp-language"'), `${locale} ${id}`);
    for (const id of ['live-speaking-check', 'ielts-mock-report']) assert.equal(count(await orderPage(id, locale), 'class="cp-language"'), 1, `${locale} ${id}`);
  }
});

test('the consent tick is never set for the buyer, its sentence is whole, and it holds the only link to the privacy notice', async () => {
  const sentence = {
    en: 'I agree Jurassic Learning may use these details to confirm and deliver this purchase. See the privacy notice.',
    vi: 'Tôi đồng ý để Jurassic Learning sử dụng thông tin này để xác nhận và giao đơn hàng. Xem thông báo quyền riêng tư.',
  };
  for (const locale of ['en', 'vi'] as const) for (const id of ['mango-l2', 'teacher-pack-l1', 'ielts-speaking-ladder']) {
    const gate = (await orderPage(id, locale)).split('data-payment-gate')[1];
    assert.equal(count(gate, `href="${NOTICE[locale]}"`), 1, `${locale} ${id}`);
    const label = gate.match(/<label class="cp-tick">.*?<\/label>/)![0];
    assert.equal(label.replace(/<[^>]+>/g, ''), sentence[locale]);
    const box = label.match(/<input[^>]*>/)![0];
    assert.ok(/type="checkbox"/.test(box) && /name="consent"/.test(box) && /required/.test(box) && !/checked|aria-invalid/.test(box), box);
  }
});

test('a buyer meets the button first and its explanation beside it, tied to the button; the words of Story Club point down to its button', async () => {
  for (const locale of ['en', 'vi'] as const) {
    for (const id of ['mango-l2', 'one-to-one', 'ielts-speaking-ladder', 'live-speaking-check']) {
      const html = await orderPage(id, locale);
      const button = html.match(/<button[^>]*data-get-payment-code[^>]*>/)![0];
      assert.ok(button.includes('aria-describedby="get-code-note"'), `${locale} ${id}`);
      assert.ok(html.indexOf('id="get-code-note"') > html.indexOf(button), `${locale} ${id}`);
    }
    const club = await orderPage('story-club', locale, 'CheckoutPage');
    assert.ok(club.indexOf('class="cp-explain"') > 0 && club.indexOf('class="cp-explain"') < club.indexOf('data-get-payment-code'), locale);
  }
});

test('the first line of "Feel sure before you buy" is always in view, the others are one press away and in the page from the start', async () => {
  for (const id of ['mango-l2', 'one-to-one', 'ielts-speaking-ladder']) for (const locale of ['en', 'vi'] as const) {
    const care = (await orderPage(id, locale)).split('data-checkout-care')[1].split('</section>')[0];
    const fold = care.indexOf('<details>');
    assert.ok(fold > 0, `${locale} ${id}: closed at first`);
    assert.equal(count(care.slice(0, fold), '<li>'), 1, `${locale} ${id}`);
    assert.equal(count(care.slice(fold), '<li>'), 2, `${locale} ${id}`);
    assert.match(care.slice(fold), /<summary>[^<]+<\/summary>/, `${locale} ${id}`);
  }
});

test('a refused contact form names every wrong box in the order of the page, so the first one can take the focus', async () => {
  const { wrongBoxes } = await import('../src/components/StoryClubReservePage');
  const good = { name: 'Lan', phone: '+84901234567', email: 'a@example.com', location: 'VN', childAge: '', group: '' };
  const empty = { name: '', phone: '', email: '', location: '', childAge: '', group: '' };
  assert.deepEqual(wrongBoxes(good, true), []);
  assert.deepEqual(wrongBoxes(empty, false), ['name', 'email', 'location', 'phone', 'consent']);
  assert.deepEqual(wrongBoxes(good, false), ['consent']);
  assert.deepEqual(wrongBoxes({ ...good, phone: '12' }, true), ['phone']);
  assert.deepEqual(wrongBoxes({ ...good, childAge: '30', group: 'none' }, true), ['childAge', 'group']);
});

test('the letters of the order page grow with the letter size set in the browser, and a wrong box stops clear of the header', () => {
  const css = readFileSync('src/styles/checkout-page.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const letters = [...css.matchAll(/(?:font(?:-size)?|--cp-(?:h1|h2|lead|amount)):([^;}]*)/g)].map((match) => match[1]);
  assert.ok(letters.length > 10);
  for (const value of letters) assert.doesNotMatch(value, /\dpx/, value);
  assert.match(css, /\.cp-form :is\(input,select\)\{scroll-margin-top:/);
});

test('the heading of the payment part can take the focus when the pressed button is gone', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { createElement } = await import('react');
  const { CheckoutPage } = await import('../src/components/StoryClubReservePage');
  for (const locale of ['en', 'vi'] as const) {
    const html = renderToStaticMarkup(createElement(CheckoutPage, { locale, productId: 'mango-l2', initialMemo: 'PR1A-AB12CD' }));
    assert.match(html, /<h2 id="reserve-confirmation" tabindex="-1"/, locale);
  }
});
