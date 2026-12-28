import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PRODUCTS, productsPage } from '../src/i18n/content/products';
import { PRODUCT_SEO } from '../src/i18n/content/productSeo';
import { PHONICS_SHOWN } from '../src/config/phonicsHold';
import {
  AGE_GROUPS, FEATURED_PRODUCTS, FIRST_SHOWN, SHOP_FILTER_KEYS, SHOP_FILTER_VALUES, activeFilters, readShopFilters, shopFacts, shopPicture,
  shopResults, shopSearch, shopSections, unitLines, unitParts, type ShopFilters,
} from '../src/lib/shopCatalogue';

const LOCALES = ['en', 'vi'] as const;
const ids = (filters: ShopFilters, locale: 'en' | 'vi' = 'en') => shopResults(shopSections(locale), filters).map((card) => card.id);

// What the finder knows about each card, written out by hand from the words the catalogue shows (28 Dec 2026):
// id: ages | age groups | levels | who it is for | types | status | dong | picture.
const FACTS: Record<string, string> = {
  'story-workbooks-l1': '4-8 | 4-7 | 1 | home teachers | story-books workbooks | sale | 290000 | cover',
  'rr-l1-wind-sun-yellow-coat': '4-8 | 4-7 | 1 | home | story-books workbooks | sale | 49000 | cover',
  'story-workbooks-l2': '8-10 | 8-10 | 2 | home teachers | story-books workbooks | sale | 290000 | cover',
  'mango-l2': '8-10 | 8-10 | 2 | home | story-books workbooks | sale | 49000 | cover',
  'story-workbooks-l3': '10-12 | 11-14 | 3 | home teachers | story-books workbooks | sale | 290000 | cover',
  'story-workbooks-l4': '13-15 | 11-14 | 4 | home teachers | story-books workbooks | sale | 290000 | cover',
  'story-workbooks-l5': '15+ | 15-up | 5 | home teachers | story-books workbooks | sale | 290000 | cover',
  'one-to-one': '6+ | 4-7 8-10 11-14 15-up | - | home | live-lessons | lesson | 800000 | scene',
  'printable-pack': '4-8 | 4-7 | 1 | home | story-books reading-packs | sale | 149000 | scene',
  'thinking-expeditions-l1': '6-8 | 4-7 | 1 | home | workbooks | sale | 190000 | cover',
  'starters-practice-test-1': '6-8 | 4-7 | - | home | practice-tests | order | 99000 | cover',
  'story-club': '5-8 | 4-7 | - | home | live-lessons | waitlist | 590000 | scene',
  'parent-pack-l1': '4-8 | 4-7 | 1 | home | reading-packs | sale | 249000 | scene',
  'parent-pack-l2': '8-10 | 8-10 | 2 | home | reading-packs | sale | 249000 | scene',
  'parent-pack-l3': '10-12 | 11-14 | 3 | home | reading-packs | sale | 249000 | scene',
  'holiday-reading-challenge': '4-10 | 4-7 8-10 | 1 2 | home | reading-packs | sale | 149000 | scene',
  'thinking-expeditions-l2': '8-10 | 8-10 | 2 | home | workbooks | sale | 190000 | cover',
  'starters-practice-test-2': '6-8 | 4-7 | - | home | practice-tests | order | 99000 | cover',
  'starters-practice-test-3': '6-8 | 4-7 | - | home | practice-tests | order | 99000 | cover',
  'starters-practice-tests-pack': '6-8 | 4-7 | - | home | practice-tests | order | 249000 | scene',
  'teacher-pack-l1': '4-8 | 4-7 | 1 | teachers | teacher-packs | sale | 690000 | scene',
  'teacher-pack-l2': '8-10 | 8-10 | 2 | teachers | teacher-packs | sale | 690000 | scene',
  'teacher-pack-l3': '10-12 | 11-14 | 3 | teachers | teacher-packs | sale | 690000 | scene',
  'teacher-pack-l4': '13-15 | 11-14 | 4 | teachers | teacher-packs | sale | 690000 | scene',
  'teacher-pack-l5': '15+ | 15-up | 5 | teachers | teacher-packs | sale | 690000 | scene',
  'teacher-bundle': '- | - | 1 2 3 4 5 | teachers | teacher-packs | sale | 2900000 | scene',
  'student-workbook-l1': '4-8 | 4-7 | 1 | home teachers | workbooks | sale | 190000 | scene',
  'student-workbook-l2': '8-10 | 8-10 | 2 | teachers | workbooks | sale | 190000 | scene',
  'student-workbook-l3': '10-12 | 11-14 | 3 | teachers | workbooks | sale | 190000 | scene',
  'student-workbook-l4': '13-15 | 11-14 | 4 | teachers | workbooks | sale | 190000 | scene',
  'student-workbook-l5': '15+ | 15-up | 5 | teachers | workbooks | sale | 190000 | scene',
  'word-fossil-flashcards-l1': '4-8 | 4-7 | 1 | home teachers | classroom | sale | 190000 | scene',
  'thinking-cycle-set': '- | - | any | teachers | classroom | sale | 490000 | scene',
  'thinking-cycle-posters': '- | - | any | teachers schools | classroom | sale | 149000 | scene',
  'reasoning-assessment-kit': '- | - | 1 2 3 4 5 | teachers schools | classroom | sale | 390000 | scene',
  'centre-licence': '- | - | 1 | schools | school-programmes | sale | 4900000 | scene',
  'teacher-training-course': '- | - | - | schools | school-programmes | sale | 1490000 | scene',
  'pilot-class-kit': '- | - | - | schools | school-programmes | sale | 690000 | scene',
  'curriculum-overview': '- | - | 1 2 3 4 5 | schools | school-programmes | sale | 290000 | scene',
};

