import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductPage } from '../src/components/ProductPage';
import { ProductsPage } from '../src/components/ProductsPage';
import { SetShelf } from '../src/components/catalogue/SetShelf';
import { HOME_SHELF } from '../src/i18n/content/homeAtlas';
import { PRODUCTS } from '../src/i18n/content/products';
import { STORY_PICTURES, STORY_PICTURE_WIDTH } from '../src/lib/storyPictures';

// A set of books is shown as books on a shelf (design review of 28 Dec 2026, AR-4), and every title stays real text.
const SETS = [1, 2, 3, 4, 5].map((level) => ({ level, product: PRODUCTS.find((item) => item.id === `story-workbooks-l${level}`)! }));
const decode = (html: string) => html.replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
const render = (level: number, locale: 'en' | 'vi') => {
  const { product } = SETS[level - 1];
  return decode(renderToStaticMarkup(createElement(SetShelf, { id: product.id, books: product.books!, level, locale })));
};
/** Width and height from the header of a WebP file (VP8, VP8L or VP8X). */
const webpSize = (file: string) => {
  const b = readFileSync(file);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const bits = b.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
};

test('set shelf: all the titles of a set, in the catalogue order, as real list items and real text', () => {
  for (const { level, product } of SETS) {
    for (const locale of ['en', 'vi'] as const) {
      const html = render(level, locale);
      const items = [...html.matchAll(/<li>(.*?)<\/li>/gs)].map((match) => match[1]);
      assert.equal(items.length, product.books!.length, `${product.id} ${locale}: one item for each book`);
      const titles = items.map((item) => item.match(/<span class="book-cover-title" lang="en">([^<]*)<\/span>/)?.[1]);
      assert.deepEqual(titles, product.books, `${product.id} ${locale}: every title, in order`);
      assert.match(html, /<ol class="book-shelf" role="list"/, 'a numbered list that stays a list without its markers');
      assert.match(html, /<section class="set-shelf" aria-labelledby="set-shelf-h"/);
      for (const item of items) assert.ok(item.includes(`data-level="${level}"`), `${product.id}: the cloth of Level ${level}`);
      assert.doesNotMatch(html, /<a |<button/, 'the covers open nothing: the set is sold as one');
    }
  }
});

test('set shelf: the heading counts the books that stand there', () => {
  const words = { 9: 'nine', 10: 'ten', 11: 'eleven' } as Record<number, string>;
  for (const { level, product } of SETS) {
    const count = product.books!.length;
    assert.ok(render(level, 'en').includes(`The ${words[count]} books in this set</h2>`), product.id);
    assert.ok(render(level, 'vi').includes(`${count} cuốn sách trong bộ này</h2>`), product.id);
    // The line under it says what the catalogue says: 30 A4 pages each, an answer key, a PDF to print.
    assert.ok(product.en.inside.includes('30 A4 pages each') && product.en.inside.includes('answer key'), product.id);
  }
});

test('set shelf: every book has a cover, a picture that is public or a cloth cover with its number', () => {
  for (const { level, product } of SETS) {
    const items = [...render(level, 'en').matchAll(/<li>(.*?)<\/li>/gs)].map((match) => match[1]);
    items.forEach((item, index) => {
      const picture = STORY_PICTURES[product.books![index]];
      if (picture) {
        assert.ok(item.includes(`src="/images/stories/${picture.id}-${STORY_PICTURE_WIDTH}.webp"`), `${product.books![index]}: its own picture`);
        assert.match(item, /alt="" [^>]*loading="lazy"/, 'the title beside it says everything, and it loads when it comes near');
        assert.ok(item.includes(`<span class="book-cover-number" aria-hidden="true">${index + 1}</span>`));
      } else {
        assert.ok(item.includes(`<span class="book-cover-arch is-plain" aria-hidden="true">${index + 1}</span>`), `${product.books![index]}: its number`);
      }
    });
    assert.ok(items.some((item) => item.includes('<img')), `${product.id}: at least one picture`);
  }
});

test('story pictures: each belongs to a title of a set, exists in the stated size and is light', () => {
  const titles = new Set(SETS.flatMap(({ product }) => product.books!));
  for (const [title, picture] of Object.entries(STORY_PICTURES)) {
    assert.ok(titles.has(title), `${title}: a title of the catalogue, letter for letter`);
    const file = `public/images/stories/${picture.id}-${STORY_PICTURE_WIDTH}.webp`;
    assert.deepEqual(webpSize(file), [STORY_PICTURE_WIDTH, picture.height], `${file}: the stated size, so the page does not jump`);
    assert.ok(statSync(file).size <= 40 * 1024, `${file}: 40 KB at most`);
  }
  // A picture nobody shows is a picture nobody checks.
  const used = new Set(Object.values(STORY_PICTURES).map((picture) => picture.id));
  for (const file of readdirSync('public/images/stories')) assert.ok(used.has(file.replace(/-\d+\.webp$/, '')), `${file} is in the list`);
});

