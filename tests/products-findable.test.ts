import { STORY_CLUB_ENROLMENT_OPEN } from '../src/config/storyClubOffer';
import { expectedInLocale } from './helpers/starters-locale';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { setServerLocation } from '../src/lib/ssrLocation';
import { resolveRouteMetadata } from '../src/lib/routeMetadata';
import { getLocalizedPathname } from '../src/i18n/routing';
import { isPublicContentReleased } from '../src/i18n/content';
import { IELTS_MOVED_SECTION, PRODUCTS, productSampleFiles } from '../src/i18n/content/products';
import { OWN_COVERS, shopPicture } from '../src/lib/shopCatalogue';
import { FIXED_ORDER_CODES } from '../src/lib/productsSource';
import { seriesLevels } from '../src/lib/seriesContent';
import { syllabusData } from '../src/lib/syllabusContent';
import { thinkingCycleStages } from '../src/lib/thinkingCycleContent';
import * as levelBooksModule from '../docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/lib/academy/levelBooks.ts';

// Making /products findable (master, 27 Oct 2026): fresh meta + Product/Offer JSON-LD, the Level 1 card on
// #teacher-pack-l1 (old #teacher-pack kept), contextual card links from teacher, centre and level pages, and the
// footer link. Links point at cards, never new pages (JE Page Infrastructure Standard), tagged utm_source=<page>.
// A fixed space (src/i18n/glue.ts keeps a Vietnamese word on one line) reads as a space.
const amp = (s: string) => s.replaceAll('&amp;', '&').replaceAll('\u00a0', ' ');
const LIVE = PRODUCTS.filter((p) => p.live);
const productsHref = (locale: 'en' | 'vi', source: string, id: string) => `${locale === 'vi' ? '/vi' : ''}/products?utm_source=${source}#${id}`;

test('metadata: the description covers the whole range in EN and VI, OG matches it, and the hreflang pair stays', () => {
  for (const [path, locale] of [['/products', 'en'], ['/vi/products', 'vi']] as const) {
    const meta = resolveRouteMetadata(path);
    assert.ok(meta.description.length >= 80 && meta.description.length <= 160, `${path}: ${meta.description.length} chars`);
    assert.match(meta.description, /Level 1–5/, path);
    assert.match(meta.description, locale === 'en' ? /storybooks.*workbooks.*phonics.*teacher resources.*online lessons.*licences/ : /truyện tiếng Anh.*sách bài tập.*phonics.*tài liệu giáo viên.*lớp học trực tuyến.*giấy phép/, path);
    assert.doesNotMatch(meta.description, /Level 1 materials|tài liệu Level 1 cho/, `${path}: not the old Level 1-only text`);
    assert.equal(meta.og.description, meta.description, `${path}: OG text`);
    assert.equal(meta.twitter.description, meta.description, `${path}: Twitter text`);
    assert.deepEqual(meta.alternates, [
      { hrefLang: 'en', href: 'https://jurassiclearning.com/products' },
      { hrefLang: 'vi', href: 'https://jurassiclearning.com/vi/products' },
      { hrefLang: 'x-default', href: 'https://jurassiclearning.com/products' },
    ], path);
  }
});

