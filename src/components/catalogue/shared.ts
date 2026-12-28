/**
 * Small helpers the catalogue, the cards and the product page all use. They were in ProductsPage.tsx, which still
 * exports them; they live here so the new parts of the shop do not have to import the whole page.
 */
import { useEffect, useState } from 'react';
import type { Locale } from '../../i18n/locales';
import { getLocalizedHref } from '../../i18n/localizedHref';
import { PRODUCTS_UTM, PRODUCTS_ZALO } from '../../i18n/content/products';
import { BASELINE_PATH, baselineHref } from '../../lib/baselineLink';
import { readVisitorSource } from '../../lib/productsSource';
import { shopFacts, type ShopPicture } from '../../lib/shopCatalogue';

/** The visit's utm_source, read after hydration so the prerendered page and the first client render match. */
export function useVisitorSource(): string | null {
  const [source, setSource] = useState<string | null>(null);
  useEffect(() => {
    let storage: Storage | null = null;
    try {
      storage = window.sessionStorage;
    } catch {
      storage = null;
    }
    setSource(readVisitorSource(window.location.search, storage));
  }, []);
  return source;
}

/** The page's own language version of an internal path, tagged utm_source=products (query before any #anchor). */
export function productHref(href: string, locale: Locale): string {
  if (href === 'zalo') return PRODUCTS_ZALO;
  // REVENUE-P1-20261222: the Baseline card books straight into its booking section (#book), in the page language.
  const [base, hash] = (href === BASELINE_PATH ? baselineHref(locale) : getLocalizedHref(href, locale)).split('#');
  return `${base}${base.includes('?') ? '&' : '?'}${PRODUCTS_UTM}${hash ? `#${hash}` : ''}`;
}

export type SampleCopy = { heading: string; note: string; open: string; cover: string; page: string };

/** Short factual alt text for a product cover or a sample page (templates live in the product copy, one per language). */
export const coverAlt = (copy: SampleCopy, title: string) => copy.cover.replace('{title}', title);
export const samplePageAlt = (copy: SampleCopy, title: string, n: number) => copy.page.replace('{title}', title).replace('{n}', String(n));

/**
 * A printed book of one level is bound in the cloth of that level, so the level is seen before it is read: the class and
 * the level for its picture (.book-bound in book-cover.css). The cloth is drawn beside the cover; the picture stays as it is.
 */
export function bookBinding(id: string, picture: ShopPicture | null) {
  const { anyLevel, levels } = shopFacts(id);
  return picture?.kind === 'cover' && !anyLevel && levels.length === 1 ? { className: 'book-bound', 'data-level': levels[0] } : undefined;
}

/** The first sentence; titles such as Mr. Jay and decimals are not sentence endings. */
export function firstSentence(text: string): string {
  for (const { index = 0 } of text.matchAll(/[.!?](?=\s+\S)/g)) {
    if (!/\b(?:Mr|Ms|Dr)$/.test(text.slice(0, index))) return text.slice(0, index + 1);
  }
  return text;
}
