import { shownPrice } from '../lib/shownPrice';
import { HolidaySetsBand } from './HolidaySetPage';
import { ClosingBand } from './ClosingBand';
import { CrawlResources } from './CrawlResources';
import { useEffect, useId, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Eye, QrCode, Users, Video, X } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import { getLocalizedHref } from '../i18n/localizedHref';
import { glue } from '../i18n/glue';
import { OtherLanguageLink } from './catalogue/OtherLanguageLink';
import {
  IELTS_GROUPS,
  IELTS_HOME,
  PHONICS_SEGMENT,
  PRACTICE_TESTS_SEGMENT,
  phonicsReaderHref,
  PRODUCTS_PATH,
  PRODUCTS_UTM,
  PRODUCTS_VI_PATH,
  productSampleAnchor,
  productSampleFiles,
  productsPage,
  WORKBOOKS_SEGMENT,
  type IeltsGroup,
  type ProductCard,
  type ProductSegmentId,
} from '../i18n/content/products';
import { LIBRARY_COPY, LIBRARY_TITLES, isLibraryPreview, libraryAnchorId, libraryIncludedHref, libraryWaitlistHref, LIBRARY_ANCHOR } from '../i18n/content/readingLibrary';
import { fetchSampleText, type SampleTextDocument } from '../lib/sampleText';
import { SamplePackForm } from './SamplePackForm';
import { PAUSED_COPY, PRODUCT_FORMER_IDS, pausedWaitlistHref } from '../i18n/content/products';
import { FAQ_QUESTIONS } from '../i18n/content/productSeo';
import { PHONICS_SHOWN, withoutHeldPhonics } from '../config/phonicsHold';
import { getOverhaulContent, PRODUCTS_NEW_HIGHLIGHT as PHONICS_NEW } from '../i18n/content/overhaul';
import { PAYPAL_CARD_COPY, REGIONAL_COPY, isPhonicsPaused, productPaypalHref, productUsd, zaloHref } from '../lib/productsSource';
import { MARKET_IDS, MARKET_LABELS, OTHER_MARKET, hasRegionalPrice, regionalUsdRange } from '../lib/regionalPrice';
import { recordClientEvent } from '../lib/tracker';
import { trackCtaClick } from '../lib/analytics';
import { useFirstTouch, withFirstTouch, type FirstTouch } from '../lib/utmFirstTouch';
import { LEMONSQUEEZY_COPY, lemonSqueezyCheckout, lemonSqueezyHref } from '../config/lemonSqueezy';
import {
  FIRST_SHOWN,
  activeFilters,
  matchesShop,
  readShopFilters,
  shopFacts,
  shopResults,
  shopSearch,
  shopSections,
  type ShopFilterKey,
  type ShopFilters,
  type ShopSection,
} from '../lib/shopCatalogue';
import { SHOP_FINDER_ID, ShopFinder } from './catalogue/ShopFinder';
import { ShopCard } from './catalogue/ShopCard';
import { SHOP_COPY, filterLabel } from './catalogue/shopCopy';
import { productHref, samplePageAlt, useVisitorSource, type SampleCopy } from './catalogue/shared';

export { coverAlt, firstSentence, productHref, samplePageAlt, useVisitorSource, type SampleCopy } from './catalogue/shared';

/** One line under an IELTS card or on its product page: back to its IELTS home page. */
export function IeltsHomeLink({ group, locale, label, id }: { group: IeltsGroup; locale: Locale; label?: string; id: string }) {
  const home = IELTS_HOME[group];
  if (!home || !label) return null;
  return (
    <p className="mt-2 text-sm" data-ielts-home={id}>
      <a href={`${home[locale]}?${PRODUCTS_UTM}`} className="font-bold underline underline-offset-4 hover:text-sb-amber-deep">{label} →</a>
    </p>
  );
}


/** A card's extra link (e.g. the Writing Baseline's sample reports), in the page language and tagged like the hub. */
export function CardLink({ card, locale }: { card: ProductCard; locale: Locale }) {
  if (!card.link) return null;
  return (
    <p className="mt-2 text-sm" data-card-link={card.id}>
      <a href={productHref(card.link.href, locale)} className="font-bold underline underline-offset-4 hover:text-sb-amber-deep">{card.link.label} →</a>
    </p>
  );
}
/** Audit fix 7 (11 Nov 2026): how the book was made, above the price (champagne panel, navy text, crimson rule). */
export function CreditLine({ card }: { card: ProductCard }) {
  if (!card.credit) return null;
  return <p className="mt-3 rounded-lg border-l-4 border-sb-amber-deep bg-[#F4ECD9] px-3 py-2 text-sm font-medium text-sb-ink" data-ai-credit={card.id}>{card.credit}</p>;
}

/** The buyer's licence in full, above the price (Thinking Expeditions L1, 17 Nov 2026); only for products that set one. */
export function LicenceLine({ card }: { card: Pick<ProductCard, 'id' | 'licence'> }) {
  if (!card.licence) return null;
  return <p className="mt-3 rounded-lg border border-sb-border bg-sb-cream px-3 py-2 text-sm text-sb-ink" data-licence={card.id}>{card.licence}</p>;
}

