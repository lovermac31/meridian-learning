/**
 * Every price is shown in both Vietnamese dong and US dollars (owner rule, 23 Dec 2026).
 * A US$ price Jay already approved (what PayPal charges) is used as it is. Anything else is converted
 * at the Vietcombank USD selling rate of 23 Dec 2026 and marked "≈". The source figure stays first and unchanged.
 */
import { PRODUCTS } from '../i18n/content/products';
import { HOLIDAY_SETS } from '../config/holidaySets';
import { usdFromVnd } from '../lib/paypal';
import { regionalUsd, hasRegionalPrice } from '../lib/regionalPrice';

export const RATE_VND_PER_USD = 26_250;

type Pair = { vnd: number; usd: number };
const digits = (price: string) => Number(price.replace(/\D/g, ''));

/** Approved price pairs by product id (PayPal amounts), plus the fixed lesson prices. */
export const APPROVED: Record<string, Pair> = Object.fromEntries([
  ...PRODUCTS.filter((p) => p.paypal).map((p) => [p.id, {
    vnd: digits(p.price),
    usd: p.usd ?? (hasRegionalPrice(p.id) ? regionalUsd(p.id) : usdFromVnd(digits(p.price))),
  }]),
  ...HOLIDAY_SETS.map((set) => [set.id, { vnd: set.saleVnd, usd: set.usd }]),
]);

// An amount alone is matched only when every product at that price is sold at the same US$ price.
const BY_VND = new Map<number, number | null>();
for (const p of PRODUCTS) {
  const vnd = digits(p.price);
  const usd = APPROVED[p.id]?.usd ?? null;
  BY_VND.set(vnd, BY_VND.has(vnd) && BY_VND.get(vnd) !== usd ? null : usd);
}
for (const set of HOLIDAY_SETS) BY_VND.set(set.saleVnd, set.usd);
BY_VND.set(800_000, 31); // one-to-one lesson, approved in lib/paygConfig.ts

const NUM = String.raw`\d(?:[\d.,]*\d)?`;
const UNIT = String.raw`(?:k(?![\p{L}])|M(?![\p{L}])|triệu|万)`;
const DONG = String.raw`(?:₫|越南盾（₫）|越南盾|VNĐ(?![\p{L}])|VND(?![\p{L}])|đồng(?=\/))`;
const MONEY = new RegExp([
  // 1: amount [–amount] unit? dong
  `(?<![\\d.,])(?<a>${NUM})(?:\\s?[–-]\\s?(?<a2>${NUM}))?\\s?(?<u>${UNIT})?\\s?${DONG}`,
  // 2: ₫amount / VND amount
  `(?:₫|VND\\s)\\s?(?<b>${NUM})`,
  // 3: US$amount / USD amount
  `(?:US\\$|USD\\s)\\s?(?<c>${NUM})(?:\\s?–\\s?(?:US\\$)?(?<c2>${NUM}))?`,
  // 4: amount USD
  `(?<![\\d.,])(?<d>${NUM})\\s?USD(?![\\p{L}])`,
].join('|'), 'gu');

const SCALE: Record<string, number> = { k: 1e3, M: 1e6, 'triệu': 1e6, '万': 1e4 };
const vndValue = (s: string, unit?: string) =>
  unit ? Number(s.replace(',', '.')) * SCALE[unit] : digits(s);
const usdValue = (s: string) => Number(s.replace(/,(?=\d{3})/g, '').replace(',', '.'));
const group = (n: number, sep: string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);

const DONG_NEAR = /₫|越南盾|VNĐ|VND|đồng/u;
const USD_NEAR = /US\$|USD|~\$/u; // "~$27" is an approved estimate already on the page: add nothing beside it
const VIETNAMESE = /[ăđơưạảấầẩậắằẳặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/iu;

export type Options = { vi?: boolean; productId?: string | null };

/** True when the other currency is already written right beside this figure ("249.000₫ / US$10"). */
const paired = (text: string, start: number, end: number, other: RegExp) =>
  other.test(text.slice(Math.max(0, start - 22), start)) || other.test(text.slice(end, end + 22));

export function addSecondCurrency(text: string, { vi, productId }: Options = {}): string {
  if (!/\d/.test(text) || !(DONG_NEAR.test(text) || USD_NEAR.test(text))) return text;
  const isVi = vi ?? VIETNAMESE.test(text);
  const product = productId ? APPROVED[productId] : undefined;
  const wrap = (value: string) => (text.includes('越南盾') || /[\u4e00-\u9fff]/.test(text)
    ? `（${value}）` : ` (${value.replace(/ /g, '\u00a0')})`);
  return text.replace(MONEY, (match: string, ...rest: unknown[]) => {
    const g = rest[rest.length - 1] as Record<string, string | undefined>;
    const offset = rest[rest.length - 3] as number;
    const end = offset + match.length;
    const dong = g.a ?? g.b;
    if (dong !== undefined) {
      if (paired(text, offset, end, USD_NEAR)) return match;
      const vnd = vndValue(dong, g.u);
      const fixed = product && product.vnd === vnd ? product.usd : BY_VND.get(vnd);
      const usd = (v: number) => group(Math.round(v / RATE_VND_PER_USD), ',');
      if (g.a2) return match + wrap(`≈ US$${usd(vndValue(g.a!, g.u))}–${usd(vndValue(g.a2, g.u))}`);
      return match + wrap(fixed ? `US$${fixed}` : `≈ US$${usd(vnd)}`);
    }
    if (paired(text, offset, end, DONG_NEAR)) return match;
    const sep = isVi ? '.' : ',';
    const usd = usdValue((g.c ?? g.d)!);
    const toVnd = (v: number) => group(Math.round((v * RATE_VND_PER_USD) / 1000) * 1000, sep);
    if (product && product.usd === usd) return match + wrap(`${group(product.vnd, sep)}₫`);
    if (g.c2) return match + wrap(`≈ ${toVnd(usd)}–${toVnd(usdValue(g.c2))}₫`);
    return match + wrap(`≈ ${toVnd(usd)}₫`);
  });
}

/** For finished HTML or text files: script, style and tags' own URLs are left as they are. */
export const addSecondCurrencyToHtml = (html: string, options: Options = {}) => html
  .split(/(<(?:script|style)\b[\s\S]*?<\/(?:script|style)>|\b(?:href|src)="[^"]*")/i)
  .map((part, i) => (i % 2 ? part : part.split(/(<[^>]*>)/).map((s) => addSecondCurrency(s, options)).join('')))
  .join('');
