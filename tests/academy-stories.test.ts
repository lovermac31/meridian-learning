// Design review, 30 Dec 2026 (BK-8, BK-9, BK-10, AR-11, DR-3, DR-5): the academy's story pages lead to every story of a level,
// to the printable workbook of a level that has one, and to pages in the reader's language. The academy app is built on its
// own, so it keeps its own numbers, words and addresses; these checks compare them with the main site's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PRODUCTS, WORKBOOK_BOOKS } from '../src/i18n/content/products';
import { BASELINE_ASSESSOR } from '../src/config/teacherFacts';
import { addSecondCurrency } from '../src/money/currency';

const ACADEMY = '../docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing';
const require = createRequire(import.meta.url);
const books = require(`${ACADEMY}/src/lib/academy/levelBooks.ts`) as typeof import('../docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/lib/academy/levelBooks');
const facts = require(`${ACADEMY}/src/lib/teacherFacts.ts`) as { BASELINE_ASSESSOR: Record<'en' | 'vi', string> };
const read = (path: string) => readFileSync(new URL(`${ACADEMY}/${path}`, import.meta.url), 'utf8');
const { LEVEL_BOOKS } = books;
const stories = read('src/components/student-academy/LevelStories.tsx');

test('every level says how many stories its library shelf holds, and links to that shelf', () => {
  // Counted in the library on 30 Dec 2026 (books.jurassiclearning.com, data/story-catalog.js). Change both together.
  assert.deepEqual(LEVEL_BOOKS.map((level) => level.library), [11, 10, 10, 10, 10]);
  assert.equal(books.LIBRARY_TOTAL, 51);
  assert.match(stories, /timed pass/);
  assert.match(stories, /vé đọc có thời hạn/);
  assert.doesNotMatch(stories, /device only|đều miễn phí/);
  for (const level of LEVEL_BOOKS) {
    assert.equal(books.libraryHref(level), `https://books.jurassiclearning.com/#level-${level.level}`);
    assert.equal(books.libraryHref(level, 'vi'), `https://books.jurassiclearning.com/?lang=vi#level-${level.level}`);
  }
  assert.match(stories, /See all \$\{count\} stories in Level/);
  assert.match(stories, /Xem cả \$\{count\}\\u00a0truyện ở Level/);
});

test('the workbook link stands only under a level that has such a product, with the true number of workbooks', () => {
  for (const level of LEVEL_BOOKS) {
    const product = PRODUCTS.find((item) => item.id === `story-workbooks-l${level.level}` && item.live);
    assert.equal(level.workbooks, product ? WORKBOOK_BOOKS[level.level].length : 0, `Level ${level.level}`);
    for (const locale of ['en', 'vi'] as const) {
      const href = books.workbooksHref(level, locale);
      assert.equal(href !== null, Boolean(product));
      if (href) assert.match(href, new RegExp(`^${locale === 'vi' ? '/vi' : ''}/products/story-workbooks-l${level.level}(\\?|$)`));
    }
  }
  assert.equal(books.workbooksHref({ ...LEVEL_BOOKS[0], workbooks: 0 }), null, 'no product, no link');
});

test('from the Vietnamese page a story opens with its card for parents in Vietnamese', () => {
  for (const level of LEVEL_BOOKS) for (const book of level.stories) {
    assert.equal(books.bookHref(level, book, 'vi'), `https://books.jurassiclearning.com/book.html?lang=vi#${book.id}`);
    assert.equal(books.bookHref(level, book, 'en'), `https://books.jurassiclearning.com/book.html#${book.id}`);
  }
  assert.equal(books.placementHref('en'), '/student-academy#diagnostic');
  assert.match(books.placementHref('vi'), /^\/go\/zalo\?.*locale=vi$/, 'the request form is in English only');
  assert.match(books.storyClubHref('vi'), /^\/vi\/story-club\//);
  assert.match(books.baselineHref('vi'), /\/ai-speaking\/vi\/baseline\?/);
});

test('each story card tells the story in plain words, in both languages, over a cover that is sharp at the size it stands', () => {
  for (const level of LEVEL_BOOKS) for (const book of level.stories) {
    for (const line of [book.line, book.lineVi]) {
      assert.ok(line.length > 60 && line.length < 190, `${book.id}: ${line.length} letters`);
      assert.match(line, /[.?]$/);
    }
    assert.notEqual(book.line, book.lineVi);
    for (const width of books.COVER_WIDTHS) {
      const file = new URL(`${ACADEMY}/public/student-academy/covers/${book.id}-${width}.webp`, import.meta.url);
      assert.ok(existsSync(file) && statSync(file).size <= 90 * 1024, `${book.id}-${width}`);
    }
  }
  assert.match(stories, /<h3[^>]*>\s*\{book\.title\}/, 'the story title is a real heading');
});

test('the stories stand above the selling: one quiet row of links, and Mr. Jay once, in the closing', () => {
  assert.equal(stories.match(/<ClosingBand\b/g)?.length, 1);
  assert.equal(stories.match(/\{c\.continueTitle\}/g)?.length, 1);
  assert.doesNotMatch(stories, /teacher-guided-dialogue/, 'no picture of a man who is not Mr. Jay');
  const row = stories.slice(stories.indexOf('function LevelLinks'), stories.indexOf('function StoryClubBox'));
  assert.ok(row.length > 200 && !/atlas-button|atlas-card/.test(row), 'the row has no buttons and no box');
});

test('the Story Club is a waiting list everywhere, and the Baseline shows the shop\'s own price in both currencies', () => {
  assert.match(stories, /Waiting list\. The next dates are not set yet\./);
  assert.match(stories, /Danh sách chờ\. /);
  assert.doesNotMatch(stories, /\b(?:enrol now|book your place|join now|đăng ký ngay)\b/i);
  const price = PRODUCTS.find((item) => item.id === 'baseline')!.price;
  const plain = stories.replace(/\\u00a0/g, ' ');
  const english = addSecondCurrency(price.replace('.', ','), { productId: 'baseline' }).replace(/\u00a0/g, ' ');
  const vietnamese = addSecondCurrency(price, { vi: true, productId: 'baseline' }).replace(/\u00a0/g, ' ');
  assert.ok(plain.includes(`Live Speaking Baseline · ${english}`), english);
  assert.ok(plain.includes(`Đánh giá Nói trực tiếp · ${vietnamese}`), vietnamese);
  assert.deepEqual(facts.BASELINE_ASSESSOR, BASELINE_ASSESSOR, 'the same words for who gives the Baseline as on the main site');
});

test('one set of level names on the academy pages, and one typeface for their headings', () => {
  const names = ['Foundation', 'Development', 'Expansion', 'Mastery', 'Advanced'];
  assert.deepEqual(LEVEL_BOOKS.map((level) => level.name), names);
  const others = /Early Reasoner|Developing Analyst|Academic Builder|Advanced Thinker/;
  for (const file of ['src/lib/studentAcademyData.ts', 'src/components/shared-ui.tsx', 'src/components/student-academy/StudentAcademyOverhaul.tsx']) {
    const text = read(file);
    for (const name of names) assert.ok(text.includes(name), `${file}: ${name}`);
    assert.doesNotMatch(text, others, file);
  }
  for (const file of ['src/components/student-academy/StudentAcademyOverhaul.tsx', 'src/components/student-academy/LevelStories.tsx', 'src/components/ClosingBand.tsx']) {
    assert.doesNotMatch(read(file), /font-display/, `${file}: headings are Noto Serif (font-display is the logo's face in this app)`);
  }
});
