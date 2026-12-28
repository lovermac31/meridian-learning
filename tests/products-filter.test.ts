import { PHONICS_SHOWN, withoutHeldPhonics } from '../src/config/phonicsHold';
import { shownPrice } from '../src/lib/shownPrice';
import { expectedInLocale } from './helpers/starters-locale';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductsPage, productAnchor, shopView } from '../src/components/ProductsPage';
import { ProductPage } from '../src/components/ProductPage';
import { SHOP_FINDER_ID } from '../src/components/catalogue/ShopFinder';
import { IELTS_MOVED_SECTION, PAUSED_COPY, PRODUCTS, PRODUCT_SECTIONS, PRODUCT_SEGMENTS, PRODUCT_FORMER_IDS, WORKBOOKS_SEGMENT, WORKBOOK_AGES, productsPage } from '../src/i18n/content/products';
import { FEATURED_PRODUCTS, FIRST_SHOWN, PRICE_BANDS, SHOP_TYPES, shopFacts, shopResults, shopSections } from '../src/lib/shopCatalogue';
import { isMovedToJurassicielts } from '../src/config/movedToJurassicielts';
import { glue } from '../src/i18n/glue';

// The shop (28 Dec 2026, review finding 2): one finder (age, level, reader, kind, price) above one grid of compact cards.
// It replaces the five segment tiles, the two audience cards, the two pickers and the one wide card per row of 2 Nov 2026.
// SSR renders every card (search engines and deep links see them). Each list shows its first rows, says how many products
// it holds and opens on request, so the books are visible without a click (Jay, 4 Nov 2026).
// IELTS migration P6 (15 Nov 2026): the IELTS cards left /products for jurassicielts.com. Their section has no cards and
// no filter; one moved card (#ielts, data-ielts-moved) links JurassicIELTS /solutions/ instead.
const ON_ALL = PRODUCTS.filter((p) => p.live && p.section !== IELTS_MOVED_SECTION);
// A held Starters product (STARTERS_VI_PUBLIC false) has no /vi card; with the flag true (27 Nov 2026) expectedInLocale lists them on /vi too.
const onProducts = (locale: 'en' | 'vi') => ON_ALL.filter((p) => expectedInLocale(p.id, locale));
const MOVED = PRODUCTS.filter((p) => p.live && p.section === IELTS_MOVED_SECTION);
const STORY_BOOKS = ['story-workbooks-l1', 'rr-l1-wind-sun-yellow-coat', 'story-workbooks-l2', 'mango-l2', 'story-workbooks-l3', 'story-workbooks-l4', 'story-workbooks-l5'];
const plain = (html: string) => html.replaceAll('<!-- -->', '').replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&');
const shop = (locale: 'en' | 'vi') => plain(renderToStaticMarkup(createElement(ProductsPage, { locale })));
const cardOf = (html: string, id: string) => {
  const start = html.search(new RegExp(`<li class="product-row[^"]*" id="${id}"`));
  assert.ok(start >= 0, `${id}: has a card`);
  return html.slice(start, html.indexOf('</li>', start));
};
const words = (html: string) => html.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

