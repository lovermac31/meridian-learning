import { strict as assert } from 'node:assert';
import { createRequire } from 'node:module';
import { before, test } from 'node:test';
import { money } from '../src/money/props';
import { addSecondCurrency, APPROVED } from '../src/money/currency';
import { PRODUCTS } from '../src/i18n/content/products';
import { PAYG } from '../src/lib/paygConfig';
import { paidOffer } from '../src/config/payment';
import { orderSummary } from '../src/lib/orderSummary';
import { matchesShop, PRICE_BANDS, shopFacts, shopSections } from '../src/lib/shopCatalogue';
import { priceBandLabel } from '../src/components/catalogue/shopCopy';

// One product, one dollar figure (review finding 4). The build shows both currencies through src/money; plain node tests do not.
// This file switches the same money() on inside React's own runtime, so the pages render here exactly as the build renders them.
const LOCALES = ['en', 'vi'] as const;
const LIVE = PRODUCTS.filter((product) => product.live);
const dong = (price: string) => Number(price.replace(/\D/g, ''));
/** A private lesson is not sold on PayPal, but its dollar price is approved too. */
const LESSON = 'one-to-one';
const LESSON_USD = Number(PAYG.amount.usd.replace(/\D/g, ''));

let page: (id: string, locale: 'en' | 'vi') => string;
let catalogue: (locale: 'en' | 'vi') => string;
let order: (productId: string, locale: 'en' | 'vi') => string;
let payStep: (productId: string, amount: number, locale: 'en' | 'vi') => string;

before(async () => {
  const runtime = createRequire(import.meta.url)('react/jsx-runtime');
  const { jsx, jsxs } = runtime;
  runtime.jsx = (type: unknown, props: never, key?: string) => jsx(type, money(type, props), key);
  runtime.jsxs = (type: unknown, props: never, key?: string) => jsxs(type, money(type, props), key);
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { ProductPage } = await import('../src/components/ProductPage');
  const { ProductsPage } = await import('../src/components/ProductsPage');
  const { CheckoutPage } = await import('../src/components/StoryClubReservePage');
  const { PayStep } = await import('../src/components/PayStep');
  order = (productId, locale) => renderToStaticMarkup(createElement(CheckoutPage, { locale, productId }));
  payStep = (productId, amount, locale) => renderToStaticMarkup(createElement(PayStep, { locale, amount, memo: 'PR1B-ABC123', productId } as never));
  page = (id, locale) => renderToStaticMarkup(createElement(ProductPage, { product: PRODUCTS.find((entry) => entry.id === id)!, locale }));
  catalogue = (locale) => renderToStaticMarkup(createElement(ProductsPage, { locale }));
});

/** The text right after an attribute, up to the next tag, with ordinary spaces. */
const after = (html: string, attribute: string) => {
  const from = html.indexOf(attribute);
  return from < 0 ? null : html.slice(html.indexOf('>', from) + 1).match(/^[^<]*/)![0].replaceAll('\u00a0', ' ');
};
const dollars = (text: string | null) => (text?.match(/US\$[\d.,]*\d/g) ?? []).map((figure) => figure.slice(3));

