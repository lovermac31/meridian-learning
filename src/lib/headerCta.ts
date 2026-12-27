import marketPricing from '../content/marketPricing.json';
import { movedHref } from '../config/movedToJurassicielts';
import { getLocalizedHref } from '../i18n/localizedHref';
import type { Locale } from '../i18n/locales';
import { isInternationalMarketPath } from './seoPageMeta';
import { NO_PAYPAL_MARKETS } from './marketCheckout';
import { PRIVATE_LESSON_CTA, PRIVATE_LESSONS_PATH, privateLessonHref } from '../config/privateLessons';
import { catalogueLang, catalogueOffer, offerHref, offerPrice } from './catalogue';

/** Jay's order (REVENUE-P1, 22 Dec): header and mobile bar read "Baseline 690,000₫" (VI 690.000₫) in every locale. */
const baselineLabel = (offer: ReturnType<typeof catalogueOffer>, lang: ReturnType<typeof catalogueLang>) => `Baseline ${offerPrice(offer, lang)}`;

// The header button is the page's own next step (website assessment, 27 Oct 2026, fix 2): parent pages offer the free
// sample pack; IELTS pages go to the Live Speaking Baseline booking page itself; country pages book it in US$ through
// the AI Speaking checkout (?market= makes it show and charge that country's price, as the page's PayPal options do).
// IELTS migration P10: the booking page lives on jurassicielts.com, so every Baseline link goes straight there (movedHref), never through a redirect.
export const SAMPLE_PACK_ANCHOR = 'free-sample-pack';

/** Header Baseline links carry the migration tag so JurassicIELTS can see where the visit came from. */
const tagged = (href: string) => `${href}${href.includes('?') ? '&' : '?'}utm_source=jurassiclearning&utm_medium=header&utm_campaign=ielts-move`;

export type HeaderCta = { kind: 'sample' | 'baseline' | 'business' | 'lesson'; label: string; mobileLabel: string; href: string; offerId?: string };

type CtaCopy = { cta: string; ctaMobile: string; ctaHref: string; sampleCta: string };

const marketOf = (pathname: string) => {
  const slug = pathname.split('/').filter(Boolean).at(-1);
  const market = slug === 'brasil' ? 'brazil' : slug;
  return market && market in marketPricing.markets ? (market as keyof typeof marketPricing.markets) : undefined;
};

export function marketBaselineUsd(market: keyof typeof marketPricing.markets) {
  return marketPricing.tiers[String(marketPricing.markets[market]) as keyof typeof marketPricing.tiers].baseline_usd;
}

const stripLocale = (pathname: string) => pathname.replace(/^\/vi(?=\/|$)/, '') || '/';

export function isIeltsPath(pathname: string) {
  const path = stripLocale(pathname);
  return isInternationalMarketPath(pathname) || /ielts/.test(path) || /^\/(?:insights|tools|cong-cu)(?:\/|$)/.test(path);
}

// The free sample pack form sits on the home page and at the end of /products: those pages link to it in place.
export function samplePackHref(pathname: string, locale: Locale) {
  const path = stripLocale(pathname);
  return path === '/' || path === '/products' ? `#${SAMPLE_PACK_ANCHOR}` : `${getLocalizedHref('/', locale)}#${SAMPLE_PACK_ANCHOR}`;
}

export function headerCta(pathname: string, locale: Locale, copy: CtaCopy): HeaderCta {
  if (stripLocale(pathname).replace(/\/$/, '') === '/business-english/checkout') {
    const label = locale === 'vi' ? 'Thanh toán bằng QR' : 'Pay by QR';
    return { kind: 'business', label, mobileLabel: label, href: '#co-3' };
  }
  if (stripLocale(pathname).replace(/\/$/, '') === '/business-english') {
    const label = locale === 'vi' ? 'Hỏi về lớp học' : 'Ask about lessons';
    return { kind: 'business', label, mobileLabel: label, href: '#be-contact' };
  }
  if (isInternationalMarketPath(pathname)) {
    const market = marketOf(pathname);
    if (market) {
      const usd = `US$${marketBaselineUsd(market)}`;
      // No PayPal route for Pakistan and Bangladesh: the button is the same email request as the rest of the page.
      if (NO_PAYPAL_MARKETS.has(market)) {
        const where = market[0].toUpperCase() + market.slice(1);
        return { kind: 'baseline', label: `Request Baseline · ${usd}`, mobileLabel: `Baseline · ${usd}`, href: `mailto:info@jurassiclearning.com?subject=${encodeURIComponent(`Speaking Baseline request - ${where} (${usd})`)}` };
      }
      return { kind: 'baseline', label: `Book Baseline · ${usd}`, mobileLabel: `Baseline · ${usd}`, href: movedHref(tagged(`${copy.ctaHref}?market=${market}`)) };
    }
    return { kind: 'baseline', label: 'Book Baseline', mobileLabel: 'Baseline', href: movedHref(tagged(copy.ctaHref)) };
  }
  const lang = catalogueLang(locale);
  if (isIeltsPath(pathname)) {
    const adult = catalogueOffer('baseline-adult');
    // The migration tag stays on IELTS pages (existing attribution), placed before the #book anchor.
    const [base, hash = ''] = offerHref(adult, lang).split('#');
    return { kind: 'baseline', label: baselineLabel(adult, lang), mobileLabel: baselineLabel(adult, lang), href: `${tagged(base)}${hash ? `#${hash}` : ''}`, offerId: adult.offer_id };
  }
  // ADR-20261223-FAMILY-SITE (Jay, 23 Dec 2026): on every family page the button is the one-to-one lesson. It opens the
  // lesson page; on that page itself it goes straight to payment and the calendar.
  const lesson = catalogueOffer('lesson-single-family');
  const onLessonPage = stripLocale(pathname).replace(/\/$/, '') === PRIVATE_LESSONS_PATH;
  return { kind: 'lesson', ...PRIVATE_LESSON_CTA[lang], href: onLessonPage ? offerHref(lesson, lang) : privateLessonHref(lang), offerId: lesson.offer_id };
}
