import { useEffect, useState, type MouseEvent } from 'react';
import { catalogueOffer, offerData, pricingHref, PRICING_LABEL, type CatalogueLang } from '../lib/catalogue';
import { isPriceBarHidden } from '../lib/zaloFloat';
import { isProductPath, type HeaderCta } from '../lib/headerCta';

// REVENUE-P1-20261222: a persistent bar on phones (below 768 px) with the Pricing link and the page's primary action
// (the same button as the header). While it is mounted, <html> carries `has-price-bar`; index.css pads the page and
// lifts the language banner above it. On phones the Zalo button sits inside this bar, at its right end, and the other
// floating launchers stay away, so no floating layer covers a button (blueprint, 27 Dec 2026).
// The bar also leaves while one of the page's own main buttons is on the screen: <html> then carries `price-bar-away`.
// 56 px is the least height, not a fixed one: at 320 px the Vietnamese button needs three lines, and the bar grows with it.
const MAIN_ACTIONS = 'main :is([data-primary-cta], .insights-button-primary, a.bg-sb-amber-deep, button.bg-sb-amber-deep, [data-main-actions] > a:first-child)';

// On a product page the bar carries that product's own button, not the private lesson: the same words, address and click.
const OWN_BUTTON = 'main .product-buy a[data-primary-cta]';
const ownButton = () => document.querySelector<HTMLAnchorElement>(OWN_BUTTON);

export function MobilePriceBar({ lang, cta, pathname }: { lang: CatalogueLang; cta: HeaderCta; pathname: string }) {
  const productPage = isProductPath(pathname);
  // undefined: not read yet (the prerendered bar keeps the place empty); null: this product has no button (paused).
  const [own, setOwn] = useState<{ label: string; href: string } | null>();
  // Read after mount: the prerendered HTML does not know ?checkout=1, so the first render must match it.
  const [hidden, setHidden] = useState(false);
  useEffect(() => { setHidden(isPriceBarHidden(window.location.pathname, window.location.search)); });
  useEffect(() => {
    if (!productPage) return;
    const button = ownButton();
    const label = button?.textContent?.trim();
    setOwn(button && label ? { label, href: button.getAttribute('href') ?? '' } : null);
  }, [productPage, pathname]);
  useEffect(() => {
    if (hidden) return;
    document.documentElement.classList.add('has-price-bar');
    return () => document.documentElement.classList.remove('has-price-bar');
  }, [hidden]);
  useEffect(() => {
    if (hidden || !('IntersectionObserver' in window)) return;
    const page = document.documentElement;
    const seen = new WeakSet<Element>();
    const onScreen = new Set<Element>();
    const sync = () => {
      for (const el of onScreen) if (!el.isConnected) onScreen.delete(el);
      page.classList.toggle('price-bar-away', onScreen.size > 0);
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) (entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target));
      sync();
    }, { rootMargin: '-64px 0px -56px 0px', threshold: 0.5 });
    const scan = () => {
      for (const el of document.querySelectorAll(MAIN_ACTIONS)) if (!seen.has(el)) { seen.add(el); observer.observe(el); }
      sync();
    };
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(scan, 250); };
    scan();
    const mutations = new MutationObserver(later);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      mutations.disconnect();
      page.classList.remove('price-bar-away');
    };
  }, [hidden]);
  if (hidden) return null;
  const product = productPage ? own : null;
  const data = !product && cta.offerId ? offerData(catalogueOffer(cta.offerId), lang) : { 'data-lang': lang };
  // The page's own button is pressed, so its counting and its new tab stay as they are.
  const press = (event: MouseEvent) => {
    const button = ownButton();
    if (!button || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    button.click();
  };
  return (
    <div
      data-mobile-price-bar=""
      className="fixed inset-x-0 bottom-0 z-[90] flex min-h-[calc(3.5rem+env(safe-area-inset-bottom))] items-end gap-2 border-t border-sb-border bg-sb-cream/95 pl-3 pr-[4.25rem] pt-1.5 pb-[calc(0.3125rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
    >
      <a
        href={pricingHref(lang)}
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-sb-border bg-white px-4 text-sm font-bold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
        data-lang={lang}
      >
        {PRICING_LABEL[lang]}
      </a>
      <a
        href={product ? product.href : cta.href}
        {...data}
        data-bar-product={productPage ? '' : undefined}
        onClick={product ? press : undefined}
        className={`${productPage && product === undefined ? 'invisible ' : ''}inline-flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-full bg-sb-amber-deep px-3 text-center text-sm font-bold leading-tight text-balance text-white shadow-warm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest`}
      >
        {product ? product.label : cta.label}
      </a>
    </div>
  );
}
