import type { Locale } from '../i18n/locales';

/** Prices are stored as '800.000₫'. English pages show 800,000₫, Vietnamese pages keep 800.000₫ (Raquel, 23 Dec 2026). */
export const shownPrice = (price: string, locale: Locale) =>
  locale === 'en' ? price.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1,') : price;
