/**
 * shopCatalogue.ts: what the shop's finder, cards and "related" list need to know about each product (28 Dec 2026).
 *
 * It only reads the catalogue (i18n/content/products.ts). It is not a second list of products and it holds no price.
 * Every fact comes from words the catalogue already shows. Both languages use the English words, so a link shared
 * between them shows the same products. Where the catalogue gives no age or level, the fact stays empty: nothing is
 * guessed, and the product stays findable while that filter is off. Ages are a guide for choosing, never a rule.
 * tests/shop-catalogue.test.ts pins every fact of every card.
 */
import type { Locale } from '../i18n/locales';
import {
  PRODUCTS,
  productImageSources,
  productsPage,
  type Product,
  type ProductCard,
  type ProductSectionId,
} from '../i18n/content/products';
import { withoutHeldPhonics } from '../config/phonicsHold';
import { STORY_CLUB_ENROLMENT_OPEN } from '../config/storyClubOffer';

export const AGE_GROUPS = [
  { id: '4-7', from: 4, to: 7 },
  { id: '8-10', from: 8, to: 10 },
  { id: '11-14', from: 11, to: 14 },
  { id: '15-up', from: 15, to: null },
] as const;
export type AgeGroupId = (typeof AGE_GROUPS)[number]['id'];

export const SHOP_LEVELS = ['1', '2', '3', '4', '5'] as const;
export type ShopLevel = (typeof SHOP_LEVELS)[number];

export const SHOP_AUDIENCES = ['home', 'teachers', 'schools'] as const;
export type ShopAudience = (typeof SHOP_AUDIENCES)[number];

export const SHOP_TYPES = [
  'story-books', 'workbooks', 'reading-packs', 'practice-tests', 'live-lessons', 'teacher-packs', 'classroom', 'school-programmes',
] as const;
export type ShopType = (typeof SHOP_TYPES)[number];

/** Price bands in dong. They are borders for choosing, not prices of anything. */
export const PRICE_BANDS = [
  { id: 'under-100', from: 0, to: 99_999 },
  { id: '100-300', from: 100_000, to: 300_000 },
  { id: 'over-300', from: 300_001, to: null },
] as const;
export type PriceBandId = (typeof PRICE_BANDS)[number]['id'];

export type ShopStatus = 'sale' | 'lesson' | 'waitlist' | 'order' | 'paused';
export type AgeGuide = { from: number; to: number | null };

export type ShopFacts = {
  id: string;
  section: ProductSectionId;
  /** As the catalogue states it, or null. */
  ages: AgeGuide | null;
  ageGroups: AgeGroupId[];
  levels: ShopLevel[];
  /** "At any level": all five levels match, and the page says so instead of listing them. */
  anyLevel: boolean;
  audiences: ShopAudience[];
  types: ShopType[];
  status: ShopStatus;
  priceVnd: number;
};

const AGES = /\bage[sd]? (?:about )?(\d{1,2})(?:(?:–|-| to )(\d{1,2})|\+)/i;
const FROM_AGE = /\bfrom age (\d{1,2})\b/i;

function readAges(product: Product): AgeGuide | null {
  const text = product.en.forWho;
  const range = text.match(AGES);
  if (range) return { from: Number(range[1]), to: range[2] ? Number(range[2]) : null };
  const from = text.match(FROM_AGE);
  return from ? { from: Number(from[1]), to: null } : null;
}

/** Two shared years make a match: "4–8" belongs with 4–7, and "8–10" with 8–10. One shared year is only the border. */
function readAgeGroups(ages: AgeGuide | null): AgeGroupId[] {
  if (!ages) return [];
  return AGE_GROUPS.filter((group) => Math.min(ages.to ?? 99, group.to ?? 99) - Math.max(ages.from, group.from) >= 1).map((group) => group.id);
}

