import type { Locale } from '../i18n/locales';

/**
 * Prices are stored as '800.000₫'. English pages show 800,000₫, Vietnamese pages keep 800.000₫ (Raquel, 23 Dec 2026).
 * Something that costs nothing says so in words, not "0₫ (≈ US$0)"; structured data keeps the figure (review finding 4).
 */
export const shownPrice = (price: string, locale: Locale) => {
  if (/^0\s?₫$/.test(price)) return locale === 'vi' ? 'Miễn phí' : 'Free';
  return locale === 'en' ? price.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1,') : price;
};
