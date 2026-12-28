import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRODUCTS } from '../src/i18n/content/products';
import { PAID_OFFERS } from '../src/config/payment';
import { FREE_STORIES, PENDING_PDF, freeStoriesContent, freeStoryHref } from '../src/i18n/content/freeStories';
import { STORIES_HREF } from '../src/i18n/content/homeAtlas';
import { freeStoryHref as libraryBookHref } from '../src/i18n/content/levelFamily';
import { resolveRouteMetadata, getPrivateOrNonIndexableRoutes, getExpectedPublicIndexableRoutes } from '../src/lib/routeMetadata';

// Free stories page (draft, brief WW-20261115-RL6C).
const read = (p: string) => readFileSync(p, 'utf8');
const amp = (s: string) => s.replaceAll('&amp;', '&').replaceAll('<!-- -->', '');
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const LEVELS = read('docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/lib/academy/levelBooks.ts');

test('seven titles with the site level data and a live paid page each', () => {
  assert.deepEqual(FREE_STORIES.map((s) => s.sourceId), ['JE-L1-18', 'JE-L1-01', 'JE-L1-17', 'JE-L1-13', 'JE-L3-C03', 'JE-L4-C02', 'JE-L5-C02']);
  for (const s of FREE_STORIES) {
    assert.match(LEVELS, new RegExp(`level: ${s.level},[\\s\\S]*?ages: "${s.ages.replace('+', '\\+')}"`), `${s.id}: age band from level data`);
    const id = s.fullBookPath.replace('/products/', '');
    assert.ok(PRODUCTS.some((p) => p.id === id && p.live), `${s.id}: ${id} is a live page`);
    assert.equal(s.pdfHref, PENDING_PDF);
  }
  assert.deepEqual(FREE_STORIES.filter((s) => s.teenOnly).map((s) => s.sourceId), ['JE-L5-C02']);
});

