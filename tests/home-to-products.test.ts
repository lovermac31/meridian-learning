import { homeAtlas } from '../src/i18n/content/homeAtlas';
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
// A fixed space (src/i18n/glue.ts keeps a Vietnamese word on one line) reads as a space.
const amp = (s: string) => s.replaceAll('&amp;', '&').replaceAll('\u00a0', ' ');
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
    if (HOME_PRIMARY_OPTION === 'E') {
      // Living Story Atlas (27 Dec 2026): the age finder leads, "Meet your teacher" is second. Both must land on a real
      // section, the private lesson stays one further choice away, and "See all products" stays one tap away.
      assert.match(hero, link('#meet-mr-jay', homeAtlas[locale].teacher), `${path}: Meet your teacher as the second button`);
      for (const id of [main.href.slice(1), 'meet-mr-jay']) assert.equal(html.split(`id="${id}"`).length - 1, 1, `${path}: #${id} exists once`);
      assert.match(html, /data-family-option="lesson"/, `${path}: the private lesson is one further choice`);
      assert.match(html, new RegExp(`<a href="${prefix}/products\\?utm_source=home-top"[^>]*data-home-top-all-products[^>]*>${seeAllLabel}`), `${path}: See all products stays one tap away`);
    } else if (HOME_PRIMARY_OPTION === 'D') {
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

test('/products: the finder (age guide, level, who it is for) names its choices; every shelf is on the page; reduced-motion-safe scrolling', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const { AGE_GROUPS, SHOP_LEVELS, SHOP_AUDIENCES } = await import('../src/lib/shopCatalogue');
  // IELTS migration P6: the IELTS section has no cards on /products, so no choice names it; one moved card stands in its place.
  for (const [route, words, solutions] of [
    ['/products', { age: ['Ages 4–7', 'Ages 8–10', 'Ages 11–14', 'Ages 15+'], for: ['Families', 'Teachers', 'Schools and centres'] }, 'https://jurassicielts.com/solutions/'],
    ['/vi/products', { age: ['4–7 tuổi', '8–10 tuổi', '11–14 tuổi', 'Từ 15 tuổi'], for: ['Gia đình', 'Giáo viên', 'Trường và trung tâm'] }, 'https://jurassicielts.com/vi/solutions/'],
  ] as const) {
    const html = (await renderRoute(route)).replaceAll('<!-- -->', '');
    const finder = html.slice(html.indexOf('id="shop-finder"'), html.indexOf('data-products-count='));
    const choices = (name: string) => {
      const group = finder.slice(finder.indexOf(`data-shop-filter="${name}"`), finder.indexOf('</div>', finder.indexOf(`data-shop-filter="${name}"`)));
      return [...group.matchAll(/<button type="button"[^>]*aria-pressed="(true|false)"[^>]*data-value="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)].map((m) => ({ pressed: m[1], id: m[2], text: m[3].replace(/<[^>]+>/g, '').trim() }));
    };
    assert.deepEqual(choices('age').map((c) => c.id), AGE_GROUPS.map((g) => g.id), `${route}: ages`);
    assert.deepEqual(choices('level').map((c) => c.id), [...SHOP_LEVELS], `${route}: levels`);
    assert.deepEqual(choices('for').map((c) => c.id), [...SHOP_AUDIENCES], `${route}: who it is for`);
    assert.deepEqual(choices('age').map((c) => c.text), words.age, `${route}: translated ages`);
    assert.deepEqual(choices('level').map((c) => c.text), ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'], `${route}: levels as the products name them`);
    assert.deepEqual(choices('for').map((c) => c.text), words.for, `${route}: translated readers`);
    for (const c of [...choices('age'), ...choices('level'), ...choices('for')]) assert.equal(c.pressed, 'false', `${route}: nothing is chosen before the reader chooses`);
    // The shelves the old tiles opened are still places on the page: home, email and social links lead to them.
    for (const id of ['families', 'story-workbooks', 'practice-tests', 'teachers', 'centres', 'ielts']) assert.equal(html.split(`id="${id}"`).length - 1, 1, `${route}: #${id} is one real place`);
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
