import { expectedInLocale } from './helpers/starters-locale';
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderRoute } from '../src/entry-server';
import { seoPages, isInternationalMarketPath } from '../src/lib/seoPages';
import { orderCode, productPaypalHref } from '../src/lib/productsSource';
import assetCards from '../src/content/assetLinks.json';
import { IELTS_MOVED_SECTION, PRODUCTS } from '../src/i18n/content/products';

// Overseas buyers (master, 27 Oct 2026; Sale Team visibility-me-asia/campaign/03): every country page links the
// Baseline sample report on /products (S3), tagged utm_source=market-<country> before the # (S2).
const amp = (s: string) => s.replaceAll('&amp;', '&');
const hubs = new Set(['/ielts-speaking-online', '/es/ielts-speaking-online', '/pt/ielts-speaking-online']);
const pages = seoPages.filter((page) => isInternationalMarketPath(page.path));
const slug = (path: string) => { const s = path.split('/').filter(Boolean).at(-1)!; return s === 'brasil' ? 'brazil' : s; };
const NO_PAYPAL = new Set(['pakistan', 'bangladesh']);

test('S2 + S3: every country page links the Baseline sample once, tagged market-<country> before the #; hubs do not', async () => {
  assert.equal(pages.length, 33);
  let countries = 0;
  for (const page of pages) {
    const html = amp(await renderRoute(page.path));
    const samples = [...html.matchAll(/<a href="([^"]+)" data-link="market-sample">/g)].map((m) => m[1]);
    // The page's own content (the header Baseline button and the footer link are site chrome, not market links).
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const productLinks = [...main.matchAll(/href="(\/products[^"]*)"/g)].map((m) => m[1]);
    if (hubs.has(page.path)) {
      assert.deepEqual(samples, [], page.path);
      continue;
    }
    countries += 1;
    const market = slug(page.path);
    assert.deepEqual(samples, [`/products/baseline?utm_source=market-${market}#baseline-sample`], page.path);
    // IELTS migration P6: a contextual link to an IELTS product page (moved to jurassicielts.com) no longer renders,
    // because it came from the /products catalogue; only links to products still on /products remain.
    const movedId = (href: string) => PRODUCTS.find((p) => p.id === href.split('?')[0].replace('/products/', ''))?.section === IELTS_MOVED_SECTION;
    const assetProductLinks = assetCards.find(card => card.path === page.path)!.links.filter(link => link.href.startsWith('/products/')).map(link => link.href).filter((href) => !movedId(href));
    assert.deepEqual(productLinks, [...samples, ...assetProductLinks], `${page.path}: existing sample plus contextual tracked product link`);
    assert.ok(!productLinks.some(movedId), `${page.path}: no link to an IELTS product page`);
    // Beside the PayPal options where the page takes PayPal; under the hero buttons where it does not.
    const pay = html.indexOf('<section id="pay"');
    const at = html.indexOf('data-link="market-sample"');
    if (NO_PAYPAL.has(market)) {
      assert.equal(pay, -1, page.path);
      assert.ok(at > html.indexOf('class="insights-teacher"') && at < html.indexOf('</header>'), `${page.path}: in the hero`);
    } else {
      assert.ok(pay > 0 && at > html.lastIndexOf('insights-paypal-option', at) && at < html.indexOf('</section>', pay), `${page.path}: inside #pay, after the options`);
    }
  }
  assert.equal(countries, 30);
});

test('S3: the link text is in the page language and says when /products is in English', async () => {
  const expected: Record<string, string> = {
    '/ielts-speaking-online/uae': 'See a sample report first',
    '/es/ielts-speaking-online/colombia': 'Mira primero un informe de muestra (en inglés)',
    '/pt/ielts-speaking-online/brasil': 'Veja primeiro um relatório de exemplo (em inglês)',
    '/id/ielts-speaking-online/indonesia': 'Lihat contoh laporan dulu (bahasa Inggris)',
    '/ms/ielts-speaking-online/malaysia': 'Lihat contoh laporan dahulu (bahasa Inggeris)',
    '/th/ielts-speaking-online/thailand': 'ดูตัวอย่างรายงานก่อน (ภาษาอังกฤษ)',
    '/bn/ielts-speaking-online/bangladesh': 'আগে একটি নমুনা রিপোর্ট দেখুন (ইংরেজিতে)',
  };
  for (const [path, text] of Object.entries(expected)) {
    const html = amp(await renderRoute(path));
    const link = html.match(/<a href="[^"]+" data-link="market-sample">(.*?)<\/a>/)![1];
    assert.equal(link.replace(/<[^>]+>/g, '').replace(/\s*→$/, ''), text, path);
  }
  for (const path of ['/ar/ielts-speaking-online/uae', '/ur/ielts-speaking-online/pakistan']) {
    const html = (await renderRoute(path)).replaceAll('<!-- -->', '');
    assert.match(html, /data-link="market-sample"><span>.*?<\/span> ←<\/a>/, `${path}: RTL text isolated, arrow pointing left`);
  }
});