test('JSON-LD: one Product with a VND Offer for every live card, in the page language, plus the breadcrumbs', async () => {
  const { renderRoute } = await import('../src/entry-server');
  assert.equal(LIVE.length, PRODUCTS.filter((p) => p.live).length); // read from the data (52 on 17 Nov 2026 with Thinking Expeditions Level 2); 50 with the Reading & Reasoning single story (16 Nov 2026); 51 with Thinking Expeditions Level 1 (17 Nov 2026)
  for (const [path, locale] of [['/products', 'en'], ['/vi/products', 'vi']] as const) {
    const blocks = resolveRouteMetadata(path).jsonLd as Array<Record<string, any>>;
    assert.ok(blocks.some((b) => b['@type'] === 'BreadcrumbList'), `${path}: breadcrumbs kept`);
    const list = blocks.find((b) => b['@type'] === 'ItemList')!;
    const html = await renderRoute(path);
    // IELTS migration P6: the 14 IELTS products moved to jurassicielts.com and leave the /products JSON-LD; the rest are unchanged.
    // A held Starters product (Vietnamese not yet read natively) has no /vi entry (startersFlags.ts).
    const onPage = LIVE.filter((p) => p.section !== IELTS_MOVED_SECTION && expectedInLocale(p.id, locale));
    assert.equal(onPage.length, PRODUCTS.filter((p) => p.live && p.section !== 'ielts' && expectedInLocale(p.id, locale)).length, path); // read from the data (38 on 17 Nov 2026 with Thinking Expeditions Level 2); 36 with the Reading & Reasoning single story (16 Nov 2026); 37 with Thinking Expeditions Level 1 (17 Nov 2026)
    assert.equal(list.numberOfItems, onPage.length, path);
    assert.ok(list.itemListElement.every((entry: Record<string, any>) => !LIVE.some((p) => p.section === IELTS_MOVED_SECTION && entry.item.url.endsWith(`#${p.id}`))), `${path}: no IELTS product in the JSON-LD`);
    const page = `https://jurassiclearning.com${locale === 'vi' ? '/vi' : ''}/products`;
    assert.equal(list.url, page, path);
    list.itemListElement.forEach((entry: Record<string, any>, i: number) => {
      const p = onPage[i];
      const product = entry.item;
      assert.equal(entry.position, i + 1);
      assert.equal(product['@type'], 'Product');
      assert.equal(product.name, p[locale].title, `${path} ${p.id}: name in the page language`);
      assert.equal(product.url, `${page}#${p.id}`);
      // The picture search engines get is the one on the card (28 Dec 2026): the Level 1 set was listed with an old picture
      // that says 10 workbooks, while the card, the text and the delivery all have 11.
      const shown = html.match(new RegExp(`<img src="([^"]+)"[^>]*data-product-image="${p.id}"`))?.[1];
      assert.ok(shown, `${path} ${p.id}: a picture on the page`);
      assert.equal(product.image, `https://jurassiclearning.com${shown}`, `${path} ${p.id}: the page's own picture`);
      assert.equal(product.offers['@type'], 'Offer');
      assert.equal(product.offers.priceCurrency, 'VND');
      assert.equal(product.offers.price, p.price.replace(/\D/g, ''), `${path} ${p.id}: ${p.price}`);
      // Whole đồng, not thousands: the cheapest card is the Writing Baseline's Basic tier, 79.000₫.
      assert.ok(Number(product.offers.price) >= 10_000, `${path} ${p.id}: whole VND`);
      // Paused products (audit fix 4, 11 Nov 2026) keep a page but are not for sale.
      assert.equal(product.offers.availability, p.paused || p.id.startsWith('phonics-') || (p.id === 'story-club' && !STORY_CLUB_ENROLMENT_OPEN) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock');
    });
  }
  const prices = Object.fromEntries((resolveRouteMetadata('/products').jsonLd as Array<Record<string, any>>)
    .find((b) => b['@type'] === 'ItemList')!.itemListElement.map((e: Record<string, any>) => [e.item.url.split('#')[1], e.item.offers.price]));
  assert.equal(prices['story-club'], '590000');
  assert.equal(prices['centre-licence'], '4900000');
  assert.equal(prices['teacher-bundle'], '2900000');
});

test('anchors: the Level 1 Teacher Pack is #teacher-pack-l1 like Levels 2–5, and #teacher-pack still lands on it', async () => {
  const { renderRoute } = await import('../src/entry-server');
  assert.deepEqual(PRODUCTS.filter((p) => /^teacher-pack/.test(p.id)).map((p) => p.id),
    ['teacher-pack-l1', 'teacher-pack-l2', 'teacher-pack-l3', 'teacher-pack-l4', 'teacher-pack-l5']);
  for (const route of ['/products', '/vi/products']) {
    const html = await renderRoute(route);
    assert.equal([...html.matchAll(/ id="teacher-pack-l1"/g)].length, 1, route);
    assert.equal([...html.matchAll(/ id="teacher-pack"/g)].length, 1, route);
    const card = html.slice(html.indexOf('id="teacher-pack-l1"'), html.indexOf('</li>', html.indexOf('id="teacher-pack-l1"')));
    assert.match(card, /<span id="teacher-pack" class="shop-anchor scroll-mt-24" aria-hidden="true">/, `${route}: old anchor inside the card`);
    assert.match(html, /<li class="[^"]*scroll-mt-24[^"]*" id="teacher-pack-l1"/, `${route}: card anchors clear the fixed header`);
  }
});

// Every contextual link: the page, the card it points at, its utm source, and the page component. Components are
// rendered directly (some English routes lazy-load the BotUI chat, whose .scss import cannot load under tsx).
type Contextual = [path: string, id: string, source: string, render: (locale: 'en' | 'vi') => Promise<ReactElement>];
const noop = () => {};
const CONTEXTUAL: Contextual[] = [
  ...seriesLevels.map((level): Contextual => [level.path, `teacher-pack-l${level.order}`, 'series', async () =>
    createElement((await import('../src/components/SeriesExperience')).SeriesExperience, { level, onBack: noop, onSelectLevel: noop, onCompareLevels: noop, onViewSyllabus: noop })]),
  ...syllabusData.map((syllabus, i): Contextual => [syllabus.syllabusRoutePath, `teacher-pack-l${i + 1}`, 'syllabus', async () =>
    createElement((await import('../src/components/SyllabusExperience')).SyllabusExperience, { level: seriesLevels[i], syllabus, onBack: noop, onViewLevel: noop })]),
  ...['teacher-pack-l1', 'teacher-pack-l2', 'teacher-pack-l3', 'teacher-pack-l4', 'teacher-pack-l5', 'teacher-bundle'].map((id): Contextual => ['/series/compare', id, 'series-compare', async () =>
    createElement((await import('../src/components/SeriesComparisonExperience')).SeriesComparisonExperience, { onSelectLevel: noop, onViewSyllabus: noop })]),
  ...thinkingCycleStages.map((stage): Contextual => [stage.path, 'thinking-cycle-set', 'thinking-cycle', async () =>
    createElement((await import('../src/components/ThinkingCycleExperience')).ThinkingCycleExperience, { stage, onSelectStage: noop, onCompareStages: noop })]),
  ['/thinking-cycle/compare', 'thinking-cycle-set', 'thinking-cycle-compare', async () =>
    createElement((await import('../src/components/ThinkingCycleComparisonExperience')).ThinkingCycleComparisonExperience, { onSelectStage: noop })],
  ['/teacher-standards', 'teacher-training-course', 'teacher-standards', async () =>
    createElement((await import('../src/components/TeacherStandardsPage')).TeacherStandardsPage, { onGetStarted: noop, onNavigate: noop })],
  ['/pilot-programme', 'pilot-class-kit', 'pilot-programme', async (locale) =>
    createElement((await import('../src/components/PilotProgrammePage')).PilotProgrammePage, { locale, onGetStarted: noop, onNavigate: noop })],
  ['/framework', 'curriculum-overview', 'framework', async () =>
    createElement((await import('../src/components/FrameworkExperience')).FrameworkExperience, { onBack: noop, onGetStarted: noop })],
];

test('contextual links: teacher, centre and level pages link their product card, tagged with the source page (EN + VI)', async () => {
  assert.deepEqual(syllabusData.map((s) => s.syllabusRoutePath), seriesLevels.map((l) => `${l.path}/syllabus`), 'syllabus i ↔ level i');
  const leads = { en: { teachers: 'For teachers:', centres: 'For centres:' }, vi: { teachers: 'Dành cho giáo viên:', centres: 'Dành cho trung tâm:' } } as const;
  const checked: string[] = [];
  for (const [path, id, source, render] of CONTEXTUAL) {
    const product = PRODUCTS.find((p) => p.id === id)!;
    assert.ok(product.live, `${id} is live`);
    for (const locale of ['en', 'vi'] as const) {
      if (!isPublicContentReleased(path, locale)) continue;
      const route = getLocalizedPathname(path, locale);
      setServerLocation(route);
      const html = amp(renderToStaticMarkup(await render(locale)));
      const links = [...html.matchAll(new RegExp(`<a href="([^"]+)"[^>]*data-link="product-card-${id}"[^>]*>([^<]+)<`, 'g'))];
      assert.equal(links.length, 1, `${route}: one link to ${id}`);
      assert.equal(links[0][1], productsHref(locale, source, id), route);
      assert.equal(links[0][2], `${leads[locale][product.section as 'teachers' | 'centres']} ${product[locale].title}`, route);
      checked.push(`${route} → ${id}`);
    }
  }
  setServerLocation('/');
  assert.ok(checked.length >= CONTEXTUAL.length, `checked ${checked.length} page links`);
});

test('story hub: each level (EN + VI) has "For teachers: Level N Teacher Pack" to its card, tagged academy (code AC)', async () => {
  type LevelBooks = typeof levelBooksModule;
  const lb: LevelBooks = (levelBooksModule as unknown as { default?: LevelBooks }).default ?? levelBooksModule;
  for (const level of [1, 2, 3, 4, 5]) {
    assert.equal(lb.teacherPackHref(level, 'en'), productsHref('en', 'academy', `teacher-pack-l${level}`));
    assert.equal(lb.teacherPackHref(level, 'vi'), productsHref('vi', 'academy', `teacher-pack-l${level}`));
    assert.ok(PRODUCTS.some((p) => p.id === `teacher-pack-l${level}` && p.live), `teacher-pack-l${level} is a live card`);
  }
  const src = readFileSync('docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/components/student-academy/LevelStories.tsx', 'utf8');
  assert.match(src, /teacherPack: \(level: number\) => `For teachers: Level \$\{level\} Teacher Pack`/);
  assert.match(src, /teacherPack: \(level: number\) => `Dành cho giáo viên: Bộ tài liệu Giáo viên Level \$\{level\}`/);
  assert.match(src, /href=\{teacherPackHref\(level\.level, locale\)\}[^>]*data-link=\{`story-hub-teacher-pack-l\$\{level\.level\}`\}/);
  assert.equal(PRODUCTS.find((p) => p.id === 'teacher-pack-l2')!.vi.title, 'Bộ tài liệu Giáo viên Level 2', 'VI link text matches the card title');
  const { orderCode } = await import('../src/lib/productsSource');
  assert.equal(orderCode(new URL(lb.teacherPackHref(1), 'https://jurassiclearning.com').searchParams.get('utm_source'), 'teacher-pack-l1'), 'AC', 'story hub orders show code AC');
});

// Order codes (master, 27 Oct 2026): the Zalo buttons keep the buyer's channel. Codes from the Sale Team's
// 03_UTM_Link_Table.md.
test('order codes: the visit source is read from the URL, kept for the visit, and safe when storage is blocked', async () => {
  const { cleanSource, readVisitorSource } = await import('../src/lib/productsSource');
  const store = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, data };
  };
  const s = store();
  assert.equal(readVisitorSource('?utm_source=fb-teachers', s), 'fb-teachers');
  assert.equal(readVisitorSource('', s), 'fb-teachers', 'kept for the rest of the visit');
  assert.equal(readVisitorSource('?utm_source=Zalo-Centre', s), 'zalo-centre', 'a newer source replaces it, lower-cased');
  assert.equal(readVisitorSource('?utm_source=%3Cscript%3E', store()), null, 'unsafe values are ignored');
  assert.equal(readVisitorSource('', store()), null, 'no source');
  const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  assert.equal(readVisitorSource('?utm_source=academy', blocked), 'academy', 'the URL still works when storage throws');
  assert.equal(readVisitorSource('', blocked), null);
  assert.equal(readVisitorSource('?utm_source=video2', null), 'video2');
  assert.equal(cleanSource('x'.repeat(41)), null);
});

