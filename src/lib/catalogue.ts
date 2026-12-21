/**
 * Price catalogue (REVENUE-P1-20261222): src/data/catalogue.json is the one list of priced offers that the header CTA,
 * the pricing dropdown, the mobile bar, the /pricing page and the family Baseline CTAs read. Only `live` offers are shown;
 * `on_hold` offers (Story Club, the AI Speaking report, the Live Speaking Check) stay in the file and are never displayed.
 * Priced links carry data-offer-id and data-lang (no tracker code is attached to them here).
 */
import catalogue from '../data/catalogue.json';

export type CatalogueLang = 'en' | 'vi';
export type CatalogueAudience = 'adult' | 'parent-managed' | 'institution';
type Text = { en: string; vi: string };
export type CatalogueOffer = {
  offer_id: string;
  name: Text;
  cta?: Text;
  short_cta?: Text;
  detail?: Text;
  price_vnd: number;
  price_unit?: Text;
  audience: CatalogueAudience;
  destination: Text;
  status: 'live' | 'on_hold';
  hold_reason?: string;
};

export const CATALOGUE_OFFERS = catalogue.offers as CatalogueOffer[];
export const PARENT_PATH: Text = catalogue.parent_path;

export const catalogueLang = (locale: string): CatalogueLang => (locale === 'vi' ? 'vi' : 'en');

/** 690000 → "690,000₫" (EN) or "690.000₫" (VI). */
export const formatVnd = (amount: number, lang: CatalogueLang) =>
  `${new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US').format(amount)}₫`;

export const liveOffers = (audience?: CatalogueAudience) =>
  CATALOGUE_OFFERS.filter((offer) => offer.status === 'live' && (!audience || offer.audience === audience));

export function catalogueOffer(id: string): CatalogueOffer {
  const offer = CATALOGUE_OFFERS.find((candidate) => candidate.offer_id === id);
  if (!offer) throw new Error(`catalogue: unknown offer ${id}`);
  return offer;
}

/** Shown under every price on /pricing and in the Pricing menu: the price is where it starts. */
export const STARTING_AT: Record<CatalogueLang, string> = { en: 'Starting at', vi: 'Giá khởi điểm' };
export const offerPrice = (offer: CatalogueOffer, lang: CatalogueLang) => formatVnd(offer.price_vnd, lang);
export const offerHref = (offer: CatalogueOffer, lang: CatalogueLang) => offer.destination[lang];
/** "Book your child's assessment · 690,000₫": the label never carries a price of its own. */
export const offerCta = (offer: CatalogueOffer, lang: CatalogueLang, short = false) =>
  `${(short ? offer.short_cta ?? offer.cta : offer.cta)?.[lang] ?? offer.name[lang]} · ${offerPrice(offer, lang)}`;

/** The attributes every priced link carries. */
export const offerData = (offer: CatalogueOffer, lang: CatalogueLang) => ({ 'data-offer-id': offer.offer_id, 'data-lang': lang });

export const PRICING_LABEL: Text = { en: 'Pricing', vi: 'Bảng giá' };
export const PRICING_PATH = '/pricing';
export const pricingHref = (lang: CatalogueLang) => (lang === 'vi' ? '/vi/pricing' : PRICING_PATH);
