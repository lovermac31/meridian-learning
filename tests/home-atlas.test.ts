import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HomeOverhaul } from '../src/components/HomeOverhaul';
import { HOME_AGES, HOME_SHELF, homeAtlas, LIBRARY_HREF } from '../src/i18n/content/homeAtlas';
import { PRODUCTS } from '../src/i18n/content/products';
import { shopPicture } from '../src/lib/shopCatalogue';
import { setServerLocation } from '../src/lib/ssrLocation';

const render = (path: string) => {
  setServerLocation(path);
  const html = renderToStaticMarkup(createElement(HomeOverhaul, { onNavigate: () => {} })).replaceAll('<!-- -->', '').replaceAll('&amp;', '&');
  setServerLocation('/');
  return html;
};

test('home shelf: every book is on sale at the shown price, for the shown ages, with a cover and a sample', () => {
  for (const book of HOME_SHELF) {
    const product = PRODUCTS.find((item) => item.id === book.id);
    assert.ok(product, `${book.id} exists`);
    assert.ok(product.live, `${book.id} is on sale`);
    assert.equal(product.price, book.price, `${book.id} price`);
    assert.ok(product.sample, `${book.id} has a sample to look at`);
    const facts = JSON.stringify(product);
    assert.ok(facts.includes(book.ages), `${book.id}: ages ${book.ages}`);
    const counts = { set: ['14 pages', '21 pages', '18 pages'], one: ['1 workbook', '30 A4 pages'], ten: ['10 workbooks', '30 A4 pages each'], eleven: ['11 workbooks', '30 A4 pages each'] }[book.format];
    for (const count of counts) assert.ok(facts.includes(count), `${book.id}: ${count}`);
    if (book.title) assert.ok(product.en.title.includes(book.title), `${book.id} title`);
  }
});

test('home shelf: whole upright covers, the ones the shop shows, only where cover and page give the same age', () => {
  // The age is part of the cover picture, so a program cannot read it. Read by eye on 28 Dec 2026: these covers agree with
  // their page. The covers of the sets for Levels 4 and 5 say 13-15 and 15+, their pages 12-14 and 14+ (AR-2, the owner decides).
  const SAME_AGE_ON_COVER = ['rr-l1-wind-sun-yellow-coat', 'mango-l2', 'story-workbooks-l1', 'story-workbooks-l2', 'story-workbooks-l3'];
  for (const [path, prefix] of [['/', ''], ['/vi', '/vi']] as const) {
    const html = render(path);
    for (const book of HOME_SHELF) {
      assert.ok(SAME_AGE_ON_COVER.includes(book.id), `${book.id}: the cover gives the age of the page`);
      const card = html.match(new RegExp(`<li[^>]*data-home-book="${book.id}".*?</li>`, 's'))?.[0] ?? '';
      const shop = shopPicture(PRODUCTS.find((item) => item.id === book.id)!);
      assert.equal(shop.kind, 'cover', `${book.id}: the shop shows a cover`);
      const image = card.match(/<img[^>]*>/)?.[0] ?? '';
      assert.ok(image.includes(`srcSet="${shop.srcSet}"`), `${path} ${book.id}: the shop's own whole cover`);
      assert.ok(image.includes(`width="${shop.width}"`) && image.includes(`height="${shop.height}"`), `${path} ${book.id}: its true size`);
      assert.ok(image.includes('loading="lazy"'), `${path} ${book.id}: loads when it comes near`);
      assert.doesNotMatch(image, /object-cover|aspect-\[8\/5\]/, `${path} ${book.id}: never cut`);
      for (const file of shop.srcSet!.split(', ')) assert.ok(existsSync(`public${file.split(' ')[0]}`), file);
      assert.ok(card.includes(`href="${prefix}/products/${book.id}?utm_source=home-shelf"`), `${path} ${book.id}: opens its page`);
    }
  }
});

test('home finder: four ages open the filtered catalogue and the level pages, as suggestions and never as limits', () => {
  for (const [path, locale, prefix] of [['/', 'en', ''], ['/vi', 'vi', '/vi']] as const) {
    const html = render(path);
    for (const item of HOME_AGES) {
      assert.ok(html.includes(`href="${prefix}/products?age=${item.age}&for=home&utm_source=home-finder"`), `${path}: age ${item.age}`);
      for (const level of item.levels) assert.ok(html.includes(`href="${prefix}${level.href}"`), `${path}: ${level.href}`);
    }
    assert.ok(html.includes(`href="${prefix}/student-academy/stories"`), `${path}: a free story is one tap away`);
    assert.doesNotMatch(html, /18\+|minimum age|aged? (?:under|over)|tối thiểu \d+ tuổi/i);
    assert.ok(html.includes(homeAtlas[locale].finder.intro), `${path}: says the ages are a starting point`);
  }
});

