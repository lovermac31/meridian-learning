import { PHONICS_SHOWN, withoutHeldPhonics } from '../src/config/phonicsHold';
import { shownPrice } from '../src/lib/shownPrice';
import { expectedInLocale } from './helpers/starters-locale';
import { DRAFT_HIDDEN_PRODUCT_IDS, isDraftHiddenSampleAsset } from './helpers/draft-hidden-products';
import { STARTERS_IDS } from '../src/i18n/content/startersFlags';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getLocalizedPathname, resolveLocalizedRoute } from '../src/i18n/routing';
import { isPublicContentReleased } from '../src/i18n/content';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';
import { PRODUCTS, PRODUCTS_ZALO, productsContent } from '../src/i18n/content/products';
import { Footer } from '../src/components/Footer';
import { setServerLocation } from '../src/lib/ssrLocation';

// /products (P-1, Jay 27 Oct 2026), built on the JE Page Infrastructure Standard: one hub, audience sections with
// anchors, cards with one CTA each, EN/VI twins, utm_source=products on every outbound link (query before #).
const EN = '/products';
const VI = '/vi/products';
const mainOf = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>') + 7);
const amp = (s: string) => s.replaceAll('&amp;', '&');

const EXPECTED: Record<string, [string, string][]> = {
  families: [['story-club', '590.000₫'], ['baseline', '690.000₫'], ['one-to-one', '800.000₫'], ['printable-pack', '149.000₫'], ['parent-pack-l1', '249.000₫'], ['parent-pack-l2', '249.000₫'], ['parent-pack-l3', '249.000₫'], ['holiday-reading-challenge', '149.000₫'], ['thinking-expeditions-l1', '190.000₫'], ['thinking-expeditions-l2', '190.000₫'], ['phonics-b1', '79.000₫'], ['phonics-b2', '129.000₫'], ['story-workbooks-l1', '290.000₫'], ['rr-l1-wind-sun-yellow-coat', '49.000₫'], ['story-workbooks-l2', '290.000₫'], ['mango-l2', '49.000₫'], ['story-workbooks-l3', '290.000₫'], ['story-workbooks-l4', '290.000₫'], ['story-workbooks-l5', '290.000₫'], ['starters-practice-test-1', '99.000₫'], ['starters-practice-test-2', '99.000₫'], ['starters-practice-test-3', '99.000₫'], ['starters-practice-tests-pack', '249.000₫']],
  teachers: [
    ['teacher-pack-l1', '690.000₫'], ['teacher-pack-l2', '690.000₫'], ['teacher-pack-l3', '690.000₫'], ['teacher-pack-l4', '690.000₫'],
    ['teacher-pack-l5', '690.000₫'], ['teacher-bundle', '2.900.000₫'], ['student-workbook-l1', '190.000₫'], ['student-workbook-l2', '190.000₫'], ['student-workbook-l3', '190.000₫'], ['student-workbook-l4', '190.000₫'], ['student-workbook-l5', '190.000₫'], ['word-fossil-flashcards-l1', '190.000₫'], ['thinking-cycle-set', '490.000₫'], ['thinking-cycle-posters', '149.000₫'],
    ['reasoning-assessment-kit', '390.000₫'],
  ],
  centres: [['centre-licence', '4.900.000₫'], ['teacher-training-course', '1.490.000₫'], ['pilot-class-kit', '690.000₫'], ['curriculum-overview', '290.000₫']],
  // #ielts (Jay, 27 Oct 2026): moved out of Teachers; Speaking group, then Writing.
  ielts: [
    ['ielts-speaking-ladder', '299.000₫'], ['ielts-one-to-one-starter', '149.000₫'], ['ielts-cue-card-bank', '199.000₫'],
    ['writing-baseline', '79.000₫'], ['ielts-writing-ladder-task2', '299.000₫'], ['ielts-writing-task1-method', '199.000₫'], ['ielts-essay-bank-task2', '199.000₫'], ['ielts-writing-teacher-pack', '690.000₫'],
    ['ielts-reading-ladder', '250.000₫'], ['ielts-listening-profiler', '299.000₫'], ['ielts-diagnostic-mock', '199.000₫'],
    // IELTS bundles (price ladder, 5 Nov 2026): last group.
    ['ielts-writing-band-up', '499.000₫'], ['ielts-speaking-band-up', '449.000₫'], ['ielts-four-skill-kit', '999.000₫'],
  ],
};
// Cards render only while their entry is live. The factory-built packs stay off the page until their 00 READ ME
// says "Cleared" (master, 27 Oct 2026).
const LIVE = new Set(Object.values(EXPECTED).flat().map(([id]) => id));
// Paused for sale (audit fix 4, 11 Nov 2026): the card and page stay, with a Zalo waitlist note instead of any buy button.
// Empty since 13 Nov 2026 (the Level 2-5 Teacher Packs, Student Workbooks and the Teacher Bundle were rewritten onto original stories).
const PAUSED = new Set<string>();
const SHOWN: Record<string, [string, string][]> = Object.fromEntries(
  Object.entries(EXPECTED).map(([section, cards]) => [section, cards.filter(([id]) => LIVE.has(id) && id !== 'baseline')]),
);

test('the products hub is released, indexable and paired EN/VI', () => {
  assert.equal(isPublicContentReleased(EN, 'vi'), true);
  assert.equal(getLocalizedPathname(EN, 'vi'), VI);
  assert.equal(resolveLocalizedRoute(VI).pathname, EN);
  const routes = getExpectedPublicIndexableRoutes();
  for (const route of [EN, VI]) {
    assert.ok(routes.includes(route), route);
    const m = resolveRouteMetadata(route);
    assert.equal(m.robots, 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    assert.equal(m.alternates?.find((a) => a.hrefLang === 'vi')?.href, `https://jurassiclearning.com${VI}`);
  }
});

const FAMILIES_FIRST = [
  'story-workbooks-l1', 'rr-l1-wind-sun-yellow-coat', 'story-workbooks-l2', 'mango-l2', 'story-workbooks-l3', 'story-workbooks-l4', 'story-workbooks-l5',
  'one-to-one', 'printable-pack', 'thinking-expeditions-l1', 'starters-practice-test-1', 'story-club',
];

test('sections in order, each card with its price and exactly one CTA', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const { IELTS_MOVED_SECTION } = await import('../src/i18n/content/products');
  for (const route of [EN, VI]) {
    const main = amp(mainOf(await renderRoute(route)));
    const order = [...main.matchAll(/<section id="(families|teachers|centres|ielts)"/g)].map((m) => m[1]);
    assert.deepEqual(order, ['families', 'teachers', 'centres', 'ielts'], route);
    for (const [section, cards] of Object.entries(SHOWN)) {
      const start = main.indexOf(`<section id="${section}"`);
      const block = main.slice(start, main.indexOf('</section>', start));
      const ids = [...block.matchAll(/<li [^>]*id="([^"]+)"/g)].map((m) => m[1]);
      if (section === IELTS_MOVED_SECTION) {
        // IELTS migration P6: #ielts holds no product card, only the one moved card with its one JurassicIELTS link.
        assert.deepEqual(ids, [], `${route} ${section}: no IELTS product card`);
        for (const [id] of cards) assert.ok(!main.includes(`id="${id}"`), `${route} ${id}: not on /products`);
        assert.ok(block.includes('data-ielts-moved=""'), `${route}: the moved IELTS card`);
        assert.equal([...block.matchAll(/data-ielts-moved-cta=""/g)].length, 1, `${route}: one button on the moved card`);
        assert.equal(main.split(route === VI ? 'https://jurassicielts.com/vi/solutions/' : 'https://jurassicielts.com/solutions/').length - 1, 1, `${route}: one JurassicIELTS /solutions/ link`);
        assert.equal([...block.matchAll(/data-cta=/g)].length, 0, `${route}: no order CTA in #ielts`);
        continue;
      }
      // The Starters products are on /vi too since the native Vietnamese read (27 Nov 2026, startersFlags.ts).
      const shown = cards.filter(([id]) => expectedInLocale(id, route === VI ? 'vi' : 'en'));
      // The families' list opens on the story books, then the featured five (28 Dec 2026); every other card keeps the data's order.
      const listed = shown.map(([id]) => id);
      const first = section === 'families' ? FAMILIES_FIRST.filter((id) => listed.includes(id)) : [];
      assert.deepEqual(ids, [...first, ...listed.filter((id) => !first.includes(id))], `${route} ${section}`);
      for (const [id, price] of shown) {
        const card = block.slice(block.indexOf(`id="${id}"`), block.indexOf('</li>', block.indexOf(`id="${id}"`)));
        if (PAUSED.has(id)) {
          assert.equal([...card.matchAll(/data-cta=/g)].length, 0, `${route} ${id}: paused, no order CTA`);
          assert.ok(card.includes(`data-paused-waitlist="${id}"`), `${route} ${id}: waitlist note`);
        } else assert.equal([...card.matchAll(/data-cta=/g)].length, 1, `${route} ${id}: one CTA`);
        const shown = shownPrice(price, route === EN ? 'en' : 'vi'); // commas on English pages (23 Dec 2026)
        assert.ok(card.includes(`data-price="${id}">${shown}<`), `${route} ${id}: ${shown}`);
      }
    }
  }
});