function readLevels(product: Product): { levels: ShopLevel[]; anyLevel: boolean } {
  const words = `${product.en.title} | ${product.en.label}`;
  const range = words.match(/\bLevels (\d)–(\d)\b/);
  if (range) return { levels: SHOP_LEVELS.filter((level) => level >= range[1] && level <= range[2]), anyLevel: false };
  const one = words.match(/\bLevel (\d)\b/)?.[1] ?? product.id.match(/-l(\d)(?:-|$)/)?.[1];
  if (one) return { levels: SHOP_LEVELS.filter((level) => level === one), anyLevel: false };
  const anyLevel = /\bat any level\b/i.test(product.en.forWho);
  return { levels: anyLevel ? [...SHOP_LEVELS] : [], anyLevel };
}

/** The product's own list first, then the lists that point to it, then the people its label names. */
const SECTION_AUDIENCE: Partial<Record<ProductSectionId, ShopAudience>> = { families: 'home', teachers: 'teachers', centres: 'schools' };
function readAudiences(product: Product): ShopAudience[] {
  const label = product.en.label;
  const lists = [SECTION_AUDIENCE[product.section], product.alsoIn ? SECTION_AUDIENCE[product.alsoIn.section] : undefined];
  const named: Record<ShopAudience, boolean> = {
    home: /\bfamil(?:y|ies)\b/i.test(label),
    teachers: /\bteachers?\b/i.test(label),
    schools: /\b(?:centres?|schools?)\b/i.test(label),
  };
  return SHOP_AUDIENCES.filter((audience) => named[audience] || lists.includes(audience));
}

function readTypes(product: Product): ShopType[] {
  const { title, label } = product.en;
  const is: Record<ShopType, boolean> = {
    'story-books': product.category === 'workbooks' || /\bstorybook\b/i.test(title),
    workbooks: product.category === 'workbooks' || /\bworkbook\b|\bexpeditions\b/i.test(title),
    'reading-packs': /\breading (?:pack|challenge)\b|\bstorybook pack\b/i.test(title),
    'practice-tests': product.category === 'practice-tests',
    'live-lessons': /^live online\b/i.test(label),
    'teacher-packs': product.section === 'teachers' && /\bteacher (?:pack|bundle)\b/i.test(title),
    classroom: false,
    'school-programmes': product.section === 'centres',
  };
  is.classroom = product.section === 'teachers' && !is.workbooks && !is['teacher-packs'];
  return SHOP_TYPES.filter((type) => is[type]);
}

function readStatus(product: Product): ShopStatus {
  if (product.paused) return 'paused';
  if (product.id === 'story-club' && !STORY_CLUB_ENROLMENT_OPEN) return 'waitlist';
  if (product.id === 'one-to-one') return 'lesson';
  return product.orderOnly ? 'order' : 'sale';
}

export const priceVnd = (price: string) => Number(price.replace(/\D/g, ''));

/** Pure: every fact of one product. */
export function readShopFacts(product: Product): ShopFacts {
  const ages = readAges(product);
  return {
    id: product.id,
    section: product.section,
    ages,
    ageGroups: readAgeGroups(ages),
    ...readLevels(product),
    audiences: readAudiences(product),
    types: readTypes(product),
    status: readStatus(product),
    priceVnd: priceVnd(product.price),
  };
}

const NO_FACTS: Omit<ShopFacts, 'id'> = { section: 'families', ages: null, ageGroups: [], levels: [], anyLevel: false, audiences: [], types: [], status: 'sale', priceVnd: 0 };
export function shopFacts(id: string): ShopFacts {
  const product = PRODUCTS.find((entry) => entry.id === id);
  return product ? readShopFacts(product) : { id, ...NO_FACTS };
}

/**
 * The first picture of a product. A single book or a practice test shows its own whole cover (for most, the first
 * public sample page). Everything else shows its product picture.
 */
export type ShopPicture = { kind: 'cover' | 'scene'; src: string; srcSet: string; width: number; height: number; frame?: PictureFrame };
/**
 * What a box may cut from a square picture: its sides (a whole cover stands in the middle) or nothing (several pictures with a name bar).
 * `ground` is the picture's own background; `zoom` brings a small motif closer.
 */