test('the finder knows about each product exactly what the catalogue says, and guesses nothing', () => {
  const cards = shopSections('en').flatMap((section) => section.cards).filter((card) => card.category !== 'phonics');
  const words = (list: readonly string[]) => list.join(' ') || '-';
  const found = Object.fromEntries(cards.map((card) => {
    const facts = shopFacts(card.id);
    const ages = facts.ages ? (facts.ages.to === null ? `${facts.ages.from}+` : `${facts.ages.from}-${facts.ages.to}`) : '-';
    return [card.id, [ages, words(facts.ageGroups), facts.anyLevel ? 'any' : words(facts.levels), words(facts.audiences), words(facts.types), facts.status, facts.priceVnd, shopPicture(card)?.kind].join(' | ')];
  }));
  assert.deepEqual(found, FACTS);
  // Every card can be found by who it is for and by type, and a missing age or level never hides one while that filter is off.
  for (const card of cards) {
    assert.ok(shopFacts(card.id).audiences.length && shopFacts(card.id).types.length, card.id);
    assert.ok(ids({}).includes(card.id), card.id);
  }
});

test('the shop shows every live product once, in both languages, from the one catalogue', () => {
  for (const locale of LOCALES) {
    const catalogue = productsPage(locale).sections.filter((section) => section.id !== 'ielts');
    const shop = shopSections(locale);
    assert.deepEqual(shop.map((section) => section.id), ['families', 'teachers', 'centres']);
    shop.forEach((section, index) => {
      const cards = catalogue[index].cards.filter((card) => PHONICS_SHOWN || card.category !== 'phonics');
      assert.deepEqual(section.cards.map((card) => card.id).sort(), cards.map((card) => card.id).sort(), `${locale} ${section.id}`);
      // Prices, names and pictures are the catalogue's own objects, not copies.
      for (const card of section.cards) assert.equal(card.price, PRODUCTS.find((product) => product.id === card.id)!.price, card.id);
      if (section.id !== 'families') assert.deepEqual(section.cards.map((card) => card.id), cards.map((card) => card.id), 'teachers and centres keep the catalogue order');
    });
  }
  // The books come first and are all visible without a click (Jay, 4 Nov 2026); then one of each other kind, the waiting list last.
  const [families, teachers, centres] = shopSections('en');
  assert.deepEqual(families.cards.slice(0, FIRST_SHOWN.families).map((card) => card.id), [
    'story-workbooks-l1', 'rr-l1-wind-sun-yellow-coat', 'story-workbooks-l2', 'mango-l2', 'story-workbooks-l3', 'story-workbooks-l4', 'story-workbooks-l5',
    ...FEATURED_PRODUCTS,
  ]);
  assert.deepEqual([families.cards.length, teachers.cards.length, centres.cards.length], [20, 15, 4]);
  assert.ok(shopSections('en').every((section) => FIRST_SHOWN[section.id] <= section.cards.length));
});

