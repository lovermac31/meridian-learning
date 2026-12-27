import type { Locale } from '../i18n/locales';
import { PRODUCTS } from '../i18n/content/products';
import { paypalHref, paypalItemName, usdFromVnd } from './paypal';
import { hasRegionalPrice, regionalUsd } from './regionalPrice';

// Where a /products buyer came from (master, 27 Oct 2026): the Order on Zalo buttons used to say
// utm_source=products for everyone. The page now reads utm_source on arrival, keeps it for the visit, passes it in
// the Zalo link, and shows an order code to mention in the message, so a paid order can be tied to its channel.
// Codes: Sale Team/products-marketing/03_UTM_Link_Table.md.
export const ORDER_CODES: Record<string, string> = {
  'fb-teachers': 'FBT',
  'zalo-teachers': 'ZT',
  'zalo-centre': 'ZC',
  'email-centre': 'EC',
  'zalo-parent': 'ZP',
  storybook: 'SB',
  academy: 'AC',
  video1: 'VD1',
  video2: 'VD2',
  video3: 'VD3',
  // Market pages (S2): utm_source=market-<country>.
  'market-uae': 'MAE',
  'market-saudi-arabia': 'MSA',
  'market-egypt': 'MEG',
  'market-india': 'MIN',
  'market-pakistan': 'MPK',
  'market-bangladesh': 'MBD',
  'market-philippines': 'MPH',
  'market-indonesia': 'MID',
  'market-malaysia': 'MMY',
  'market-thailand': 'MTH',
  'market-singapore': 'MSG',
};

export const ZALO_CHAT = '/go/zalo';
export const DEFAULT_SOURCE = 'products';
const STORAGE_KEY = 'je_products_utm_source';

type SourceStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** A utm_source we can put in a link and show as a code: lower-case letters, digits and dashes, at most 40. */
export function cleanSource(value: string | null | undefined): string | null {
  const source = (value ?? '').trim().toLowerCase();
  return /^[a-z0-9-]{1,40}$/.test(source) ? source : null;
}