test('every link carries utm_source=products before any #anchor, in the page language', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const { IELTS_MOVED_SECTION } = await import('../src/i18n/content/products');
  const expected = {
    [EN]: { 'story-club': '/story-club?utm_source=products', 'one-to-one': '/private-lessons?utm_source=products' },
    [VI]: { 'story-club': '/vi/story-club?utm_source=products', 'one-to-one': '/vi/private-lessons?utm_source=products' },
  };
  for (const route of [EN, VI]) {
    const main = amp(mainOf(await renderRoute(route)));
    const ctas = Object.fromEntries([...main.matchAll(/href="([^"]+)"[^>]*data-cta="product-([^"]+)"/g)].map((m) => [m[2], m[1]]));
    for (const [id, href] of Object.entries(expected[route])) assert.equal(ctas[id], href, `${route} ${id}`);
    // The card's one button is "Buy now" (28 Dec 2026). The order by Zalo message, with the order code, stands on the product's own page.
    const prefix = route === VI ? '/vi' : '';
    for (const id of ['printable-pack', 'parent-pack-l1', 'parent-pack-l2', ...SHOWN.teachers.map(([cardId]) => cardId).filter((cardId) => !PAUSED.has(cardId)), ...SHOWN.centres.map(([cardId]) => cardId)]) {
      assert.equal(ctas[id], `${prefix}/products/${id}?checkout=1`, `${route} ${id}: Buy now`);
      const own = amp(mainOf(await renderRoute(`${prefix}/products/${id}`))).replaceAll('<!-- -->', '');
      assert.ok(own.includes(`href="/go/zalo/${id}?utm_source=products" data-cta="product-page-${id}"`), `${route} ${id}: Zalo order on its own page`);
      assert.match(own, new RegExp(`data-order-code="${id}">[^<]*<strong>[^<]+</strong>`), `${route} ${id}: order code on its own page`);
    }
    assert.match(main, /href="\/go\/zalo\?utm_source=products"[^>]*data-cta="products-closing"/, `${route}: the question by Zalo at the end`);
    // Design review AR-9 (28 Dec 2026): the invitation is the last thing before the footer; every other block stands above it.
    const closing = main.slice(main.indexOf('<section class="atlas-closing"'));
    assert.ok(closing.includes('data-cta="products-closing"') && closing.endsWith('</section></main>'), `${route}: the closing ends the page`);
    assert.equal((closing.match(/<a /g) ?? []).length, 1, `${route}: one thing to do in the closing`);
    assert.ok(main.indexOf('data-other-language=""') > -1 && main.indexOf('data-other-language=""') < main.indexOf('<section class="atlas-closing"'), `${route}: the link to the other language stays, above the closing`);
    // IELTS migration P6: the IELTS cards (and their Zalo order links) left /products.
    for (const [id] of SHOWN[IELTS_MOVED_SECTION]) assert.equal(ctas[id], undefined, `${route} ${id}: no IELTS order link`);
    for (const id of PAUSED) assert.equal(ctas[id], undefined, `${route} ${id}: paused, no order link`);
    assert.equal(PRODUCTS_ZALO, '/go/zalo?utm_source=products');
    // Every link in the page body (back link, cards, closing CTA) is tagged, except the language switch, the sample
    // PDFs (files on this site, not page links) and the PayPal payments (their item name carries the order code).
    // Product pages (/products/<id>, 27 Oct 2026) stay untagged: they are the same funnel, and a utm_source=products
    // there would overwrite the visit's real source (e.g. fb-teachers) that the page keeps for the order code.
    const counterpart = route === EN ? VI : EN;
    for (const [, href] of main.matchAll(/href="([^"]+)"/g)) {
      if (/^(\/vi)?\/products\/[a-z0-9-]+(#video|\?checkout=1)?$/.test(href) || /^(\/en)?\/story-club\/reserve$/.test(href)) continue; // #video: the card's "Watch" link to the product's film
      // The sample pack form's privacy notice link is a legal page, not a step in the funnel.
      if (/^(\/vi)?\/legal\/privacy$/.test(href)) continue;
      // The IELTS app entrance (Jay + CEO, 2 Nov 2026) carries its own utm_source=site & utm_content=products.
      if (/^https:\/\/app\.jurassicielts\.com\/\?utm_source=site&utm_medium=entrance&utm_content=products(-vi)?$/.test(href)) continue;
      // IELTS migration P6: the one moved IELTS card links JurassicIELTS /solutions/ (in the page language) with its own
      // utm_source=jurassiclearning&utm_medium=moved; exactly one such link per page.
      if (href === `https://jurassicielts.com${route === VI ? '/vi' : ''}/solutions/?utm_source=jurassiclearning&utm_medium=moved`) continue;
      // Lemon Squeezy hosted checkouts carry the order reference and first-touch utm in checkout[custom][...], not utm_source=products.
      if (/^https:\/\/[a-z0-9.-]+\.lemonsqueezy\.com\//.test(href)) continue;
      if (href === counterpart || href.startsWith('#') || /^\/samples\/[^/?#]+-sample\.pdf$/.test(href) || href.startsWith('https://www.paypal.com/cgi-bin/webscr?') || href === '/phonics-unavailable.html') continue;
      assert.match(href, /[?&]utm_source=products(#|$)/, `${route}: ${href}`);
      assert.ok(!/#[^?]*\?/.test(href), `${route}: query before the anchor in ${href}`);
    }
    assert.ok(!main.includes('centres/level-1'), `${route}: the unlisted centre page stays unlinked until #184 merges`);
  }
});

test('digital products state payment and delivery; the Teacher Pack names no published book', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const { IELTS_MOVED_SECTION } = await import('../src/i18n/content/products');
  for (const [route, line] of [
    [EN, 'Pay by VietQR and we email you a download link once your payment is confirmed. For orders on Zalo or by PayPal, your files arrive by Google Drive within 24 hours.'],
    [VI, 'Thanh toán qua VietQR sau khi nhận bản tóm tắt đơn hàng; tài liệu được gửi qua Google Drive trong vòng 24 giờ.'],
  ]) {
    const main = mainOf(await renderRoute(route));
    // The line is on each product's own page, beside its price; the shop says it once, in its questions (28 Dec 2026).
    assert.ok(!main.includes('data-delivery='), `${route}: no delivery line on a card`);
    assert.ok(main.includes(`<p>${line}</p>`), `${route}: how paying works, in the questions`);
    const delivered: RegExpMatchArray[] = [];
    for (const p of PRODUCTS.filter((entry) => entry.live && entry.section !== IELTS_MOVED_SECTION && (PHONICS_SHOWN || entry.category !== 'phonics'))) {
      const own = mainOf(await renderRoute(`${route === VI ? '/vi' : ''}/products/${p.id}`));
      const lines = [...own.matchAll(/data-delivery="([^"]+)">([^<]+)</g)];
      assert.ok(lines.length <= 1 && lines.every((m) => m[1] === p.id), `${route} ${p.id}: its own line, once`);
      delivered.push(...lines);
    }
    // The Writing Baseline is a service (an essay read by hand), not a download: no Drive delivery line.
    assert.deepEqual(delivered.map((m) => m[1]), ['printable-pack', 'parent-pack-l1', 'parent-pack-l2', 'parent-pack-l3', 'holiday-reading-challenge', 'thinking-expeditions-l1', 'thinking-expeditions-l2', ...(PHONICS_SHOWN ? ['phonics-b1', 'phonics-b2'] : []), 'story-workbooks-l1', 'rr-l1-wind-sun-yellow-coat', 'story-workbooks-l2', 'mango-l2', 'story-workbooks-l3', 'story-workbooks-l4', 'story-workbooks-l5', 'starters-practice-test-1', 'starters-practice-test-2', 'starters-practice-test-3', 'starters-practice-tests-pack', ...SHOWN.teachers.map(([id]) => id).filter((id) => !PAUSED.has(id)), ...SHOWN.centres.map(([id]) => id)], route);
    // IELTS migration P6: the IELTS cards (and their delivery lines) left /products.
    for (const [id] of SHOWN[IELTS_MOVED_SECTION]) assert.ok(!main.includes(`data-delivery="${id}"`), `${route} ${id}: no IELTS delivery line`);
    // Sent by hand after an order on Zalo (24 Dec 2026): Phonics, Starters and the centre licence keep their own line.
    const byHand = PRODUCTS.filter((p) => p.deliveryLine).map((p) => p.id);
    assert.ok(['phonics-b1', 'phonics-b2', 'starters-practice-test-1', 'centre-licence'].every((id) => byHand.includes(id)));
    for (const m of delivered) assert.equal(m[2], PRODUCTS.find((p) => p.id === m[1])?.deliveryLine?.[route === EN ? 'en' : 'vi'] ?? line, `${route} ${m[1]}`);
    const html = await renderRoute(route);
    for (const name of ['Wild Things', 'Giving Tree', 'Snowy Day', 'Sylvester', 'Stellaluna', 'Frog and Toad', 'Owl at Home', 'Rumphius', 'Sneetches', 'Frederick', 'Hungry Caterpillar']) {
      assert.ok(!html.includes(name), `${route}: "${name}"`);
    }
  }
  assert.match(productsContent.en.sections[1].cards[0].forWho, /Students read the stories in the Level 1 Story Workbooks/);
  // Lines aligned to the live pages: no Baseline fee-credit promise, and 1-to-1 lessons name no single teacher (Jay, 23 Dec 2026).
  // The only credit on the page is the one Jay approved (27 Oct): the Curriculum Overview against a Centre Licence.
  for (const c of Object.values(productsContent)) {
    const cards = c.sections.flatMap((s) => s.cards);
    const credited = cards.filter((card) => /credited|trừ vào/i.test(JSON.stringify(card))).map((card) => card.id);
    assert.deepEqual(credited, ['curriculum-overview']);
    assert.match(cards.find((card) => card.id === 'curriculum-overview')!.unit, /Centre Licence|Giấy phép Trung tâm/);
    assert.match(cards.find((card) => card.id === 'one-to-one')!.title, /^Private 1-to-1 English lessons$|^Học tiếng Anh 1 kèm 1$/);
  }
});

test('cleared packs match their 00 READ MEs: Ladder is 18 lessons + a 1-lesson Starter, no deck, all five curriculum models', async () => {
  const { PRODUCTS } = await import('../src/i18n/content/products');
  const entry = (id: string) => PRODUCTS.find((p) => p.id === id)!;
  for (const locale of ['en', 'vi'] as const) {
    const ladder = entry('ielts-speaking-ladder')[locale];
    assert.match(ladder.inside, /^18 /, locale);
    assert.match(ladder.inside, /One-to-One Starter.*149[.,]000₫/, locale);
    // Price ladder (5 Nov 2026): the old 'Ladder + Starter 490.000₫' line would now cost more than buying both (299.000 + 149.000), so it points to the Speaking Band-Up bundle instead.
    assert.match(ladder.unit, /Speaking Band-Up.*449[.,]000₫/, locale);
    assert.doesNotMatch(ladder.unit, /490\.000/, locale);
    assert.doesNotMatch(entry('teacher-training-course')[locale].inside, /deck|slide|trình chiếu|30/i, locale);
    assert.doesNotMatch(entry('curriculum-overview')[locale].inside, /1–4/, locale);
  }
  assert.equal(entry('ielts-speaking-ladder').price, '299.000₫');
});

test('reachable: one footer link (EN + VI), one Kids Academy card link, and Products & prices in the main menu', async () => {
  for (const [path, href, label] of [['/', '/products', 'Products &amp; prices'], ['/vi', '/vi/products', 'Sản phẩm &amp; bảng giá']]) {
    setServerLocation(path);
    // A fixed space (src/i18n/glue.ts keeps "Sản phẩm" on one line) reads as a space.
    const footer = renderToStaticMarkup(createElement(Footer, { onNavigate: () => {} })).replaceAll('\u00a0', ' ');
    assert.equal([...footer.matchAll(/href="\/(vi\/)?products"/g)].length, 1, path);
    assert.match(footer, new RegExp(`href="${href}"[^>]*>${label}<`), path);
  }
  const academy = readFileSync('docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/components/student-academy/StudentAcademyOverhaul.tsx', 'utf8');
  assert.equal((academy.match(/\/products\?utm_source=academy/g) ?? []).length, 1);
  assert.equal((academy.match(/data-link="academy-products"/g) ?? []).length, 1);
  // Website assessment, 27 Oct 2026, fix 3: Jay wants easy access, so the main menu links /products (supersedes footer-only).
  const { Navbar } = await import('../src/components/Navbar');
  const noop = () => {};
  // During the Phonics launch (PRODUCTS_NEW_HIGHLIGHT, 15 Nov 2026) the link goes straight to the Phonics tile.
  const { PRODUCTS_NEW_HIGHLIGHT } = await import('../src/i18n/content/overhaul');
  const tail = PRODUCTS_NEW_HIGHLIGHT ? '\\?utm_source=header-new#phonics' : '';
  // Header wording Option A (Jay, 15 Nov 2026): the door reads Books & Prices / Sách & Bảng giá.
  for (const [path, href, label] of [['/', `/products${tail}`, 'Books &amp; Prices'], ['/vi', `/vi/products${tail}`, 'Sách &amp; Bảng giá']]) {
    setServerLocation(path);
    const header = renderToStaticMarkup(createElement(Navbar, { onGetStarted: noop, onNavigateHome: noop, onNavigate: noop, onPricingClick: noop, onEducationAffiliateClick: noop }));
    setServerLocation('/');
    // Two links: the full link row (2xl and up) and the always-visible bar link (md up to 2xl, 4 Nov 2026).
    assert.equal([...header.matchAll(new RegExp(`href="${href}"`, 'g'))].length, 2, path);
    assert.match(header, new RegExp(`href="${href}"[^>]*data-testid="header-products-link"`), path);
    assert.match(header, new RegExp(`href="${href}"[^>]*aria-label="${label}${PRODUCTS_NEW_HIGHLIGHT ? ` ${path === '/vi' ? 'Mới' : 'New'}` : ''}"`), path);
  }
});

// More products are coming (Teacher Packs L2–5, a bundle): the cards come from one list, so a new card is one entry.
test('cards are data-driven from PRODUCTS; a product image shows, with its size, when the entry has one', async () => {
  const { PRODUCTS, productsPage, IELTS_MOVED_SECTION } = await import('../src/i18n/content/products');
  const { ProductsPage } = await import('../src/components/ProductsPage');
  for (const locale of ['en', 'vi'] as const) {
    const ids = withoutHeldPhonics(productsPage(locale).sections).flatMap((s) => s.cards.map((c) => c.id));
    // IELTS migration P6: live IELTS entries stay in PRODUCTS (their pages still build) but are no card on /products.
    assert.deepEqual(ids, PRODUCTS.filter((p) => p.live && p.section !== IELTS_MOVED_SECTION && expectedInLocale(p.id, locale)).map((p) => p.id), `${locale}: every live entry is a card, in list order (a held Starters entry has no /vi card)`);
    for (const p of PRODUCTS.filter((entry) => entry.live && entry.section === IELTS_MOVED_SECTION)) assert.ok(!ids.includes(p.id), `${locale}: ${p.id} is no card`);
  }
  // Each image an entry names exists in public/images/products.
  for (const p of PRODUCTS.filter((entry) => entry.image)) readFileSync(`public/images/products/${p.image}.webp`);

  // One new entry → one new card in its section, with its image slot.
  const extra = {
    id: 'test-extra', live: true, section: 'teachers' as const, price: '1.000₫', href: 'zalo', delivery: true, image: 'teacher-bundle',
    en: { label: 'L', title: 'Extra pack', problem: 'P', inside: 'I', forWho: 'F', unit: 'one-time', cta: 'Order on Zalo' },
    vi: { label: 'L', title: 'Gói thêm', problem: 'P', inside: 'I', forWho: 'F', unit: 'mua một lần', cta: 'Đặt mua qua Zalo' },
  };
  PRODUCTS.push(extra);
  try {
    setServerLocation(EN);
    const html = renderToStaticMarkup(createElement(ProductsPage, { locale: 'en' }));
    const teachers = html.slice(html.indexOf('<section id="teachers"'), html.indexOf('</section>', html.indexOf('<section id="teachers"')));
    assert.deepEqual([...teachers.matchAll(/<li [^>]*id="([^"]+)"/g)].map((m) => m[1]), [...SHOWN.teachers.map(([id]) => id), 'test-extra']);
    assert.match(html, new RegExp(`data-products-count="${PRODUCTS.filter((p) => p.live && p.section !== IELTS_MOVED_SECTION && expectedInLocale(p.id, 'en')).length}"`), 'counted');
    assert.match(teachers, /<img src="\/images\/products\/teacher-bundle\.webp" srcSet="[^"]*\/images\/products\/w\/teacher-bundle-400\.webp 400w[^"]*" sizes="[^"]+" alt="[^"]+ cover" width="800" height="800" loading="lazy"[^>]*data-product-image="test-extra"/);
    assert.equal([...html.matchAll(/data-product-image=/g)].length, PRODUCTS.filter((p) => p.live && p.image && p.section !== IELTS_MOVED_SECTION && expectedInLocale(p.id, 'en')).length);
  } finally {
    PRODUCTS.pop();
  }
});

test('the ChatGPT product images are on their cards, square and light', async () => {
  const expected: Record<string, string> = {
    'story-club': 'story-club', baseline: 'baseline', 'one-to-one': 'one-to-one', 'printable-pack': 'printable-pack-l1',
    'teacher-pack-l1': 'teacher-pack-l1', 'teacher-pack-l2': 'teacher-pack-l2', 'teacher-pack-l3': 'teacher-pack-l3',
    'teacher-pack-l4': 'teacher-pack-l4', 'teacher-pack-l5': 'teacher-pack-l5', 'teacher-bundle': 'teacher-bundle',
    'parent-pack-l1': 'parent-pack-l1', 'parent-pack-l2': 'parent-pack-l2', 'student-workbook-l1': 'student-workbook-l1', 'student-workbook-l2': 'student-workbook-l2', 'student-workbook-l3': 'student-workbook-l3',
    'student-workbook-l4': 'student-workbook-l4', 'student-workbook-l5': 'student-workbook-l5', 'thinking-cycle-set': 'thinking-cycle-set',
    'reasoning-assessment-kit': 'reasoning-assessment-kit', 'ielts-speaking-ladder': 'ielts-speaking-ladder', 'ielts-writing-ladder-task2': 'ielts-writing-ladder-task2', 'ielts-writing-task1-method': 'ielts-writing-task1-method', 'ielts-writing-teacher-pack': 'ielts-writing-teacher-pack',
    'ielts-one-to-one-starter': 'ielts-one-to-one-starter', 'writing-baseline': 'writing-baseline',
    'ielts-cue-card-bank': 'ielts-cue-card-bank', 'ielts-essay-bank-task2': 'ielts-essay-bank-task2', 'parent-pack-l3': 'parent-pack-l3',
    'holiday-reading-challenge': 'holiday-reading-challenge', 'thinking-cycle-posters': 'thinking-cycle-posters', 'word-fossil-flashcards-l1': 'word-fossil-flashcards-l1',
    'story-workbooks-l1': 'story-workbooks-l1', 'story-workbooks-l2': 'story-workbooks-l2', 'story-workbooks-l3': 'story-workbooks-l3', 'story-workbooks-l4': 'story-workbooks-l4', 'story-workbooks-l5': 'story-workbooks-l5', 'mango-l2': 'mango-l2',
    // Reading & Reasoning single story (16 Nov 2026): image = id.
    'rr-l1-wind-sun-yellow-coat': 'rr-l1-wind-sun-yellow-coat',
    // Thinking Expeditions Level 1 (17 Nov 2026): the book cover on a champagne square, image = id.
    'thinking-expeditions-l1': 'thinking-expeditions-l1',
    // Thinking Expeditions Level 2 (17 Nov 2026): the book cover on a champagne square, image = id.
    'thinking-expeditions-l2': 'thinking-expeditions-l2',
    // IELTS Reading and Listening (3 Nov 2026): stem = id.
    'ielts-reading-ladder': 'ielts-reading-ladder', 'ielts-listening-profiler': 'ielts-listening-profiler', 'ielts-diagnostic-mock': 'ielts-diagnostic-mock',
    // IELTS bundles (5 Nov 2026): stem = id.
    'ielts-writing-band-up': 'ielts-writing-band-up', 'ielts-speaking-band-up': 'ielts-speaking-band-up', 'ielts-four-skill-kit': 'ielts-four-skill-kit',
    'centre-licence': 'centre-licence', 'teacher-training-course': 'teacher-training-course',
    'pilot-class-kit': 'pilot-class-kit', 'curriculum-overview': 'curriculum-overview',
    // Phonics Books 1 and 2 (15 Nov 2026): the book cover on a champagne square.
    'phonics-b1': 'phonics-b1', 'phonics-b2': 'phonics-b2',
    // Starters Practice Tests 1 and 2 (27 Nov 2026): image = id, 800 px square (Test 3 and the set are held; their images are checked with the other products' files below).
    ...Object.fromEntries(STARTERS_IDS.filter((id) => !DRAFT_HIDDEN_PRODUCT_IDS.includes(id)).map((id) => [id, id])),
  };
  const { PRODUCTS, IELTS_MOVED_SECTION } = await import('../src/i18n/content/products');
  // IELTS migration P6: the IELTS cards left /products; their images stay on their entries (the product pages still build).
  const moved = new Set(PRODUCTS.filter((p) => p.section === IELTS_MOVED_SECTION).map((p) => p.id));
  for (const locale of ['en', 'vi'] as const) {
    setServerLocation(locale === 'en' ? EN : VI);
    const cards = withoutHeldPhonics(productsContent[locale].sections).flatMap((s) => s.cards);
    assert.deepEqual(Object.fromEntries(cards.filter((c) => c.image).map((c) => [c.id, c.image])), Object.fromEntries(Object.entries(expected).filter(([id]) => !moved.has(id) && expectedInLocale(id, locale))), locale);
    assert.ok(!cards.some((c) => moved.has(c.id)), `${locale}: no IELTS card`);
  }
  for (const id of moved) assert.equal(PRODUCTS.find((p) => p.id === id)!.image, expected[id], `${id}: image kept on the entry`);
  // Every live product has its own image. A hidden card may wait for the image studio (35-today plan, 27 Oct 2026);
  // it cannot go live without one.
  for (const p of PRODUCTS.filter((entry) => entry.live)) assert.ok(p.image, `${p.id} has an image`);
  const images = PRODUCTS.filter((p) => p.image).map((p) => p.image);
  assert.equal(new Set(images).size, images.length, 'no two products share an image');
  for (const name of new Set(PRODUCTS.map((p) => p.image).filter(Boolean) as string[])) {
    const file = readFileSync(`public/images/products/${name}.webp`);
    assert.equal(file.subarray(0, 4).toString(), 'RIFF', `${name} is a WebP`);
    assert.ok(file.length < 160_000, `${name}: ${file.length} bytes`);
    // Perf: the 400/600 px srcset candidates exist beside it.
    for (const w of [400, 600]) assert.equal(readFileSync(`public/images/products/w/${name}-${w}.webp`).subarray(8, 12).toString(), 'WEBP', `${name}-${w}`);
  }
});

test('packs marked live: false stay in the data, off the page and without a product page; all 35 are live (35-today)', async () => {
  const { PRODUCTS } = await import('../src/i18n/content/products');
  const { renderRoute } = await import('../src/entry-server');
  for (const p of PRODUCTS) assert.equal(typeof p.live, 'boolean', `${p.id}: live is set`);
  const hidden = PRODUCTS.filter((p) => !p.live).map((p) => p.id);
  // 35-today plan (Jay, 27 Oct 2026): every new product went live once the master approved its sample. A future
  // pack can still ship hidden with live: false. Only Starters Test 3 and the 3-test set are hidden today (STARTERS_TEST3_AND_SET_PUBLIC is false).
  assert.deepEqual([...hidden].sort(), [...DRAFT_HIDDEN_PRODUCT_IDS].sort());
  assert.equal(PRODUCTS.filter(p => !DRAFT_HIDDEN_PRODUCT_IDS.includes(p.id)).every(p => p.live), true);
  const indexable = getExpectedPublicIndexableRoutes();
  const { PRODUCT_PAGE_PATHS } = await import('../src/i18n/content/productSeo');
  for (const route of [EN, VI]) {
    const html = await renderRoute(route);
    for (const id of hidden) assert.ok(!html.includes(id), `${route}: ${id} hidden`);
  }
  for (const id of hidden) {
    assert.ok(!indexable.some(path => path.includes(id)), `${id}: no public indexable route or sitemap entry`);
    for (const prefix of ['', '/vi']) {
      const path = `${prefix}/products/${id}`;
      assert.ok(!PRODUCT_PAGE_PATHS.includes(path), `${id}: no public product page`);
      const html = await renderRoute(path);
      // A hidden pack (including Starters Test 3 and the 3-test set behind STARTERS_TEST3_AND_SET_PUBLIC) has no route at all.
      assert.equal(html.includes(`data-product-page-main="${id}"`), false, `${path}: hidden pack is not served`);
    }
  }
});

// "See a sample" (Jay, 27 Oct 2026: everybody sees a sample before a price or a booking). The factories name the files
// by these stems (master's SAMPLES-AND-BRANDED-PDF-SPEC): public/samples/<stem>-sample.pdf and <stem>-p1..p3.webp.
const SAMPLE_STEMS: Record<string, string> = {
  'story-club': 'story-club', baseline: 'baseline', 'one-to-one': 'one-to-one', 'printable-pack': 'printable-pack-l1',
  'teacher-pack-l1': 'teacher-pack-l1-v2', 'teacher-pack-l2': 'teacher-pack-l2-v2', 'teacher-pack-l3': 'teacher-pack-l3-v2',
  'teacher-pack-l4': 'teacher-pack-l4-v2', 'teacher-pack-l5': 'teacher-pack-l5-v2', 'teacher-bundle': 'teacher-bundle-v2',
  'parent-pack-l1': 'parent-pack-l1', 'parent-pack-l2': 'parent-pack-l2', 'student-workbook-l1': 'student-workbook-l1-v2',
  'student-workbook-l2': 'student-workbook-l2-v2', 'student-workbook-l3': 'student-workbook-l3-v2', 'student-workbook-l4': 'student-workbook-l4-v2',
  'student-workbook-l5': 'student-workbook-l5-v2',
  'thinking-cycle-set': 'thinking-cycle-set', 'reasoning-assessment-kit': 'reasoning-assessment-kit',
  'ielts-speaking-ladder': 'ielts-speaking-ladder', 'ielts-writing-ladder-task2': 'ielts-writing-ladder-task2', 'ielts-writing-task1-method': 'ielts-writing-task1-method', 'ielts-writing-teacher-pack': 'ielts-writing-teacher-pack', 'centre-licence': 'centre-licence',
  'teacher-training-course': 'teacher-training-course', 'pilot-class-kit': 'pilot-class-kit', 'curriculum-overview': 'curriculum-overview',
  // IELTS bundles (12 Nov 2026): stem = id; pages are copies from the packs inside.
  'ielts-writing-band-up': 'ielts-writing-band-up', 'ielts-speaking-band-up': 'ielts-speaking-band-up', 'ielts-four-skill-kit': 'ielts-four-skill-kit',
  // 35-today plan (27 Oct 2026): the eight new products, stem = id.
  'writing-baseline': 'writing-baseline', 'ielts-one-to-one-starter': 'ielts-one-to-one-starter', 'ielts-cue-card-bank': 'ielts-cue-card-bank',
  'ielts-essay-bank-task2': 'ielts-essay-bank-task2', 'parent-pack-l3': 'parent-pack-l3', 'holiday-reading-challenge': 'holiday-challenge',
  'thinking-cycle-posters': 'thinking-cycle-posters', 'word-fossil-flashcards-l1': 'word-fossil-flashcards-l1',
  // Jurassic Learning Phonics Books 1 and 2 (15 Nov 2026): stem = id; the 14 pages of each approved free sample.
  'phonics-b1': 'phonics-b1', 'phonics-b2': 'phonics-b2',
  // Story Workbooks L1-L5 (Jay, 3 Nov 2026): stem = id; 3 sample pages each.
  'story-workbooks-l1': 'story-workbooks-l1-v2', 'story-workbooks-l2': 'story-workbooks-l2-v2', 'story-workbooks-l3': 'story-workbooks-l3-v2', 'story-workbooks-l4': 'story-workbooks-l4-v2', 'story-workbooks-l5': 'story-workbooks-l5-v2', 'mango-l2': 'mango-l2',
  // Reading & Reasoning single story (16 Nov 2026): stem = id; the 3 pages of its watermarked preview.pdf.
  'rr-l1-wind-sun-yellow-coat': 'rr-l1-wind-sun-yellow-coat',
  // Thinking Expeditions Level 1 (17 Nov 2026): stem = id; the free Unit 1 sample's cover and pages 7-16 (11 pages).
  'thinking-expeditions-l1': 'thinking-expeditions-l1',
  // Thinking Expeditions Level 2 (17 Nov 2026): stem = id; the free Unit 2 sample's cover and pages 7-16 (11 pages).
  'thinking-expeditions-l2': 'thinking-expeditions-l2',
  // IELTS Reading and Listening (3 Nov 2026): stem = id.
  'ielts-reading-ladder': 'ielts-reading-ladder', 'ielts-listening-profiler': 'ielts-listening-profiler', 'ielts-diagnostic-mock': 'ielts-diagnostic-mock',
  // Starters Practice Tests 1 and 2 (27 Nov 2026): stem = id; seven watermarked pages each. Test 3 and the 3-test set (9 pages) are in this
  // list only once STARTERS_TEST3_AND_SET_PUBLIC makes them live (until then they are the explicit exceptions in the draft-hidden helper).
  ...Object.fromEntries(STARTERS_IDS.filter(id => !DRAFT_HIDDEN_PRODUCT_IDS.includes(id)).map(id => [id, id])),
};
const SAMPLE_FILE = /^(.+)-p[123]\.webp$/;
const PAGE_FILE = /^(.+)-pg(\d\d)\.webp$/;
const filesUnder = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? filesUnder(`${dir}/${entry.name}`) : entry.name.startsWith('.') ? [] : [`${dir}/${entry.name}`]) : []);

test('samples: no PDF is published; every card has three thumbnails and every page set matches the manifest', async () => {
  const { PRODUCTS } = await import('../src/i18n/content/products');
  const { SAMPLE_PAGE_COUNTS } = await import('../src/i18n/content/samplePages');
  // Jay, 27 Oct 2026: no PDF download. Nothing under public/samples may be a PDF.
  assert.deepEqual(filesUnder('public/samples').filter((file) => /\.pdf$/i.test(file)), [], 'no PDF under public/samples');
  // The three IELTS bundles (12 Nov 2026) show copies of pages from the packs inside, so every product has a sample.
  const withSample = PRODUCTS.filter(p => !DRAFT_HIDDEN_PRODUCT_IDS.includes(p.id));
  assert.deepEqual(Object.keys(SAMPLE_STEMS).sort(), withSample.map((p) => p.id).sort(), 'one stem per product');
  for (const p of withSample.filter((entry) => entry.sample)) assert.equal(p.sample, SAMPLE_STEMS[p.id], `${p.id}: stem from the spec`);
  const stems = withSample.filter((p) => p.sample).map((p) => p.sample!).sort();
  const isHeldPhonics = (f: string) => /^phonics-b[3-5](?:-|$)/.test(f);
  const thumbs = readdirSync('public/samples').filter((f) => !f.startsWith('.') && f !== 'pages' && f !== 'small' && !isHeldPhonics(f) && !isDraftHiddenSampleAsset(f));
  // Perf: every thumbnail has a 300 px copy in small/ (its srcset's small candidate), and nothing else is there.
  assert.deepEqual(readdirSync('public/samples/small').filter((f) => !f.startsWith('.') && !isHeldPhonics(f) && !isDraftHiddenSampleAsset(f)).sort(), [...thumbs].sort(), 'small/ ↔ thumbnails');
  for (const file of thumbs) assert.match(file, SAMPLE_FILE, `public/samples/${file}`);
  assert.deepEqual([...new Set(thumbs.map((file) => file.match(SAMPLE_FILE)![1]))].sort(), stems, 'thumbnails ↔ products with a sample');
  for (const stem of stems) for (const n of [1, 2, 3]) {
    const page = readFileSync(`public/samples/${stem}-p${n}.webp`);
    assert.equal(page.subarray(8, 12).toString(), 'WEBP', `${stem}-p${n}: WebP`);
    assert.ok(page.length < 80 * 1024, `${stem}-p${n}: < 80 KB (${page.length})`);
  }
  // Viewer page sets: public/samples/pages/<stem>-pgNN.webp, 01…N, exactly as samplePages.ts lists them.
  const allPageAssets = readdirSync('public/samples/pages').filter((f) => !f.startsWith('.') && !isHeldPhonics(f) && !isDraftHiddenSampleAsset(f));
  assert.deepEqual(allPageAssets.filter(f => f.endsWith('-text.json')).sort(), withSample.map(p => `${p.id}-text.json`).sort(), 'one approved text asset per product');
  const pages = allPageAssets.filter(f => !f.endsWith('-text.json'));
  for (const file of pages) assert.match(file, PAGE_FILE, `pages/${file}`);
  const found: Record<string, number> = {};
  for (const file of pages) { const [, stem] = file.match(PAGE_FILE)!; found[stem] = (found[stem] ?? 0) + 1; }
  const livePageCounts = Object.fromEntries(Object.entries(SAMPLE_PAGE_COUNTS).filter(([stem]) => !DRAFT_HIDDEN_PRODUCT_IDS.includes(stem)));
  assert.deepEqual(found, livePageCounts, 'page files ↔ manifest');
  for (const [stem, count] of Object.entries(livePageCounts)) {
    assert.ok(stems.includes(stem), `${stem}: a product's sample`);
    for (let n = 1; n <= count; n += 1) {
      const file = readFileSync(`public/samples/pages/${stem}-pg${String(n).padStart(2, '0')}.webp`);
      assert.equal(file.subarray(8, 12).toString(), 'WEBP', `${stem}-pg${n}: WebP`);
      assert.ok(file.length < 300 * 1024, `${stem}-pg${n}: ${file.length} bytes`);
    }
  }
});

test('samples: one button on the card and three pages on the product page, both above the price; no link to any PDF', async () => {
  const { PRODUCTS, IELTS_MOVED_SECTION } = await import('../src/i18n/content/products');
  const { ProductsPage } = await import('../src/components/ProductsPage');
  const { ProductPage } = await import('../src/components/ProductPage');
  const { shopSections } = await import('../src/lib/shopCatalogue');
  for (const [locale, route, open] of [['en', EN, 'See a sample'], ['vi', VI, 'Xem mẫu']] as const) {
    setServerLocation(route);
    const html = renderToStaticMarkup(createElement(ProductsPage, { locale }));
    // IELTS migration P6: the IELTS cards (and their sample blocks) left /products.
    const sampled = [...html.matchAll(/data-sample="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(sampled, shopSections(locale).flatMap((section) => section.cards).filter((card) => card.sample).map((card) => card.id), `${locale}: in the page's order`);
    assert.deepEqual([...sampled].sort(), PRODUCTS.filter((p) => p.live && p.sample && p.section !== IELTS_MOVED_SECTION && expectedInLocale(p.id, locale)).map((p) => p.id).sort(), `${locale}: every product with a sample, once`);
    for (const p of PRODUCTS.filter((entry) => entry.live && entry.section === IELTS_MOVED_SECTION)) assert.ok(!html.includes(`data-sample="${p.id}"`), `${locale} ${p.id}: no IELTS sample block`);
    assert.doesNotMatch(html, /href="[^"]*\.pdf/i, `${locale}: no PDF link`);
    assert.doesNotMatch(html, /data-sample-viewer=/, `${locale}: the viewer opens only on request`);
    assert.ok(html.includes('@media print { body { display: none !important; } }'), `${locale}: printing gives a blank page`);
    // The card offers its sample once (28 Dec 2026; it was three pictures and a button): one named button, above the price.
    for (const id of sampled) {
      const card = html.slice(html.indexOf(`id="${id}"`), html.indexOf('</li>', html.indexOf(`id="${id}"`)));
      const block = card.slice(card.indexOf(`data-sample="${id}"`), card.indexOf(`data-price="${id}"`));
      assert.ok(card.indexOf(`data-sample="${id}"`) < card.indexOf(`data-price="${id}"`) && card.indexOf(`data-price="${id}"`) < card.indexOf('data-cta="'), `${locale} ${id}: sample, price, button`);
      assert.match(card, new RegExp(`<div id="${id}-sample" class="[^"]*scroll-mt-24`), `${locale} ${id}: anchor clears the fixed header`);
      const buttons = [...block.matchAll(/<button type="button" aria-label="([^"]+)" data-sample-open="([^"]+)">/g)];
      assert.deepEqual(buttons.map((m) => m[2]), [id], `${locale} ${id}: one way to the sample`);
      assert.ok(buttons[0][1].startsWith(`${open}: `) && buttons[0][1].length > open.length + 2, `${locale} ${id}: accessible name starts with the visible text`);
      assert.ok(block.includes(`<span>${open}</span>`), `${locale} ${id}: visible text`);
      assert.doesNotMatch(block, /<a /, `${locale} ${id}: no link in the sample block`);
    }
    // The three pages themselves stand on the product's own page, above the price.
    for (const [id, stem] of [['teacher-pack-l1', 'teacher-pack-l1-v2']]) {
      const page = renderToStaticMarkup(createElement(ProductPage, { product: PRODUCTS.find((p) => p.id === id)!, locale }));
      const at = (marker: string) => page.indexOf(marker);
      const block = page.slice(at(`data-sample="${id}"`), at(`data-price="${id}"`));
      assert.ok(at(`data-sample="${id}"`) > 0 && at(`data-sample="${id}"`) < at(`data-price="${id}"`), `${locale} ${id}: before the price`);
      assert.ok(at(`data-price="${id}"`) < at(`data-cta="product-page-${id}"`), `${locale} ${id}: price before the order button`);
      assert.match(page, new RegExp(`id="${id}-sample" class="[^"]*scroll-mt-24`), `${locale} ${id}: anchor clears the fixed header`);
      assert.doesNotMatch(block, /<a /, `${locale} ${id}: no link in the sample block`);
      assert.deepEqual([...block.matchAll(/<img src="([^"]+)" srcSet="[^"]+ 300w, [^"]+ 600w" sizes="[^"]+" alt="[^"]+, (?:sample page|trang mẫu) [123]" width="600" height="849"[^>]*draggable="false"[^>]*data-sample-page=/g)].map((m) => m[1]),
        [1, 2, 3].map((n) => `/samples/${stem}-p${n}.webp`), `${locale} ${id}: three thumbnails, not draggable`);
      assert.doesNotMatch(page, /href="[^"]*\.pdf/i, `${locale} ${id}: no PDF link`);
      assert.doesNotMatch(page, /data-sample-viewer=/, `${locale} ${id}: the viewer opens only on request`);
      assert.equal([...page.matchAll(/data-cta="/g)].length, 1, `${locale} ${id}: still one CTA`);
    }
  }
});

test('samples: the viewer shows one watermarked page at a time, a counter, and the order button on the last page', async () => {
  const { PRODUCTS, productsPage } = await import('../src/i18n/content/products');
  const { SAMPLE_PAGE_COUNTS } = await import('../src/i18n/content/samplePages');
  const { SampleViewer } = await import('../src/components/ProductsPage');
  const { toCard } = await import('../src/components/ProductPage');
  const noop = () => {};
  for (const [locale, route, first, end] of [['en', EN, 'Page 1 of 8', 'That’s the sample. Ready to order?'], ['vi', VI, 'Trang 1/8', 'Đó là bản mẫu. Sẵn sàng đặt mua?']] as const) {
    setServerLocation(route);
    const c = productsPage(locale);
    const card = toCard(PRODUCTS.find((entry) => entry.id === 'baseline')!, locale); // sold on its own page, not the hub
    const view = (initialPage: number) => renderToStaticMarkup(createElement(SampleViewer, { card, locale, source: null, copy: c.viewer, onClose: noop, initialPage }));
    const start = view(0);
    assert.match(start, /role="dialog" aria-modal="true"/, locale);
    assert.ok(start.includes(`>${first}<`), `${locale}: counter`);
    const image = start.match(/<img [^>]*data-viewer-page="1"[^>]*>/)?.[0] ?? '';
    assert.ok(image.includes('/samples/pages/baseline-pg01.webp'), `${locale}: page 1 image`);
    assert.match(image, /aria-describedby="[^"]+"/, `${locale}: accessible page text linked`);
    assert.match(image, /draggable="false"/, `${locale}: image is not draggable`);
    assert.match(image, /class="pointer-events-none/, `${locale}: image pointer interactions remain disabled`);
    assert.match(start, /disabled=""[^>]*data-viewer-prev/, `${locale}: no previous page on page 1`);
    assert.doesNotMatch(start, /data-viewer-order=/, `${locale}: order button only at the end`);
    assert.doesNotMatch(start, /href="[^"]*\.pdf|download|print/i, `${locale}: no PDF, download or print control`);
    const last = view(SAMPLE_PAGE_COUNTS.baseline - 1);
    assert.ok(last.includes('/samples/pages/baseline-pg08.webp') && last.includes(`>${end}<`), `${locale}: last page and end text`);
    assert.match(last, /data-viewer-order="baseline"/, `${locale}: order button on the last page`);
    assert.match(last, /disabled=""[^>]*data-viewer-next/, `${locale}: no next page at the end`);
  }
  // A future card whose page set has not landed yet shows its three thumbnails.
  const waiting = PRODUCTS.find((p) => p.id === 'teacher-pack-l2')!;
  const count = SAMPLE_PAGE_COUNTS[waiting.sample!];
  delete SAMPLE_PAGE_COUNTS[waiting.sample!];
  try {
    setServerLocation(EN);
    const card = productsPage('en').sections.flatMap((section) => section.cards).find((entry) => entry.id === waiting.id)!;
    const html = renderToStaticMarkup(createElement(SampleViewer, { card, locale: 'en', source: null, copy: productsPage('en').viewer, onClose: noop }));
    assert.ok(html.includes(`/samples/${waiting.sample}-p1.webp`) && html.includes('>Page 1 of 3<'), `${waiting.id}: thumbnails until its pages land`);
  } finally {
    SAMPLE_PAGE_COUNTS[waiting.sample!] = count;
  }
  assert.equal(PRODUCTS.filter((p) => p.sample && !SAMPLE_PAGE_COUNTS[p.sample]).length, 0, 'every card has its full page set');
});

// The header Baseline link is covered by the next test (it leads to #baseline-sample); '/' lazy-loads BotUI, whose .scss
// cannot load under tsx, so the rendered checks cover /products and the country pages.
test('samples: no page links a PDF sample (products and country pages)', async () => {
  const { renderRoute } = await import('../src/entry-server');
  for (const route of [EN, VI, '/ielts-speaking-online/uae', '/ar/ielts-speaking-online/uae', '/ielts-speaking-online/pakistan', '/es/ielts-speaking-online/colombia']) {
    const html = await renderRoute(route);
    assert.doesNotMatch(html, /href="[^"]*\.pdf/i, `${route}: no .pdf link`);
  }
  assert.doesNotMatch(readFileSync('src/components/ProductsPage.tsx', 'utf8') + readFileSync('src/i18n/content/products.ts', 'utf8'), /sample\.pdf/);
});

// Website assessment, 27 Oct 2026, fix 2: the header button is the page's own next step.
test('header button: the private lesson on parent pages, the adult Baseline on IELTS pages, US$ on country pages', async () => {
  const { Navbar } = await import('../src/components/Navbar');
  const noop = () => {};
  const header = (path: string) => {
    setServerLocation(path);
    const html = renderToStaticMarkup(createElement(Navbar, {
      onGetStarted: noop, onNavigateHome: noop, onNavigate: noop, onPricingClick: noop, onEducationAffiliateClick: noop,
    }));
    setServerLocation('/');
    const cta = html.match(/<a href="([^"]+)"[^>]*class="[^"]*min-h-11[^>]*><span class="hidden min-\[1440px\]:inline">([^<]+)<\/span>/)!;
    return [cta[1], cta[2]];
  };
  // ADR-20261223-FAMILY-SITE (Jay): parent pages lead to the one-to-one lesson, and the lesson page goes straight to
  // payment with a child chosen; IELTS pages show the adult one (same page, migration tag kept).
  assert.deepEqual(header('/'), ['/private-lessons', 'Book a Private English Lesson']);
  assert.deepEqual(header('/vi'), ['/vi/private-lessons', 'Đặt buổi học tiếng Anh 1 kèm 1']);
  assert.deepEqual(header(EN), ['/private-lessons', 'Book a Private English Lesson']);
  assert.deepEqual(header('/story-club'), ['/private-lessons', 'Book a Private English Lesson']);
  assert.deepEqual(header('/vi/story-club'), ['/vi/private-lessons', 'Đặt buổi học tiếng Anh 1 kèm 1']);
  assert.deepEqual(header('/private-lessons'), ['https://jurassicielts.com/ai-speaking/lessons?pack=lesson_single&amp;for=child', 'Book a Private English Lesson']);
  assert.deepEqual(header('/vi/private-lessons'), ['https://jurassicielts.com/ai-speaking/vi/lessons?pack=lesson_single&amp;for=child', 'Đặt buổi học tiếng Anh 1 kèm 1']);
  assert.deepEqual(header('/insights/ielts-online-test'), ['https://jurassicielts.com/ai-speaking/baseline?utm_source=jurassiclearning&amp;utm_medium=header&amp;utm_campaign=ielts-move#book', 'Baseline 690,000₫']);
  assert.deepEqual(header('/vi/insights/ielts-online-test'), ['https://jurassicielts.com/ai-speaking/vi/baseline?utm_source=jurassiclearning&amp;utm_medium=header&amp;utm_campaign=ielts-move#book', 'Baseline 690.000₫']);
  assert.deepEqual(header('/ielts-speaking-online/uae'), ['https://jurassicielts.com/ai-speaking/baseline?market=uae&amp;utm_source=jurassiclearning&amp;utm_medium=header&amp;utm_campaign=ielts-move', 'Book Baseline · US$59']);
  assert.deepEqual(header('/pt/ielts-speaking-online/brasil'), ['https://jurassicielts.com/ai-speaking/baseline?market=brazil&amp;utm_source=jurassiclearning&amp;utm_medium=header&amp;utm_campaign=ielts-move', 'Book Baseline · US$39']);
  assert.deepEqual(header('/ielts-speaking-online'), ['https://jurassicielts.com/ai-speaking/baseline?utm_source=jurassiclearning&amp;utm_medium=header&amp;utm_campaign=ielts-move', 'Book Baseline']); // IELTS migration P10: straight to jurassicielts.com, no redirect hop
});

// Wave 2 (master, 27 Oct 2026; Jay gave authority): the Level 1 Parent Home Reading Pack (families) and the Level 1
// Student Workbook (teachers, with a one-line pointer in the families section).
test('wave 2: two new cards with their samples, US$ by PayPal, and the workbook pointer in the families section (EN + VI)', async () => {
  const { renderRoute } = await import('../src/entry-server');
  for (const [route, line] of [
    [EN, /Doing Level 1 at home\? The <a href="#student-workbook-l1"[^>]*>Level 1 Student Workbook<\/a> has a page for every lesson: 190,000₫ a learner, built on the ten Jurassic Learning stories\./],
    [VI, /Học Level 1 ở nhà\? <a href="#student-workbook-l1"[^>]*>Sách bài tập học viên Level 1<\/a> có một trang cho mỗi bài học: 190\.000₫ mỗi học viên, dựa trên mười truyện gốc của Jurassic Learning\./],
  ] as const) {
    const html = amp(mainOf(await renderRoute(route)).replaceAll('<!-- -->', ''));
    const families = html.slice(html.indexOf('<section id="families"'), html.indexOf('</section>', html.indexOf('<section id="families"')));
    const teachers = html.slice(html.indexOf('<section id="teachers"'), html.indexOf('</section>', html.indexOf('<section id="teachers"')));
    assert.ok(families.includes('id="parent-pack-l1"') && families.includes('id="parent-pack-l2"') && !families.includes('id="student-workbook-l1"'), `${route}: parent packs in families`);
    assert.ok(teachers.includes('id="student-workbook-l1"'), `${route}: workbook in teachers`);
    assert.match(families, line, `${route}: workbook line in families`);
    // One pointer from Families to the Level 1 Student Workbook, plus five from Teachers to the Story Workbooks (3 Nov 2026).
    assert.equal([...html.matchAll(/data-also="/g)].length, 6, `${route}: pointer lines`);
    for (const [id, price, usd] of [['parent-pack-l1', '249.000₫', 10], ['parent-pack-l2', '249.000₫', 10], ['student-workbook-l1', '190.000₫', 8]] as const) {
      const card = html.slice(html.indexOf(`id="${id}"`), html.indexOf('</li>', html.indexOf(`id="${id}"`)));
      assert.ok(card.includes(`data-sample="${id}"`) && card.includes(`data-sample-open="${id}"`), `${route} ${id}: sample button`);
      // The sample's pages and the PayPal way to pay stand on the product's own page (28 Dec 2026).
      const own = amp(mainOf(await renderRoute(`${route === VI ? '/vi' : ''}/products/${id}`)).replaceAll('<!-- -->', ''));
      assert.ok(own.includes(`data-sample="${id}"`) && own.includes(`/samples/${id}${id === 'student-workbook-l1' ? '-v2' : ''}-p1.webp`), `${route} ${id}: sample pages`);
      assert.match(own, new RegExp(`data-paypal-link="${id}">[^<]*US\\$${usd} `), `${route} ${id}: US$${usd}`);
      for (const [place, text] of [['card', card], ['page', own]] as const) {
        assert.ok(text.includes(`data-price="${id}">${shownPrice(price, route === EN ? 'en' : 'vi')}`), `${route} ${id}: ${price} on the ${place}`);
        assert.ok(text.indexOf(`data-sample="${id}"`) < text.indexOf(`data-price="${id}"`), `${route} ${id}: sample before price on the ${place}`);
      }
    }
    const workbook = mainOf(await renderRoute(`${route === VI ? '/vi' : ''}/products/student-workbook-l1`));
    assert.ok(workbook.includes(shownPrice('1.490.000₫', route === EN ? 'en' : 'vi')), `${route}: class set price`);
  }
});