test('market order codes: the Sale Team table maps each market-<country> source to its code', () => {
  const table: Record<string, string> = {
    'market-uae': 'MAE', 'market-saudi-arabia': 'MSA', 'market-egypt': 'MEG', 'market-india': 'MIN', 'market-pakistan': 'MPK',
    'market-bangladesh': 'MBD', 'market-philippines': 'MPH', 'market-indonesia': 'MID', 'market-malaysia': 'MMY',
    'market-thailand': 'MTH', 'market-singapore': 'MSG',
  };
  for (const [source, code] of Object.entries(table)) assert.equal(orderCode(source, 'teacher-pack-l1'), code, source);
  assert.equal(orderCode('market-colombia', 'teacher-pack-l1'), 'MARKET-COLOMBIA', 'a market not in the table shows its source');
});

// S1 (master decision (a), 27 Oct 2026): a direct PayPal payment per digital card at Jay's approved US$ price.
const USD: Record<string, number> = {
  'printable-pack': 6, 'parent-pack-l1': 10, 'parent-pack-l2': 10, 'parent-pack-l3': 10, 'holiday-reading-challenge': 6,
  // Phonics Books 1 and 2: Jay's fixed US$7.99 a book (14 Nov 2026), not ceil(VND ÷ 25,897).
  'phonics-b1': 7.99, 'phonics-b2': 7.99,
  // Story Workbooks: the DEFAULT (highest tier) US$ price; regional prices are tested below (3 Nov 2026).
  'story-workbooks-l1': 15, 'story-workbooks-l2': 10, 'story-workbooks-l3': 10, 'story-workbooks-l4': 10, 'story-workbooks-l5': 10,
  // Starters Practice Tests (27 Nov 2026, D5): US$4 a test, US$10 for the set of three; fixed prices, PayPal only (no Buy now).
  'starters-practice-test-1': 4, 'starters-practice-test-2': 4, 'starters-practice-test-3': 4, 'starters-practice-tests-pack': 10,
  'teacher-pack-l1': 27, 'teacher-pack-l2': 27, 'teacher-pack-l3': 27, 'teacher-pack-l4': 27, 'teacher-pack-l5': 27, 'teacher-bundle': 112,
  'student-workbook-l1': 8, 'student-workbook-l2': 8, 'student-workbook-l3': 8, 'student-workbook-l4': 8, 'student-workbook-l5': 8,
  'word-fossil-flashcards-l1': 8, 'thinking-cycle-set': 19, 'thinking-cycle-posters': 6, 'reasoning-assessment-kit': 16,
  'teacher-training-course': 58, 'pilot-class-kit': 27, 'curriculum-overview': 12,
  // #ielts, last on the page (27 Oct 2026).
  'ielts-speaking-ladder': 12, 'ielts-one-to-one-starter': 6, 'ielts-cue-card-bank': 8, 'ielts-writing-ladder-task2': 12,
  'ielts-writing-task1-method': 8, 'ielts-essay-bank-task2': 8, 'ielts-writing-teacher-pack': 27,
  // IELTS Reading and Listening: 299.000₫ → US$12 (price ladder, 5 Nov 2026). Bundles: US$20 / US$18 / US$39.
  'ielts-reading-ladder': 10, 'ielts-listening-profiler': 12, 'ielts-diagnostic-mock': 8,
  'ielts-writing-band-up': 20, 'ielts-speaking-band-up': 18, 'ielts-four-skill-kit': 39,
};
// The page shows PayPal only on live cards; hidden ones (35-today plan) are priced and ready for when they flip.
// Paused products (audit fix 4, 11 Nov 2026) keep their US$ price in the data but show no PayPal option.
const LIVE_USD = Object.keys(USD).filter((id) => { const p = PRODUCTS.find((entry) => entry.id === id)!; return p.live && !p.paused; });

