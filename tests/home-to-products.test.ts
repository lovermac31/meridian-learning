import { PHONICS_SHOWN } from '../src/config/phonicsHold';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HomeOverhaul } from '../src/components/HomeOverhaul';
import { PRODUCTS } from '../src/i18n/content/products';
import { getOverhaulContent, HOME_PRIMARY_OPTION } from '../src/i18n/content/overhaul';
import { setServerLocation } from '../src/lib/ssrLocation';
import { orderCode } from '../src/lib/productsSource';

// Master, 27 Oct 2026 (Jay: a clean, smooth path from the home page to the products): the hero's one secondary button,
// a "Find what you need" strip under the hero, the phone mini-nav on /products and smooth anchors. Home → any product is
// two clicks: a tile (or "See all products") → that card's order button.
const amp = (s: string) => s.replaceAll('&amp;', '&');
const render = (path: string) => {
  setServerLocation(path);
  const html = amp(renderToStaticMarkup(createElement(HomeOverhaul, { onNavigate: () => {} })).replaceAll('<!-- -->', ''));
  setServerLocation('/');
  return html;
};

test('home: one main and one secondary hero button, tagged home-hero, and "See all products" one tap away (EN + VI)', () => {
  for (const [path, locale, seeAllLabel] of [['/', 'en', 'See all products'], ['/vi', 'vi', 'Xem tất cả sản phẩm']] as const) {
    const html = render(path);
    const hero = html.slice(html.indexOf('<section'), html.indexOf('</section>'));
    const content = getOverhaulContent(locale).home.hero;
    const prefix = locale === 'vi' ? '/vi' : '';
    const link = (href: string, label: string) => new RegExp(`<a href="${href.replaceAll('?', '\\?')}"[^>]*>${label}<`);
    const main = content.primaryOptions[HOME_PRIMARY_OPTION];
    // An in-page anchor (the free sample pack) keeps its own href; product links get the locale prefix.
    assert.match(hero, link(main.href.startsWith('#') ? main.href : `${prefix}${main.href}`, main.label), `${path}: main button`);
    if (HOME_PRIMARY_OPTION === 'D') {
      // ADR-20261223-FAMILY-SITE: the private lesson leads, the free sample pack is second.
      assert.match(hero, link(content.primaryOptions.C.href, content.primaryOptions.C.label), `${path}: free sample as the second button`);
      assert.match(html, /data-home-top-all-products/, `${path}: See all products stays one tap away`);
    } else if (HOME_PRIMARY_OPTION === 'C') {
      // Sample pack first: Try Mango takes the second place, and "See all products" stays in the row above the hero.
      assert.match(hero, link(`${prefix}${content.primaryOptions.A.href}`, content.primaryOptions.A.label), `${path}: Try Mango as the second button`);
      assert.match(html, new RegExp(`<a href="${prefix}/products\\?utm_source=home-top"[^>]*data-home-top-all-products[^>]*>${seeAllLabel}`), `${path}: See all products stays one tap away`);
    } else {
      assert.match(hero, link(`${prefix}/products?utm_source=home-hero`, seeAllLabel), `${path}: See all products beside the main button`);
    }
    assert.equal([...hero.matchAll(/<a href=/g)].length, 2, `${path}: one main and one secondary button`);
  }
});

test('home: one "Find what you need" strip right under the hero, a tile per /products section at its lowest live price', () => {
  for (const [path, base, from] of [['/', '/products', 'from'], ['/vi', '/vi/products', 'từ']] as const) {
    const html = render(path);
    const tiles = [...html.matchAll(/<a href="([^"]+)"[^>]*data-home-tile="([^"]+)">[\s\S]*?<\/a>/g)];
    assert.deepEqual(tiles.map((m) => m[2]), ['families', ...(PHONICS_SHOWN ? ['phonics'] : []), 'story-workbooks', 'teachers', 'centres'], path);
    for (const [, href, section] of tiles.map((m) => [m[0], m[1], m[2]])) {
      assert.equal(href, `${base}?utm_source=home-tiles#${section}`, path);
      // The Story Workbooks tile is a cross-section view of the five workbook cards (Jay, 3 Nov 2026).
      const lowest = Math.min(...PRODUCTS.filter((p) => p.live && (section === 'story-workbooks' ? p.category === 'workbooks' : section === 'phonics' ? p.category === 'phonics' : p.section === section)).map((p) => Number(p.price.replace(/[^\d]/g, ''))));
      const tile = tiles.find((m) => m[2] === section)![0];
      assert.match(tile, new RegExp(`${from} ${lowest.toLocaleString('de-DE')}₫`), `${path} ${section}: starting price`);
    }
    assert.ok(html.indexOf('data-home-tile') < html.indexOf('id="learning-paths"'), `${path}: under the hero, before the paths`);
    assert.equal([...html.matchAll(/id="find-heading"/g)].length, 1, path);
  }
});

