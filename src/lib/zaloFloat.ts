/**
 * Floating Zalo button — shared constants, copy and the two pure decisions
 * (direct-open breakpoint, hidden routes) so node:test can cover them without a DOM.
 * The component lives in src/components/ZaloFloat.tsx; the styles in src/styles/zalo-float.css.
 */
import type { Locale } from '../i18n/locales';

/** Both taps go through the tracked redirect (api/go/zalo.ts logs a zalo_click row); the master counts this utm_content. */
export const ZALO_FLOAT_UTM = { source: 'float', content: 'zalo-float' } as const;

/**
 * What the QR encodes (master, 1 Nov 2026): the tracked redirect, not zalo.me directly, so a phone camera scan is
 * logged as a zalo_click with utm_content=zalo-float-qr before api/go/zalo.ts forwards it to Zalo. Absolute URL,
 * because a camera app has no origin to resolve against. Regenerate the SVG with `npm run qr:zalo` after changing it.
 */
export const ZALO_QR_TARGET = 'https://jurassiclearning.com/go/zalo?utm_source=float&utm_content=zalo-float-qr';
export const ZALO_QR_IMAGE = '/images/zalo-qr.svg';
export const ZALO_DISPLAY_NUMBER = '0396 085 076';

/** Below this width the tap opens Zalo directly: a phone cannot scan its own screen. */
export const ZALO_FLOAT_DIRECT_MAX_WIDTH = 768;

export function zaloFloatHref(locale: Locale) {
  return `/go/zalo?utm_source=${ZALO_FLOAT_UTM.source}&utm_content=${ZALO_FLOAT_UTM.content}&locale=${locale}`;
}

/** Mobile (< 768 px) or any touch device opens Zalo directly; desktop shows the QR card. */
export function opensZaloDirectly({ viewportWidth, coarsePointer }: { viewportWidth: number; coarsePointer: boolean }) {
  return viewportWidth < ZALO_FLOAT_DIRECT_MAX_WIDTH || coarsePointer;
}

const stripLocale = (pathname: string) => pathname.replace(/^\/(en|vi)(?=\/|$)/, '') || '/';

/**
 * Routes where the float stays off: checkout pay steps, where it would cover the VietQR
 * (/story-club/reserve, /live-speaking-check, /mock-report-pass, and /products/<id>?checkout=1, which
 * render the same pay step and carry their own Zalo link), and the
 * private portals (/internal/*, /external/*). The site has no /admin route.
 */
export function isZaloFloatHidden(pathname: string, search = '') {
  const path = stripLocale(pathname);
  // The Business English checkout shows the VietQR and has its own "Open Zalo" action beside the message to send.
  if (path === '/business-english/checkout') return true;
  if (path === '/story-club/reserve' || path === '/live-speaking-check' || path === '/mock-report-pass') return true;
  if (path.startsWith('/products/') && new URLSearchParams(search).get('checkout') === '1') return true;
  // The unlisted school demo request page is for schools outside Vietnam: one form, no Vietnamese chat button.
  if (path === '/schools/demo-request') return true;
  // The buyer's download page (opened from the receipt email) shows the files and the support address only.
  if (path === '/my-order') return true;
  if (path === '/internal' || path.startsWith('/internal/')) return true;
  if (path === '/external' || path.startsWith('/external/')) return true;
  return false;
}

/**
 * Pay steps where the phone price bar stays off, so the only fixed button is not a different product (dry run F5, 22 Dec 2026).
 * Business English keeps the bar: there it carries that page's own "Pay by QR" button.
 */
export function isPriceBarHidden(pathname: string, search = '') {
  const path = stripLocale(pathname).replace(/\/$/, '');
  if (path === '/story-club/reserve' || path === '/live-speaking-check' || path === '/mock-report-pass') return true;
  return new URLSearchParams(search).get('checkout') === '1' && !path.startsWith('/business-english');
}

export const zaloFloatCopy = {
  en: {
    pill: 'Chat on Zalo',
    launcher: 'Chat on Zalo with Mr. Jay',
    title: 'Zalo · Mr. Jay',
    scan: 'Scan to message Mr. Jay on Zalo',
    open: 'Open Zalo',
    close: 'Close',
    qrAlt: 'Zalo QR code for Mr. Jay, 0396 085 076',
  },
  vi: {
    pill: 'Nhắn Zalo',
    launcher: 'Nhắn Zalo cho Mr. Jay',
    title: 'Zalo · Mr. Jay',
    scan: 'Quét để nhắn Zalo cho Mr. Jay',
    open: 'Mở Zalo',
    close: 'Đóng',
    qrAlt: 'Mã QR Zalo của Mr. Jay, 0396 085 076',
  },
} as const satisfies Record<Locale, Record<string, string>>;
