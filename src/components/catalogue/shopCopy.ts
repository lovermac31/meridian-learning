/**
 * The shop's own words, in both languages: the finder, the cards and the facts on a product page (28 Dec 2026).
 *
 * Product names, texts and prices come from the catalogue, never from here. Ages are a guide for choosing: "Usually
 * ages 8–10". There is no wording that turns a reader away (owner rule).
 */
import type { Locale } from '../../i18n/locales';
import { addSecondCurrency } from '../../money/currency';
import {
  matchesShop,
  shopFacts,
  shopSections,
  AGE_GROUPS,
  PRICE_BANDS,
  SHOP_LEVELS,
  type AgeGuide,
  type PriceBandId,
  type ShopAudience,
  type ShopFacts,
  type ShopFilterKey,
  type ShopFilters,
  type ShopStatus,
  type ShopType,
} from '../../lib/shopCatalogue';

type Words = {
  finder: string;
  filters: string;
  clear: string;
  groups: Record<ShopFilterKey, string>;
  all: Record<ShopFilterKey, string>;
  audiences: Record<ShopAudience, string>;
  types: Record<ShopType, string>;
  products: (count: number) => string;
  showProducts: (count: number) => string;
  results: string;
  empty: { heading: string; body: string; without: (filter: string, count: number) => string };
  remove: (filter: string) => string;
  viewDetails: string;
  /** On the cards of the practice tests. */
  practiceOnly: string;
  status: Partial<Record<ShopStatus, string>>;
  /** Product page only: a card that is simply for sale carries no badge, the page says so in words. */
  available: string;
  /** What you receive ("11 workbooks"), and how a live lesson works ("30 minutes · Google Meet"). */
  format: string;
  lessonFormat: string;
};

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const SHOP_COPY: Record<Locale, Words> = {
  en: {
    finder: 'Find a product',
    filters: 'Filters',
    clear: 'Clear all',
    groups: { age: 'Age guide', level: 'Level', for: 'For', type: 'Type', price: 'Price' },
    all: { age: 'All ages', level: 'All levels', for: 'Everyone', type: 'All types', price: 'Any price' },
    audiences: { home: 'Families', teachers: 'Teachers', schools: 'Schools and centres' },
    types: {
      'story-books': 'Story books',
      workbooks: 'Workbooks',
      'reading-packs': 'Home reading packs',
      'practice-tests': 'Practice tests',
      'live-lessons': 'Live lessons',
      'teacher-packs': 'Teacher packs',
      classroom: 'Classroom tools',
      'school-programmes': 'School programmes',
    },
    products: (n) => count(n, 'product', 'products'),
    showProducts: (n) => `Show ${count(n, 'product', 'products')}`,
    results: 'Products that match',
    empty: {
      heading: 'Nothing matches all of these yet.',
      body: 'Remove one choice, or clear them all.',
      without: (filter, n) => `Remove “${filter}” (${count(n, 'product', 'products')})`,
    },
    remove: (filter) => `Remove filter: ${filter}`,
    viewDetails: 'View details',
    practiceOnly: 'A practice test, not an official exam.',
    status: { lesson: 'By appointment', waitlist: 'Waiting list', order: 'Order on Zalo', paused: 'Paused' },
    available: 'Available now',
    format: 'Format',
    lessonFormat: 'Format',
  },
  vi: {
    finder: 'Tìm sản phẩm',
    filters: 'Bộ lọc',
    clear: 'Xóa bộ lọc',
    groups: { age: 'Gợi ý độ tuổi', level: 'Cấp độ', for: 'Dành cho', type: 'Loại', price: 'Giá' },
    all: { age: 'Mọi độ tuổi', level: 'Mọi cấp độ', for: 'Tất cả', type: 'Tất cả các loại', price: 'Mọi mức giá' },
    audiences: { home: 'Gia đình', teachers: 'Giáo viên', schools: 'Trường và trung tâm' },
    types: {
      'story-books': 'Sách truyện',
      workbooks: 'Sách bài tập',
      'reading-packs': 'Bộ đọc tại nhà',
      'practice-tests': 'Bài luyện tập',
      'live-lessons': 'Lớp học trực tiếp',
      'teacher-packs': 'Bộ tài liệu giáo viên',
      classroom: 'Đồ dùng dạy học',
      'school-programmes': 'Chương trình cho trường và trung tâm',
    },
    products: (n) => `${n} sản phẩm`,
    showProducts: (n) => `Xem ${n} sản phẩm`,
    results: 'Các sản phẩm phù hợp',
    empty: {
      heading: 'Chưa có sản phẩm nào khớp với tất cả lựa chọn này.',
      body: 'Hãy bỏ bớt một lựa chọn, hoặc xóa bộ lọc.',
      without: (filter, n) => `Bỏ “${filter}” (${n} sản phẩm)`,
    },
    remove: (filter) => `Bỏ lựa chọn: ${filter}`,
    viewDetails: 'Xem chi tiết',
    practiceOnly: 'Đây là bài luyện tập, không phải kỳ thi chính thức.',
    status: { lesson: 'Theo lịch hẹn', waitlist: 'Danh sách chờ', order: 'Đặt qua Zalo', paused: 'Tạm dừng' },
    available: 'Đang mở bán',
    format: 'Gồm',
    lessonFormat: 'Hình thức',
  },
};

/* ---------------------------------------------------------------- the names of the filters */

/**
 * A button's words in three parts: the middle one is always visible; the outer ones can be hidden from sight where a
 * label already says them ("Age guide" beside "4–7"), and are still read aloud.
 */