test('the price, the Buy button and the PayPal button of a product name the same dollars, the ones PayPal charges', () => {
  let checked = 0;
  for (const product of LIVE) for (const locale of LOCALES) {
    const html = page(product.id, locale);
    const approved = APPROVED[product.id];
    const price = after(html, `data-price="${product.id}"`);
    const buy = after(html, `data-buy-now="${product.id}"`);
    const paypal = after(html, `data-paypal-link="${product.id}"`);
    assert.ok(price, `${locale} ${product.id}: a price`);
    if (!approved) {
      assert.equal(paypal, null, `${product.id}: PayPal needs an approved price`);
      if (product.id === LESSON) { assert.deepEqual(dollars(price), [String(LESSON_USD)], `${locale}: ${price}`); continue; }
      // A converted figure says so with "≈", in the price and in the button alike.
      for (const text of [price, buy]) if (text?.includes('US$')) assert.match(text, /≈ US\$/, `${locale} ${product.id}: ${text}`);
      if (buy?.includes('US$')) assert.deepEqual(dollars(buy), dollars(price), `${locale} ${product.id}: ${buy} / ${price}`);
      continue;
    }
    const usd = String(approved.usd);
    // What PayPal really charges stands in the button's own address. (Held phonics books have no PayPal address at the moment.)
    const charged = html.match(new RegExp(`href="https://www\\.paypal\\.com/[^"]*?amount=([\\d.]+)[^"]*"[^>]*data-paypal-link="${product.id}"`))?.[1];
    if (product.category !== 'phonics') assert.equal(Number(charged), approved.usd, `${locale} ${product.id}: PayPal charges what the page says`);
    for (const [name, text] of Object.entries({ price, buy, paypal })) {
      if (text === null) continue;
      assert.deepEqual(dollars(text), [usd], `${locale} ${product.id} ${name}: ${text}`);
      assert.ok(!text.includes('≈'), `${locale} ${product.id} ${name}: an approved price is not an estimate: ${text}`);
      checked += 1;
    }
  }
  assert.ok(checked > 200, `${checked} figures compared`);
});

test("every other place that names a product's price keeps to it too: cards, related items, questions", () => {
  for (const locale of LOCALES) for (const [where, html] of [['/products', catalogue(locale)] as const, ...LIVE.map((product) => [product.id, page(product.id, locale)] as const)]) {
    for (const [, id] of html.matchAll(/data-money-for="([^"]+)"/g)) assert.ok(PRODUCTS.some((product) => product.id === id), `${where}: ${id} is a product`);
    for (const match of html.matchAll(/data-money-for="([^"]+)"[^>]*>([^<]*)/g)) {
      const [, id, text] = match;
      const approved = APPROVED[id];
      // Only where the text is this product's price: a question may name another sum.
      const own = text.match(/^\D{0,40}?([\d.,]+)\s?₫/)?.[1];
      if (!own || dong(own) !== dong(PRODUCTS.find((product) => product.id === id)!.price)) continue;
      const figures = dollars(text.replaceAll('\u00a0', ' ').slice(0, text.indexOf(own) + 40));
      const usd = id === LESSON ? LESSON_USD : approved?.usd;
      if (usd) assert.equal(figures[0], String(usd), `${locale} ${where}: ${id}: ${text.slice(0, 90)}`);
      else if (figures.length) assert.ok(text.includes('≈'), `${locale} ${where}: ${id} is a converted figure: ${text.slice(0, 90)}`);
    }
  }
});

test('what costs nothing says Free or Miễn phí on the page; real prices are untouched', async () => {
  const { shownPrice } = await import('../src/lib/shownPrice');
  assert.deepEqual([shownPrice('0₫', 'en'), shownPrice('0₫', 'vi'), shownPrice('10.000₫', 'en'), shownPrice('190.000₫', 'vi')], ['Free', 'Miễn phí', '10,000₫', '190.000₫']);
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { setServerLocation } = await import('../src/lib/ssrLocation');
  const { HomeOverhaul } = await import('../src/components/HomeOverhaul');
  for (const [path, word] of [['/', 'Free'], ['/vi', 'Miễn phí']] as const) {
    setServerLocation(path);
    const words = renderToStaticMarkup(createElement(HomeOverhaul, { onNavigate: () => {} })).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]*>/g, '|').replace(/\|+/g, '|');
    assert.match(words, new RegExp(`Story Quest[^|]*\\|${word}\\|`), `${path}: the free activity says ${word}`);
    assert.doesNotMatch(words, /(?<![\d.,])0\s?₫|US\$0(?![\d.,])/, `${path}: no zero price`);
  }
  setServerLocation('/');
});