test('/products: segment filter row (Families · Story Workbooks · Teachers · Centres · IELTS) names its section; reduced-motion-safe scrolling', async () => {
  const { renderRoute } = await import('../src/entry-server');
  // IELTS migration P6: the IELTS section has no cards on /products, so it has no tile; one moved card stands in its place.
  for (const [route, labels, solutions] of [['/products', ['Families', ...(PHONICS_SHOWN ? ['Phonics'] : []), 'Story Workbooks', 'Practice tests', 'Teachers', 'Centres'], 'https://jurassicielts.com/solutions/'], ['/vi/products', ['Gia đình', ...(PHONICS_SHOWN ? ['Phonics'] : []), 'Sách truyện bài tập', 'Bài luyện tập', 'Giáo viên', 'Trung tâm'], 'https://jurassicielts.com/vi/solutions/']] as const) {
    const html = await renderRoute(route);
    const nav = html.match(/<nav aria-label="[^"]+" class="products-overview" data-products-mini-nav="">[\s\S]*?<\/nav>/)?.[0] ?? '';
    const tiles = [...nav.matchAll(/<button type="button" aria-pressed="(?:true|false)" aria-controls="([^"]+)" data-category-tile="([^"]+)">([\s\S]*?)<\/button>/g)];
    // Practice tests (27 Nov 2026) sits after Story Workbooks in both languages (the Vietnamese was read by a native speaker the same day).
    assert.deepEqual(tiles.map((m) => m[2]), ['families', ...(PHONICS_SHOWN ? ['phonics'] : []), 'story-workbooks', 'practice-tests', 'teachers', 'centres'], route);
    for (let i = 0; i < tiles.length; i++) {
      assert.ok(tiles[i][3].includes(labels[i]), `${route}: translated category name`);
      assert.ok(html.includes(`id="${tiles[i][1]}"`), `${route}: tile controls a real panel`);
    }
    assert.ok(html.indexOf('<section id="ielts"') > html.indexOf('<section id="teachers"'), `${route}: the moved IELTS card sits after Teachers`);
    assert.ok(!html.includes('id="ielts-speaking-ladder"'), `${route}: no IELTS product card`);
    assert.match(html, /<section id="ielts"[^>]*data-ielts-moved="">/, `${route}: the one moved IELTS card`);
    assert.equal(html.split(solutions).length - 1, 1, `${route}: one JurassicIELTS /solutions/ link`);
  }
  const css = readFileSync('src/index.css', 'utf8');
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\) \{\s*html \{ scroll-behavior: smooth; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?scroll-behavior: auto !important/);
});

test('home sources keep the product\'s own order code (the home page is the site itself)', () => {
  assert.equal(orderCode('home-tiles', 'teacher-pack-l1'), 'TEACHER-PACK-L1');
  assert.equal(orderCode('home-hero', 'printable-pack'), 'PRINTABLE-PACK');
  assert.equal(orderCode('fb-teachers', 'teacher-pack-l1'), 'FBT');
});

test('home: the held phonics series has no picture, tile or link on / and /vi', { skip: PHONICS_SHOWN && 'the series is shown' }, () => {
  for (const path of ['/', '/vi']) assert.doesNotMatch(render(path), /phonics-b[12]|\/phonics\/|#phonics|="phonics"/, path);
});
