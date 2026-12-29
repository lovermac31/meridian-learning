import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  liveOffers,
  offerData,
  offerHref,
  offerPrice,
  STARTING_AT,
  pricingHref,
  PRICING_LABEL,
  type CatalogueLang,
  type CatalogueOffer,
} from '../lib/catalogue';

// REVENUE-P1-20261222: the header Pricing item. A button opens a short list of the live offers from
// src/data/catalogue.json (name, price, one direct link each), grouped parent-managed / adult; on-hold
// offers are never listed. Escape, a click outside and leaving it with the Tab key close it.
const GROUPS: { audience: 'parent-managed' | 'adult'; title: Record<CatalogueLang, string> }[] = [
  { audience: 'parent-managed', title: { en: 'For parents', vi: 'Cho phụ huynh' } },
  { audience: 'adult', title: { en: 'For learners', vi: 'Cho người học' } },
];

export const PRICING_GROUPS = GROUPS;

const ALL_PRICES: Record<CatalogueLang, string> = { en: 'See all prices', vi: 'Xem toàn bộ bảng giá' };

function OfferRow({ offer, lang, onPick }: { offer: CatalogueOffer; lang: CatalogueLang; onPick: () => void }) {
  return (
    <a
      href={offerHref(offer, lang)}
      onClick={onPick}
      {...offerData(offer, lang)}
      className="flex items-baseline justify-between gap-4 rounded-xl px-3 py-2 text-sm text-sb-forest hover:bg-sb-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
    >
      <span className="font-semibold">{offer.name[lang]}</span>
      <span className="flex flex-col items-end whitespace-nowrap">
        <span className="text-xs font-semibold text-sb-ink" data-starting-at="">{STARTING_AT[lang]}</span>
        <span className="font-bold text-sb-amber-deep">{offerPrice(offer, lang)}</span>
      </span>
    </a>
  );
}

export function PricingMenu({ lang, className = '' }: { lang: CatalogueLang; className?: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    // A press or the keyboard focus anywhere else closes the list, so it never lies over the link you are on.
    const onElsewhere = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onElsewhere);
    document.addEventListener('focusin', onElsewhere);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onElsewhere);
      document.removeEventListener('focusin', onElsewhere);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative ${className}`} data-pricing-menu="">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-[0.95rem] font-semibold text-sb-forest transition hover:text-sb-amber-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream"
        data-testid="header-pricing-button"
      >
        {PRICING_LABEL[lang]}
        <ChevronDown aria-hidden="true" className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open ? (
        <div
          id={panelId}
          className="absolute right-0 top-full z-[60] mt-2 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-sb-border bg-white p-3 shadow-warm"
        >
          {GROUPS.map(({ audience, title }) => {
            const offers = liveOffers(audience);
            if (!offers.length) return null;
            return (
              <div key={audience} className="mb-2">
                {audience === 'adult' ? (
                  <a href={lang === 'vi' ? '/vi/business-english' : '/business-english'} onClick={() => setOpen(false)} data-pricing-heading="adult" className="flex min-h-11 items-center rounded-lg px-3 text-sm font-bold text-sb-forest underline underline-offset-4 hover:bg-sb-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber">{title[lang]}</a>
                ) : (
                  <p className="px-3 pb-1 pt-1 text-sm font-bold text-sb-ink">{title[lang]}</p>
                )}
                {audience === 'adult' && <a href={lang === 'vi' ? '/vi/business-english' : '/business-english'} onClick={() => setOpen(false)} className="block rounded-xl bg-sb-sage px-3 py-3 text-sm font-bold text-sb-forest underline">{lang === 'vi' ? 'Tiếng Anh cho công việc · Từ cơ bản đến nâng cao' : 'Business English · Beginner to advanced'} →</a>}
                {offers.map((offer) => <OfferRow key={offer.offer_id} offer={offer} lang={lang} onPick={() => setOpen(false)} />)}
              </div>
            );
          })}
          <a
            href={pricingHref(lang)}
            onClick={() => setOpen(false)}
            className="mt-1 block rounded-xl px-3 py-2 text-sm font-bold text-sb-forest underline underline-offset-4 hover:bg-sb-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
          >
            {ALL_PRICES[lang]}
          </a>
        </div>
      ) : null}
    </div>
  );
}
