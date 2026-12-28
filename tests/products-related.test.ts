import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PHONICS_SHOWN } from '../src/config/phonicsHold';
import { PRODUCTS, WORKBOOK_BOOKS } from '../src/i18n/content/products';
import { PAGE_PRODUCTS, relatedProducts } from '../src/i18n/content/productSeo';
import { ProductPage } from '../src/components/ProductPage';
import { shopFacts } from '../src/lib/shopCatalogue';

// "You may also like" (review finding 5; blueprint, "Product detail"): the right reader, level and age first, with a picture.
const LOCALES = ['en', 'vi'] as const;
const ids = (id: string, locale: 'en' | 'vi' = 'en') => relatedProducts(id, 3, locale).map((product) => product.id);
const productOf = (id: string) => PRODUCTS.find((product) => product.id === id)!;
const shown = (id: string, locale: 'en' | 'vi') => renderToStaticMarkup(createElement(ProductPage, { product: productOf(id), locale }));
/** The IELTS shelf is every product with a group (Speaking, Writing …). */
const isIelts = (id: string) => Boolean(productOf(id).group);

// Written out by hand after reading each page (28 Dec 2026). The first four are the pages the review named.
const EXPECTED: Record<string, string[]> = {
  'story-workbooks-l1': ['printable-pack', 'student-workbook-l1', 'thinking-expeditions-l1'],
  'thinking-expeditions-l1': ['story-workbooks-l1', 'rr-l1-wind-sun-yellow-coat', 'student-workbook-l1'],
  'thinking-expeditions-l2': ['story-workbooks-l2', 'mango-l2', 'parent-pack-l2'],
  'holiday-reading-challenge': ['printable-pack', 'parent-pack-l2', 'thinking-expeditions-l1'],
  'mango-l2': ['thinking-expeditions-l2', 'story-workbooks-l2', 'parent-pack-l2'],
  'teacher-pack-l1': ['story-workbooks-l1', 'student-workbook-l1', 'word-fossil-flashcards-l1'],
  'centre-licence': ['curriculum-overview', 'teacher-training-course', 'pilot-class-kit'],
  'story-club': ['one-to-one', 'printable-pack', 'holiday-reading-challenge'],
};

test('the related items are for the same reader, level and age, in both languages', () => {
  assert.equal(PHONICS_SHOWN, false, 'phonics is on hold: after the hold, Phonics Book 1 leads on story-workbooks-l1 again, so update this list');
  for (const [id, expected] of Object.entries(EXPECTED)) for (const locale of LOCALES) assert.deepEqual(ids(id, locale), expected, `${locale} ${id}`);
});

test('no page suggests a held or paused product, itself, or something the buyer already gets in this set', () => {
  for (const product of PAGE_PRODUCTS) for (const locale of LOCALES) {
    const related = relatedProducts(product.id, 3, locale);
    assert.equal(related.length, 3, `${locale} ${product.id}`);
    assert.equal(new Set(related.map((other) => other.id)).size, 3, `${product.id}: three different items`);
    // The two Level 1 packs hold the same three storybooks: a third page never offers them side by side.
    assert.ok(related.filter((other) => ['printable-pack', 'parent-pack-l1'].includes(other.id)).length < 2, `${locale} ${product.id}: the same storybooks twice`);
    for (const other of related) {
      assert.notEqual(other.id, product.id);
      assert.ok(other.live && !other.paused, `${product.id} → ${other.id} is for sale`);
      if (!PHONICS_SHOWN) assert.notEqual(other.category, 'phonics', `${locale} ${product.id} → ${other.id}: phonics is on hold`);
      // The IELTS shelf and the others stay apart. The Baseline speaking check belongs beside IELTS only.
      assert.equal(isIelts(other.id) || other.id === 'baseline', isIelts(product.id), `${product.id} → ${other.id}`);
    }
  }
  // A set never suggests its own books, and a book never suggests the set that holds it next to another copy of it.
  assert.ok(WORKBOOK_BOOKS[1].includes('The Wind, the Sun and the Yellow Coat'));
  assert.ok(!ids('story-workbooks-l1').includes('rr-l1-wind-sun-yellow-coat'), 'the Wind and the Sun is one of the Level 1 books');
  assert.ok(!ids('printable-pack').includes('parent-pack-l1') && !ids('parent-pack-l1').includes('printable-pack'), 'the same three storybooks');
  for (const single of [1, 2, 3]) assert.ok(!ids('starters-practice-tests-pack').includes(`starters-practice-test-${single}`));
  for (const level of [1, 2, 3, 4, 5]) assert.ok(!ids('teacher-bundle').includes(`teacher-pack-l${level}`));
});

test('a page with a level or an age never suggests a book two levels away while a nearer one is there', () => {
  for (const product of PAGE_PRODUCTS.filter((entry) => !isIelts(entry.id))) {
    const facts = shopFacts(product.id);
    if (facts.levels.length !== 1) continue;
    for (const other of relatedProducts(product.id)) {
      const { levels, audiences } = shopFacts(other.id);
      assert.ok(!levels.length || levels.some((level) => Math.abs(Number(level) - Number(facts.levels[0])) <= 1), `${product.id} (level ${facts.levels[0]}) → ${other.id} (${levels.join()})`);
      assert.ok(audiences.some((audience) => facts.audiences.includes(audience)), `${product.id} → ${other.id}: another reader`);
    }
  }
});

test('each related item shows its picture, age or level, and its own price beside one link', () => {
  for (const id of ['story-workbooks-l1', 'teacher-pack-l1', 'one-to-one', 'ielts-writing-band-up']) for (const locale of LOCALES) {
    const html = shown(id, locale);
    const list = html.slice(html.indexOf('class="product-related"'), html.indexOf('class="product-back"'));
    const items = list.split('data-related="').slice(1);
    assert.equal(items.length, 3, `${locale} ${id}`);
    for (const item of items) {
      const other = item.slice(0, item.indexOf('"'));
      const picture = item.match(/<img [^>]*src="(\/[^"]+\.webp)"[^>]*width="\d+" height="\d+"/)?.[1];
      assert.ok(picture && existsSync(`public${picture}`), `${id} → ${other}: a real picture that keeps its place`);
      assert.equal(item.match(/<a /g)?.length, 1, `${id} → ${other}: one link`);
      assert.match(item, new RegExp(`href="${locale === 'vi' ? '/vi' : ''}/products/${other}"`));
      assert.ok(item.includes(`data-money-for="${other}"`), `${id} → ${other}: the dollars are this product's own`);
      const digits = item.slice(item.indexOf('data-money-for')).replace(/<[^>]*>/g, ' ').match(/[\d.,]+(?=\s?₫)|(?<=₫\s?)[\d.,]+/)?.[0].replace(/\D/g, '');
      assert.equal(digits, productOf(other).price.replace(/\D/g, ''), `${id} → ${other}: ${productOf(other).price}`);
    }
  }
});