test('the regional price line shows both currencies, and a free thing would say Free, not a zero price', () => {
  for (const locale of LOCALES) {
    for (const level of [1, 2, 3, 4, 5]) {
      const html = page(`story-workbooks-l${level}`, locale);
      const line = html.match(/<p[^>]*data-regional-note=[^>]*>([\s\S]*?)<\/p>/)?.[1].replace(/<[^>]*>/g, '') ?? '';
      assert.ok(dollars(line).length >= 2, `${locale} level ${level}: from … to …: ${line}`);
      assert.equal(line.match(/US\$[\d.]+\s\((?:≈\s)?[\d.,]+₫\)/g)?.length, 2, `${locale} level ${level}: both prices, both currencies: ${line}`);
    }
    for (const html of [catalogue(locale), ...LIVE.map((product) => page(product.id, locale))]) {
      const words = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]*>/g, ' ');
      assert.doesNotMatch(words, /(?<![\d.,])0\s?₫|US\$0(?![\d.,])/);
    }
  }
});

test('a product costs the same dollars on the home page and the level pages as in the shop, and the month of lessons is US$217 everywhere', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { BookShelf } = await import('../src/components/home/HomeSections');
  const { HomeOverhaul } = await import('../src/components/HomeOverhaul');
  const { LevelFamily } = await import('../src/components/series/LevelFamily');
  const { getLocalizedSeriesLevels } = await import('../src/i18n/content/series');
  const { setServerLocation } = await import('../src/lib/ssrLocation');
  let checked = 0;
  for (const locale of LOCALES) {
    setServerLocation(locale === 'vi' ? '/vi' : '/');
    const levels = getLocalizedSeriesLevels(locale);
    const parts = [
      renderToStaticMarkup(createElement(BookShelf, { locale })),
      renderToStaticMarkup(createElement(HomeOverhaul, { onNavigate: () => {} })),
      ...levels.map((level) => renderToStaticMarkup(createElement(LevelFamily, { level, levels, locale, onSelectLevel: () => {} }))),
    ];
    for (const html of parts) {
      for (const [, id, text] of html.matchAll(/data-money-for="([^"]+)"[^>]*>([^<]*)</g)) {
        const approved = APPROVED[id];
        if (!approved || dong(text.split('(')[0]) !== approved.vnd) continue;
        assert.deepEqual(dollars(text), [String(approved.usd)], `${locale} ${id}: ${text}`);
        checked += 1;
      }
    }
  }
  setServerLocation('/');
  assert.ok(checked >= 20, `only ${checked} prices checked`);
  assert.equal(addSecondCurrency('5,600,000₫'), '5,600,000₫ (US$217)');
});

test('the order page asks for the same dollars as the Buy button: on the ticket, in the summary and at the payment code', () => {
  let checked = 0;
  for (const locale of LOCALES) for (const product of LIVE) {
    const offer = paidOffer(product.id);
    const approved = APPROVED[product.id];
    if (!offer || !approved || offer.amount !== approved.vnd || product.id === 'story-club') continue;
    const html = order(product.id, locale);
    const ticket = html.match(/data-reserve-price[^>]*>([^<]*)/)?.[1] ?? '';
    const summary = html.match(new RegExp(`${orderSummary(product.id, locale)!.t.price}</dt><dd[^>]*>([^<]*)`))?.[1] ?? '';
    const code = payStep(product.id, offer.amount, locale).match(/data-payment-amount[^>]*>([^<]*)/)?.[1] ?? '';
    for (const [where, text] of Object.entries({ ticket, summary, code })) assert.deepEqual(dollars(text).map(Number), [approved.usd], `${locale} ${product.id} ${where}: ${text}`);
    checked += 1;
  }
  assert.ok(checked > 50, `${checked} order pages compared`);
});

test('a price band names the dollars its own products cost', () => {
  for (const locale of LOCALES) for (const band of PRICE_BANDS) {
    const [low, high] = dollars(priceBandLabel(band.id, locale)).map(Number);
    const inside = shopSections(locale).flatMap((section) => section.cards).filter((card) => matchesShop(shopFacts(card.id), { price: band.id }));
    assert.ok(inside.length > 0, band.id);
    for (const card of inside) {
      const [usd] = dollars(addSecondCurrency(card.price, { vi: false, productId: card.id })).map(Number);
      assert.ok(usd >= low && usd <= high, `${locale} ${band.id}: ${card.id} costs US$${usd}, the label says US$${low} to US$${high}`);
    }
  }
});