/** The visit's source: utm_source in the URL (kept for the visit), else the one kept earlier, else none. */
export function readVisitorSource(search: string, storage: SourceStorage | null): string | null {
  const fromUrl = cleanSource(new URLSearchParams(search).get('utm_source'));
  if (fromUrl) {
    try {
      storage?.setItem(STORAGE_KEY, fromUrl);
    } catch {
      /* Storage can be blocked (private mode, settings); the URL value still applies to this page. */
    }
    return fromUrl;
  }
  try {
    return cleanSource(storage?.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

// A product whose code is fixed in its campaign posts (Mango pilot, 11 Nov 2026: "Nhắn Zalo, ghi mã MANGO-L2"): the
// page always shows that code, whatever the source; the utm still reaches analytics and the Zalo link.
// The Reading & Reasoning single story (16 Nov 2026) has its own fixed code, WINDSUN-L1, in the same style.
export const FIXED_ORDER_CODES: Record<string, string> = { 'mango-l2': 'MANGO-L2', 'rr-l1-wind-sun-yellow-coat': 'WINDSUN-L1' };

/**
 * A Zalo link from the checkout page (Mango pilot, 11 Nov 2026). A product with a fixed order code goes to its own Zalo
 * route and carries the code in utm_content, so a buyer who falls back to Zalo from the checkout is still identifiable,
 * as on the product page. Every other product keeps its existing link unchanged.
 */
export function checkoutZaloHref(productId: string, source: string, content: string): string {
  const code = FIXED_ORDER_CODES[productId];
  return code
    // `code` survives withFirstTouch, which replaces utm_content with the visit's first-touch value.
    ? `/go/zalo/${encodeURIComponent(productId)}?utm_source=${source}&utm_content=${encodeURIComponent(`${code}-${content}`)}&code=${encodeURIComponent(code)}`
    : `/go/zalo?utm_source=${source}&utm_content=${encodeURIComponent(productId)}-${content}`;
}

/** The code to mention: a fixed product code, else the channel's code, else the source itself, else (no source) the card id. */
export function orderCode(source: string | null, cardId: string): string {
  if (FIXED_ORDER_CODES[cardId]) return FIXED_ORDER_CODES[cardId];
  if (source && ORDER_CODES[source]) return ORDER_CODES[source];
  // The home page's own links (home-hero, home-tiles) are the site itself: the code stays the card id, so Jay sees the
  // product; the utm still reaches analytics and the Zalo link.
  // The header's Phonics launch link (header-new, 15 Nov 2026) is the site's own link too.
  if (source && source !== DEFAULT_SOURCE && !source.startsWith('home-') && source !== 'header-new') return source.toUpperCase();
  return cardId.toUpperCase();
}

/** The Zalo chat link, tagged with the visit's real source and optional product id. */
/** Phonics sales paused (Jay, 25 Dec 2026): every phonics buy link shows an apology page. Remove to resume. */
export const PHONICS_UNAVAILABLE = '/phonics-unavailable.html';
export const isPhonicsPaused = (id?: string) => Boolean(id?.startsWith('phonics-'));

export function zaloHref(source: string | null, productId?: string): string {
  if (isPhonicsPaused(productId)) return PHONICS_UNAVAILABLE;
  const base = productId ? `/go/zalo/${productId}` : ZALO_CHAT;
  return `${base}?utm_source=${source ?? DEFAULT_SOURCE}`;
}

export const ORDER_CODE_COPY: Record<Locale, { before: string; after: string }> = {
  en: { before: 'When you message, mention code', after: '.' },
  vi: { before: 'Khi nhắn tin, hãy nhắc mã', after: '.' },
};

// S1 (master, 27 Oct 2026): international buyers pay a digital card's US$ price by PayPal. The item name and the
// custom field carry the card id and the order code, so Jay matches each payment by hand and sends the files by
// Google Drive within 24 hours (until the portal automates it, ADR-008).
// Products with a regional price (regionalPrice.ts) charge the buyer's market tier; every other card keeps ceil(VND ÷ 25,897).
// A product with a fixed US$ price (Phonics, US$7.99, Jay 14 Nov 2026) charges exactly that.
export const productUsd = (price: string, id?: string, market?: string | null) => {
  const fixed = id ? PRODUCTS.find((entry) => entry.id === id)?.usd : undefined;
  if (fixed) return fixed;
  return id && hasRegionalPrice(id) ? regionalUsd(id, market) : usdFromVnd(Number(price.replace(/\D/g, '')));
};

export function productPaypalHref(id: string, source: string | null, locale: Locale = 'en', market?: string | null): string {
  const product = PRODUCTS.find((entry) => entry.id === id);
  if (!product?.paypal) throw new Error(`No PayPal option for ${id}`);
  if (isPhonicsPaused(id)) return PHONICS_UNAVAILABLE;
  const code = orderCode(source, id);
  // A regional price also names the market the buyer chose, so Jay can match the amount to the country.
  const region = hasRegionalPrice(id) && market ? market : null;
  // PayPal's item_name limit is 127 single-byte characters: the training course title only fits without its
  // parenthesis, and the holiday challenge only with a plain hyphen.
  const offer = product.en.title.replace(' (train-the-trainer)', '').replace('Challenge, Levels 1–2', 'Challenge, Levels 1-2');
  const href = new URL(paypalHref(paypalItemName(offer, `/products ${id} code ${code}${region ? ` region ${region}` : ''}`), productUsd(product.price, id, market), `${id}|${code}${region ? `|${region}` : ''}`));
  // Navigation only: returning does not confirm a payment or unlock an edition.
  const back = `https://jurassiclearning.com/${locale === 'vi' ? 'vi/' : ''}products#${id}`;
  href.searchParams.set('return', back);
  href.searchParams.set('cancel_return', back);
  href.searchParams.set('rm', '1'); // GET without payment variables in the return URL.
  return href.toString();
}

export const REGIONAL_COPY: Record<Locale, { label: string; other: string; note: string; compact: (low: number) => string }> = {
  en: {
    label: 'Where are you paying from?',
    other: 'Another country',
    note: 'Regional price: it follows each country’s price range, from US$%LOW% to US$%HIGH%. Please choose the country you live in.',
    compact: (low) => `Outside Vietnam? Regional price from US$${low}: choose your country`,
  },
  vi: {
    label: 'Bạn thanh toán từ nước nào?',
    other: 'Nước khác',
    note: 'Giá theo khu vực: thay đổi theo mức giá của từng quốc gia, từ US$%LOW% đến US$%HIGH%. Vui lòng chọn nước bạn đang sống.',
    compact: (low) => `Ở ngoài Việt Nam? Giá khu vực từ US$${low}: chọn nước của bạn`,
  },
};

export const PAYPAL_CARD_COPY: Record<Locale, { lead: string; pay: (usd: number) => string; note: string }> = {
  en: {
    lead: 'Outside Vietnam?',
    pay: (usd) => `Pay US$${usd} with PayPal`,
    note: 'You pay on paypal.com to Jurassic Learning (WorldWiseLearning). Your files arrive by Google Drive within 24 hours, at your PayPal email.',
  },
  vi: {
    lead: 'Ở ngoài Việt Nam?',
    pay: (usd) => `Thanh toán US$${usd} qua PayPal`,
    note: 'Bạn thanh toán trên paypal.com cho Jurassic Learning (WorldWiseLearning). Tài liệu được gửi qua Google Drive trong vòng 24 giờ, tới email PayPal của bạn.',
  },
};