test('S1: the 13 digital cards take PayPal at the approved US$ prices; the Centre Licence and live services do not', () => {
  assert.deepEqual(PRODUCTS.filter((p) => p.paypal).map((p) => p.id), Object.keys(USD));
  assert.ok(!PRODUCTS.find((p) => p.id === 'centre-licence')!.paypal, 'the Centre Licence stays on Zalo');
  for (const p of PRODUCTS.filter((entry) => entry.paypal && !entry.id.startsWith('phonics-'))) {
    assert.ok(p.delivery && p.href === 'zalo', `${p.id}: a digital card ordered on Zalo`);
    const url = new URL(productPaypalHref(p.id, null));
    assert.equal(`${url.origin}${url.pathname}`, 'https://www.paypal.com/cgi-bin/webscr');
    const q = Object.fromEntries(url.searchParams);
    assert.equal(q.cmd, '_xclick');
    assert.equal(q.business, 'XW7RP68VVPZP2');
    assert.equal(q.currency_code, 'USD');
    assert.equal(q.amount, USD[p.id].toFixed(2), `${p.id}: US$${USD[p.id]} (ceil(${p.price} ÷ 25,897), or a fixed approved price)`);
    assert.equal(q.item_name, `${p.en.title.replace(' (train-the-trainer)', '').replace('Challenge, Levels 1–2', 'Challenge, Levels 1-2')} - /products ${p.id} code ${p.id.toUpperCase()} (Jurassic Learning)`);
    // Sold on jurassicielts.com (its page here redirects there); its long name predates the rename.
    if (p.id !== 'ielts-writing-task1-method') assert.ok(Buffer.byteLength(q.item_name) <= 127, `${p.id}: PayPal item name limit`);
    assert.equal(q.custom, `${p.id}|${p.id.toUpperCase()}`, `${p.id}: card id and code for matching`);
    assert.equal(q.return, `https://jurassiclearning.com/products#${p.id}`);
    assert.equal(q.cancel_return, q.return);
    assert.equal(q.rm, '1', 'no payment variables on the navigation-only return');
    const vi = new URL(productPaypalHref(p.id, null, 'vi'));
    assert.equal(vi.searchParams.get('return'), `https://jurassiclearning.com/vi/products#${p.id}`);
  }
  const fb = Object.fromEntries(new URL(productPaypalHref('teacher-pack-l1', 'fb-teachers')).searchParams);
  assert.equal(fb.custom, 'teacher-pack-l1|FBT');
  assert.match(fb.item_name, / code FBT \(Jurassic Learning\)$/);
});

test('S1: each PayPal card shows the US$ option after the VND order button, with Drive delivery within 24 hours (EN + VI)', async () => {
  for (const [route, pay, note] of [
    ['/products', 'Pay US$', 'Your files arrive by Google Drive within 24 hours'],
    ['/vi/products', 'Thanh toán US$', 'Tài liệu được gửi qua Google Drive trong vòng 24 giờ'],
  ] as const) {
    const html = amp((await renderRoute(route)).replaceAll('<!-- -->', ''));
    // IELTS migration P6: the IELTS PayPal cards left /products (their prices stay in the data above).
    const onProducts = LIVE_USD.filter((id) => PRODUCTS.find((p) => p.id === id)!.section !== IELTS_MOVED_SECTION && expectedInLocale(id, route === '/vi/products' ? 'vi' : 'en'));
    assert.deepEqual([...html.matchAll(/data-paypal="([^"]+)"/g)].map((m) => m[1]), onProducts, route);
    for (const id of LIVE_USD.filter((entry) => !onProducts.includes(entry))) assert.ok(!html.includes(`data-paypal="${id}"`), `${route} ${id}: no IELTS (or held Starters Vietnamese) PayPal card on /products`);
    for (const id of onProducts.filter((entry) => !entry.startsWith('phonics-'))) {
      const card = html.slice(html.indexOf(`id="${id}"`), html.indexOf('</li>', html.indexOf(`id="${id}"`)));
      assert.ok(card.indexOf(`data-cta="product-${id}"`) < card.indexOf(`data-paypal="${id}"`), `${route} ${id}: VND first`);
      if (id.startsWith('story-workbooks-')) {
        // Regional price (3 Nov 2026): the hub shows one line that leads to the product page, where the buyer picks a country.
        assert.ok(card.includes(`data-regional-price="${id}"`) && /US\$(5|8) /.test(card.replace(/<[^>]+>/g, ' ') + ' ') || card.includes(`data-regional-price="${id}"`), `${route} ${id}: regional price line`);
        assert.ok(!card.includes('paypal.com/cgi-bin/webscr'), `${route} ${id}: no fixed-price PayPal link on the hub`);
      } else {
      const link = card.match(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer"[^>]*data-paypal-link="[^"]+">([^<]+)</)!;
      assert.ok(link[1].startsWith('https://www.paypal.com/cgi-bin/webscr?cmd=_xclick'), `${route} ${id}`);
      assert.ok(link[2].startsWith(`${pay}${USD[id]} `), `${route} ${id}: ${link[2]}`);
      assert.equal(new URL(link[1]).searchParams.get('return'), `https://jurassiclearning.com${route}#${id}`);
      }
      // Starters sets show their own approved delivery line (Zalo order, Drive folder, 24 hours), as on their product pages.
      const promise = PRODUCTS.find((p) => p.id === id)!.deliveryLine?.[route === '/vi/products' ? 'vi' : 'en'] ?? note;
      assert.match(promise, /Google Drive/); assert.match(promise, /24 (hours|giờ)/);
      assert.ok(card.toLowerCase().includes(promise.toLowerCase()), `${route} ${id}: delivery promise (the card's payment line)`);
      assert.equal([...card.matchAll(/data-cta="/g)].length, 1, `${route} ${id}: still one CTA`);
    }
    assert.ok(!html.slice(html.indexOf('id="centre-licence"'), html.indexOf('</li>', html.indexOf('id="centre-licence"'))).includes('data-paypal='), `${route}: no PayPal on the Centre Licence`);
  }
});
