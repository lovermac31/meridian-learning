import { useEffect, useState } from 'react';
import { catalogueOffer, offerData, pricingHref, PRICING_LABEL, type CatalogueLang } from '../lib/catalogue';
import { isPriceBarHidden } from '../lib/zaloFloat';
import type { HeaderCta } from '../lib/headerCta';

// REVENUE-P1-20261222: a persistent bar on phones (below 768 px) with the Pricing link and the page's primary action
// (the same button as the header). While it is mounted, <html> carries `has-price-bar`; index.css pads the page and
// lifts the chat launcher, contact panel and language banner above it, and ZaloFloat measures it as an obstacle.
export function MobilePriceBar({ lang, cta }: { lang: CatalogueLang; cta: HeaderCta }) {
  // Read after mount: the prerendered HTML does not know ?checkout=1, so the first render must match it.
  const [hidden, setHidden] = useState(false);
  useEffect(() => { setHidden(isPriceBarHidden(window.location.pathname, window.location.search)); });
  useEffect(() => {
    if (hidden) return;
    document.documentElement.classList.add('has-price-bar');
    return () => document.documentElement.classList.remove('has-price-bar');
  }, [hidden]);
  if (hidden) return null;
  const data = cta.offerId ? offerData(catalogueOffer(cta.offerId), lang) : { 'data-lang': lang };
  return (
    <div
      data-mobile-price-bar=""
      className="fixed inset-x-0 bottom-0 z-[90] flex h-[calc(3.5rem+env(safe-area-inset-bottom))] items-start gap-2 border-t border-sb-border bg-sb-cream/95 px-3 pt-1.5 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <a
        href={pricingHref(lang)}
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-sb-border bg-white px-4 text-sm font-bold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
        data-lang={lang}
      >
        {PRICING_LABEL[lang]}
      </a>
      <a
        href={cta.href}
        {...data}
        className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-full bg-sb-amber-deep px-3 text-center text-sm font-bold leading-tight text-white shadow-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest"
      >
        {cta.label}
      </a>
    </div>
  );
}