test('filters combine, and an address carries them both ways', () => {
  for (const locale of LOCALES) {
    // The home page's four age links (?age=…&for=home) all find something.
    assert.equal(ids({ age: '4-7', for: 'home' }, locale).length, 14, locale);
    assert.deepEqual(ids({ age: '8-10', for: 'home' }, locale), ['story-workbooks-l2', 'mango-l2', 'one-to-one', 'parent-pack-l2', 'holiday-reading-challenge', 'thinking-expeditions-l2'], locale);
    assert.equal(ids({ age: '11-14', for: 'home' }, locale).length, 4, locale);
    assert.deepEqual(ids({ age: '15-up', for: 'home' }, locale), ['story-workbooks-l5', 'one-to-one'], locale);
    // Each choice alone finds something: there is no empty option.
    for (const key of SHOP_FILTER_KEYS) for (const value of SHOP_FILTER_VALUES[key]) assert.ok(ids({ [key]: value }, locale).length > 0, `${locale} ${key}=${value}`);
    assert.deepEqual(ids({ age: '15-up', type: 'practice-tests' }, locale), [], 'a pair that finds nothing says so on the page');
    // With an audience chosen, its own list leads.
    assert.equal(ids({ for: 'teachers' }, locale)[0], 'teacher-pack-l1', locale);
    assert.equal(ids({ for: 'teachers' }, locale).length, 20, locale);
    assert.equal(ids({ for: 'schools' }, locale)[0], 'centre-licence', locale);
  }
  assert.deepEqual(readShopFilters('?age=8-10&for=home&utm_source=home-finder'), { age: '8-10', for: 'home' });
  assert.deepEqual(readShopFilters('?age=99&level=6&for=everyone&type=ielts&price=free&AGE=4-7'), {}, 'a name or value the shop does not know is ignored');
  assert.equal(shopSearch('?utm_source=x&age=4-7&foo=1', { level: '2', for: 'home' }), '?utm_source=x&foo=1&level=2&for=home', 'other parts of the address stay');
  assert.equal(shopSearch('?age=4-7', {}), '');
  for (const filters of [{ age: '4-7' }, { level: '3', type: 'workbooks' }, { for: 'schools', price: 'over-300' }] as ShopFilters[]) {
    assert.deepEqual(readShopFilters(shopSearch('', filters)), filters);
    assert.equal(activeFilters(filters).length, Object.keys(filters).length);
  }
  // Ages are a guide for choosing. The groups meet without a gap, so no age falls between two buttons.
  AGE_GROUPS.forEach((group, index) => assert.equal(group.from, index ? (AGE_GROUPS[index - 1].to ?? 0) + 1 : 4));
});