export type PictureFrame = { cut: 'sides' | 'nothing'; ground: string; zoom?: number };
const PICTURE_FRAMES: Record<string, PictureFrame> = {
  'phonics-b1': { cut: 'sides', ground: '#F4E8CF' },
  'phonics-b2': { cut: 'sides', ground: '#F4E8CF' },
  'starters-practice-tests-pack': { cut: 'nothing', ground: '#FDFCF5', zoom: 1.36 },
  'ielts-four-skill-kit': { cut: 'nothing', ground: '#FFF6E5' },
  'ielts-speaking-band-up': { cut: 'nothing', ground: '#FFF6E5' },
  'ielts-writing-band-up': { cut: 'nothing', ground: '#FFF6E5' },
};
/** Copies of the first sample page. Search engines may show nothing under /samples/ (27 Oct 2026), and a product needs a picture they may show. */
const COVER_DIR = '/images/products/covers';
/** These books show the whole cover of their product picture: their first sample page is one unit, with a name of its own. */
export const OWN_COVERS: readonly string[] = ['thinking-expeditions-l1', 'thinking-expeditions-l2'];
export function shopPicture(product: { id: string; image?: string; sample?: string; category?: Product['category'] }): ShopPicture | null {
  const oneBook = product.category === 'workbooks' || OWN_COVERS.includes(product.id) || (product.category === 'practice-tests' && !/-pack$/.test(product.id));
  if (oneBook && product.sample) {
    return { kind: 'cover', src: `${COVER_DIR}/${product.id}.webp`, srcSet: `${COVER_DIR}/${product.id}-300.webp 300w, ${COVER_DIR}/${product.id}.webp 600w`, width: 600, height: 849 };
  }
  return product.image ? { kind: 'scene', ...productImageSources(product.image), width: 800, height: 800, frame: PICTURE_FRAMES[product.id] } : null;
}

/**
 * The catalogue's unit line in parts. "one-time · 11 workbooks" → format "11 workbooks"; "per learner · class set of
 * 10: 1,490,000₫" → basis "per learner". A part with a price of its own is another offer: beside this price it would
 * read as what you get for it, so the product's own page tells it whole (`unitLines`).
 */
const ONE_TIME = /^(?:one-time|mua một lần)$/i;
const BASIS = /^(?:per|for|mỗi|cho) /i;
export function unitParts(unit: string): { basis: string | null; format: string | null } {
  const parts = unit.split(' · ').filter((part) => !ONE_TIME.test(part) && !part.includes('₫'));
  const format = parts.filter((part) => !BASIS.test(part)).join(' · ');
  return { basis: parts.find((part) => BASIS.test(part)) ?? null, format: format || null };
}

/**
 * The same line for the product's own page, where nothing may be left out. `beside` stands next to the price
 * ("one-time", "per learner"), `format` says what you receive when the data counts it ("11 workbooks"), and `note` is
 * whatever else the line says ("class set of 10: 1,490,000₫", "credited against a Centre Licence").
 */
export function unitLines(unit: string): { beside: string | null; format: string | null; note: string | null } {
  const parts = unit.split(' · ');
  const isBeside = (part: string) => ONE_TIME.test(part) || BASIS.test(part);
  const rest = parts.filter((part) => !isBeside(part));
  const own = rest.filter((part) => !part.includes('₫')).join(' · ');
  const counted = /\d/.test(own);
  return {
    beside: parts.filter(isBeside).join(' · ') || null,
    format: counted ? own : null,
    note: rest.filter((part) => !counted || part.includes('₫')).join(' · ') || null,
  };
}

/* ---------------------------------------------------------------- the page's order */

/**
 * The first cards of the families list, after the story books (Jay, 4 Nov 2026: "the books must be visible without a
 * click"): one of each other kind, with the waiting list last. The rest follow in catalogue order.
 */
