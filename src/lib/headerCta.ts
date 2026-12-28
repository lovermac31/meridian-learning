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

export type HeaderCta = { kind: 'sample' | 'baseline' | 'business' | 'lesson' | 'teacher' | 'school'; label: string; mobileLabel: string; href: string; offerId?: string };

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

/** One product's own page. Its buy button leads there: the header button stays quiet and the phone bar carries the product's button. */
export function isProductPath(pathname: string) {
  return /^\/products\/[^/]+\/?$/.test(stripLocale(pathname));
}

/**
 * Pages written for teachers, schools and centres. They are not family pages, so a child's lesson is not their next step.
 * The Thinking Cycle pages explain how to teach each step; the posters and task cards for it are in the teacher packs.
 */
export function isTeacherPath(pathname: string) {
  return /^\/(?:teacher-standards|thinking-cycle\/|centres|schools|products\/(?:teacher-|centre-licence|ielts-writing-teacher-pack))/.test(stripLocale(pathname));
}

/**
 * Pages written for school leaders and companies: their next step is a conversation, the same one the pages themselves offer.
 * The level comparison, the five syllabus pages and the list of framework and method pages are read by schools too; a level's
 * own page stays a family page.
 */
export function isSchoolPath(pathname: string) {
  return /^\/(?:audit-sprint|cefr-alignment|companies|discovery|framework|get-started|knowledge|methodology|pilot-programme|series\/compare|series\/[^/]+\/syllabus|worldwise)(?:\/|$)/.test(stripLocale(pathname));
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
  if (stripLocale(pathname).replace(/\/$/, '') === '/companies') {
    // Companies ask where the lesson formats and the fees stand. Kind 'school': on phones the bottom bar carries the button.
    const label = locale === 'vi' ? 'Hỏi về lớp học' : 'Ask about lessons';
    return { kind: 'school', label, mobileLabel: label, href: `${getLocalizedHref('/business-english', locale)}#be-contact` };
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
  if (isTeacherPath(pathname)) {
    const label = lang === 'vi' ? 'Tài liệu giáo viên' : 'Teacher packs';
    return { kind: 'teacher', label, mobileLabel: label, href: getLocalizedHref('/products?for=teachers', locale) };
  }
  if (isSchoolPath(pathname)) {
    const label = lang === 'vi' ? 'Đặt lịch Tư vấn' : 'Book a Discovery Call';
    // The discovery page explains the call, in English only; on that page, and in Vietnamese, the button starts the call.
    const call = '/go/zalo?utm_source=discovery&utm_content=book-call';
    if (lang === 'vi') return { kind: 'school', label, mobileLabel: label, href: `${call}&locale=vi` };
    // Only a button that opens Zalo says so; everywhere else the button opens the page that explains the call.
    if (/^\/discovery\/?$/.test(stripLocale(pathname))) return { kind: 'school', label: 'Book a call on Zalo', mobileLabel: 'Book a call on Zalo', href: call };
    return { kind: 'school', label, mobileLabel: label, href: getLocalizedHref('/discovery', locale) };
  }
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
