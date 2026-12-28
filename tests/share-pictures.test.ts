import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { getPrerenderRoutes, getRewriteServedRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';
import { LEVEL_FAMILY } from '../src/i18n/content/levelFamily';
import { PAGE_PRODUCTS, productPath } from '../src/i18n/content/productSeo';
import { HOLIDAY_SETS, holidaySetPath } from '../src/config/holidaySets';
import { isHeldPhonicsPage } from '../src/config/phonicsHold';

// What Zalo, Facebook and chat apps show for a link. scripts/atlas/make-share-pictures.mjs draws the files,
// src/lib/routeMetadata.ts (`shareImageFor`, `shareAltFor`) chooses the picture of a page and says what is on it.
const cards = [...new Set([...getPrerenderRoutes(), ...getRewriteServedRoutes()])].map((route) => {
  const { og, twitter, htmlLang } = resolveRouteMetadata(route);
  const name = new URL(og.image).pathname.match(/^\/images\/share\/([a-z0-9-]+)\.jpg$/)?.[1];
  return { route, og, twitter, htmlLang, name };
});
const shown = (route: string) => {
  const card = cards.find((entry) => entry.route === route);
  assert.ok(card, `${route} is not in the route list`);
  return card.name;
};
const bothLanguages = (path: string) => [path, `/vi${path}`];

/** Width and height from the frame header of a JPEG file. */
function jpegSize(file: Buffer): [number, number] {
  assert.equal(file.readUInt16BE(0), 0xffd8, 'not a JPEG file');
  for (let at = 2; at < file.length; at += 2 + file.readUInt16BE(at + 2)) {
    if (file[at + 1] >= 0xc0 && file[at + 1] <= 0xc2) return [file.readUInt16BE(at + 7), file.readUInt16BE(at + 5)];
  }
  throw new Error('no JPEG frame header');
}

test('every address has a share picture on disk: 1200 x 630, light enough for a chat, never one of the old eight', () => {
  assert.ok(cards.length > 250, `only ${cards.length} addresses`);
  for (const { route, og, twitter, name } of cards) {
    assert.ok(name, `${route} shows ${og.image}, not a picture of public/images/share/`);
    const file = `public/images/share/${name}.jpg`;
    assert.ok(existsSync(file), `${route} needs ${file}: run scripts/atlas/make-share-pictures.mjs ${name}`);
    const picture = readFileSync(file);
    assert.deepEqual(jpegSize(picture), [1200, 630], file);
    assert.ok(picture.length < 200_000, `${file} has ${picture.length} bytes`);
    assert.deepEqual([og.imageWidth, og.imageHeight, twitter.image], [1200, 630, og.image], route);
  }
});

test('a level page shows its own level, never another one', () => {
  const pages = cards.filter(({ route }) => /\/series\/level-\d/.test(route));
  assert.equal(pages.length, 20, 'five levels, the level and its syllabus, two languages');
  for (const { route, name } of pages) assert.equal(name, LEVEL_FAMILY[Number(route.match(/level-(\d)/)![1])].art, route);
  assert.equal(new Set(pages.map(({ name }) => name)).size, 5);
});

test('a product page shows that product, and nothing of the held phonics series is ever shown', () => {
  for (const { id } of PAGE_PRODUCTS) {
    const path = productPath(id);
    for (const route of bothLanguages(path)) {
      assert.equal(shown(route), isHeldPhonicsPage(path) ? 'family-read-together' : `product-${id}`, route);
    }
  }
  for (const { id } of HOLIDAY_SETS) for (const route of bothLanguages(holidaySetPath(id))) assert.equal(shown(route), `product-${id}`, route);
  assert.deepEqual(readdirSync('public/images/share').filter((file) => /phonics/i.test(file)), []);
});

test('the sentence about the picture is in the language of the page', () => {
  const vietnamese = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
  const english = new Map(cards.filter(({ htmlLang }) => htmlLang === 'en').map(({ name, og }) => [name, og.imageAlt]));
  assert.ok(cards.filter(({ htmlLang }) => htmlLang === 'vi').length > 100);
  for (const { route, og, htmlLang, name } of cards) {
    const text = og.imageAlt;
    assert.ok(text === text.trim() && text.length >= 20 && text.length <= 140, `${route}: "${text}"`);
    assert.doesNotMatch(text, /[{}]|artwork|\blogo\b/i, route);
    assert.equal(vietnamese.test(text), htmlLang === 'vi' || (htmlLang !== 'en' && vietnamese.test(text)), `${route}: "${text}"`);
    if (htmlLang !== 'en') assert.notEqual(text, english.get(name), `${route} (${htmlLang}) describes its picture in English`);
  }
});

test('the pages for adults show the photo at their top: no dinosaur, no child', () => {
  const pages = cards.filter(({ route }) => /\/(business-english|companies)(\/|$)/.test(route));
  assert.ok(pages.length >= 4, `only ${pages.length} pages`);
  for (const { route, name } of pages) assert.equal(name, 'mr-jay', route);
});

test('the eight old pictures stay on the server: links that people sent earlier still use them', () => {
  for (const name of ['home', 'jay-adams', 'one-to-one', 'printable-pack', 'products', 'series', 'story-club', 'story-workbooks']) {
    assert.ok(existsSync(`public/images/og/${name}.jpg`), name);
  }
});
