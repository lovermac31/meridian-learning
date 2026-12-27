import { PHONICS_SHOWN, withoutHeldPhonics } from '../src/config/phonicsHold';
import { shownPrice } from '../src/lib/shownPrice';
import { expectedInLocale } from './helpers/starters-locale';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductsPage, productAnchor } from '../src/components/ProductsPage';
import { IELTS_MOVED_SECTION, PAUSED_COPY, PRODUCTS, PRODUCT_SECTIONS, PRODUCT_SEGMENTS, PRODUCT_FORMER_IDS, WORKBOOKS_SEGMENT, WORKBOOK_AGES, productsPage } from '../src/i18n/content/products';
import { FEATURED_PRODUCTS } from '../src/components/ProductsPage';
import { isMovedToJurassicielts } from '../src/config/movedToJurassicielts';

// Stitch layout (Jay's mock, 2 Nov 2026) with featured-first (Jay, "tighten"): a segment filter row over one wide card
// per product. SSR renders all 45 cards (search engines and deep links see them) but only the six featured cards show;
// the rest sit behind the segment tiles and "Show all 45 products".
// IELTS migration P6 (15 Nov 2026): the IELTS cards left /products for jurassicielts.com. Their section has no cards, no
// tile and no hero; one moved card (#ielts, data-ielts-moved) links JurassicIELTS /solutions/ instead.
const ON_ALL = PRODUCTS.filter((p) => p.live && p.section !== IELTS_MOVED_SECTION);
// A held Starters product (STARTERS_VI_PUBLIC false) has no /vi card; with the flag true (27 Nov 2026) expectedInLocale lists them on /vi too.
const onProducts = (locale: 'en' | 'vi') => ON_ALL.filter((p) => expectedInLocale(p.id, locale));
const MOVED = PRODUCTS.filter((p) => p.live && p.section === IELTS_MOVED_SECTION);
for (const locale of ['en', 'vi'] as const) {
  const ON_PRODUCTS = onProducts(locale);
  test(`filter ${locale}: five segment tiles (Story Workbooks included) with real counts and lowest prices; six featured cards show, the rest wait behind the filters`, () => {
    const html = renderToStaticMarkup(createElement(ProductsPage, { locale }));
    const tiles = [...html.matchAll(/aria-pressed="(true|false)" aria-controls="([^"]+)" data-category-tile="([^"]+)"/g)];
    assert.deepEqual(tiles.map((m) => [m[3], m[1], m[2]]), PRODUCT_SEGMENTS.filter((id) => id !== IELTS_MOVED_SECTION && (PHONICS_SHOWN || id !== 'phonics')).map((id) => [id, 'false', id]), 'the Practice tests tile follows Story Workbooks in both languages (the Starters Vietnamese is published since the native read, 27 Nov 2026)');
    assert.doesNotMatch(html, /data-category-tile="ielts"/, 'no IELTS tile (its section has no cards)');
    assert.deepEqual(PRODUCT_SEGMENTS, ['families', 'phonics', 'story-workbooks', 'practice-tests', 'teachers', 'centres', 'ielts'], 'Phonics, then Story Workbooks, right after Families (15 Nov 2026); Practice tests after Story Workbooks (27 Nov 2026)');
    const total = withoutHeldPhonics(productsPage(locale).sections).reduce((sum, section) => sum + section.cards.length, 0);
    assert.equal(total, ON_PRODUCTS.length);
    assert.equal(total, PRODUCTS.filter((p) => p.live && p.section !== 'ielts' && expectedInLocale(p.id, locale)).length, 'one card per live non-IELTS product (English; the held Starters Vietnamese cards are not listed), read from the data (38 on 17 Nov 2026 with Thinking Expeditions Level 2; the Reading & Reasoning single story, 16 Nov 2026; Thinking Expeditions Level 1, 17 Nov 2026): the 14 IELTS cards moved to jurassicielts.com');
    assert.ok(!withoutHeldPhonics(productsPage(locale).sections).some((section) => section.id === IELTS_MOVED_SECTION), 'no IELTS section in the catalogue data');
    assert.match(html, /<section id="ielts" aria-labelledby="ielts-h" class="[^"]*products-category[^"]*" data-ielts-moved="">/, 'the one moved IELTS card');
    for (const section of withoutHeldPhonics(productsPage(locale).sections)) {
      const featuredHere = section.cards.some((card) => (FEATURED_PRODUCTS as readonly string[]).includes(card.id));
      assert.match(html, new RegExp(`<section id="${section.id}" aria-labelledby="${section.id}-h" class="[^"]*products-category[^"]*"${''} data-category-panel="${section.id}">`), `${section.id}: ${featuredHere ? 'shown' : 'hidden'} until its tile is pressed`);
      const count = section.cards.length;
      const price = Math.min(...section.cards.map((card) => Number(card.price.replace(/\D/g, '')))).toLocaleString(locale === 'vi' ? 'de-DE' : 'en-US');
      const tile = html.match(new RegExp(`data-category-tile="${section.id}"[\\s\\S]*?</button>`))![0];
      assert.ok(tile.includes(`${count} ${locale === 'vi' ? 'sản phẩm' : 'products'}`));
      assert.ok(tile.includes(`${price}₫`));
    }
    // The Story Workbooks tile counts the five level cards and the Mango single book (they stay in the Families data) and
    // starts at Mango's price (11 Nov 2026); the Reading & Reasoning single story (16 Nov 2026, also 49.000₫) makes 7.
    const workbookTile = html.match(/data-category-tile="story-workbooks"[\s\S]*?<\/button>/)![0];
    assert.ok(workbookTile.includes(`7 ${locale === 'vi' ? 'sản phẩm' : 'products'}`) && workbookTile.includes(locale === 'vi' ? '49.000₫' : '49,000₫'), 'workbooks tile: 7 products from 49.000₫');
    assert.equal(FEATURED_PRODUCTS.length, 5, 'five featured: the IELTS Speaking Ladder left with the IELTS cards');
    assert.ok(!(FEATURED_PRODUCTS as readonly string[]).includes('ielts-speaking-ladder'), 'the IELTS Speaking Ladder is not featured');
    assert.deepEqual(FEATURED_PRODUCTS.slice(0, 3), ['one-to-one', 'mango-l2', 'story-club'], 'one-to-one lessons lead (ADR-20261223-FAMILY-SITE); the Baseline is for IELTS learners');
    for (const id of FEATURED_PRODUCTS) assert.ok(PRODUCTS.find((p) => p.id === id)?.live, `${id} is a live product`);
    assert.ok(html.includes(`data-products-count="${total}"`), 'the count line shows every product by default');
    assert.ok(html.includes(locale === 'vi' ? `Hiển thị tất cả ${total} sản phẩm` : `Showing all ${total} products`));
    assert.ok(!html.includes(locale === 'vi' ? `>Xem tất cả ${total} sản phẩm<` : `>Show all ${total} products<`), 'no "show all" control while everything is already shown');
    assert.equal((html.match(/<li class="product-row[^"]*" id="[^"]+" hidden="">/g) ?? []).length, 0, 'no card is hidden by default, so the Story Workbooks and IELTS books are visible');
    assert.ok(html.includes('id="story-workbooks-l2"') || /story-workbooks/.test(html), 'Story Workbooks cards are in the page');
  });

  test(`cards ${locale}: every product in SSR with its copy, badge, lazy icon, sample above the price, and payment links`, () => {
    const html = renderToStaticMarkup(createElement(ProductsPage, { locale })).replaceAll('&#x27;', "'").replaceAll('&amp;', '&').replaceAll('&quot;', '"');
    assert.equal((html.match(/<li [^>]*id="/g) ?? []).length, ON_PRODUCTS.length);
    for (const product of MOVED) assert.ok(!html.includes(`id="${product.id}"`), `${product.id}: no IELTS card on /products`);
    for (const product of ON_PRODUCTS) {
      const start = html.indexOf(`id="${product.id}"`);
      const card = html.slice(start, html.indexOf('</li>', start));
      const escape = (value: string) => value.replaceAll('>', '&gt;').replaceAll('<', '&lt;');
      for (const key of ['title', 'problem', 'inside', 'forWho', 'unit'] as const) {
        assert.ok(card.includes(escape(product[locale][key])), `${product.id}: SSR ${key}`);
      }
      assert.ok(card.includes(`<span class="product-row-pill">${escape(product[locale].label)}</span>`), `${product.id}: badge pill is the card label`);
      // The three IELTS bundles (5 Nov 2026) show no sample of their own: each pack inside has its sample on its own page.
      if (product.sample) assert.ok(card.includes(`data-sample-open="${product.id}"`)); else assert.ok(!card.includes('data-sample-open='), `${product.id}: no sample button without a sample`);
      assert.match(card, /loading="lazy"/);
      const at = (marker: string) => card.indexOf(marker);
      if (product.paused) {
        // Paused (audit fix 4, 11 Nov 2026): text → sample → price → the waitlist note; no buy, order or PayPal button.
        assert.ok(!card.includes('data-buy-now=') && !card.includes(`data-cta="product-${product.id}"`) && !card.includes('data-paypal-link=') && !card.includes('data-order-code='), `${product.id}: no buy button`);
        assert.ok(card.includes(PAUSED_COPY[locale].note), `${product.id}: waitlist text`);
        assert.ok(at(`data-sample="${product.id}"`) < at(`data-price="${product.id}"`) && at(`data-price="${product.id}"`) < at(`data-paused-waitlist="${product.id}"`), `${product.id}: text → sample → price → waitlist`);
        assert.ok(card.includes(`href="/go/zalo/${product.id}?utm_content=${product.id}-waitlist&utm_source=products"`), `${product.id}: Zalo waitlist link`);
        continue;
      }
      assert.ok(card.includes(`data-cta="product-${product.id}"`));
      // Order-only products (Phonics) have no Buy now: the Zalo order button is their first button.
      const firstButton = product.orderOnly ? `data-cta="product-${product.id}"` : 'data-buy-now=';
      if (product.orderOnly) assert.ok(!card.includes('data-buy-now='), `${product.id}: no Buy now`);
      if (product.sample) assert.ok(at('</dl>') < at(`data-sample="${product.id}"`) && at(`data-sample="${product.id}"`) < at(`data-price="${product.id}"`) && at(`data-price="${product.id}"`) < at(firstButton), `${product.id}: text → sample → price → buttons`);
      else assert.ok(at('</dl>') < at(`data-price="${product.id}"`) && at(`data-price="${product.id}"`) < at(firstButton), `${product.id}: text → price → buttons`);
      // One payment line under the price (the delivery line); the long PayPal note stays in the FAQ, not on every card.
      if (product.delivery) assert.ok(at(`data-price="${product.id}"`) < at(`data-delivery="${product.id}"`) && at(`data-delivery="${product.id}"`) < at(firstButton), `${product.id}: payment line between price and buttons`);
      assert.doesNotMatch(card, /paypal\.com to Jurassic Learning|paypal\.com cho Jurassic Learning/, `${product.id}: no PayPal paragraph on the card`);
      if (product.paypal) assert.ok(card.includes(`data-paypal-link="${product.id}"`));
      // A film shows a Watch link only while its page is here; a page moved to jurassicielts.com has no film to open.
      if (product.video) assert.equal(card.includes(`data-watch="${product.id}"`), !isMovedToJurassicielts(`/products/${product.id}`), `${product.id}: Watch link`);
      assert.doesNotMatch(card, /aria-expanded|data-open=|inert=/, `${product.id}: no fold, the card is open`);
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

  test(`story workbooks ${locale}: a level picker under the tiles links to all five cards; the cards still sit once, in Families`, () => {
    const html = renderToStaticMarkup(createElement(ProductsPage, { locale })).replaceAll('<!-- -->', '');
    const band = html.match(/<section id="story-workbooks"[^>]*data-story-workbooks-band="">[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.ok(band, 'the band renders (visible by default: no hidden attribute)');
    assert.doesNotMatch(band.slice(0, band.indexOf('>')), /hidden/, 'visible before any tile is pressed');
    assert.ok(html.indexOf('data-products-mini-nav') < html.indexOf('data-story-workbooks-band') && html.indexOf('data-story-workbooks-band') < html.indexOf('data-category-panel="families"'), 'tiles, then the level picker, then the catalogue');
    const ids = ['story-workbooks-l1', 'rr-l1-wind-sun-yellow-coat', 'story-workbooks-l2', 'mango-l2', 'story-workbooks-l3', 'story-workbooks-l4', 'story-workbooks-l5'];
    assert.deepEqual([...band.matchAll(/href="#([^"]+)" data-workbooks-level/g)].map((m) => m[1]), ids, 'one link per level, the Reading & Reasoning single story after Level 1 and the Mango single book after Level 2');
    assert.match(band.match(/data-workbooks-level="mango-l2"[^>]*>[\s\S]*?<\/a>/)![0], /<strong>Mango, the Market Cat<\/strong>/, 'the single book is named');
    assert.match(band.match(/data-workbooks-level="rr-l1-wind-sun-yellow-coat"[^>]*>[\s\S]*?<\/a>/)![0], /<strong>The Wind, the Sun and the Yellow Coat<\/strong><span>Level 1 · /, 'the single story is named, with its level');
    for (const id of ids) {
      const card = withoutHeldPhonics(productsPage(locale).sections).flatMap((s) => s.cards).find((c) => c.id === id)!;
      const link = band.match(new RegExp(`data-workbooks-level="${id}"[^>]*>[\\s\\S]*?</a>`))![0];
      assert.ok(link.includes(shownPrice(card.price, locale)), `${id}: price on the level link`);
      assert.ok(link.includes(WORKBOOK_AGES[id].replace('+', '')), `${id}: age range on the level link`);
      assert.ok(card.forWho.includes(WORKBOOK_AGES[id].replace('+', '')), `${id}: the picker's age range matches the card's Who it's for`);
      assert.equal((html.match(new RegExp(`<li class="product-row[^"]*" id="${id}"`, 'g')) ?? []).length, 1, `${id}: one card`);
      assert.equal(productAnchor(`#${id}`, locale)?.section, WORKBOOKS_SEGMENT);
    }
    assert.ok(band.includes(productsPage(locale).workbooksBand.intro), 'the intro line');
    assert.doesNotMatch(band, /<img|\.pdf|<form/i, 'no image, PDF or form in the picker');
  });
}

// Audit fix 9 (11 Nov 2026): one hero per audience at the top of /products, before the catalogue.
for (const locale of ['en', 'vi'] as const) test(`audience heroes ${locale}: families → Level 1 Story Workbooks, teachers → Level 1 Teacher Pack, IELTS separate; approved copy only`, async () => {
  const { AUDIENCE_HEROES } = await import('../src/components/ProductsPage');
  const html = renderToStaticMarkup(createElement(ProductsPage, { locale })).replaceAll('<!-- -->', '').replaceAll('&#x27;', "'");
  const band = html.match(/<section[^>]*data-audience-heroes="">[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.ok(band, 'the band renders');
  assert.ok(html.indexOf('data-audience-heroes') < html.indexOf('data-products-mini-nav'), 'above the segment tiles and the catalogue');
  // IELTS migration P6: no IELTS hero; IELTS products are on jurassicielts.com.
  assert.deepEqual([...band.matchAll(/data-audience-hero="([^"]+)"/g)].map((m) => m[1]), ['families', 'teachers']);
  assert.deepEqual(AUDIENCE_HEROES.map((h) => ('lead' in h ? h.lead : null)), ['story-workbooks-l1', 'teacher-pack-l1']);
  assert.match(band, /<ul class="products-audience grid gap-4 md:grid-cols-2">/, 'two columns for the two heroes');
  const c = productsPage(locale);
  for (const id of ['story-workbooks-l1', 'teacher-pack-l1']) {
    const card = c.sections.flatMap((s) => s.cards).find((entry) => entry.id === id)!;
    assert.ok(band.includes(`data-audience-lead="${id}">${card.title}<`), `${id}: title`);
    assert.ok(band.includes(card.problem), `${id}: approved problem line`);
    assert.ok(band.includes(`data-audience-price="${id}">${shownPrice(card.price, locale)}`), `${id}: price`);
    assert.ok(band.includes(`href="#${id}-sample"`), `${id}: opens the sample viewer`);
  }
  assert.ok(!band.includes('href="#ielts"'), 'no IELTS hero link');
  for (const p of PRODUCTS.filter((entry) => (entry as { paused?: boolean }).paused)) assert.ok(!band.includes(`"${p.id}"`), `${p.id}: a paused product is never a hero`);
  assert.doesNotMatch(band, /bg-white/, 'no white surface (brand colours only)');
});

// 11 Nov 2026 (Jay: "All of those have to be perfectly aligned"): the three audience cards' buttons sat 56 to 136 px apart because
// an inline margin-top overrode the auto margin that should push each button to the bottom of its card.
test('audience cards: buttons are bottom-aligned and the cards share row tracks (EN + VI)', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const { readFileSync } = await import('node:fs');
  for (const path of ['/products', '/vi/products']) {
    const html = await renderRoute(path);
    const band = html.match(/<section[^>]*data-audience-heroes="">[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.match(band, /<ul class="products-audience /, `${path}: shared-row list`);
    // IELTS migration P6: two cards (families, teachers); the IELTS hero left with the IELTS cards.
    assert.equal((band.match(/class="products-audience-card /g) ?? []).length, 2, `${path}: two cards`);
    assert.equal((band.match(/<p class="pa-cta mt-auto pt-4"><a /g) ?? []).length, 2, `${path}: every button sits in a bottom-aligned wrapper`);
    assert.doesNotMatch(band, /margin-top/, `${path}: no inline margin that would defeat the bottom alignment`);
    assert.equal((band.match(/class="pa-price /g) ?? []).length, 2, `${path}: one price-row item per card`);
  }
  const css = readFileSync('src/styles/products.css', 'utf8');
  assert.match(css, /\.products-audience-card \{[^}]*grid-row: span 6;[^}]*grid-template-rows: subgrid/, 'cards share six row tracks');
  assert.match(css, /\.products-audience-card > \.pa-cta \{ grid-row: 6; align-self: end; \}/, 'button on the last row, bottom edge');
  assert.match(css, /\.products-workbooks a > span:last-child \{ margin-top: auto; \}/, 'level picker: price line on the bottom edge');
});