test('home "After you buy" says what the order page and the terms say, and promises nothing more', () => {
  const terms = readFileSync('src/lib/legalContent.ts', 'utf8') + readFileSync('src/i18n/content/legal.ts', 'utf8');
  for (const phrase of ['once accessed', 'sau khi đã được truy cập']) assert.ok(terms.includes(phrase), `terms: ${phrase}`);
  for (const locale of ['en', 'vi'] as const) {
    const { files, refunds } = homeAtlas[locale].after;
    // The way files arrive differs by product and by payment, so the home page names no way and no time: the order page does.
    assert.doesNotMatch(files.body, /24|Google Drive|email|link/i, `${locale}: no delivery promise of its own`);
    // MO-9 (28 Dec 2026): home gives no refund rule for lessons of its own, neither the 14 days of /ai-speaking nor "case by
    // case". It sends the reader to the terms, and the link to the terms stands under the three answers.
    assert.match(refunds.body, locale === 'en' ? /see the terms, or ask before you pay/ : /xem điều khoản hoặc hỏi trước khi thanh toán/, `${locale}: names the terms`);
    assert.doesNotMatch(refunds.body, /14|full refund|hoàn toàn bộ|case[- ]by[- ]case|từng trường hợp/i, `${locale}: no rule of its own`);
    const after = render(locale === 'en' ? '/' : '/vi').match(/<section[^>]*aria-labelledby="after-heading".*?<\/section>/s)?.[0] ?? '';
    assert.ok(after.replaceAll('\u00a0', ' ').includes(refunds.body), `${locale}: the sentence is on the page`);
    assert.match(after, locale === 'en' ? /<a[^>]*href="\/legal\/terms"/ : /<a[^>]*href="\/vi\/legal\/terms"/, `${locale}: the link to the terms`);
  }
  assert.doesNotMatch(JSON.stringify(homeAtlas), /instant|immediately|guarantee|ngay lập tức|đảm bảo|cam kết/i);
});

test('home pages carry the rename notice, linking to the announcement page in the same language', () => {
  for (const [path, locale] of [['/', 'en'], ['/vi', 'vi']] as const) {
    const html = render(path);
    // Two copies, one shown at a time: top of the page from 768px, under the product row on a phone.
    const notices = [...html.matchAll(/<p data-former-name=""[^>]*>(.*?)<\/p>/g)].map((found) => found[1]);
    assert.equal(notices.length, 2, `${path}: notices`);
    for (const notice of notices) {
      assert.ok(notice.includes(homeAtlas[locale].formerName.text), `${path}: notice text`);
      assert.ok(notice.includes(`href="/new-name/${locale}/"`), `${path}: notice link`);
    }
    assert.ok(existsSync(`public/new-name/${locale}/index.html`), `${path}: announcement page`);
    assert.ok(readFileSync('scripts/generate-sitemap.mjs', 'utf8').includes(`'/new-name/${locale}/'`), `${path}: announcement page in the sitemap`);
  }
});

test('home pages carry one oval that opens the Interactive Library, with no price or access promise on it', () => {
  for (const [path, locale, place] of [['/', 'en', 'home-header'], ['/vi', 'vi', 'vi-home-header']] as const) {
    const html = render(path);
    const ovals = [...html.matchAll(/<a\b[^>]*data-library-banner=""[^>]*>(.*?)<\/a>/g)];
    assert.equal(ovals.length, 1, `${path}: one oval`);
    const [tag, inside] = ovals[0];
    const address = new URL(LIBRARY_HREF[locale]);
    assert.equal(address.origin, 'https://books.jurassiclearning.com');
    assert.equal(address.searchParams.get('utm_content'), place);
    assert.ok(tag.includes(`href="${LIBRARY_HREF[locale]}"`), `${path}: opens the library`);
    assert.doesNotMatch(tag, /target=/, `${path}: same tab`);
    const words = inside.replace(/<[^>]+>/g, '').replaceAll('\u00a0', ' ');
    assert.equal(words, `${homeAtlas[locale].library.title} ${homeAtlas[locale].library.open}`);
    assert.doesNotMatch(words, /free|miễn phí|[\d₫$]/i, `${path}: the library itself states price and access`);
    assert.ok(html.indexOf('data-library-banner') < html.indexOf('id="home-title"'), `${path}: above the title`);
  }
  const css = readFileSync('src/styles/atlas.css', 'utf8');
  for (const side of ['left', 'right']) {
    assert.ok(css.includes(`/images/atlas/library-banner-${side}.webp`));
    assert.ok(existsSync(`public/images/atlas/library-banner-${side}.webp`));
  }
});
