/**
 * conversionEvents.ts: GA4 / Vercel events for the money path (4 Nov 2026).
 *
 * The Story Club reserve button, the Zalo links and the product "Buy" buttons fired no analytics event, so GA4 showed 0 key
 * events. One delegated click listener classifies those links and sends `reserve_click`, `zalo_click` or `buy_click`
 * (no personal data: only the page path, the link's utm_content and the product id). Consent still applies (see track()).
 */
import { trackConversion } from './analytics';

export type ConversionEvent = { name: 'reserve_click' | 'zalo_click' | 'buy_click' | 'priced_click' | 'form_open'; params: Record<string, string> };

/** Pure: decide which conversion event (if any) a clicked link represents. */
export function classifyConversionLink(href: string | null, data: { buyNow?: string; cta?: string } = {}, page = ''): ConversionEvent | null {
  if (!href) return null;
  let path = href;
  let content = '';
  try {
    const url = new URL(href, 'https://jurassiclearning.com');
    path = url.pathname;
    content = url.searchParams.get('utm_content') ?? '';
  } catch { /* A malformed href is simply not a conversion link. */ }
  if (/(^|\/)go\/zalo\/?$/.test(path)) return { name: 'zalo_click', params: { page, link_content: content } };
  if (/\/story-club\/reserve\/?$/.test(path)) return { name: 'reserve_click', params: { page, link_content: content } };
  if (data.buyNow) return { name: 'buy_click', params: { page, product_id: data.buyNow } };
  return null;
}

/** REVENUE-P1 funnel: source is a slug only (utm_source, else referrer host, else direct). */
export function trafficSource(search: string, referrer: string, host: string): string {
  const slug = (v: string) => v.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  const utm = slug(new URLSearchParams(search).get('utm_source') ?? '');
  if (utm) return utm;
  try { const ref = new URL(referrer).hostname; if (ref && ref !== host) return slug(ref) || 'direct'; return ref ? 'internal' : 'direct'; } catch { return 'direct'; }
}

/** Pure: priced_click payload for a link carrying data-offer-id (catalogue.ts offerData), else null. */
export function pricedClick(offerId: string | null, lang: string | null, source: string): ConversionEvent | null {
  if (!offerId) return null;
  return { name: 'priced_click', params: { offer_id: offerId, lang: lang === 'vi' ? 'vi' : 'en', source } };
}

/** Pure: form_open when the visitor lands on or jumps to the #book booking section. */
export function formOpen(hash: string, lang: string, source: string): ConversionEvent | null {
  if (hash !== '#book') return null;
  return { name: 'form_open', params: { offer_id: 'book-section', lang: lang === 'vi' ? 'vi' : 'en', source } };
}

let installed = false;

/** Install once; returns a cleanup function. */
export function installConversionEvents(): () => void {
  if (installed || typeof document === 'undefined') return () => {};
  installed = true;
  const onClick = (event: MouseEvent) => {
    try {
      const link = (event.target as HTMLElement | null)?.closest?.('a');
      if (!link) return;
      // The phone bar presses the page's own button, and that press is the one to count. With a key held it is a plain link.
      if (link.hasAttribute('data-bar-product') && !link.hasAttribute('data-offer-id') && !event.metaKey && !event.ctrlKey && !event.shiftKey) return;
      const result = classifyConversionLink(link.getAttribute('href'), { buyNow: link.getAttribute('data-buy-now') ?? undefined, cta: link.getAttribute('data-cta') ?? undefined }, window.location.pathname);
      if (result) trackConversion(result.name, result.params);
      const priced = pricedClick(link.getAttribute('data-offer-id'), link.getAttribute('data-lang'), source());
      if (priced) trackConversion(priced.name, priced.params);
    } catch { /* Measurement must never block navigation. */ }
  };
  const source = () => trafficSource(window.location.search, document.referrer, window.location.hostname);
  let opened = false; // once per page view
  const onHash = () => {
    try {
      const open = opened ? null : formOpen(window.location.hash, document.documentElement.lang, source());
      if (open) { opened = true; trackConversion(open.name, open.params); }
    } catch { /* Measurement must never block navigation. */ }
  };
  document.addEventListener('click', onClick, true);
  window.addEventListener('hashchange', onHash);
  onHash();
  return () => { document.removeEventListener('click', onClick, true); window.removeEventListener('hashchange', onHash); installed = false; };
}