for (const locale of ['en', 'vi'] as const) {
  const ON_PRODUCTS = onProducts(locale);
  test(`finder ${locale}: age, level, reader, kind and price with real choices and true counts; the first rows show, and each list says how many it holds`, () => {
    const html = shop(locale);
    const finder = html.match(/<section id="shop-finder"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.ok(finder, 'the finder renders');
    assert.ok(html.indexOf('data-shop-finder') < html.indexOf('data-category-panel='), 'above the first list');
    // The names in the address are a contract with the home page: /products?age=8-10&for=home.
    const rows = [...finder.matchAll(/<div role="group"[^>]*data-shop-filter="([^"]+)">([\s\S]*?)<\/div>/g)].map((m) => ({
      name: m[1],
      pressed: [...m[2].matchAll(/aria-pressed="(true|false)"/g)].map((b) => b[1]),
      values: [...m[2].matchAll(/data-value="([^"]+)"/g)].map((b) => b[1]),
    }));
    assert.deepEqual(rows.map(({ name, values }) => [name, values]), [
      ['age', ['4-7', '8-10', '11-14', '15-up']],
      ['level', ['1', '2', '3', '4', '5']],
      ['for', ['home', 'teachers', 'schools']],
    ]);
    for (const { name, pressed, values } of rows) assert.deepEqual(pressed, ['true', ...values.map(() => 'false')], `${name}: "all" is pressed, nothing else`);
    // Kind and price: each choice tells its true number of products. A story book is also a workbook; a price is one price.
    const total = withoutHeldPhonics(productsPage(locale).sections).reduce((sum, section) => sum + section.cards.length, 0);
    assert.equal(total, ON_PRODUCTS.length, 'one card per live non-IELTS product, read from the data');
    const dong = (price: string) => Number(price.replace(/\D/g, ''));
    const expected = {
      type: SHOP_TYPES.map((id) => [id, ON_PRODUCTS.filter((p) => shopFacts(p.id).types.includes(id)).length]),
      price: PRICE_BANDS.map(({ id, from, to }) => [id, ON_PRODUCTS.filter((p) => dong(p.price) >= from && (to === null || dong(p.price) <= to)).length]),
    };
    for (const name of ['type', 'price'] as const) {
      const select = finder.match(new RegExp(`<select[^>]*data-shop-filter="${name}">([\\s\\S]*?)</select>`))![1];
      const options = [...select.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)];
      assert.equal(options[0][1], '', `${name}: the first choice is "all"`);
      const counted = options.slice(1).map((m) => [m[1], Number(m[2].split(' · ').pop())]);
      assert.deepEqual(counted, expected[name], `${name}: true counts`);
      assert.ok(counted.every(([, count]) => Number(count) > 0), `${name}: no choice that finds nothing`);
      if (name === 'price') assert.equal(counted.reduce((sum, [, count]) => sum + Number(count), 0), total, 'price: every product once');
    }
    for (const p of ON_PRODUCTS) assert.ok(shopFacts(p.id).types.length > 0, `${p.id}: some kind finds it`);
    assert.doesNotMatch(finder, /ielts/i, 'no IELTS filter (its section has no cards)');
    assert.deepEqual(PRODUCT_SEGMENTS, ['families', 'phonics', 'story-workbooks', 'practice-tests', 'teachers', 'centres', 'ielts'], 'Phonics, then Story Workbooks, right after Families (15 Nov 2026); Practice tests after Story Workbooks (27 Nov 2026)');
    assert.ok(!withoutHeldPhonics(productsPage(locale).sections).some((section) => section.id === IELTS_MOVED_SECTION), 'no IELTS section in the catalogue data');
    assert.match(html, /<section id="ielts" aria-labelledby="ielts-h" class="[^"]*products-category[^"]*" data-ielts-moved="">/, 'the one moved IELTS card');

    // The lists: first rows shown, the rest folded in the page, and one honest "Show all" with the list's own number.
    let shown = 0;
    for (const section of shopSections(locale)) {
      assert.match(html, new RegExp(`<section id="${section.id}" aria-labelledby="${section.id}-h" class="[^"]*products-category[^"]*" data-category-panel="${section.id}">`), `${section.id}: visible`);
      const start = html.indexOf(`<section id="${section.id}"`);
      const list = html.slice(start, html.indexOf('</section>', start));
      const cards = [...list.matchAll(/<li class="product-row[^"]*" id="([^"]+)"( data-more="")?>/g)];
      assert.deepEqual(cards.map((m) => m[1]), section.cards.map((card) => card.id), `${section.id}: every card, in the shop's order`);
      assert.deepEqual([...cards.map((m) => m[1])].sort(), ON_PRODUCTS.filter((p) => p.section === section.id).map((p) => p.id).sort(), `${section.id}: the same products as the data, once each`);
      assert.deepEqual(cards.map((m) => !m[2]), cards.map((_, index) => index < FIRST_SHOWN[section.id]), `${section.id}: the first ${FIRST_SHOWN[section.id]} show`);
      shown += Math.min(cards.length, FIRST_SHOWN[section.id]);
      const button = list.match(/<button type="button"[^>]*data-products-show-all="([^"]+)">([^<]+)<\/button>/);
      if (cards.length > FIRST_SHOWN[section.id]) assert.deepEqual([button?.[1], button?.[2]], [section.id, locale === 'vi' ? `Xem tất cả ${cards.length} sản phẩm` : `Show all ${cards.length} products`], `${section.id}: honest count on the button`);
      else assert.equal(button, null, `${section.id}: no "show all" when everything shows`);
    }
    assert.match(finder, new RegExp(`<p tabindex="-1" class="shop-count" role="status" data-products-count="${total}">${locale === 'vi' ? `Hiển thị ${shown}/${total} sản phẩm` : `Showing ${shown} of ${total} products`}</p>`, 'i'), 'the count line is honest and is read out when it changes');
    assert.doesNotMatch(html, /<li class="product-row[^>]* hidden/, 'a folded card is folded by the page style only: with scripts off, every card shows');
    assert.match(html, /<noscript><style>\.shop-grid > \[data-more\] \{ display: grid !important; \}/, 'with scripts off, every card shows');

    // The seven story books, then the featured five, are the families' first cards.
    assert.deepEqual(shopSections(locale)[0].cards.slice(0, FIRST_SHOWN.families).map((card) => card.id), [...STORY_BOOKS, ...FEATURED_PRODUCTS]);
    assert.equal(FEATURED_PRODUCTS.length, 5, 'five featured: the IELTS Speaking Ladder left with the IELTS cards');
    assert.ok(!(FEATURED_PRODUCTS as readonly string[]).includes('ielts-speaking-ladder'), 'the IELTS Speaking Ladder is not featured');
    assert.equal(FEATURED_PRODUCTS[0], 'one-to-one', 'one-to-one lessons lead (ADR-20261223-FAMILY-SITE); the Baseline is for IELTS learners');
    for (const id of FEATURED_PRODUCTS) assert.ok(PRODUCTS.find((p) => p.id === id)?.live, `${id} is a live product`);
  });

  test(`cards ${locale}: one compact card per product, in the same order everywhere: name, picture, sample, status, facts, price, one button`, () => {
    const html = shop(locale);
    assert.equal((html.match(/<li [^>]*id="/g) ?? []).length, ON_PRODUCTS.length);
    for (const product of MOVED) assert.ok(!html.includes(`id="${product.id}"`), `${product.id}: no IELTS card on /products`);
    const label = locale === 'vi' ? 'Xem chi tiết' : 'View details';
    let eager = 0;
    for (const product of ON_PRODUCTS) {
      const card = cardOf(html, product.id);
      const facts = shopFacts(product.id);
      const at = (marker: string) => card.indexOf(marker);
      const title = `<h3 class="shop-card-title"><a href="${locale === 'vi' ? '/vi' : ''}/products/${product.id}" data-product-page="${product.id}">${glue(product[locale].title)}</a></h3>`;
      assert.ok(card.includes(title), `${product.id}: the whole title, linked to the product's own page`);
      // The long text left the card. The next test proves that the product's own page carries it.
      for (const key of ['problem', 'inside', 'forWho'] as const) assert.ok(!card.includes(plain(product[locale][key])), `${product.id}: no long "${key}" text`);
      assert.ok(words(card).length < 260, `${product.id}: a short card (${words(card).length} letters)`);
      // Links and buttons: the title, one sample button when there is a sample, one main button. Nothing inside a link.
      assert.equal((card.match(/<a /g) ?? []).length, 2, `${product.id}: two links`);
      assert.doesNotMatch(card, /<a [^>]*>(?:(?!<\/a>)[\s\S])*<(?:a|button) /, `${product.id}: no nested link`);
      assert.equal((card.match(/<button /g) ?? []).length, product.sample ? 1 : 0, `${product.id}: the sample is offered once`);
      if (product.sample) assert.ok(card.includes(`<div id="${product.id}-sample" class="shop-shelf-edge scroll-mt-24" data-sample="${product.id}">`) && card.includes(`data-sample-open="${product.id}"`), `${product.id}: sample button and its old address`);
      else assert.ok(!card.includes('data-sample-open='), `${product.id}: no sample button without a sample`);
      assert.match(card, new RegExp(`<img [^>]*alt="[^"]+"[^>]* loading="(?:lazy|eager)"[^>]*data-product-image="${product.id}"`), `${product.id}: a named picture`);
      eager += (card.match(/loading="eager"/g) ?? []).length;
      // An age only when the catalogue states one, in the words of a guide.
      if (facts.ages) assert.match(card, locale === 'vi' ? /data-age-guide="[^"]+">Gợi ý: (?:từ )?\d[^<]* tuổi</ : /data-age-guide="[^"]+">Usually ages \d/, `${product.id}: an age guide`);
      else assert.ok(!card.includes('data-age-guide='), `${product.id}: no invented age`);
      assert.ok(card.includes(`data-price="${product.id}">${shownPrice(product.price, locale)}<`), `${product.id}: price`);
      const order = [`data-product-page="${product.id}"`, `data-product-image="${product.id}"`, ...(product.sample ? [`data-sample="${product.id}"`] : []), ...(facts.status === 'sale' ? [] : ['data-status=']), ...(facts.ages ? ['data-age-guide='] : []), `data-price="${product.id}"`, '<div class="shop-card-action">'];
      assert.deepEqual(order.map(at), [...order.map(at)].sort((a, b) => a - b), `${product.id}: the parts stand in one order`);
      assert.ok(order.every((marker) => at(marker) >= 0), `${product.id}: every part is there`);
      const action = card.slice(at('<div class="shop-card-action">'));
      if (product.paused) {
        // Paused (audit fix 4, 11 Nov 2026): the waitlist note; no buy, order or PayPal button.
        assert.ok(!action.includes('data-buy-now=') && !action.includes('data-cta='), `${product.id}: no buy button`);
        assert.ok(action.includes(`href="/go/zalo/${product.id}?utm_content=${product.id}-waitlist&utm_source=products"`) && action.includes(PAUSED_COPY[locale].cta), `${product.id}: Zalo waitlist link`);
      } else if (facts.status === 'sale') {
        assert.ok(!card.includes('data-status='), `${product.id}: simply for sale, no badge`);
        assert.ok(action.includes(`data-buy-now="${product.id}"`) && action.includes(`data-cta="product-${product.id}"`) && action.includes(`href="${locale === 'vi' ? '/vi' : ''}/products/${product.id}?checkout=1"`), `${product.id}: Buy goes to its order page`);
      } else {
        // A lesson to arrange, a waiting list or an order by message never says "Buy".
        assert.ok(!card.includes('data-buy-now='), `${product.id}: no Buy now`);
        assert.ok(action.includes(`data-cta="product-${product.id}"`) && action.includes(`>${label}</a>`), `${product.id}: "${label}"`);
      }
      assert.doesNotMatch(card, /paypal\.com to Jurassic Learning|paypal\.com cho Jurassic Learning/, `${product.id}: no PayPal paragraph on the card`);
      assert.doesNotMatch(card, /aria-expanded|data-open=|inert=/, `${product.id}: no fold, the card is open`);
    }
    assert.equal(eager, 2, 'the first row on a phone loads at once (the site-quality rule), the rest when it comes near');
  });

  test(`nothing left the site ${locale}: each product page carries every long detail and every way to order that left its card`, () => {
    for (const product of ON_PRODUCTS) {
      const html = plain(renderToStaticMarkup(createElement(ProductPage, { product, locale })));
      const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
      for (const key of ['title', 'problem', 'inside', 'forWho'] as const) assert.ok(main.includes(plain(product[locale][key])), `${product.id}: ${key}`);
      // PayPal opens paypal.com at once, without the order page: who may use the files is read first (TS-3, 28 Dec 2026).
      if (product.paypal && !product.paused && !product.licence) {
        const [use, pay] = [plain(product[locale].forWho), `data-paypal-link="${product.id}"`].map((mark) => main.indexOf(mark));
        assert.ok(use > 0 && use < pay, `${product.id}: who may use it comes before PayPal`);
      }
      assert.ok(main.includes(product[locale].label), `${product.id}: label`);
      for (const key of ['credit', 'licence', 'deliveryLine'] as const) if (product[key]) assert.ok(main.includes(plain(product[key]![locale])), `${product.id}: ${key}`);
      // A set stands its books on a shelf: every title, in order, as real text in a list (AR-4, 28 Dec 2026); a single book is its own title.
      if ((product.books?.length ?? 0) > 1) {
        const shelf = main.slice(main.indexOf(`data-workbook-books="${product.id}"`)).split('</ol>')[0];
        const titles = [...shelf.matchAll(/<li\b(?:(?!<\/li>)[\s\S])*?class="book-cover-title" lang="en">([^<]+)</g)].map(([, title]) => title);
        assert.deepEqual(titles, product.books!.map(plain), `${product.id}: every book by name, in order`);
      } else for (const book of product.books ?? []) assert.ok(main.includes(plain(book)), `${product.id}: ${book} by name`);
      if (product.sample) assert.ok(main.includes(`data-sample="${product.id}"`), `${product.id}: sample`);
      // A film shows only while its page is here; a page moved to jurassicielts.com has no film to open.
      if (product.video) assert.equal(/<video|<iframe|data-product-video/.test(main), !isMovedToJurassicielts(`/products/${product.id}`), `${product.id}: film`);
      if (product.paused) {
        assert.ok(main.includes(PAUSED_COPY[locale].note) && main.includes(`data-paused-waitlist="${product.id}"`), `${product.id}: waitlist text and link`);
        assert.ok(!main.includes('data-buy-now=') && !main.includes('data-paypal-link=') && !main.includes('data-order-code='), `${product.id}: no buy button`);
        continue;
      }
      assert.equal(main.includes('data-buy-now='), !product.orderOnly, `${product.id}: Buy now, unless it is ordered by message`);
      assert.ok(main.includes(`data-cta="product-page-${product.id}"`), `${product.id}: the other way to order`);
      if (product.paypal) assert.ok(main.includes(`data-paypal-link="${product.id}"`), `${product.id}: PayPal`);
      if (product.delivery) assert.ok(main.includes(`data-delivery="${product.id}"`), `${product.id}: payment and delivery line`);
    }
  });

  test(`anchors ${locale}: every canonical, former, sample and IELTS subgroup anchor resolves to its category`, () => {
    // A moved IELTS card has no anchor on /products any more (its page redirects to jurassicielts.com).
    for (const product of MOVED) {
      assert.equal(productAnchor(`#${product.id}`, locale), null, `${product.id}: no card anchor`);
      assert.equal(productAnchor(`#${product.id}-sample`, locale), null, `${product.id}: no sample anchor`);
    }
    for (const product of ON_PRODUCTS) {
      // A Story Workbooks card opens the Story Workbooks segment (five cards), not the whole Families list.
      assert.deepEqual(productAnchor(`#${product.id}`, locale), { section: product.category === 'workbooks' ? 'story-workbooks' : product.category === 'phonics' ? 'phonics' : product.category === 'practice-tests' ? 'practice-tests' : product.section, product: product.id, sample: false, target: product.id });
      assert.equal(productAnchor(`#${product.id}-sample`, locale)?.sample, !!product.sample);
      for (const alias of PRODUCT_FORMER_IDS[product.id] ?? []) assert.equal(productAnchor(`#${alias}`, locale)?.product, product.id);
    }
    for (const id of PRODUCT_SECTIONS.filter((section) => section !== IELTS_MOVED_SECTION)) assert.equal(productAnchor(`#${id}`, locale)?.section, id);
    // #ielts is no filter segment now: the browser lands on the moved card's own id="ielts".
    assert.equal(productAnchor(`#${IELTS_MOVED_SECTION}`, locale), null);
    assert.deepEqual(productAnchor('#story-workbooks', locale), { section: 'story-workbooks', product: null, sample: false, target: 'story-workbooks' });
    assert.deepEqual(productAnchor('#phonics', locale), PHONICS_SHOWN ? { section: 'phonics', product: null, sample: false, target: 'phonics' } : null);
    assert.deepEqual(productAnchor('#practice-tests', locale), { section: 'practice-tests', product: null, sample: false, target: 'practice-tests' });
    assert.equal(productAnchor('#ielts-speaking', locale), null, 'the IELTS group headings are gone');
    assert.equal(productAnchor('#ielts-writing', locale), null, 'the IELTS group headings are gone');
    assert.equal(productAnchor('#not-a-product', locale), null);
    assert.equal(productAnchor('#%E0%A4%A', locale), null);
  });

  test(`addresses ${locale}: the query holds the filters, old # links keep working, and a link to a product always shows it`, () => {
    const nothing = { filters: {}, open: null, target: null, sample: null };
    assert.deepEqual(shopView('', '', locale), nothing);
    assert.deepEqual(shopView('?age=8-10&for=home&utm_source=home-finder', '', locale), { ...nothing, filters: { age: '8-10', for: 'home' } }, 'the home page finder');
    assert.deepEqual(shopView('?age=15-up&level=5&for=schools&type=teacher-packs&price=over-300', '', locale).filters, { age: '15-up', level: '5', for: 'schools', type: 'teacher-packs', price: 'over-300' }, 'every filter');
    assert.deepEqual(shopView('?age=99&level=12&for=nobody&type=phonics&price=free', '', locale), nothing, 'an unknown choice is no filter, never an empty shop');
    assert.deepEqual(shopView('', '#ielts', locale), nothing, 'the browser goes to the IELTS card itself');
    // A list opens in full; a kind of product becomes its filter.
    for (const { id } of shopSections(locale)) {
      assert.deepEqual(shopView('?utm_source=home-tiles', `#${id}`, locale), { ...nothing, open: id, target: id }, `#${id}`);
      assert.deepEqual(shopView('?level=2', `#${id}`, locale), { ...nothing, filters: { level: '2' }, target: SHOP_FINDER_ID }, `#${id} with a filter`);
    }
    assert.deepEqual(shopView('', '#story-workbooks', locale), { ...nothing, filters: { type: 'story-books' }, target: SHOP_FINDER_ID });
    assert.deepEqual(shopView('?utm_source=home-tiles', '#practice-tests', locale), { ...nothing, filters: { type: 'practice-tests' }, target: SHOP_FINDER_ID });
    for (const { id: list, cards } of shopSections(locale)) for (const [index, card] of cards.entries()) {
      const folded = index >= FIRST_SHOWN[list];
      assert.deepEqual(shopView('', `#${card.id}`, locale), { ...nothing, open: folded ? list : null, target: card.id }, `#${card.id}: ${folded ? 'its list opens' : 'already shown'}`);
      if (card.sample) assert.deepEqual(shopView('?utm_source=academy', `#${card.id}-sample`, locale), { ...nothing, open: folded ? list : null, target: card.id, sample: card.id }, `#${card.id}-sample opens the viewer`);
      // Filters stay only when they show the product that the link names.
      const { types } = shopFacts(card.id);
      assert.deepEqual(shopView(`?type=${types[0]}`, `#${card.id}`, locale), { ...nothing, filters: { type: types[0] }, target: card.id }, `${card.id}: inside its own kind`);
      const other = SHOP_TYPES.find((id) => !types.includes(id))!;
      assert.deepEqual(shopView(`?type=${other}`, `#${card.id}`, locale), { ...nothing, open: folded ? list : null, target: card.id }, `${card.id}: another kind would hide it, so the filter goes`);
    }
  });

  test(`hub ${locale}: trust strip, why-us and FAQ carry site copy only, no links, and the hero keeps one h1`, () => {
    const html = renderToStaticMarkup(createElement(ProductsPage, { locale }));
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    const block = (marker: string) => { const start = html.indexOf(marker); return html.slice(start, html.indexOf('</section>', start) > 0 && marker !== 'data-products-trust' ? html.indexOf('</section>', start) : html.indexOf('</ul>', start)); };
    assert.equal((block('data-products-trust').match(/<li\b/g) ?? []).length, 4, 'four trust items');
    assert.doesNotMatch(block('data-products-trust'), /<a /, 'no links in the trust strip');
    assert.equal((block('data-products-why').match(/<li\b/g) ?? []).length, 3, 'three why-us columns');
    assert.doesNotMatch(block('data-products-why'), /<a /, 'no links in why-us');
    assert.equal((block('data-products-faq').match(/<details\b/g) ?? []).length, 4, 'four FAQ items');
    assert.doesNotMatch(block('data-products-faq'), /<a /, 'no links in the FAQ');
    // Nothing from the mock's placeholder text: no student counts, guarantees or invented cities.
    assert.doesNotMatch(html, /2,400\+ Students|30-Day Guarantee|No-quibble|Ho Chi Minh|Mass Gimmicks/i);
  });

  test(`story books ${locale}: #story-workbooks shows the seven books and the holiday pack, each with its price and age guide; one card each`, () => {
    const html = shop(locale);
    const found = shopResults(shopSections(locale), shopView('', '#story-workbooks', locale).filters).map((card) => card.id);
    assert.deepEqual(found.slice(0, 7), STORY_BOOKS, 'level by level, the single story after Level 1 and the Mango single book after Level 2');
    assert.ok(found.slice(7).every((id) => shopFacts(id).types.includes('story-books')), 'nothing of another kind');
    for (const id of STORY_BOOKS) {
      const card = withoutHeldPhonics(productsPage(locale).sections).flatMap((s) => s.cards).find((c) => c.id === id)!;
      const item = cardOf(html, id);
      assert.ok(item.includes(`>${glue(card.title)}</a>`), `${id}: named`);
      assert.ok(item.includes(shownPrice(card.price, locale)), `${id}: price`);
      assert.ok(item.includes(WORKBOOK_AGES[id].replace('+', '')), `${id}: age guide`);
      assert.ok(card.forWho.includes(WORKBOOK_AGES[id].replace('+', '')), `${id}: the card's age matches "Who it's for"`);
      assert.match(item, new RegExp(`data-card-facts="${id}">Level \\d`), `${id}: level`);
      assert.equal((html.match(new RegExp(`<li class="product-row[^"]*" id="${id}"`, 'g')) ?? []).length, 1, `${id}: one card`);
      assert.equal(productAnchor(`#${id}`, locale)?.section, WORKBOOKS_SEGMENT);
    }
    // Without scripts the old address still lands on the first story book.
    assert.match(cardOf(html, 'story-workbooks-l1'), /<span id="story-workbooks" class="shop-anchor scroll-mt-24" aria-hidden="true"><\/span>/);
    assert.match(cardOf(html, 'starters-practice-test-1'), /<span id="practice-tests" class="shop-anchor scroll-mt-24" aria-hidden="true"><\/span>/);
  });

  // Audit fix 9 (11 Nov 2026) put one product per audience at the top. The covers now stand there themselves (review finding 28).
  test(`first cards ${locale}: families see the Level 1 Story Workbooks first, teachers the Level 1 Teacher Pack; no paused product leads`, () => {
    const html = shop(locale);
    const first = (section: string) => html.slice(html.indexOf(`<section id="${section}"`)).match(/<li class="product-row[^"]*" id="([^"]+)"/)![1];
    assert.equal(first('families'), 'story-workbooks-l1');
    assert.equal(first('teachers'), 'teacher-pack-l1');
    for (const { id, cards } of shopSections(locale)) for (const card of cards.slice(0, FIRST_SHOWN[id])) assert.ok(!card.paused, `${card.id}: a paused product is never among the first cards`);
    const above = html.slice(html.indexOf('<main'), html.indexOf('data-category-panel="families"'));
    assert.doesNotMatch(above, /data-audience-hero|data-category-tile|data-workbooks-level|data-buy-now/, 'nothing repeats the cards above the first list');
    assert.doesNotMatch(html.slice(html.indexOf('<main'), html.indexOf('data-products-trust')), /bg-white/, 'no white surface (brand colours only)');
  });
}

// 11 Nov 2026 (Jay: "All of those have to be perfectly aligned"): the cards of a row share their row tracks, so names,
// pictures, facts, prices and buttons line up whatever the length of the text.
test('cards line up: every card spans the same five row tracks, and nothing on the page overrides them (EN + VI)', async () => {
  const { renderRoute } = await import('../src/entry-server');
  for (const path of ['/products', '/vi/products']) {
    const html = await renderRoute(path);
    const lists = [...html.matchAll(/<ul class="shop-grid[^"]*">([\s\S]*?)<\/ul>/g)].map((m) => m[1]);
    assert.equal(lists.length, 3, `${path}: three lists`);
    for (const list of lists) {
      assert.equal((list.match(/<li /g) ?? []).length, (list.match(/<li class="product-row shop-card scroll-mt-24" /g) ?? []).length, `${path}: one kind of card, clear of the fixed header`);
      assert.equal((list.match(/<li /g) ?? []).length, (list.match(/<div class="shop-card-action">/g) ?? []).length, `${path}: one action row in each card`);
      assert.doesNotMatch(list, / style="/, `${path}: no inline style that would defeat the shared rows`);
    }
  }
  const css = readFileSync('src/styles/products.css', 'utf8');
  assert.match(css, /\.shop-card \{[^}]*grid-row: span 5;[^}]*grid-template-rows: subgrid/, 'cards share five row tracks');
  assert.match(css, /\.products-workbooks a > span:last-child \{ margin-top: auto; \}/, 'book picker: price line on the bottom edge');
});