test('order codes: the channel code from the table, else the source, else the card id; Zalo links carry the source', async () => {
  const { orderCode, zaloHref } = await import('../src/lib/productsSource');
  const { PRODUCTS_ZALO } = await import('../src/i18n/content/products');
  const table: Record<string, string> = {
    'fb-teachers': 'FBT', 'zalo-teachers': 'ZT', 'zalo-centre': 'ZC', 'email-centre': 'EC', 'zalo-parent': 'ZP',
    storybook: 'SB', academy: 'AC', video1: 'VD1', video2: 'VD2', video3: 'VD3',
  };
  for (const [source, code] of Object.entries(table)) assert.equal(orderCode(source, 'teacher-pack-l1'), code, source);
  assert.equal(orderCode('series', 'teacher-pack-l1'), 'SERIES', 'a source not in the table is shown as itself');
  assert.equal(orderCode(null, 'teacher-pack-l1'), 'TEACHER-PACK-L1', 'no source: the card id');
  assert.equal(orderCode('products', 'centre-licence'), 'CENTRE-LICENCE', 'the catch-all source: the card id');
  assert.equal(zaloHref('fb-teachers'), '/go/zalo?utm_source=fb-teachers');
  assert.equal(zaloHref('fb-teachers', 'holiday-reading-challenge'), '/go/zalo/holiday-reading-challenge?utm_source=fb-teachers');
  assert.equal(zaloHref(null), PRODUCTS_ZALO, 'the prerendered page keeps utm_source=products until the visit is read');
});

