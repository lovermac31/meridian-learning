/**
 * Story Club: the first paid session, the weekly time and the dated launch offer, in ONE place.
 *
 * Pure data and pure functions (no import.meta.env, no React): the pages, the reserve QR, the server that mints the
 * payment (api/sample-pack.ts) and the SePay webhook (api/sepay-webhook.ts) all read this file, so the amount a parent is
 * shown, the amount the QR asks for and the minimum the webhook accepts cannot drift apart.
 *
 * Decided by Jay (master chat, 12 Nov 2026): every Saturday at 13:00 Vietnam time; 50% off until the first session, then
 * a second offer for one more week, then the list price.
 * Moved one week on 13 Nov 2026 (Jay: "Fix the Story Club page date to 21 Nov"; no child had registered for 14 Nov):
 * first paid session Saturday 21 Nov 2026; 50% off until Sat 21 Nov 13:00; second offer until Sat 28 Nov 13:00.
 * The second price is 440.000₫ (25% off would be 442.500₫; 440.000₫ is the master's round figure, Jay can change it HERE).
 * 440.000₫ is 25.4% off, so the pages state amounts and end dates, never a percentage. No countdown timers.
 * Moved again on 25 Nov 2026 (Jay chose "Start Sat 5 Dec" in chat; no child had paid for 21 Nov): first paid session
 * Saturday 5 Dec 2026, 13:00. The expired 295.000₫ tier (until Sat 21 Nov) is deleted; 440.000₫ stays until Sat 28 Nov 13:00,
 * then the list price. No transfer at 295.000₫ is on record (Fossil Ledger 24 Nov: Story Club 0 paid), so nothing is lost.
 * 30 Nov 2026 (Jay: fix the stale offer): the 440.000₫ tier ended Sat 28 Nov 13:00 and is deleted, so the pages (and the static
 * prerendered HTML, which printed the expired offer) state the list price 590.000₫ only. No transfer was made at 440.000₫.
 * After the last end date, delete the tiers and the pages return to the list price on their own.
 * 7 Dec 2026 (Jay, chat): first session moved to Saturday 12 Dec 2026, 09:00 Vietnam time; weekly time is now Saturdays 09:00.
 * 11 Dec 2026 (Owner Order 019): first session moved to Saturday 19 Dec 2026, 09:00 Vietnam time.
 * 22 Dec 2026 (REVENUE-P1-20261222): the 19 Dec date passed and no new date or seat count is confirmed (Raquel owns it).
 * STORY_CLUB_FIRST_SESSION is null, so every page states a neutral "next date will be announced" line and no weekly time.
 * 27 Dec 2026 (Jay, reported by Raquel, ADR-20261227-BUILD-01): the start time is 09:00. The dates are still not set.
 * When a date is confirmed, set it here again; nothing else needs to change.
 */
export const STORY_CLUB_LIST_PRICE_VND = 590_000;
export const STORY_CLUB_SESSIONS = 4;

export type StoryClubSession = { isoDate: string; time: string; label: { en: string; vi: string } };
export const STORY_CLUB_FIRST_SESSION: StoryClubSession | null = null;
export const STORY_CLUB_NEXT_DATE_PENDING = { en: 'The next session date will be announced here.', vi: 'Ngày học tiếp theo sẽ được thông báo tại đây.' } as const;
/**
 * 23 Dec 2026 (Jay, ADR-20261223-FAMILY-SITE): no new Story Club payment is requested until the next dates are set.
 * While false: the pages offer a waiting list, the reserve page shows no payment step, and api/sample-pack.ts makes no new code.
 * Payments for codes that already exist are still matched (api/sepay-webhook.ts and the status routes do not read this).
 * To reopen: set STORY_CLUB_FIRST_SESSION, check the page copy, then set this to true.
 */
export const STORY_CLUB_ENROLMENT_OPEN: boolean = false;
/** The Vietnamese is AI-written and not checked by a native speaker. */
export const STORY_CLUB_WAITING = {
  en: { line: 'Story Club starts at 09:00 Vietnam time (GMT+7). The next dates are not set yet. Join the waiting list and we will tell you when they are. No payment is needed now.', next: 'When the dates are set, we will message you with them. You can then decide whether to book. Joining the list is free.', about: 'Each week, Mr. Jay reads an original Jurassic Learning story with the group. Your child then does one small task at home, and Mr. Jay replies personally on Zalo.', cta: 'Join the waiting list' },
  vi: { line: 'Câu lạc bộ Truyện bắt đầu lúc 09:00 giờ Việt Nam (GMT+7). Ngày học tiếp theo chưa được ấn định. Hãy đăng ký danh sách chờ, chúng tôi sẽ báo cho bạn khi có lịch. Hiện chưa cần thanh toán.', next: 'Khi có lịch, chúng tôi sẽ nhắn cho bạn ngày học. Lúc đó bạn mới quyết định có đăng ký hay không. Vào danh sách chờ là miễn phí.', about: 'Mỗi tuần, thầy Jay đọc một câu chuyện do Jurassic Learning sáng tác cùng cả nhóm. Sau đó, bé làm một bài nhỏ ở nhà và thầy Jay phản hồi riêng qua Zalo.', cta: 'Đăng ký danh sách chờ' },
} as const;
export const STORY_CLUB_WEEKLY_TIME = '09:00';
/** A transfer that reaches the bank up to this long after a cut-off is still accepted at the price the QR carried (review fix 2, 12 Nov 2026). */
export const STORY_CLUB_GRACE_MINUTES = 30;
export const STORY_CLUB_TIME_ZONE_LABEL = { en: 'Vietnam time (GMT+7)', vi: 'giờ Việt Nam (GMT+7)' } as const;

