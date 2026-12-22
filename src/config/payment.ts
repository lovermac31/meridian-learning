import { STORY_CLUB_ENROLMENT_OPEN, STORY_CLUB_WAITING } from './storyClubOffer.js';
import { PRODUCTS } from '../i18n/content/products.js';
import type { Locale } from '../i18n/locales';
import { HOLIDAY_SETS } from './holidaySets.js';
import { HOLIDAY_OFFER_TITLES } from '../i18n/content/holidaySets.js';
import { BUSINESS_FORMATS } from './businessEnglish.js';

export const PRODUCT_MEMO_CODES: Record<string, string> = {
  'printable-pack': 'PR03',
  'parent-pack-l1': 'PR04',
  'parent-pack-l2': 'PR05',
  'parent-pack-l3': 'PR06',
  'holiday-reading-challenge': 'PR07',
  'teacher-pack-l1': 'PR08',
  'teacher-pack-l2': 'PR09',
  'teacher-pack-l3': 'PR0A',
  'teacher-pack-l4': 'PR0B',
  'teacher-pack-l5': 'PR0C',
  'teacher-bundle': 'PR0D',
  'student-workbook-l1': 'PR0E',
  'student-workbook-l2': 'PR0F',
  'student-workbook-l3': 'PR0G',
  'student-workbook-l4': 'PR0H',
  'student-workbook-l5': 'PR0I',
  'word-fossil-flashcards-l1': 'PR0J',
  'thinking-cycle-set': 'PR0K',
  'thinking-cycle-posters': 'PR0L',
  'reasoning-assessment-kit': 'PR0M',
  'centre-licence': 'PR0N',
  'teacher-training-course': 'PR0O',
  'pilot-class-kit': 'PR0P',
  'curriculum-overview': 'PR0Q',
  'story-workbooks-l1': 'PR0Z',
  'story-workbooks-l2': 'PR10',
  'story-workbooks-l3': 'PR11',
  'story-workbooks-l4': 'PR12',
  'story-workbooks-l5': 'PR13',
  'ielts-speaking-ladder': 'PR0R',
  'ielts-one-to-one-starter': 'PR0S',
  'ielts-cue-card-bank': 'PR0T',
  'writing-baseline': 'PR0U',
  'ielts-writing-ladder-task2': 'PR0V',
  'ielts-writing-task1-method': 'PR0W',
  'ielts-essay-bank-task2': 'PR0X',
  'ielts-writing-teacher-pack': 'PR0Y',
  'ielts-reading-ladder': 'PR14',
  'ielts-listening-profiler': 'PR15',
  'ielts-writing-band-up': 'PR16',
  'ielts-speaking-band-up': 'PR17',
  'ielts-four-skill-kit': 'PR18',
  'ielts-diagnostic-mock': 'PR19',
  // Mango pilot single workbook (11 Nov 2026, 49.000₫).
  'mango-l2': 'PR1A',
  // Reading & Reasoning single story (16 Nov 2026, 49.000₫).
  'rr-l1-wind-sun-yellow-coat': 'PR1B',
  // Thinking Expeditions Level 1 (17 Nov 2026, 190.000₫).
  'thinking-expeditions-l1': 'PR1C',
  // Thinking Expeditions Level 2 (17 Nov 2026, 190.000₫).
  'thinking-expeditions-l2': 'PR1D',
  'starters-practice-test-1': 'PR1G',
  'starters-practice-test-2': 'PR1H',
  'starters-practice-test-3': 'PR1J',
  'starters-practice-tests-pack': 'PR1K',
};

// The 8-lesson package total. Kept here, not read from display copy; tests/private-lessons.test.ts ties it to the catalogue price.
// (A constant, because the API functions import this file and must not import JSON.)
export const LESSON_PACK_VND = 5_600_000;