test('order codes: every Order on Zalo button shows its code line (EN + VI); other buttons do not', async () => {
  const { renderRoute } = await import('../src/entry-server');
  // Since the compact cards (28 Dec 2026) the Zalo order stands on each product's own page, so its code line does too. /products has neither.
  const live = PRODUCTS.filter((p) => p.live);
  assert.ok(live.filter((p) => p.href === 'zalo' && !p.paused).length >= 10);
  for (const [route, before] of [['/products', 'When you message, mention code'], ['/vi/products', 'Khi nhắn tin, hãy nhắc mã']] as const) {
    const locale = route === '/vi/products' ? 'vi' : 'en';
    const hub = await renderRoute(route);
    assert.ok(!hub.includes('data-order-code='), `${route}: no code line without its button`);
    for (const { id } of live) assert.ok(!hub.includes(`href="/go/zalo/${id}?`), `${route} ${id}: and no order button without its code line`);
    for (const { id, href, paused } of live.filter((p) => expectedInLocale(p.id, locale))) {
      const html = (await renderRoute(`${route}/${id}`)).replaceAll('<!-- -->', '');
      const lines = [...html.matchAll(/<p class="product-note" data-order-code="([^"]+)">([^<]*)<strong>([^<]+)<\/strong>\.<\/p>/g)];
      if (href !== 'zalo' || paused) { assert.ok(!html.includes('data-order-code='), `${route}/${id}: not ordered on Zalo`); continue; }
      assert.deepEqual(lines.map((m) => m[1]), [id], `${route}/${id}: one code line, its own`);
      const [, , text, code] = lines[0];
      assert.equal(text.trim(), before, `${route}/${id}`);
      // A product with a fixed order code (Mango MANGO-L2; the Reading & Reasoning story WINDSUN-L1, 16 Nov 2026) always shows it.
      assert.equal(code, FIXED_ORDER_CODES[id] ?? id.toUpperCase(), `${route}/${id}: card id until the visit source is read`);
      const button = html.indexOf(`href="/go/zalo/${id}?`);
      assert.ok(button > 0 && button < html.indexOf(`data-order-code="${id}"`), `${route}/${id}: next to the button`);
    }
  }
});

