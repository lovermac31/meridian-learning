// The family half of the five level pages (src/components/series/LevelFamily.tsx) repeats facts that live in the product
// list. This file fails if a price, a workbook count, a format or a link on those pages stops matching what is for sale.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PRODUCTS } from '../src/i18n/content/products';
import { LEVEL_FAMILY, LEVEL_STARTER_PRICE, LEVEL_WORKBOOK_PRICE, freeStoryHref, levelFamily } from '../src/i18n/content/levelFamily';
import { glue } from '../src/i18n/glue';
import { seriesLevels } from '../src/lib/seriesContent';
import { setServerLocation } from '../src/lib/ssrLocation';
import { STORY_PICTURES, STORY_PICTURE_WIDTH } from '../src/lib/storyPictures';

// The academy app is a CommonJS package, so its list of finished stories is loaded with require.
type AcademyBook = { id: string; title: string };
type AcademyLevel = { level: number; accepted: boolean; stories: AcademyBook[] };
const { LEVEL_BOOKS, bookHref } = createRequire(import.meta.url)(
  '../docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/lib/academy/levelBooks.ts',
) as { LEVEL_BOOKS: AcademyLevel[]; bookHref: (level: AcademyLevel, book: AcademyBook, locale?: 'en' | 'vi') => string | null };

const noop = () => undefined;
const product = (id: string) => {
  const found = PRODUCTS.find((item) => item.id === id);
  assert.ok(found, `${id} is in the product list`);
  return found;
};

test('every level names a workbook pack that is on sale, at its price and with its count', () => {
  for (const level of seriesLevels) {
    const pack = product(`story-workbooks-l${level.order}`);
    assert.equal(pack.live, true, pack.id);
    assert.equal(pack.price, LEVEL_WORKBOOK_PRICE, pack.id);
    assert.match(pack.en.unit, new RegExp(`\\b${LEVEL_FAMILY[level.order].workbooks} workbooks`), pack.id);
  }
});

test('the first book of a level is on sale at the price shown', () => {
  for (const { starter } of Object.values(LEVEL_FAMILY)) {
    if (!starter) continue;
    const book = product(starter);
    assert.equal(book.live, true, starter);
    assert.equal(book.price, LEVEL_STARTER_PRICE, starter);
    for (const locale of ['en', 'vi'] as const) assert.ok(levelFamily[locale].starter[starter].body.includes('PDF'), `${starter} says its format`);
  }
});

test('the free story of each level is one the academy lists as ready, at the same address, with its picture', () => {
  assert.equal(LEVEL_BOOKS.length, 5);
  for (const level of LEVEL_BOOKS) {
    const { story } = LEVEL_FAMILY[level.level];
    const book = level.stories.find((item) => item.id === story.id);
    assert.ok(book, `${story.id} is a Level ${level.level} story`);
    assert.equal(book.title, story.title);
    for (const locale of ['en', 'vi'] as const) assert.equal(bookHref(level, book, locale), freeStoryHref(story.id, locale), locale);
    for (const width of [400, 640]) assert.ok(existsSync(`public/images/stories/${story.id}-${width}.webp`), `${story.id}-${width}`);
  }
});

test('each level page opens with its world, a free story and the books, and keeps the teacher part below', async () => {
  const { SeriesExperience } = await import('../src/components/SeriesExperience');
  for (const locale of ['en', 'vi'] as const) {
    for (const level of seriesLevels) {
      setServerLocation(locale === 'en' ? level.path : `/vi${level.path}`);
      const html = renderToStaticMarkup(createElement(SeriesExperience, { level, onBack: noop, onSelectLevel: noop, onCompareLevels: noop, onViewSyllabus: noop }));
      const at = (text: string) => { const i = html.indexOf(text); assert.ok(i > -1, `${locale} level ${level.order}: ${text}`); return i; };
      const art = `/images/atlas/${LEVEL_FAMILY[level.order].art}`;
      at(art);
      assert.ok(existsSync(`public${art}-480.webp`), `${art} exists`);
      assert.ok(at(freeStoryHref(LEVEL_FAMILY[level.order].story.id, locale)) < at(levelFamily[locale].teachers), 'family part comes first');
      at(`/student-academy/stories#level-${level.order}`);
      at(`/products/story-workbooks-l${level.order}?utm_source=series`);
      assert.equal((html.match(/<h1/g) ?? []).length, 1);
    }
  }
  setServerLocation('/');
});