// Order-only products (Phonics, 15 Nov
// 2026; Starters Practice Tests, 27 Nov 2026) are not here: they are ordered on Zalo (written summary, then VietQR with Jay's PH- reference) or by PayPal.
export const PAID_OFFERS = PRODUCTS.filter(product => !product.orderOnly).map(product => ({
  id: product.id,
  amount: product.id === 'one-to-one' ? LESSON_PACK_VND : Number(product.price.replace(/[^0-9]/g, '')),
  prefix: product.id === 'story-club' ? 'SC' : product.id === 'baseline' ? 'BL' : product.id === 'one-to-one' ? '1T'
    : PRODUCT_MEMO_CODES[product.id],
  title: product,
}));
export type PaidOffer = typeof PAID_OFFERS[number];
// 30-minute Live Speaking Check (SEO sprint, Nov 2026): an unlisted first step, 250.000₫, credited toward the Baseline.
// Not a PRODUCTS entry (no card, no sitemap URL, no llms catalogue line). Its own memo prefix 'LC' cannot collide with
// 'BL' (Baseline) or the AI Speaking app's JE* prefixes. Price stays unpublished until Jay approves it.
export const LIVE_CHECK_OFFER = {
  id: 'live-speaking-check',
  amount: 250_000,
  prefix: 'LC',
  title: { en: { title: '30-minute Live Speaking Check' }, vi: { title: 'Kiểm tra Nói trực tiếp 30 phút' } },
} as const;
export const LIVE_CHECK_PATH = '/live-speaking-check';
// IELTS Mock Tests: Full Report pass (jurassicielts.com mock exams, Jay's price decision 28 Nov 2026: 237.000₫). Unlisted like the Live Check:
// not a PRODUCTS entry (no card, no sitemap URL, no llms catalogue line, no Product JSON-LD). Prefix 'PR1L' is the next free one: PR03-PR1D are
// products, PR1E/PR1F the holiday sets, PR1G-PR1K the draft starters tests. (PR0M is the Reasoning Assessment Kit's, so it must NOT be used.)
// The jurassicielts.com mock-exam function redeems a confirmed PR1L code; the AI Speaking app's offer table (mvp/lib/je-pay-codes.ts) must carry
// the same prefix and amount in the same release, or its status check answers unknown_code and the buyer is never unlocked.
export const MOCK_REPORT_PATH = '/mock-report-pass';
export const MOCK_REPORT_OFFER = {
  id: 'ielts-mock-report',
  amount: 237_000,
  prefix: 'PR1L',
  title: { en: { title: 'IELTS Mock Tests: Full Report pass' }, vi: { title: 'Bài thi thử IELTS: gói Báo cáo đầy đủ' } },
} as const;
// Holiday sets (28 Nov to 6 Dec 2026, Jay 25 Nov 2026): two dated bundles. Like the Live Check they are NOT PRODUCTS entries, so
// they never reach the sitemap, the llms catalogue, the Product JSON-LD or the price lists. Their amount is the sale price;
// the window itself is enforced by src/config/holidaySets.ts (the page after load, api/sample-pack.ts on the server).
export const HOLIDAY_OFFERS = HOLIDAY_SETS.map(set => ({ id: set.id, amount: set.saleVnd, prefix: set.prefix, title: HOLIDAY_OFFER_TITLES[set.id] }));
export const BUSINESS_OFFERS = BUSINESS_FORMATS.map((format) => ({ id: format.id, amount: format.amountVnd, prefix: format.prefix, title: { en: { title: `Business English: ${format.name.en}` }, vi: { title: `Tiếng Anh công việc: ${format.name.vi}` } } }));
type OfferLike = { id: string; amount: number; prefix: string; title: Record<'en' | 'vi', { title: string }> };
export const paidOffer = (id: string): OfferLike | undefined => id === LIVE_CHECK_OFFER.id ? LIVE_CHECK_OFFER : id === MOCK_REPORT_OFFER.id ? MOCK_REPORT_OFFER : HOLIDAY_OFFERS.find(offer => offer.id === id) ?? BUSINESS_OFFERS.find(offer => offer.id === id) ?? PAID_OFFERS.find(offer => offer.id === id);
export const paymentHref = (id: string, locale: Locale) => BUSINESS_OFFERS.some(offer => offer.id === id) ? `${locale === 'vi' ? '/vi' : ''}/business-english/checkout?format=${BUSINESS_OFFERS.findIndex(offer => offer.id === id) + 1}` : id === MOCK_REPORT_OFFER.id ? `${MOCK_REPORT_PATH}${locale === 'vi' ? '?lang=vi' : ''}` : id === LIVE_CHECK_OFFER.id ? `${LIVE_CHECK_PATH}${locale === 'vi' ? '?lang=vi' : ''}` : id === 'story-club' ? `${locale === 'en' ? '/en' : ''}/story-club/reserve` : `${locale === 'vi' ? '/vi' : ''}/products/${encodeURIComponent(id)}?checkout=1`;
export const paymentAmount = (amount: number, locale: Locale) => `${new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US').format(amount)}₫`;
export const reserveCta = (locale: Locale) => !STORY_CLUB_ENROLMENT_OPEN ? STORY_CLUB_WAITING[locale].cta : locale === 'vi' ? 'Đặt chỗ Story Club' : 'Reserve Story Club';
export const buyCta = (id: string, locale: Locale) => id === 'story-club' ? reserveCta(locale) : `${locale === 'vi' ? 'Đặt ngay' : 'Buy now'} · ${paymentAmount(paidOffer(id)!.amount, locale)}${id === 'one-to-one' ? (locale === 'vi' ? ' · 8 buổi' : ' · 8 lessons') : ''}`;

// Public receiving details, never credentials. Explicit empty config disables the dynamic QR.
const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env ?? {};
export const BANK_CONFIG = {
  bank: env.VITE_VIETQR_BANK ?? 'MBBank',
  account: env.VITE_VIETQR_ACCOUNT_NO ?? '0269494315526',
  name: env.VITE_VIETQR_ACCOUNT_NAME ?? 'ADAMS NATHANIEL JAY',
};
export function paymentQrUrl(amount: number, memo: string, config = BANK_CONFIG): string | null {
  if (/^PR1[GHJK]-/.test(memo)) return null; // Reserved draft prefixes must never produce a payable QR.
  if (!/^[A-Za-z0-9]+$/.test(config.bank) || !/^\d{6,20}$/.test(config.account) || !config.name.trim()) return null;
  if (!Number.isSafeInteger(amount) || amount <= 0 || !/^(SC|BL|1T|LC|PR[A-Z0-9]{2})-[A-Z0-9]{6}$/.test(memo)) throw new Error('Invalid payment instructions');
  return `https://qr.sepay.vn/img?${new URLSearchParams({ acc: config.account, bank: config.bank, amount: String(amount), des: memo })}`;
}

export function canonicalPaymentMemo(content: unknown): string | null {
  if (typeof content !== 'string' || content.length > 2000) return null;
  // Set prefixes are recognised even after the window: a late transfer must still read as a set payment (manual review).
  const prefixes = [...PAID_OFFERS.map(offer => offer.prefix), ...HOLIDAY_OFFERS.map(offer => offer.prefix), ...BUSINESS_OFFERS.map(offer => offer.prefix), LIVE_CHECK_OFFER.prefix, MOCK_REPORT_OFFER.prefix].join('|');
  const match = new RegExp(`(?:^|[^A-Z0-9])(${prefixes})[-\\s]?([A-Z0-9]{6})(?![A-Z0-9])`, 'i').exec(content);
  return match ? `${match[1].toUpperCase()}-${match[2].toUpperCase()}` : null;
}