test('EN and VI render the seven cards, the free line, pending PDFs, links to existing pages, no buy button or price', async () => {
  const { renderRoute } = await import('../src/entry-server');
  for (const [route, locale] of [['/free-stories', 'en'], ['/vi/free-stories', 'vi']] as const) {
    const html = amp(await renderRoute(route));
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.equal([...main.matchAll(/data-free-story="/g)].length, 7, route);
    assert.equal([...main.matchAll(/data-pending-pdf="/g)].length, 7, `${route}: PDFs pending`);
    assert.ok(main.includes(freeStoriesContent[locale].freeLine));
    assert.ok(main.includes(freeStoriesContent[locale].teen), `${route}: teen label`);
    assert.ok(!main.includes('PENDING_PDF'), `${route}: placeholder never shown as a link`);
    assert.doesNotMatch(main, /data-buy-now|data-price|data-portal-buy|paypal|VietQR|\d{1,3}(\.\d{3})+\s?₫|US\$|Buy now|Mua ngay|Order on Zalo|Đặt mua/i, `${route}: no buy button or price`);
    for (const s of FREE_STORIES) assert.ok(main.includes(`href="${freeStoryHref(s.fullBookPath, locale)}"`), `${route}: ${s.id} full-book link`);
    assert.equal([...main.matchAll(/data-free-story-club="/g)].length, 4, `${route}: Story Club on the four Level 1 cards`);
    const library = new Set(FREE_STORIES.map((s) => libraryBookHref(s.libraryId, locale)));
    for (const m of main.matchAll(/href="([^"]+)"/g)) if (m[1].includes('#') && !m[1].startsWith('#') && !library.has(m[1])) assert.match(m[1].split('#')[0], /utm_source=/);
  }
});

// Design review, 28 Dec 2026, BK-4: the page hid the gift. Every story is whole and free in the online library today.
test('each card has an upright cover and opens its own whole story in the library, and the page says so', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const slug = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, '-');
  assert.deepEqual(FREE_STORIES.map((s) => s.libraryId), FREE_STORIES.map((s) => slug(s.title)), 'the library names a book by its title');
  for (const [route, locale] of [['/free-stories', 'en'], ['/vi/free-stories', 'vi']] as const) {
    const html = amp(await renderRoute(route));
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const c = freeStoriesContent[locale];
    const cards = main.split('data-free-story="').slice(1);
    FREE_STORIES.forEach((s, index) => {
      const card = cards[index];
      assert.ok(card.startsWith(`${s.id}"`), `${route}: same order as the list`);
      assert.equal([...card.matchAll(/class="book-cover is-untitled"/g)].length, 1, `${s.id}: one cover`);
      assert.equal(card.split('</li>')[0].split(`${s.title}</`).length - 1, 2, `${s.id}: the title once to see, once in the link for a screen reader`);
      const link = card.match(/<a class="atlas-button[^"]*" href="([^"]+)" data-free-story-read="([^"]+)">/);
      assert.deepEqual([link?.[1], link?.[2]], [`https://books.jurassiclearning.com/book.html${locale === 'vi' ? '?lang=vi' : ''}#${s.libraryId}`, s.id]);
      assert.ok(card.includes(`<span>${c.read}<span class="sr-only">`), `${s.id}: "${c.read}"`);
    });
    assert.ok(main.includes(c.note), `${route}: whole stories are free in the library`);
    assert.deepEqual([...main.matchAll(/data-free-stories="(\w+)"/g)].map(([, id]) => id), ['younger', 'older'], `${route}: four and three books, so both rows are full`);
    assert.ok(main.slice(main.indexOf('atlas-closing')).includes(`href="${STORIES_HREF[locale]}"`), `${route}: the page ends with the way to all free stories`);
  }
  assert.doesNotMatch(freeStoriesContent.en.note + freeStoriesContent.en.lead, /included in the paid workbooks|samples/i);
});

test('preview copy identifies pending PDFs and labels the paid workbook destinations in both locales', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const cases = [
    {
      route: '/free-stories',
      lead: 'Open a story and read it now, free, in our online library. A free PDF of each one is being prepared.',
      description: 'Preview free Jurassic Learning story samples and check PDF availability.',
      paidLabel: 'View paid workbook',
    },
    {
      route: '/vi/free-stories',
      lead: 'Mở một truyện và đọc ngay, miễn phí, trong thư viện trực tuyến của chúng tôi. Bản PDF miễn phí của từng truyện đang được chuẩn bị.',
      description: 'Xem trước các bản đọc thử miễn phí của Jurassic Learning và kiểm tra bản PDF đã có hay chưa.',
      paidLabel: 'Xem sách bài tập trả phí',
    },
  ];
  for (const { route, lead, description, paidLabel } of cases) {
    const html = amp(await renderRoute(route));
    assert.ok(html.includes(lead), `${route}: PDF availability in the lead`);
    assert.ok(resolveRouteMetadata(route).description.startsWith(description), `${route}: PDF availability in metadata`);
    const workbookLinks = [...html.matchAll(/<a[^>]*data-free-story-whole="[^"]+"[^>]*>([^<]*)<\/a>/g)];
    assert.equal(workbookLinks.length, 7, route);
    assert.ok(workbookLinks.every(([, label]) => label.startsWith(paidLabel)), `${route}: each workbook link identifies its paid destination`);
  }
});

test('twins: EN/VI copy keys match, VI marked NEEDS-NATIVE-READ, neutral headings, hreflang-free noindex draft', () => {
  assert.deepEqual(Object.keys(freeStoriesContent.en).sort(), Object.keys(freeStoriesContent.vi).sort());
  assert.equal(freeStoriesContent.en.title, 'Free stories');
  assert.equal(freeStoriesContent.vi.title, 'Truyện miễn phí');
  assert.match(read('src/i18n/content/freeStories.ts'), /NEEDS-NATIVE-READ/);
  assert.ok(FREE_STORIES.every((s) => s.en.synopsis.length > 20 && s.vi.synopsis.length > 20));
});

test('draft is noindex, out of the sitemap and every product list; no payment or header file knows it', async () => {
  assert.ok(getPrivateOrNonIndexableRoutes().includes('/free-stories'));
  assert.ok(!getExpectedPublicIndexableRoutes().some((r) => r.includes('free-stories')));
  for (const route of ['/free-stories', '/vi/free-stories']) {
    const meta = resolveRouteMetadata(route);
    assert.equal(meta.robots, 'noindex, nofollow', route);
    assert.ok(!meta.canonical, `${route}: no canonical`);
  }
  assert.ok(!PRODUCTS.some((p) => /free-/.test(p.id)) && !PAID_OFFERS.some((o) => /free-/.test(o.id)));
  for (const f of ['src/components/Navbar.tsx', 'src/config/payment.ts', 'src/config/portalBuy.ts', 'src/lib/structuredData.ts', 'scripts/generate-llms-product-catalog.mjs', 'scripts/generate-sitemap.mjs']) assert.doesNotMatch(read(f), /free-stories|freeStories/, f);
  assert.doesNotMatch(read('public/llms-products.md'), /free-stories|Free stories/);
});

test('palette, no Lina, no audio in the new page', () => {
  const css = read('src/styles/free-stories.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /#fff\b|#ffffff|white/i);
  const all = [code('src/components/FreeStoriesPage.tsx'), code('src/i18n/content/freeStories.ts'), css].join('\n');
  assert.doesNotMatch(all, /lina|<audio|autoplay|<video|\.mp3|certified|guarantee|accredited/i);
});