test('the book cards show whole books: the printed cover of a single book, and a set with as many books as it holds', async () => {
  const { SeriesExperience } = await import('../src/components/SeriesExperience');
  for (const locale of ['en', 'vi'] as const) {
    for (const level of seriesLevels) {
      const { starter, story, workbooks, front } = LEVEL_FAMILY[level.order];
      const name = `${locale} level ${level.order}`;
      setServerLocation(locale === 'en' ? level.path : `/vi${level.path}`);
      const html = renderToStaticMarkup(createElement(SeriesExperience, { level, onBack: noop, onSelectLevel: noop, onCompareLevels: noop, onViewSyllabus: noop }));
      // The square pictures of the shop cut the covers, and the one of Level 1 has the wrong count printed on it.
      assert.doesNotMatch(html, /\/images\/products\/w\//, `${name}: no square product picture`);
      const cards = new Map([...html.matchAll(/<li [^>]*data-level-book="([^"]+)">(.*?)<\/li>/gs)].map((match) => [match[1], match[2]]));
      assert.deepEqual([...cards.keys()], [...(starter ? [starter] : []), `story-workbooks-l${level.order}`], name);
      if (starter) {
        assert.match(cards.get(starter)!, new RegExp(`<div class="book-stand is-card"><img src="/images/products/covers/${starter}-300\\.webp"[^>]*loading="lazy"[^>]*class="book-bound" data-level="${level.order}"`), `${name}: the whole cover on the shelf, bound in the cloth of its level`);
        for (const file of [`${starter}-300`, starter]) assert.ok(existsSync(`public/images/products/covers/${file}.webp`), file);
      }
      const set = cards.get(`story-workbooks-l${level.order}`)!;
      const picture = set.slice(set.indexOf('<div class="book-stand is-card book-set" aria-hidden="true">'), set.indexOf('</div>'));
      const spines = [...picture.matchAll(/<span class="book-spine" data-level="(\d)">(\d+)<\/span>/g)];
      assert.equal(picture.split('class="book-cover"').length - 1, 1, `${name}: one book faces you`);
      assert.deepEqual([front.number, ...spines.map((spine) => Number(spine[2]))].sort((a, b) => a - b), Array.from({ length: workbooks }, (_, index) => index + 1), `${name}: every book of the set stands there once`);
      assert.ok(spines.every((spine) => spine[1] === String(level.order)), `${name}: in the cloth of its level`);
      // The book that faces you is a real one of the set, in its place, with its own public picture, and not the free story next to it.
      assert.equal(product(`story-workbooks-l${level.order}`).books?.[front.number - 1], front.title, name);
      assert.ok(picture.includes(`<img src="/images/stories/${STORY_PICTURES[front.title].id}-${STORY_PICTURE_WIDTH}.webp"`), `${name}: its picture`);
      assert.notEqual(front.title, story.title, `${name}: one story is not shown twice`);
    }
  }
  setServerLocation('/');
});

test('each level page closes with the world of the next level, and the last level with its own ending', async () => {
  const { SeriesExperience } = await import('../src/components/SeriesExperience');
  for (const locale of ['en', 'vi'] as const) {
    const prefix = locale === 'en' ? '' : '/vi';
    for (const level of seriesLevels) {
      setServerLocation(`${prefix}${level.path}`);
      const html = renderToStaticMarkup(createElement(SeriesExperience, { level, onBack: noop, onSelectLevel: noop, onCompareLevels: noop, onViewSyllabus: noop }));
      const name = `${locale} level ${level.order}`;
      assert.equal(html.split('class="atlas-closing"').length, 2, `${name}: one closing`);
      const closing = html.slice(html.indexOf('<section class="atlas-closing"'));
      assert.ok(closing.endsWith('</section></main>'), `${name}: nothing stands between the closing and the footer`);
      assert.equal((closing.match(/class="atlas-button"/g) ?? []).length, 1, `${name}: one main button`);
      assert.ok(!closing.includes(`/images/atlas/${LEVEL_FAMILY[level.order].art}-`), `${name}: not the picture the page opened with`);
      assert.ok(closing.includes(`href="${prefix}/series/compare"`), `${name}: compare the levels`);
      const next = seriesLevels.find((item) => item.order === level.order + 1);
      if (next) {
        assert.ok(closing.includes(`/images/atlas/${LEVEL_FAMILY[next.order].art}-480.webp`), `${name}: the next world`);
        assert.match(closing, new RegExp(`<a[^>]*href="${prefix}${next.path}"[^>]*class="atlas-button"|<a[^>]*class="atlas-button"[^>]*href="${prefix}${next.path}"`), `${name}: a link to the next level`);
        assert.ok(closing.includes(levelFamily[locale].next.see.replace('{n}', String(next.order))), name);
        assert.ok(closing.includes(levelFamily[locale].sentence[next.order]), name);
      } else {
        assert.ok(closing.includes(glue(levelFamily[locale].last.title)), name);
        assert.match(closing, /href="[^"]*\/student-academy\/stories#level-5" class="atlas-button"/, name);
      }
      // The words of "Where this level leads" stay on the page, above the closing, with the link to the teacher pack.
      const above = html.slice(0, html.indexOf('<section class="atlas-closing"'));
      assert.ok(above.includes(`data-link="product-card-teacher-pack-l${level.order}"`), `${name}: teacher pack`);
    }
  }
  setServerLocation('/');
});

test('a Vietnamese level page shows the age in Vietnamese', async () => {
  const { SeriesExperience } = await import('../src/components/SeriesExperience');
  for (const level of seriesLevels) {
    setServerLocation(`/vi${level.path}`);
    const html = renderToStaticMarkup(createElement(SeriesExperience, { level, onBack: noop, onSelectLevel: noop, onCompareLevels: noop, onViewSyllabus: noop }));
    assert.doesNotMatch(html, /\d\+? years/, level.path);
    assert.match(html, /\d\+? tuổi/, level.path);
  }
});