test('the unit line splits into what the price covers and the format, and never leaves a price behind', () => {
  assert.deepEqual(unitParts('one-time · 11 workbooks'), { basis: null, format: '11 workbooks' });
  assert.deepEqual(unitParts('mua một lần · 11 cuốn'), { basis: null, format: '11 cuốn' });
  // The class set is another offer with its own price: beside "190,000₫" it would read as ten books for that money.
  assert.deepEqual(unitParts('per learner · class set of 10: 1,490,000₫'), { basis: 'per learner', format: null });
  assert.deepEqual(unitParts('per 60-minute lesson'), { basis: 'per 60-minute lesson', format: null });
  assert.deepEqual(unitParts('one-time'), { basis: null, format: null });
  for (const locale of LOCALES) for (const card of shopSections(locale).flatMap((section) => section.cards)) {
    const { basis, format } = unitParts(card.unit);
    assert.doesNotMatch(`${basis ?? ''} ${format ?? ''}`, /₫/, `${locale} ${card.id}`);
  }
});

test("on a product's own page the unit line is split without losing a word", () => {
  assert.deepEqual(unitLines('one-time · 11 workbooks'), { beside: 'one-time', format: '11 workbooks', note: null });
  assert.deepEqual(unitLines('mua một lần · 11 cuốn'), { beside: 'mua một lần', format: '11 cuốn', note: null });
  assert.deepEqual(unitLines('per learner · class set of 10: 1,490,000₫'), { beside: 'per learner', format: null, note: 'class set of 10: 1,490,000₫' });
  assert.deepEqual(unitLines('one-time'), { beside: 'one-time', format: null, note: null });
  for (const locale of LOCALES) for (const card of shopSections(locale).flatMap((section) => section.cards)) {
    const { beside, format, note } = unitLines(card.unit);
    const words = (text: string) => text.split(' · ').sort().join(' · ');
    assert.equal(words([beside, format, note].filter(Boolean).join(' · ')), words(card.unit), `${locale} ${card.id}: every part of "${card.unit}" is kept`);
    assert.doesNotMatch(`${beside ?? ''} ${format ?? ''}`, /₫/, `${locale} ${card.id}`);
  }
});

test('a square picture is never cut through a cover or a name bar', () => {
  // Covers that stand in the middle of their square keep their full height; pictures with several covers or a name bar are shown whole.
  const cut = Object.fromEntries(PRODUCTS.flatMap((product) => {
    const picture = shopPicture(product);
    return picture?.frame ? [[product.id, `${picture.kind} ${picture.frame.cut}`]] : [];
  }));
  assert.deepEqual(cut, {
    'phonics-b1': 'scene sides', 'phonics-b2': 'scene sides',
    'starters-practice-tests-pack': 'scene nothing', 'ielts-four-skill-kit': 'scene nothing', 'ielts-speaking-band-up': 'scene nothing', 'ielts-writing-band-up': 'scene nothing',
  });
});

test('a page count or a saving in the search text is the one on the page', () => {
  for (const product of PRODUCTS.filter((p) => p.live && PRODUCT_SEO[p.id])) {
    for (const locale of ['en', 'vi'] as const) {
      const text = product[locale];
      const said = PRODUCT_SEO[product.id][locale].description;
      const own = `${text.title} ${text.problem} ${text.inside} ${text.forWho} ${text.unit}`;
      for (const [figure] of said.matchAll(/\d+(?= (?:printable A4 pages|trang A4)|%)/g)) {
        assert.match(own, new RegExp(`(?<!\\d)${figure}(?!\\d)`), `${product.id} ${locale}: "${figure}" in the search text`);
      }
    }
  }
});

test('the adapter holds no price of its own and no copy of a product text', () => {
  const code = readFileSync('src/lib/shopCatalogue.ts', 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
  const numbers = new Set((code.match(/\d[\d_.,]*/g) ?? []).map((number) => Number(number.replace(/\D/g, ''))));
  for (const product of PRODUCTS) {
    assert.ok(!numbers.has(Number(product.price.replace(/\D/g, ''))), `${product.id}: its price belongs in the catalogue only`);
    for (const locale of LOCALES) assert.ok(!code.includes(product[locale].title), `${product.id}: its title belongs in the catalogue only`);
  }
});