export type StoryClubOfferTier = {
  id: 'launch-first' | 'launch-second';
  /** The offer is valid for money received up to and including this instant (Vietnam time, UTC+7). */
  until: string;
  untilLabel: { en: string; vi: string };
  priceVnd: number;
};

export const STORY_CLUB_OFFER_TIERS: readonly StoryClubOfferTier[] = [];

export type StoryClubQuote = { priceVnd: number; tier: StoryClubOfferTier | null; listPriceVnd: number };

/** The price for money that arrives at `at`: the first tier whose end has not passed, else the list price. */
export function storyClubPriceAt(at: Date): StoryClubQuote {
  const time = at.getTime();
  const tier = Number.isFinite(time) ? STORY_CLUB_OFFER_TIERS.find((candidate) => time <= Date.parse(candidate.until)) ?? null : null;
  return { priceVnd: tier ? tier.priceVnd : STORY_CLUB_LIST_PRICE_VND, tier, listPriceVnd: STORY_CLUB_LIST_PRICE_VND };
}

/** The lowest amount the webhook auto-confirms for a transfer at `at`: the price valid `STORY_CLUB_GRACE_MINUTES` earlier. */
export function storyClubMinimumAmountAt(at: Date): number {
  return storyClubPriceAt(new Date(at.getTime() - STORY_CLUB_GRACE_MINUTES * 60_000)).priceVnd;
}

/** The tier a quoted amount belongs to (for "valid until"), or null for the list price. */
export function storyClubTierForAmount(priceVnd: number): StoryClubOfferTier | null {
  return STORY_CLUB_OFFER_TIERS.find((tier) => tier.priceVnd === priceVnd) ?? null;
}

/**
 * The transfer time for the tier lookup. SePay sends `transactionDate` as "YYYY-MM-DD HH:mm:ss", read here as Vietnam time.
 * If it is later than the receipt time, or more than 60 minutes before it (a time-zone or clock mistake), the server
 * receipt time is used instead, so a wrongly-zoned stamp can never buy a cheaper tier.
 */
export function sepayTransactionTime(value: unknown, receivedAt: Date): Date {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$/.test(value.trim())) return receivedAt;
  const parsed = new Date(`${value.trim().replace(' ', 'T')}+07:00`);
  const age = receivedAt.getTime() - parsed.getTime();
  return Number.isNaN(parsed.getTime()) || age < 0 || age > 60 * 60_000 ? receivedAt : parsed;
}

const money = (amount: number, locale: 'en' | 'vi') => `${new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US').format(amount)}₫`;
const firstSessionEnd = (first: StoryClubSession) => Date.parse(`${first.isoDate}T${first.time}:00+07:00`) + 30 * 60_000;

/**
 * Both lines take an optional `now`. Without it they state the whole plan (always true when read, safe to prerender).
 * With it (the browser, after load) they drop what has passed: no deploy is needed when a date goes by.
 * With no confirmed date (STORY_CLUB_FIRST_SESSION null), or once it has passed, the line is the neutral pending line.
 */
export function storyClubScheduleLine(locale: 'en' | 'vi', now?: Date): string {
  const first = STORY_CLUB_FIRST_SESSION;
  if (!first || (now && now.getTime() > firstSessionEnd(first))) return STORY_CLUB_NEXT_DATE_PENDING[locale];
  if (locale === 'vi') return `Buổi đầu tiên: ${first.label.vi}, ${first.time} ${STORY_CLUB_TIME_ZONE_LABEL.vi}. Mỗi thứ Bảy lúc ${STORY_CLUB_WEEKLY_TIME}.`;
  return `First session: ${first.label.en}, ${first.time} ${STORY_CLUB_TIME_ZONE_LABEL.en}. Every Saturday at ${STORY_CLUB_WEEKLY_TIME}.`;
}

/** The dated price ladder in words; with `now`, only the offers still open (none: just the list price). */
export function storyClubOfferLine(locale: 'en' | 'vi', now?: Date): string {
  const list = money(STORY_CLUB_LIST_PRICE_VND, locale);
  const open = STORY_CLUB_OFFER_TIERS.filter((tier) => !now || now.getTime() <= Date.parse(tier.until));
  const vi = locale === 'vi';
  const base = vi ? `Giá niêm yết ${list} cho ${STORY_CLUB_SESSIONS} buổi.` : `List price ${list} for ${STORY_CLUB_SESSIONS} sessions.`;
  if (!open.length) return base;
  const parts = open.map((tier) => vi
    ? `${money(tier.priceVnd, 'vi')} nếu tiền về trước ${tier.untilLabel.vi}`
    : `${money(tier.priceVnd, 'en')} if your payment arrives by ${tier.untilLabel.en}`);
  return vi
    ? `${base} Ưu đãi ra mắt: ${parts.join('; ')} (giờ Việt Nam). Sau đó: ${list}.`
    : `${base} Launch offer: ${parts.join('; ')} (Vietnam time). After that: ${list}.`;
}