test('set shelf styles: five cloths, the library\'s own level colours, and a full plank for nine, ten and eleven books', () => {
  const css = readFileSync('src/styles/book-cover.css', 'utf8');
  for (const colour of ['#1E4D3B', '#2A5F86', '#5E4790', '#A03A30', '#14243A']) assert.ok(css.includes(`--cloth: ${colour}`), colour);
  assert.doesNotMatch(css, /#fff\b|#ffffff|:\s*white\b/i, 'no pure white');
  // Rows in tracks: a row is full when its spans add up to the number of tracks.
  const rows = (tracks: number, spans: number[]) => { let sum = 0; for (const span of spans) { sum += span; assert.ok(sum <= tracks); if (sum === tracks) sum = 0; } return sum; };
  const of = (count: number, first: number, a: number, b: number) => Array.from({ length: count }, (_, index) => (index < first ? a : b));
  for (const [tracks, spans] of [
    [6, of(9, 0, 3, 2)], [6, of(10, 4, 3, 2)], [6, of(11, 2, 3, 2)],
    [12, of(9, 9, 4, 3)], [12, of(10, 6, 4, 3)], [12, of(11, 3, 4, 3)],
    [20, of(9, 4, 5, 4)], [5, of(10, 0, 1, 1)], [30, of(11, 5, 6, 5)],
  ] as [number, number[]][]) assert.equal(rows(tracks, spans), 0, `${spans.length} books on ${tracks} tracks`);
  for (const rule of ["[data-books='10'] li:nth-child(-n + 4)", "[data-books='11'] li:nth-child(-n + 2)", "[data-books='10'] li:nth-child(n + 7)", "[data-books='11'] li:nth-child(n + 4)", "[data-books='9'] li:nth-child(-n + 4)", "[data-books='11'] li:nth-child(-n + 5)"]) assert.ok(css.includes(rule), rule);
});

test('printed covers: each is bound in the cloth of its level, in the shop, on its own page and beside other products', () => {
  // Nine covers with the same green ground looked like one book nine times. The level is a colour now, and stays a word on the card.
  const LEVEL: Record<string, string> = {
    'story-workbooks-l1': '1', 'rr-l1-wind-sun-yellow-coat': '1', 'story-workbooks-l2': '2', 'mango-l2': '2',
    'story-workbooks-l3': '3', 'story-workbooks-l4': '4', 'story-workbooks-l5': '5',
    'thinking-expeditions-l1': '1', 'thinking-expeditions-l2': '2',
  };
  const boundIn = (html: string) => (html.match(/<img[^>]*class="book-bound"[^>]*>/g) ?? []).map((image) => ({
    id: image.match(/\/images\/products\/covers\/([^".]+?)\.webp"/)?.[1] ?? image, level: image.match(/data-level="(\d)"/)?.[1],
  }));
  for (const locale of ['en', 'vi'] as const) {
    const shop = boundIn(renderToStaticMarkup(createElement(ProductsPage, { locale })));
    assert.deepEqual(Object.fromEntries(shop.map(({ id, level }) => [id, level])), LEVEL, `${locale}: these nine and no other picture`);
    assert.equal(shop.length, 9, `${locale}: each once`);
    for (const id of Object.keys(LEVEL)) {
      const page = renderToStaticMarkup(createElement(ProductPage, { product: PRODUCTS.find((item) => item.id === id)!, locale }));
      const bound = boundIn(page);
      assert.deepEqual(bound[0], { id, level: LEVEL[id] }, `${locale} ${id}: its own cover first`);
      for (const book of bound) assert.equal(book.level, LEVEL[book.id], `${locale} ${id}: ${book.id} beside it`);
    }
  }
  for (const book of HOME_SHELF) assert.equal(String(book.level), LEVEL[book.id], `${book.id}: the same level on home`);
  // The cloth stands beside the cover, so every rule that limits the width of a cover leaves room for it.
  const css = `${readFileSync('src/styles/book-cover.css', 'utf8')}\n${readFileSync('src/styles/products.css', 'utf8')}`;
  assert.match(css, /\.book-bound \{[^}]*box-sizing: content-box; padding-left: var\(--spine\)/);
  for (const cover of ['.shop-picture-cover img', '.product-picture-cover img', '.product-related-cover img', '.book-stand > img']) {
    const rules = [...css.matchAll(new RegExp(`(?:^|\\n)\\s*${cover.replaceAll('.', '\\.')} \\{([^}]*max-width[^}]*)\\}`, 'g'))];
    assert.ok(rules.length > 0, cover);
    for (const [, rule] of rules) assert.match(rule, /max-width: calc\([^;]*var\(--spine/, `${cover}: room for the cloth`);
  }
});
