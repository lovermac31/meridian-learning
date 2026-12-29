/**
 * ShopCard.tsx: one product in the shop's grid (28 Dec 2026).
 *
 * Cover, sample, name, age guide and level, price, one button. The name comes first for a screen reader and stands
 * under the cover on the screen. The cover stands on a shelf and the shelf's edge opens the sample, so the sample
 * stays above the price (Jay's rule). The product's name is the one link to its page and
 * covers the card; the sample and the main button lie above it, so no link holds another. The long details, the
 * other ways to pay, the licence and the delivery line are on the product's own page.
 */
import { BookOpen } from 'lucide-react';
import type { Locale } from '../../i18n/locales';
import { getLocalizedHref } from '../../i18n/localizedHref';
import { glue } from '../../i18n/glue';
import { PAUSED_COPY, PRODUCT_FORMER_IDS, pausedWaitlistHref, productSampleAnchor, type ProductCard } from '../../i18n/content/products';
import { productPath } from '../../i18n/content/productSeo';
import { buyCta, paidOffer, paymentHref } from '../../config/payment';
import { getPortalBuyUrl, isPortalBuyEnabled } from '../../config/portalBuy';
import { isPhonicsPaused } from '../../lib/productsSource';
import { shopFacts, shopPicture, unitParts, type ShopStatus } from '../../lib/shopCatalogue';
import { shownPrice } from '../../lib/shownPrice';
import { recordClientEvent } from '../../lib/tracker';
import { bookBinding, coverAlt, productHref, type SampleCopy } from './shared';
import { SHOP_COPY, ageLine, levelLine } from './shopCopy';

/** The words of the paid order button without its price ("Buy now · 290,000₫" → "Buy now"): the card shows the price itself. */
export const buyWord = (id: string, locale: Locale) => buyCta(id, locale).split(' · ')[0];

/**
 * The card's one button. A product that is simply for sale goes to its order page. Anything uncertain (a waiting list,
 * a lesson to arrange, an order by message) says "View details" and never "Buy".
 */
function MainButton({ card, locale, status, source }: { card: ProductCard; locale: Locale; status: ShopStatus; source: string | null }) {
  if (status === 'paused') {
    return <a className="shop-button-outline" href={pausedWaitlistHref(card.id)} target="_blank" rel="noopener noreferrer nofollow" data-paused-waitlist={card.id}>{PAUSED_COPY[locale].cta}</a>;
  }
  if (isPortalBuyEnabled(card.id)) {
    return (
      <a
        className="shop-button portal-buy-btn"
        href={getPortalBuyUrl(card.id, locale)}
        data-portal-buy={card.id}
        data-cta={`portal-buy-${card.id}`}
        onClick={() => { if (!isPhonicsPaused(card.id)) recordClientEvent({ event: 'checkout_start', product_id: card.id, utm_source: source ?? undefined }); }}
      >
        {locale === 'vi' ? 'Mua ngay' : 'Buy'}
      </a>
    );
  }
  if (status === 'sale' && paidOffer(card.id)) {
    const word = buyWord(card.id, locale);
    return <a className="shop-button" href={paymentHref(card.id, locale)} aria-label={`${word}: ${card.title}`} data-buy-now={card.id} data-cta={`product-${card.id}`}>{word}</a>;
  }
  const details = SHOP_COPY[locale].viewDetails;
  const href = card.href === 'zalo' ? getLocalizedHref(productPath(card.id), locale) : productHref(card.href, locale);
  return <a className="shop-button-outline" href={href} aria-label={`${details}: ${card.title}`} data-cta={`product-${card.id}`}>{details}</a>;
}

export function ShopCard({ card, locale, sample, source, onOpenSample, eager = false, more = false, anchors = [] }: {
  card: ProductCard;
  locale: Locale;
  sample: SampleCopy;
  source: string | null;
  onOpenSample: (card: ProductCard) => void;
  /** The first row's pictures load at once; the others when they come near. */
  eager?: boolean;
  /** Shown after "Show all". It is in the page from the start, for search engines and links. */
  more?: boolean;
  /** Old addresses that lead to this card, such as #story-workbooks on the first story book. */
  anchors?: readonly string[];
}) {
  const facts = shopFacts(card.id);
  const picture = shopPicture(card);
  const { basis, format } = unitParts(card.unit);
  const age = ageLine(facts, locale);
  const about = [levelLine(facts, locale), format].filter(Boolean).join(' · ');
  const badge = SHOP_COPY[locale].status[facts.status];
  return (
    <li className="product-row shop-card scroll-mt-24" id={card.id} data-more={more ? '' : undefined}>
      {[...(PRODUCT_FORMER_IDS[card.id] ?? []), ...anchors].map((id) => <span key={id} id={id} className="shop-anchor scroll-mt-24" aria-hidden="true" />)}
      <h3 className="shop-card-title"><a href={getLocalizedHref(productPath(card.id), locale)} data-product-page={card.id}>{glue(card.title)}</a></h3>
      <div className="shop-shelf">
        <div className={`shop-picture shop-picture-${picture?.kind ?? 'none'}`}>
          {picture ? (
            <img
              src={picture.src}
              srcSet={picture.srcSet}
              // A cover takes this width where its box has room, so it is the width that fills the shelf in 4, 3, 2 and 1 columns.
              sizes={picture.kind === 'cover' ? '(min-width: 1180px) 236px, (min-width: 900px) 27vw, (min-width: 340px) 42vw, 48vw' : '(min-width: 900px) 340px, (min-width: 600px) 420px, 60vw'}
              alt={coverAlt(sample, card.title)}
              width={picture.width}
              height={picture.height}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              data-product-image={card.id}
              {...bookBinding(card.id, picture)}
            />
          ) : null}
        </div>
        <div id={productSampleAnchor(card.id)} className="shop-shelf-edge scroll-mt-24" data-sample={card.sample ? card.id : undefined}>
          {card.sample ? (
            <button
              type="button"
              aria-label={`${sample.heading}: ${card.title}`}
              onClick={() => { onOpenSample(card); recordClientEvent({ event: 'sample_open', product_id: card.id }); }}
              data-sample-open={card.id}
            >
              <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{sample.heading}</span>
            </button>
          ) : null}
        </div>
      </div>
      {badge ? <p className="shop-badge" data-status={facts.status}>{badge}</p> : null}
      <p className="shop-card-facts">
        {age ? <span data-age-guide={card.id}>{age}</span> : null}{age && about ? ' ' : null}
        {about ? <span data-card-facts={card.id}>{about}</span> : null}
        {/* "Starters" is also the name of an official exam: the card says at once that this is practice. */}
        {card.id.startsWith('starters-practice') ? <span className="mt-1 block" data-card-practice>{SHOP_COPY[locale].practiceOnly}</span> : null}
      </p>
      <p className="shop-card-price"><span data-price={card.id}>{shownPrice(card.price, locale)}</span>{basis ? <span className="shop-card-basis"> {basis}</span> : null}</p>
      <div className="shop-card-action"><MainButton card={card} locale={locale} status={facts.status} source={source} /></div>
    </li>
  );
}