export type ChipText = readonly [before: string, short: string, after: string];

const AGE_CHIPS: Record<Locale, (from: number, to: number | null) => ChipText> = {
  en: (from, to) => ['Ages ', to ? `${from}–${to}` : `${from}+`, ''],
  vi: (from, to) => (to ? ['', `${from}–${to}`, ' tuổi'] : ['', `Từ ${from}`, ' tuổi']),
};
/** "Level 1" in Vietnamese too, as in the products' names. "Cấp 1, 2, 3" would read as primary, lower and upper secondary school. */
const LEVEL_WORD: Record<Locale, string> = { en: 'Level ', vi: 'Level ' };

const dong = (value: number, locale: Locale) => `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, locale === 'en' ? ',' : '.')}₫`;

/**
 * What the products of a band really cost in dollars, read from the prices the cards show ("US$6 to US$15"). A converted
 * border would be wrong: approved dollar prices are not the exchange rate of the day.
 */
const bandDollars = new Map<string, string>();
function dollarsIn(id: PriceBandId, locale: Locale): string {
  const key = `${locale} ${id}`;
  if (!bandDollars.has(key)) {
    const cards = shopSections(locale).flatMap((section) => section.cards).filter((card) => matchesShop(shopFacts(card.id), { price: id }));
    const shown = cards.map((card) => Number(/US\$([\d,]+)/.exec(addSecondCurrency(card.price, { vi: false, productId: card.id }))?.[1].replace(/,/g, '') ?? NaN)).filter(Number.isFinite);
    bandDollars.set(key, shown.length ? ` (US$${Math.min(...shown)} ${locale === 'en' ? 'to' : 'đến'} US$${Math.max(...shown)})` : '');
  }
  return bandDollars.get(key)!;
}

/** A price band in words, from its own borders, with the dollar prices of the products inside it. */
export function priceBandLabel(id: PriceBandId, locale: Locale): string {
  const band = PRICE_BANDS.find((entry) => entry.id === id)!;
  const usd = dollarsIn(id, locale);
  if (band.to === null) return `${locale === 'en' ? 'Over' : 'Trên'} ${dong(band.from - 1, locale)}${usd}`;
  if (band.from === 0) return `${locale === 'en' ? 'Under' : 'Dưới'} ${dong(band.to + 1, locale)}${usd}`;
  return `${locale === 'en' ? `${dong(band.from, locale)} to ${dong(band.to, locale)}` : `Từ ${dong(band.from, locale)} đến ${dong(band.to, locale)}`}${usd}`;
}

/** The quick buttons of the finder: ages and levels. */
export const ageChips = (locale: Locale) => AGE_GROUPS.map((group) => ({ id: group.id, text: AGE_CHIPS[locale](group.from, group.to) }));
export const levelChips = (locale: Locale) => SHOP_LEVELS.map((level) => ({ id: level, text: [LEVEL_WORD[locale], level, ''] as ChipText }));

/** One chosen filter in full words: "Ages 8–10", "Level 2", "Families", "Workbooks". */
export function filterLabel<K extends ShopFilterKey>(key: K, value: NonNullable<ShopFilters[K]>, locale: Locale): string {
  const words = SHOP_COPY[locale];
  if (key === 'age') return ageChips(locale).find((chip) => chip.id === value)?.text.join('') ?? '';
  if (key === 'level') return `${LEVEL_WORD[locale]}${value}`;
  if (key === 'for') return words.audiences[value as ShopAudience];
  if (key === 'type') return words.types[value as ShopType];
  return priceBandLabel(value as PriceBandId, locale);
}

/* ---------------------------------------------------------------- facts in words */

/** "4–8", "14 and up": the figures alone, for a line that already says "Age guide". */
export function agesText(ages: AgeGuide, locale: Locale): string {
  if (locale === 'en') return ages.to ? `${ages.from}–${ages.to}` : `${ages.from} and up`;
  return ages.to ? `${ages.from}–${ages.to} tuổi` : `Từ ${ages.from} tuổi`;
}

/** The card's age line: a suggestion, never a rule. Null when the catalogue gives no age. */
export function ageLine(facts: Pick<ShopFacts, 'ages'>, locale: Locale): string | null {
  if (!facts.ages) return null;
  const text = agesText(facts.ages, locale);
  return locale === 'en' ? `Usually ages ${text}` : `Gợi ý: ${text.replace(/^Từ/, 'từ')}`;
}

/** "Level 1", "Levels 1–5", "Any level", or null. */
export function levelLine(facts: Pick<ShopFacts, 'levels' | 'anyLevel'>, locale: Locale): string | null {
  const { levels, anyLevel } = facts;
  if (anyLevel) return locale === 'en' ? 'Any level' : 'Mọi cấp độ';
  if (!levels.length) return null;
  if (levels.length === 1) return `${LEVEL_WORD[locale]}${levels[0]}`;
  const range = `${levels[0]}–${levels[levels.length - 1]}`;
  return `${locale === 'en' ? 'Levels ' : LEVEL_WORD[locale]}${range}`;
}

/** "1", "1–5", "Any": the figures alone, for a line that already says "Level". */
export function levelsText(facts: Pick<ShopFacts, 'levels' | 'anyLevel'>, locale: Locale): string | null {
  if (facts.anyLevel) return locale === 'en' ? 'Any' : 'Mọi cấp độ';
  const { levels } = facts;
  if (!levels.length) return null;
  return levels.length === 1 ? String(levels[0]) : `${levels[0]}–${levels[levels.length - 1]}`;
}