export const FEATURED_PRODUCTS = ['one-to-one', 'printable-pack', 'thinking-expeditions-l1', 'starters-practice-test-1', 'story-club'] as const;

/** How many cards of each list show before "Show all". */
export const FIRST_SHOWN: Record<ShopSection['id'], number> = { families: 12, teachers: 4, centres: 4 };

export type ShopSection = { id: 'families' | 'teachers' | 'centres'; cards: ProductCard[] };

const familyRank = (card: ProductCard) => {
  if (card.category === 'workbooks') return 0;
  const lead = (FEATURED_PRODUCTS as readonly string[]).indexOf(card.id);
  return lead === -1 ? FEATURED_PRODUCTS.length + 1 : lead + 1;
};

/** The three lists of the shop, in the order the page shows them. */
export function shopSections(locale: Locale): ShopSection[] {
  return withoutHeldPhonics(productsPage(locale).sections)
    .filter((section) => section.id !== 'ielts')
    .map((section) => ({
      id: section.id as ShopSection['id'],
      cards: section.id === 'families' ? [...section.cards].sort((a, b) => familyRank(a) - familyRank(b)) : [...section.cards],
    }));
}

/* ---------------------------------------------------------------- filters, and the address that carries them */

export type ShopFilters = {
  age?: AgeGroupId;
  level?: ShopLevel;
  for?: ShopAudience;
  type?: ShopType;
  price?: PriceBandId;
};
export type ShopFilterKey = keyof ShopFilters;
export const SHOP_FILTER_KEYS = ['age', 'level', 'for', 'type', 'price'] as const satisfies readonly ShopFilterKey[];

export const SHOP_FILTER_VALUES: { [K in ShopFilterKey]-?: readonly NonNullable<ShopFilters[K]>[] } = {
  age: AGE_GROUPS.map((group) => group.id),
  level: SHOP_LEVELS,
  for: SHOP_AUDIENCES,
  type: SHOP_TYPES,
  price: PRICE_BANDS.map((band) => band.id),
};

/** The filters an address names. A name or value the shop does not know is ignored. */
export function readShopFilters(search: string): ShopFilters {
  const params = new URLSearchParams(search);
  const filters: Record<string, string> = {};
  for (const key of SHOP_FILTER_KEYS) {
    const value = params.get(key);
    if (value && (SHOP_FILTER_VALUES[key] as readonly string[]).includes(value)) filters[key] = value;
  }
  return filters as ShopFilters;
}

/** The same address with these filters. Everything else in it (utm_source and so on) stays. */
export function shopSearch(search: string, filters: ShopFilters): string {
  const params = new URLSearchParams(search);
  for (const key of SHOP_FILTER_KEYS) {
    params.delete(key);
    const value = filters[key];
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export const activeFilters = (filters: ShopFilters): ShopFilterKey[] => SHOP_FILTER_KEYS.filter((key) => filters[key]);

export function matchesShop(facts: ShopFacts, filters: ShopFilters): boolean {
  const band = PRICE_BANDS.find((entry) => entry.id === filters.price);
  return (!filters.age || facts.ageGroups.includes(filters.age))
    && (!filters.level || facts.levels.includes(filters.level))
    && (!filters.for || facts.audiences.includes(filters.for))
    && (!filters.type || facts.types.includes(filters.type))
    && (!band || (facts.priceVnd >= band.from && facts.priceVnd <= (band.to ?? Infinity)));
}

/** The matching cards in page order. With an audience chosen, its own list comes before what other lists share with it. */
export function shopResults(sections: readonly ShopSection[], filters: ShopFilters): ProductCard[] {
  const found = sections.flatMap((section) => section.cards.map((card) => ({ card, own: SECTION_AUDIENCE[section.id] === filters.for })))
    .filter(({ card }) => matchesShop(shopFacts(card.id), filters));
  const first = filters.for ? found.filter(({ own }) => own) : found;
  return [...first, ...found.filter((entry) => !first.includes(entry))].map(({ card }) => card);
}