/** Audit fix 4 (11 Nov 2026): a paused product shows this instead of every buy, VietQR, PayPal and Zalo order button. */
export function PausedNote({ card, locale }: { card: ProductCard; locale: Locale }) {
  const t = PAUSED_COPY[locale];
  return (
    <div className="mt-3 rounded-xl border-l-4 border-sb-amber-deep bg-[#F4ECD9] p-4 text-sb-ink" data-paused-waitlist={card.id}>
      <p className="font-semibold">{t.note}</p>
      <a className="mt-3 inline-flex min-h-11 items-center rounded-full bg-sb-forest px-5 py-2 text-sm font-bold underline-offset-4 hover:underline" style={{ color: '#FAF5E9' }} href={pausedWaitlistHref(card.id)} target="_blank" rel="noopener noreferrer nofollow" data-paused-zalo={card.id}>{t.cta}</a>
    </div>
  );
}
// "See a sample" (Jay, 27 Oct 2026): real pages from the product, shown above the price and the order button.
// Renders only for a card whose sample files are in public/samples (the entry's `sample` stem), so nothing is broken.
// One button per card: three page thumbnails (decorative) and the visible "See the sample pages" text. It opens the
// view-only sample viewer; no sample PDF is linked or published (Jay, 27 Oct 2026).
export function Sample({ card, copy, onOpen }: { card: ProductCard; copy: SampleCopy; onOpen: () => void }) {
  if (!card.sample) return null;
  const files = productSampleFiles(card.sample);
  return (
    <div
      id={productSampleAnchor(card.id)}
      className="mt-4 scroll-mt-24 select-none rounded-xl border border-sb-border bg-sb-cream p-3"
      onContextMenu={blockSave}
      data-sample={card.id}
    >
      <p className="text-sm font-bold">{copy.heading}</p>
      <p className="text-sm">{copy.note}</p>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${copy.open}: ${card.title}`}
        className="group mt-2 block w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
        data-sample-link={card.id}
      >
        <span className="grid grid-cols-3 gap-2">
          {files.thumbs.map((src, i) => (
            <img
              key={src}
              src={src}
              srcSet={files.thumbSrcSets[i]}
              sizes="(min-width: 768px) 135px, calc((100vw - 120px) / 3)"
              alt={samplePageAlt(copy, card.title, i + 1)}
              width={600}
              height={849}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="aspect-[210/297] w-full rounded border border-sb-border bg-white object-cover object-top"
              data-sample-page={card.id}
            />
          ))}
        </span>
        <span className="mt-2 inline-block text-sm font-bold underline underline-offset-4 group-hover:text-sb-amber-deep">{copy.open}</span>
      </button>
    </div>
  );
}

/** "0:12" from 12 seconds. */
export const clipTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
export type PhonicsCopy = ReturnType<typeof productsPage>['phonicsBand'];

// Phonics sample block (blueprint 2.2, 15 Nov 2026), above the price: a short clip from Track 01 that plays only when the
// visitor presses play (preload none, never autoplay), and the public 14-page sample in the storybook reader.
export function PhonicsSample({ card, copy, showReader = true }: { card: ProductCard; copy: PhonicsCopy; showReader?: boolean }) {
  const played = useRef(false);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  if (!card.reader && !card.clip) return null;
  const time = card.clip ? clipTime(card.clip.seconds) : '';
  // One button plays or pauses the clip (fits the narrow sample column); the <audio> has no autoplay and loads nothing first.
  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      const started = el.play();
      if (started && typeof started.catch === 'function') started.catch(() => setPlaying(false));
      if (!played.current) { played.current = true; recordClientEvent({ event: 'phonics_audio_play', product_id: card.id }); }
    } else el.pause();
  };
  return (
    <div className="mt-3 rounded-xl border border-sb-border bg-sb-cream p-3" data-phonics-sample={card.id}>
      {card.clip ? (
        <div className="text-sm" data-phonics-clip={card.id}>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={playing}
            aria-label={copy.listenLabel.replace('{time}', time).replace('{title}', card.title)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sb-border bg-white px-4 py-2 text-sm font-bold text-sb-forest hover:border-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
            data-phonics-listen={card.id}
          >
            <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span> {copy.listen.replace('{time}', time)}
          </button>
          <audio ref={audio} preload="none" src={card.clip.src} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} data-phonics-audio={card.id} />
        </div>
      ) : null}
      {card.reader && showReader ? (
        <p className="mt-2 text-sm">
          <a
            href={phonicsReaderHref(card)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline underline-offset-4 hover:text-sb-amber-deep"
            data-phonics-reader={card.id}
            onClick={() => recordClientEvent({ event: 'reader_open', product_id: card.id, utm_content: 'products' })}
          >{copy.reader} →</a>
          <span className="block text-xs">{copy.readerNote}</span>
        </p>
      ) : null}
    </div>
  );
}

const blockSave = (event: SyntheticEvent) => event.preventDefault();

type ViewerCopy = ReturnType<typeof productsPage>['viewer'];
const VIEWER_BUTTON =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-sb-border bg-white text-sb-forest disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber';

// The view-only sample viewer (Jay, 27 Oct 2026: "I don't want the option to be able to download them as PDF ... I
// want that feature disabled completely"). One watermarked page image at a time: previous/next, swipe, arrow keys,
// a page counter and the card's order button on the last page. No PDF, no download and no print button. Blocking the
// context menu, dragging and selection only deters casual saving; a screenshot still works.
export function SampleViewer({ card, locale, source, copy, onClose, initialPage = 0, touch = null }: {
  card: ProductCard; locale: Locale; source: string | null; copy: ViewerCopy; onClose: () => void; initialPage?: number; touch?: FirstTouch | null;
}) {
  const pages = productSampleFiles(card.sample!).pages;
  const last = pages.length - 1;
  const [page, setPage] = useState(Math.min(initialPage, last));
  const [text, setText] = useState<SampleTextDocument | null>(null);
  const [textFailed, setTextFailed] = useState(false);
  const [showText, setShowText] = useState(false);
  const textId = useId();
  const dialog = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const go = (to: number) => setPage(Math.max(0, Math.min(last, to)));

  useEffect(() => {
    const controller = new AbortController();
    setText(null);
    setTextFailed(false);
    fetchSampleText(card.id, card.sample!, pages.length, controller.signal)
      .then((document) => { if (!controller.signal.aborted) setText(document); })
      .catch(() => { if (!controller.signal.aborted) setTextFailed(true); });
    return () => controller.abort();
  }, [card.id, card.sample, pages.length]);

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Hides the floating Zalo button (zalo-float.css): on phones it covered the next-page arrow.
    document.documentElement.toggleAttribute('data-je-sample-open', true);
    dialog.current?.focus();
    return () => {
      document.documentElement.removeAttribute('data-je-sample-open');
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && event.target instanceof Element && event.target.closest('[data-viewer-text-page][tabindex="0"]')) return;
      else if (event.key === 'ArrowRight') setPage((p) => Math.min(last, p + 1));
      else if (event.key === 'ArrowLeft') setPage((p) => Math.max(0, p - 1));
      else if (event.key === 'Tab' && dialog.current) {
        // Handle every Tab explicitly: WebKit can skip buttons in its native Tab order.
        const items = [...dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [data-viewer-text-page][tabindex="0"]')];
        if (!items.length) return;
        const current = items.indexOf(document.activeElement as HTMLElement);
        const next = event.shiftKey
          ? (current <= 0 ? items.length - 1 : current - 1)
          : (current + 1) % items.length;
        event.preventDefault();
        items[next].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [last, onClose]);
  useEffect(() => {
    if (page < last) new Image().src = pages[page + 1];
  }, [page, last, pages]);

  const external = card.href === 'zalo';
  const href = external ? withFirstTouch(zaloHref(source, card.orderOnly ? card.id : undefined), touch) : productHref(card.href, locale);
  const counter = copy.counter.replace('{n}', String(page + 1)).replace('{total}', String(pages.length));
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-3"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={`${copy.title}: ${card.title}`}
        tabIndex={-1}
        className="flex max-h-full w-full max-w-xl select-none flex-col rounded-2xl bg-white p-3 focus:outline-none"
        style={{ WebkitTouchCallout: 'none' }}
        onContextMenu={blockSave}
        onDragStart={blockSave}
        data-sample-viewer={card.id}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold">{card.title}</p>
          <button type="button" onClick={onClose} aria-label={copy.close} className={VIEWER_BUTTON} data-viewer-close>
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <button
          type="button"
          className="mt-2 min-h-11 self-start rounded-lg border border-sb-border bg-white px-3 py-2 text-sm font-bold text-sb-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
          aria-expanded={showText}
          aria-controls={`${textId}-region`}
          onClick={() => setShowText((value) => !value)}
          data-viewer-text-toggle
        >{showText ? copy.hideText : copy.textVersion}</button>
        <div
          className={`mt-2 min-h-0 flex-1 ${showText ? 'overflow-y-auto' : 'overflow-hidden'}`}
          data-viewer-viewport
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(event) => {
            swipe.current = event.target instanceof Element && event.target.closest('[data-viewer-text-page]')
              ? null : { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={(event) => {
            const from = swipe.current;
            swipe.current = null;
            if (!from) return;
            const dx = event.clientX - from.x;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - from.y)) go(page + (dx < 0 ? 1 : -1));
          }}
        >
          <img
            key={pages[page]}
            src={pages[page]}
            alt={`${card.title}: ${counter}`}
            aria-describedby={textId}
            width={1200}
            height={1699}
            draggable={false}
            style={{ maxHeight: page === last ? 'min(68vh, calc(100dvh - 24rem))' : 'min(68vh, calc(100dvh - 16rem))' }}
            className="pointer-events-none mx-auto max-h-[68vh] w-auto rounded border border-sb-border bg-white object-contain"
            data-viewer-page={page + 1}
          />
          <div
            id={`${textId}-region`}
            role="region"
            aria-label={`${copy.pageText}: ${counter}`}
            aria-live="polite"
            aria-atomic="true"
            tabIndex={showText ? 0 : -1}
            className={showText ? 'mt-3 max-h-[45vh] overflow-y-auto select-text whitespace-pre-wrap rounded-lg border border-sb-border bg-sb-cream p-3 text-sm leading-relaxed text-sb-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber' : 'sr-only'}
            data-viewer-text-page={page + 1}
          >
            <div id={textId} data-viewer-description>{text ? text.pages[page].text : textFailed ? copy.textError : copy.textLoading}</div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <button type="button" onClick={() => go(page - 1)} disabled={page === 0} aria-label={copy.prev} className={VIEWER_BUTTON} data-viewer-prev>
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <p className="text-sm font-semibold" aria-live="polite" data-viewer-counter>{counter}</p>
          <button type="button" onClick={() => go(page + 1)} disabled={page === last} aria-label={copy.next} className={VIEWER_BUTTON} data-viewer-next>
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        {page === last ? (
          <div className="mt-3 text-center" data-viewer-end>
            <p className="text-sm font-bold">{copy.end}</p>
            <p className="mt-1 text-lg font-bold" data-money-for={card.id}>{shownPrice(card.price, locale)} <span className="text-sm font-semibold">{card.unit}</span></p>
            {card.paused ? <PausedNote card={card} locale={locale} /> : (
              <div className="story-cta mt-2">
                <a className="insights-button-primary" href={href} data-viewer-order={card.id} {...(external ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {})}>
                  {card.cta}
                </a>
              </div>
            )}
          </div>
        ) : null}
        <p className="mt-2 text-center text-xs text-sb-slate">{copy.viewOnly}</p>
      </div>
    </div>
  );
}

// S1: the US$ price by PayPal for international buyers, after the VND order button (VND and VietQR stay first).
export function PayPalOption({ card, locale, source }: { card: ProductCard; locale: Locale; source: string | null }) {
  const copy = PAYPAL_CARD_COPY[locale];
  const regional = hasRegionalPrice(card.id);
  const [market, setMarket] = useState<string>(OTHER_MARKET);
  const chosen = regional && market !== OTHER_MARKET ? market : null;
  const regionalCopy = REGIONAL_COPY[locale];
  const range = regional ? regionalUsdRange(card.id) : null;
  return (
    <div className="mt-3 rounded-xl border border-sb-border p-3" data-paypal={card.id} id={regional ? 'regional-price' : undefined} data-regional-price={regional ? card.id : undefined}>
      <p className="text-sm font-bold">{copy.lead}</p>
      {regional ? (
        <label className="mt-1 block text-sm">
          <span className="block">{regionalCopy.label}</span>
          <select className="mt-1 min-h-11 w-full rounded-xl border border-sb-field bg-white p-2 text-base" value={market} onChange={(event) => setMarket(event.target.value)} data-regional-select={card.id}>
            <option value={OTHER_MARKET}>{regionalCopy.other}</option>
            {MARKET_IDS.map((id) => <option key={id} value={id}>{MARKET_LABELS[id][locale]}</option>)}
          </select>
        </label>
      ) : null}
      <a
        href={productPaypalHref(card.id, source, locale, chosen)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-block text-sm font-bold underline underline-offset-4 hover:text-sb-amber-deep"
        data-paypal-link={card.id}
        onClick={() => { if (!isPhonicsPaused(card.id)) recordClientEvent({ event: 'checkout_start', product_id: card.id, utm_source: source ?? undefined }); }}
      >
        {copy.pay(productUsd(card.price, card.id, chosen))}
      </a>
      {range ? <p className="mt-1 text-sm" data-regional-note={card.id} data-money-for={card.id}>{regionalCopy.note.replace('%LOW%', String(range.low)).replace('%HIGH%', String(range.high))}</p> : null}
      <p className="mt-1 text-sm">{copy.note}</p>
    </div>
  );
}

/**
 * Card / Alipay / WeChat in US$ through Lemon Squeezy (Jay + CEO, 2 Nov 2026): digital products only, English pages
 * only (VietQR stays the Vietnamese path), and only when the product's checkout URL is configured. Not a data-cta:
 * each card keeps its one order CTA. The first-touch utm_* and the order code ride in the checkout's custom data.
 */
export function LemonSqueezyOption({ card, locale, source, touch }: { card: ProductCard; locale: Locale; source: string | null; touch: FirstTouch | null }) {
  const base = lemonSqueezyCheckout(card.id);
  if (locale !== 'en' || !card.paypal || !base) return null;
  const copy = LEMONSQUEEZY_COPY[locale];
  const href = lemonSqueezyHref(card.id, base, { source, touch });
  const link = (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold underline underline-offset-4 hover:text-sb-amber-deep"
      data-lemonsqueezy-link={card.id}
      onClick={() => { if (!isPhonicsPaused(card.id)) recordClientEvent({ event: 'checkout_start', product_id: card.id, utm_source: source ?? undefined }); }}
    >
      {copy.button(productUsd(card.price))}
    </a>
  );
  return (
    <div className="mt-3 rounded-xl border border-sb-border p-3" data-lemonsqueezy={card.id}>
      {link}
      <p className="mt-1 text-sm">{copy.note}</p>
    </div>
  );
}


// Hub-only labels for the Stitch layout (Jay's mock, 2 Nov 2026). The layout comes from the mock; every line of copy comes
// from the product data or copy already on the site (Story Club, the Baseline, 1-to-1, the sample and payment lines),
// never from the mock's placeholder text. The announcement bar is omitted: the data holds no dated line to put in it.
type TrustItem = { icon: typeof Users; title: string; body: string };

const HUB_COPY: Record<Locale, { trustLabel: string; trust: TrustItem[]; showing: (shown: number, total: number) => string; showAll: (total: number) => string; faq: string }> = {
  en: {
    trustLabel: 'What to expect',
    trust: [
      { icon: Users, title: 'Small groups', body: 'Story Club: up to 6 children a group.' },
      { icon: Video, title: 'Live on Google Meet', body: 'Story Club and private English lessons.' },
      { icon: Eye, title: 'See a sample', body: 'See exactly what you get before you pay.' },
      { icon: QrCode, title: 'Pay by VietQR', body: 'Nothing is charged until you accept a written order summary.' },
    ],
    showing: (shown, total) => (shown === total ? `Showing all ${total} products` : `Showing ${shown} of ${total} products`),
    showAll: (total) => `Show all ${total} products`,
    faq: 'Questions',
  },
  vi: {
    trustLabel: 'Bạn có thể yên tâm',
    trust: [
      { icon: Users, title: 'Nhóm nhỏ', body: 'Câu lạc bộ Truyện: tối đa 6 bé một nhóm.' },
      { icon: Video, title: 'Học trực tiếp qua Google Meet', body: 'Câu lạc bộ Truyện và buổi học tiếng Anh 1 kèm 1.' },
      { icon: Eye, title: 'Xem mẫu', body: 'Xem đúng những gì bạn nhận được trước khi thanh toán.' },
      { icon: QrCode, title: 'Thanh toán qua VietQR', body: 'Không thu tiền cho đến khi bạn đồng ý bản tóm tắt đơn hàng bằng văn bản.' },
    ],
    showing: (shown, total) => (shown === total ? `Hiển thị tất cả ${total} sản phẩm` : `Hiển thị ${shown}/${total} sản phẩm`),
    showAll: (total) => `Xem tất cả ${total} sản phẩm`,
    faq: 'Câu hỏi thường gặp',
  },
};

/** Resolve public anchors against the same catalogue used for SSR, including former ids and sample links. */
export function productAnchor(hash: string, locale: Locale) {
  let anchor: string;
  try { anchor = decodeURIComponent(hash.replace(/^#/, '')); } catch { return null; }
  const sections = withoutHeldPhonics(productsPage(locale).sections);
  // #story-workbooks is the Story Workbooks tile and level picker; its five cards (Families data) belong to that segment.
  if (anchor === WORKBOOKS_SEGMENT) return { section: WORKBOOKS_SEGMENT as ProductSegmentId, product: null, sample: false, target: anchor };
  // #phonics is the Phonics tile and book picker (15 Nov 2026); its cards are Families data, like Story Workbooks.
  if (PHONICS_SHOWN && anchor === PHONICS_SEGMENT) return { section: PHONICS_SEGMENT as ProductSegmentId, product: null, sample: false, target: anchor };
  // #practice-tests is the Practice tests tile (27 Nov 2026); its cards are Families data, like Story Workbooks and Phonics.
  if (anchor === PRACTICE_TESTS_SEGMENT) return { section: PRACTICE_TESTS_SEGMENT as ProductSegmentId, product: null, sample: false, target: anchor };
  if (anchor === LIBRARY_ANCHOR || /^rl-[a-z0-9-]+$/.test(anchor)) return { section: null as ProductSegmentId | null, product: null, sample: false, target: anchor };
  const section = sections.find((entry) => entry.id === anchor || (entry.id === 'ielts' && IELTS_GROUPS.some((group) => anchor === `ielts-${group}`)));
  if (section) return { section: section.id as ProductSegmentId, product: null, sample: false, target: anchor };
  const sample = anchor.endsWith('-sample');
  const id = sample ? anchor.slice(0, -7) : anchor;
  for (const entry of sections) {
    const card = entry.cards.find((card) => card.id === id || PRODUCT_FORMER_IDS[card.id]?.includes(id));
    if (card) return { section: (card.category === 'workbooks' ? WORKBOOKS_SEGMENT : card.category === 'phonics' ? PHONICS_SEGMENT : card.category === 'practice-tests' ? PRACTICE_TESTS_SEGMENT : entry.id) as ProductSegmentId, product: card.id, sample: sample && !!card.sample, target: card.id };
  }
  return null;
}

/** #story-workbooks and #practice-tests lead to a kind of product. Without scripts they lead to its first card. */
const KIND_ANCHORS = [
  { id: WORKBOOKS_SEGMENT, category: 'workbooks', type: 'story-books' },
  { id: PRACTICE_TESTS_SEGMENT, category: 'practice-tests', type: 'practice-tests' },
] as const;

/**
 * What an address asks the shop for: the filters, a list to open in full, the place to go to and a sample to open.
 * The query holds the filters (/products?age=8-10&for=home). The older # links keep working: a list, a kind of
 * product, one product, or one product's sample.
 */
export function shopView(search: string, hash: string, locale: Locale) {
  const asked = readShopFilters(search);
  const view = { filters: asked, open: null as ShopSection['id'] | null, target: null as string | null, sample: null as string | null };
  const anchor = hash.length > 1 ? productAnchor(hash, locale) : null;
  if (!anchor) return view;
  const kind = KIND_ANCHORS.find(({ id }) => id === anchor.target);
  if (kind) return { ...view, filters: { type: kind.type } as ShopFilters, target: SHOP_FINDER_ID };
  const list = shopSections(locale).find((section) => section.id === anchor.target || section.cards.some((card) => card.id === anchor.product));
  // Phonics, the library and the IELTS band are not lists of cards: show the whole page and go there.
  if (!list) return { ...view, filters: {} as ShopFilters, target: anchor.target };
  const filtered = activeFilters(asked).length > 0;
  if (!anchor.product) return filtered ? { ...view, target: SHOP_FINDER_ID } : { ...view, open: list.id, target: list.id };
  // A link to one product keeps the filters only when they show that product.
  const keeps = filtered && matchesShop(shopFacts(anchor.product), asked);
  const folded = list.cards.findIndex((card) => card.id === anchor.product) >= FIRST_SHOWN[list.id];
  return {
    filters: keeps ? asked : ({} as ShopFilters),
    open: folded && !keeps ? list.id : null,
    target: anchor.target,
    sample: anchor.sample ? anchor.product : null,
  };
}

/** The IELTS band has one link, to another site. It stays when a reader could be looking for it, and never for home. */
const ieltsFits = ({ age, level, for: reader, type, price }: ShopFilters) =>
  !level && !type && !price && reader !== 'home' && (!age || age === '11-14' || age === '15-up');

/** The old groups keep their names in the visit statistics. An age or a level is counted without its value: it can be a child's. */
const SEGMENT_NAMES: Record<string, string> = {
  'for-home': 'families',
  'for-teachers': 'teachers',
  'for-schools': 'centres',
  'type-story-books': 'story_workbooks',
  'type-practice-tests': 'practice_tests',
};
const segmentLabel = (key: ShopFilterKey, value: string) =>
  key === 'age' || key === 'level' ? `products_segment_${key}` : `products_segment_${SEGMENT_NAMES[`${key}-${value}`] ?? `${key}_${value}`.replace(/-/g, '_')}`;

/** Where a buyer abroad pays: a card has one button, so PayPal and the regional price stand on the product's own page. */
const ABROAD_HOW: Record<Locale, string> = {
  en: 'Yes. Open the product’s own page: where PayPal is offered, you pay there in US dollars. Story Workbooks have a regional price there: choose the country you live in.',
  vi: 'Có. Hãy mở trang riêng của sản phẩm: nếu có PayPal, bạn thanh toán tại đó bằng đô la Mỹ. Sách truyện bài tập có giá theo khu vực ở đó: hãy chọn nước bạn đang sống.',
};

export function ProductsPage({ locale, route }: { locale: Locale; route?: string }) {
  const page = productsPage(locale);
  const c = { ...page, sections: withoutHeldPhonics(page.sections) };
  const hub = HUB_COPY[locale];
  const words = SHOP_COPY[locale];
  const { jay: why } = getOverhaulContent(locale).home;
  const source = useVisitorSource();
  const touch = useFirstTouch();
  const [viewer, setViewer] = useState<ProductCard | null>(null);
  // Reading & Reasoning Library preview: only with ?library-preview=1, read after hydration so the default HTML is unchanged.
  const [libraryPreview, setLibraryPreview] = useState(false);
  useEffect(() => { setLibraryPreview(isLibraryPreview(window.location.search)); }, []);
  // The address owns the filters: the server and the first client render show the whole shop, then the page reads the
  // address, and Back, Forward and shared links all pass through the same reading.
  const [filters, setFilters] = useState<ShopFilters>({});
  // The books are visible without a click (Jay, 4 Nov 2026): each list opens on its first rows and says how many it holds.
  const [open, setOpen] = useState<readonly ShopSection['id'][]>([]);
  const sections = useMemo(() => shopSections(locale), [locale]);
  const phonicsCards = c.sections.flatMap((section) => section.cards).filter((card) => card.category === 'phonics');
  const filtered = activeFilters(filters).length > 0;
  const results = filtered ? shopResults(sections, filters) : [];
  const total = sections.reduce((sum, section) => sum + section.cards.length, 0);
  const shown = sections.reduce((sum, { id, cards }) => sum + (open.includes(id) ? cards.length : Math.min(cards.length, FIRST_SHOWN[id])), 0);
  const faq = [
    { question: FAQ_QUESTIONS[locale].sample, answer: `${c.sample.note} ${c.viewer.viewOnly}` },
    { question: FAQ_QUESTIONS[locale].pay, answer: c.delivery },
    { question: FAQ_QUESTIONS[locale].abroad, answer: `${ABROAD_HOW[locale]} ${PAYPAL_CARD_COPY[locale].note}` },
    { question: FAQ_QUESTIONS[locale].unsure, answer: c.closing.body },
  ];
  useEffect(() => {
    let scrollTimer: ReturnType<typeof setTimeout>;
    const follow = () => {
      const view = shopView(window.location.search, window.location.hash, locale);
      const kept: unknown = window.history.state?.shopOpen;
      setFilters(view.filters);
      setOpen((current) => [...new Set([...(Array.isArray(kept) ? (kept as ShopSection['id'][]) : current), ...(view.open ? [view.open] : [])])]);
      if (view.sample) {
        const card = productsPage(locale).sections.flatMap((section) => section.cards).find((entry) => entry.id === view.sample);
        if (card) setViewer(card);
      }
      clearTimeout(scrollTimer);
      // Let a folded or filtered list render before scrolling to a target inside it.
      const { target } = view;
      if (target) scrollTimer = setTimeout(() => document.getElementById(target)?.scrollIntoView({ block: 'start', behavior: 'auto' }), 50);
    };
    const onAnchorClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('.products-page a[href^="#"]');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !productAnchor(link.hash, locale)) return;
      event.preventDefault();
      if (window.location.hash !== link.hash) window.history.pushState(null, '', link.hash);
      follow();
    };
    follow();
    window.addEventListener('hashchange', follow);
    window.addEventListener('popstate', follow);
    document.addEventListener('click', onAnchorClick);
    return () => { clearTimeout(scrollTimer); window.removeEventListener('hashchange', follow); window.removeEventListener('popstate', follow); document.removeEventListener('click', onAnchorClick); };
    // `route`: the menu changes the address without an event of its own ("For teachers", then "Books & Prices").
  }, [locale, route]);
  /** Every choice is an address of its own, so Back undoes it and the address can be shared. */
  const show = (next: ShopFilters) => {
    window.history.pushState(null, '', `${window.location.pathname}${shopSearch(window.location.search, next)}`);
    // The app hears the new address too: the language buttons then keep the choice.
    window.dispatchEvent(new PopStateEvent('popstate'));
    setFilters(next);
  };
  const choose = (key: ShopFilterKey, value: string | undefined) => {
    if (filters[key] === value) return;
    show({ ...filters, [key]: value });
    if (value) try { trackCtaClick({ label: segmentLabel(key, value), type: 'secondary', segment: 'parent_student' }); } catch { /* Measurement must not block the filter. */ }
  };
  const openList = (id: ShopSection['id']) => {
    const next = [...open, id];
    setOpen(next);
    // Kept with this visit's history entry: Back from a product page finds the list as it was left.
    window.history.replaceState({ ...window.history.state, shopOpen: next }, '');
    setTimeout(() => document.querySelector<HTMLElement>(`#${id} [data-more] h3 a`)?.focus({ preventScroll: true }), 0);
  };
  const goToResults = () => {
    const heading = document.getElementById(filtered ? 'shop-results-h' : `${sections[0].id}-h`);
    heading?.focus({ preventScroll: true });
    heading?.closest('section')?.scrollIntoView({ block: 'start', behavior: 'auto' });
  };
  /** The button that is pressed goes away with the filters, so the focus moves to the result line first. */
  const leaveEmpty = (next: ShopFilters) => {
    document.querySelector<HTMLElement>('.shop-count')?.focus({ preventScroll: true });
    show(next);
  };
  const closeViewer = () => {
    const id = viewer?.id;
    setViewer(null);
    // Closing leaves the page on the card, and a reload does not reopen the viewer.
    if (id && window.location.hash === `#${id}-sample`) window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${id}`);
    // Opened from a link, the viewer has nobody to give the focus back to: the card's sample button takes it.
    setTimeout(() => { if (id && document.activeElement === document.body) document.querySelector<HTMLElement>(`[data-sample-open="${id}"]`)?.focus({ preventScroll: true }); }, 0);
  };
  const cards = (list: readonly ProductCard[], firstShown = list.length, eager = 0) => list.map((card, index) => (
    <ShopCard
      key={card.id}
      card={card}
      locale={locale}
      sample={c.sample}
      source={source}
      onOpenSample={setViewer}
      eager={index < eager}
      more={index >= firstShown}
      anchors={KIND_ANCHORS.filter(({ category }) => list.find((entry) => entry.category === category) === card).map(({ id }) => id)}
    />
  ));
  return (
    <main id="main-content" tabIndex={-1} className="insights-page ielts-tools-page story-club-page products-page min-h-screen" lang={locale}>
      {/* Deterrent: printing /products gives a blank page (Jay, 27 Oct 2026). */}
      <style>{'@media print { body { display: none !important; } }'}</style>
      {/* Without scripts nothing can unfold a list or run the finder, so every product shows. */}
      <noscript><style>{'.shop-grid > [data-more] { display: grid !important; } .shop-finder, .shop-more { display: none !important; }'}</style></noscript>
      <header className="shop-head">
        <div className="shop-head-inner">
          <div>
            <h1 className={`shop-title ${locale === 'vi' ? 'insights-title-native' : 'font-display'}`}>{glue(c.title)}</h1>
            <p className="shop-lead">{c.sample.note}</p>
          </div>
        </div>
      </header>
      {/* Holiday sets, 28 Nov to 6 Dec 2026: rendered only after load and only while the window is open (no price here). */}
      <HolidaySetsBand locale={locale} />
      {/* Phonics tile (Jay, 15 Nov 2026, D1/D2): intro line, then a book picker; a book opens its card. Only cleared books are listed. */}
      {phonicsCards.length ? (
        <section id={PHONICS_SEGMENT} aria-labelledby={`${PHONICS_SEGMENT}-h`} className="products-workbooks products-phonics scroll-mt-24 max-md:scroll-mt-36" hidden={filtered} data-phonics-band="">
          <div className="products-workbooks-inner">
            <h2 id={`${PHONICS_SEGMENT}-h`}>{glue(c.phonicsBand.heading)}{PHONICS_NEW ? <>{' '}<span className="ml-1 inline-block rounded-full bg-sb-amber-deep px-1.5 align-[1px] text-xs font-bold leading-4 text-white">{c.phonicsBand.isNew}</span></> : null}</h2>
            <p data-phonics-intro="">{c.phonicsBand.intro}</p>
            <ul aria-label={c.phonicsBand.books}>
              {phonicsCards.map((card) => (
                <li key={card.id}>
                  <a href={`#${card.id}`} data-phonics-book={card.id}>
                    <strong>{c.phonicsBand.book.replace('{n}', card.id.match(/\d+$/)?.[0] ?? '')}</strong>
                    <span>{card.title.split(': ').slice(1).join(': ')}</span>
                    <span>{c.phonicsBand.ages} · <b data-money-for={card.id}>{shownPrice(card.price, locale)}</b></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      {libraryPreview ? (
        <section id={LIBRARY_ANCHOR} aria-labelledby={`${LIBRARY_ANCHOR}-h`} className="products-library scroll-mt-24 max-md:scroll-mt-36" hidden={filtered} data-library-band="">
          <div className="products-library-inner">
            <h2 id={`${LIBRARY_ANCHOR}-h`}>{glue(LIBRARY_COPY[locale].heading)}</h2>
            <p>{LIBRARY_COPY[locale].intro}</p>
            <ul className="products-library-grid">
              {LIBRARY_TITLES.map((t) => {
                const lc = LIBRARY_COPY[locale];
                return (
                  <li key={t.id} id={libraryAnchorId(t.id)} data-library-title={t.id} data-availability={t.availability} className="products-library-card">
                    <div className="products-library-cover" role="img" aria-label={lc.cover(t.title)}><span lang="en">{t.title}</span></div>
                    <p className="products-library-eyebrow">{lc.level} {t.level} · {lc.ages(t.ages)}</p>
                    <h3 lang="en">{t.title}</h3>
                    <p className="products-library-pill" data-library-pill="">{lc.pill}</p>
                    <p>{t[locale].synopsis}</p>
                    <p className="products-library-includes"><strong>{lc.includesLabel}:</strong> {[t.includes.reader && lc.reader, t.includes.workbook && lc.workbook, t.includes.guide && lc.guide].filter(Boolean).join(' · ')}</p>
                    <p className="products-library-note">{lc.notForSale} {lc.licence}</p>
                    <p className="products-library-note" data-library-included={t.id}>{lc.included} <a href={libraryIncludedHref(t.level, locale, 'products')} data-library-included-link={t.id}>{lc.includedLink(t.level)}</a>.</p>
                    <a href={libraryWaitlistHref(t.id, 'products')} data-library-waitlist={t.id} target="_blank" rel="noopener noreferrer nofollow">{lc.waitlist}</a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}
      <div className="ielts-tool-content products-catalogue">
        <ShopFinder
          locale={locale}
          sections={sections}
          filters={filters}
          status={filtered ? words.products(results.length) : hub.showing(shown, total)}
          found={filtered ? results.length : total}
          onChange={choose}
          onClear={() => show({})}
          onShowResults={goToResults}
        />
        {filtered ? (
          <section className="shop-results scroll-mt-24" aria-labelledby="shop-results-h" data-shop-results="">
            <h2 id="shop-results-h" tabIndex={-1} className="sr-only">{words.results}</h2>
            {results.length ? <ul className="shop-grid">{cards(results, results.length, 2)}</ul> : (
              <div className="shop-empty" data-shop-empty="">
                <p className="shop-empty-title">{words.empty.heading}</p>
                <p>{words.empty.body}</p>
                <div className="shop-empty-actions">
                  {activeFilters(filters).map((key) => {
                    const next = { ...filters, [key]: undefined };
                    const count = shopResults(sections, next).length;
                    return count ? <button key={key} type="button" className="shop-button-outline" onClick={() => leaveEmpty(next)} data-empty-without={key}>{words.empty.without(filterLabel(key, filters[key]!, locale), count)}</button> : null;
                  })}
                  <button type="button" className="shop-button-outline" onClick={() => leaveEmpty({})} data-empty-clear="">{words.clear}</button>
                </div>
              </div>
            )}
          </section>
        ) : sections.map((section, index) => {
          const { heading, intro, also } = c.sections.find((entry) => entry.id === section.id)!;
          const isOpen = open.includes(section.id);
          const pointers = also.map((line) => <p key={line.id} className="products-also" data-also={line.id} data-money-for={line.id}>{line.before}<a href={`#${line.id}`}>{line.title}</a>{line.after}</p>);
          return (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-h`} className="products-category shop-group scroll-mt-24" data-category-panel={section.id}>
              <div className="shop-group-head">
                <h2 id={`${section.id}-h`} tabIndex={-1}>{glue(heading)}</h2>
                <p className="products-category-intro">{intro}</p>
              </div>
              <ul className={`shop-grid${isOpen ? ' is-open' : ''}`}>{cards(section.cards, FIRST_SHOWN[section.id], index ? 0 : 2)}</ul>
              {!isOpen && section.cards.length > FIRST_SHOWN[section.id] ? (
                <p className="shop-more"><button type="button" className="shop-button-outline" onClick={() => openList(section.id)} data-products-show-all={section.id}>{hub.showAll(section.cards.length)}</button></p>
              ) : null}
              {/* A product has one card, in one list. These lines lead to the ones that also suit this list's readers. */}
              {pointers.length > 1 ? (
                <details className="shop-also">
                  <summary><h3 id={`${section.id}-workbooks`} data-workbooks-pointers={section.id}>{glue(c.workbooks)}</h3><ChevronDown aria-hidden="true" /></summary>
                  {pointers}
                </details>
              ) : pointers}
            </section>
          );
        })}
        {/* IELTS migration P6: one link instead of the IELTS product cards; their pages here redirect to jurassicielts.com.
            id="ielts" keeps old #ielts links landing here. It leaves with the children's filters. */}
        <section id="ielts" aria-labelledby="ielts-h" className="products-category shop-ielts scroll-mt-24" hidden={filtered && !ieltsFits(filters)} data-ielts-moved="">
          <div>
            <h2 id="ielts-h">{glue(c.ieltsMovedSection.heading)}</h2>
            <p className="products-category-intro">{c.ieltsMovedSection.intro}</p>
          </div>
          <div className="shop-ielts-links">
            <h3>{glue(c.ieltsMoved.heading)}</h3>
            <a className="shop-button-outline" href={c.ieltsMoved.href} data-ielts-moved-cta="">{c.ieltsMoved.cta}</a>
            {/* The Baseline left the family cards (Jay, 23 Dec 2026): old #baseline and #baseline-sample links land here. */}
            <p id="baseline"><a id="baseline-sample" href={getLocalizedHref('/products/baseline', locale)} data-baseline-page="">{locale === 'vi' ? 'Đánh giá Nói trực tiếp (IELTS)' : 'Live Speaking Baseline (IELTS)'}</a></p>
          </div>
        </section>
        <ul className="products-trust" aria-label={hub.trustLabel} data-products-trust="">
          {hub.trust.map(({ icon: Icon, title, body }) => (
            <li key={title}><Icon aria-hidden="true" /><span><strong>{title}</strong><small>{body}</small></span></li>
          ))}
        </ul>
      </div>
      {/* Why Jurassic Learning: the three "what you can expect" lines from Mr. Jay's section of the home page. */}
      <section className="products-why" aria-labelledby="products-why-h" data-products-why="">
        <div className="products-why-inner">
          <p className="products-why-eyebrow">{why.eyebrow}</p>
          <h2 id="products-why-h">{glue(why.title)}</h2>
          <p className="products-why-lead">{c.lead}</p>
          <p className="products-why-expect">{why.expectTitle}</p>
          <ol>
            {why.expect.map((item, index) => (
              <li key={item.title}>
                <span className="products-why-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{glue(item.title)}</h3>
                  <p>{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <div className="shop-close">
        <section className="products-faq" aria-labelledby="products-faq-h" data-products-faq="">
          <div className="products-faq-inner">
            <h2 id="products-faq-h">{glue(hub.faq)}</h2>
            <div className="shop-questions">
              {faq.map((item) => (
                <details key={item.question}>
                  <summary><span>{glue(item.question)}</span><ChevronDown aria-hidden="true" /></summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        {/* The free sample pack at the end of /products (website assessment, 27 Oct 2026, lead-capture spec). */}
        <SamplePackForm placement="products" />
      </div>
      <CrawlResources context="products" />
      <p className="shop-other-language"><OtherLanguageLink path={PRODUCTS_PATH} locale={locale} /></p>
      {/* The last thing on the page is an invitation, and the footer follows it. */}
      <ClosingBand
        art="family-read-together"
        title={c.closing.heading}
        body={c.closing.body}
        action={(
          <a
            className="atlas-button"
            href={withFirstTouch(zaloHref(source), touch)}
            target="_blank"
            rel="noopener noreferrer nofollow"
            data-cta="products-closing"
            onClick={() => recordClientEvent({ event: 'checkout_start', utm_source: source ?? undefined })}
          >
            {c.closing.cta}
          </a>
        )}
      />
      {viewer ? <SampleViewer card={viewer} locale={locale} source={source} copy={c.viewer} onClose={closeViewer} touch={touch} /> : null}
    </main>
  );
}