test('a book\'s picture is one that search engines may show, and it is the first sample page or the book\'s own whole cover', () => {
  const blocked: { source: string; headers: { key: string; value: string }[] }[] = JSON.parse(readFileSync('vercel.json', 'utf8')).headers.filter((rule: { headers: { value: string }[] }) => rule.headers.some((header) => /noimageindex/.test(header.value)));
  assert.ok(blocked.some((rule) => rule.source.startsWith('/samples/')), 'sample pages stay out of search');
  const covers = LIVE.map((product) => ({ product, picture: shopPicture(product) })).filter(({ picture }) => picture?.kind === 'cover');
  assert.ok(covers.length >= 10);
  for (const { product, picture } of covers) {
    assert.ok(picture!.src.startsWith('/images/products/covers/'), product.id);
    const first = productSampleFiles(product.sample!).thumbs[0];
    // The sample of a Thinking Expeditions book starts with one unit, which has a name and a "sample" ribbon of its own.
    // Its cover is cut whole from the product picture, in the size of the others.
    if (OWN_COVERS.includes(product.id)) {
      const size = (file: string) => { const bytes = readFileSync(`public${file}`); return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]; };
      assert.deepEqual(size(picture!.src), [600, 850], product.id);
      assert.deepEqual(size(`/images/products/covers/${product.id}-300.webp`), [300, 425], product.id);
      assert.ok(!readFileSync(`public${picture!.src}`).equals(readFileSync(`public${first}`)), `${product.id}: not the sample unit`);
      continue;
    }
    assert.ok(readFileSync(`public${picture!.src}`).equals(readFileSync(`public${first}`)), `${product.id}: the cover is the first sample page`);
    assert.ok(readFileSync(`public/images/products/covers/${product.id}-300.webp`).equals(readFileSync(`public${first.replace('/samples/', '/samples/small/')}`)), `${product.id}: and so is the small one`);
  }
});
