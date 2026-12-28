import { shownPrice } from '../lib/shownPrice';
import { StoryClubReservePage } from './StoryClubReservePage';
import { buyCta, paymentHref } from '../config/payment';
import { PHONICS_SHOWN } from '../config/phonicsHold';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import { getLocalizedHref } from '../i18n/localizedHref';
import { PRODUCTS_PATH, cardLink, phonicsReaderHref, productImageSources, productsPage, type Product, type ProductCard } from '../i18n/content/products';
import { PRODUCT_SEO, productFaq, productPath, relatedProducts } from '../i18n/content/productSeo';
import { ToolHero } from './IeltsToolsPage';
import { ProductVideo } from './ProductVideo';
import { StoryClubLiveLine } from './StoryClubLiveLine';
import { PRODUCT_VIDEO_ANCHOR } from '../i18n/content/productVideos';
import { CardLink, CreditLine, LicenceLine, IeltsHomeLink, PausedNote, LemonSqueezyOption, PayPalOption, PhonicsSample, Sample, SampleViewer, coverAlt, productHref, useVisitorSource } from './ProductsPage';
import { ORDER_CODE_COPY, orderCode, zaloHref } from '../lib/productsSource';
import { recordClientEvent } from '../lib/tracker';
import { isPortalBuyEnabled, getPortalBuyUrl } from '../config/portalBuy';
import { useFirstTouch, withFirstTouch } from '../lib/utmFirstTouch';

const COPY: Record<Locale, { home: string; products: string; faq: string; related: string; all: string }> = {
  en: { home: 'Home', products: 'Products', faq: 'Questions', related: 'You may also need', all: 'All products and prices' },
  vi: { home: 'Trang chủ', products: 'Sản phẩm', faq: 'Câu hỏi thường gặp', related: 'Có thể bạn cũng cần', all: 'Tất cả sản phẩm và học phí' },
};

// One-to-one (P1, 9 Dec 2026): one primary action, a Zalo inquiry about lesson times. The existing payment link stays,
// as a quiet text link. Prices and payment config are untouched. UTM first touch rides on the /go/zalo link.
const ONE_TO_ONE: Record<Locale, { inquiry: string; price: (price: string) => string; confirm: string; bundle: string; note: string }> = {
  en: { inquiry: 'Ask about 1-to-1 lesson times', price: (price) => `₫${price.replace('₫', '').replaceAll('.', ',')} / 60 minutes · Google Meet`, confirm: 'Confirm a time with us before paying.', bundle: 'Explore lesson packages · 8 lessons, ₫5,600,000', note: 'These are Jurassic Learning lessons, taught by Mr. Jay or another native English-speaking teacher from our team. Diagnostic IELTS checks are a separate product, JurassicIELTS.' },
  vi: { inquiry: 'Hỏi lịch học 1 kèm 1', price: (price) => `${price} / 60 phút · Google Meet`, confirm: 'Xác nhận lịch với chúng tôi trước khi thanh toán.', bundle: 'Xem các gói buổi học · 8 buổi, 5.600.000₫', note: 'Buổi học tiếng Anh 1 kèm 1 của Jurassic Learning do thầy Jay hoặc một giáo viên bản ngữ khác trong đội ngũ của chúng tôi giảng dạy. Nếu bạn muốn đánh giá kỹ năng IELTS, JurassicIELTS cung cấp dịch vụ riêng.' },
};

// Phonics Book 1 (buy path, 12 Dec 2026): the decision sits above the cover. Order on Zalo, or read the free 14 pages.
const PHONICS_B1: Record<Locale, { summary: (price: string) => string; order: string; sample: string; how: string }> = {
  en: {
    summary: (price) => `Ages 4–7 · Printable PDF · 46 MP3 tracks · ₫${price.replace('₫', '').replaceAll('.', ',')}, one-time`,
    order: 'Order on Zalo',
    sample: 'View the free 14-page sample',
    how: 'Confirm your order on Zalo, then pay via VietQR. Get the files via Google Drive within 24 hours of payment.',
  },
  vi: {
    summary: (price) => `Bé 4–7 tuổi · PDF để in · 46 tệp MP3 · ${price}, mua một lần`,
    order: 'Đặt mua qua Zalo',
    sample: 'Xem thử 14 trang miễn phí',
    how: 'Xác nhận đơn qua Zalo, rồi thanh toán bằng VietQR. Nhận tài liệu qua Google Drive trong vòng 24 giờ sau khi thanh toán.',
  },
};

export const toCard = (product: Product, locale: Locale): ProductCard => {
  const { id, price, href, delivery, image, sample, paypal, video, group, category, books, paused, credit, licence, deliveryLine, usd, orderOnly, reader, clip } = product;
  return { id, price, href, delivery, image, sample, paypal: paused ? undefined : paypal, video, group, category, books, paused, credit: credit?.[locale], licence: licence?.[locale], deliveryLine: deliveryLine?.[locale], usd, orderOnly, reader, clip, link: cardLink(product, locale), ...product[locale] };
};

// One product's own page (Jay, 27 Oct 2026: every product findable on Google and Bing). Same copy, sample viewer,
// price and order buttons as its card on /products, plus breadcrumbs, a FAQ answered from the approved page copy and
// three related products. The hub card stays; this page is what search engines index for the product.
export function ProductPage({ product, locale }: { product: Product; locale: Locale }) {
  const c = productsPage(locale);
  const t = COPY[locale];
  const card = toCard(product, locale);
  const source = useVisitorSource();
  const touch = useFirstTouch();
  const [viewer, setViewer] = useState(false);
  const [checkout, setCheckout] = useState(false);
  useEffect(() => { setCheckout(new URLSearchParams(window.location.search).get('checkout') === '1'); }, [product.id]);
  const external = card.href === 'zalo';
  const href = external ? withFirstTouch(zaloHref(source, product.id), touch) : productHref(card.href, locale);
  const code = ORDER_CODE_COPY[locale];
  const faq = productFaq(product, locale);
  const path = productPath(product.id);
  // /products/<id>#<id>-sample opens the viewer, as the hub does for its cards.
  useEffect(() => {
    if (card.sample && window.location.hash === `#${card.id}-sample`) setViewer(true);
  }, [card.id, card.sample]);
  const closeViewer = () => {
    setViewer(false);
    if (window.location.hash === `#${card.id}-sample`) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  };
  const isStoryClub = product.id === 'story-club';
  const shortLead = locale === 'vi'
    ? 'Nhóm học trực tuyến qua truyện cho bé 5–8 tuổi.'
    : 'Online story groups for children aged 5–8.';
  const schedule = locale === 'vi'
    ? '30 phút · Google Meet · Tối đa 6 bé'
    : '30 minutes · Google Meet · Up to 6 children';
  // One existing purchase block, promoted only for Story Club. Other product DOM order stays unchanged.
  const isOneToOne = product.id === 'one-to-one' && !card.paused;
  const o2o = ONE_TO_ONE[locale];
  const inquiryHref = withFirstTouch(`/go/zalo/${product.id}?utm_source=${source ?? 'products'}&utm_content=one-to-one-inquiry&locale=${locale}`, touch);
  const isPhonicsB1 = product.id === 'phonics-b1' && !card.paused;
  const b1 = PHONICS_B1[locale];
  const purchase = isOneToOne ? <>
          <p className="mt-3 text-lg font-bold" data-price={card.id}>{o2o.price(card.price)}</p>
          <div className="story-cta mt-2 flex flex-wrap items-center gap-3">
            <a
              className="insights-button-primary"
              href={inquiryHref}
              data-cta={`product-page-${card.id}`}
              data-inquiry="one-to-one"
              // No client-side event here: /go/zalo records a server-side zalo_click (product_id, utm_*), keeping inquiries apart from checkout counts.
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              {o2o.inquiry}
            </a>
          </div>
          <p className="mt-2 text-sm font-semibold" data-confirm-first={card.id}>{o2o.confirm}</p>
          <p className="mt-3 text-sm" data-service-note={card.id}>{o2o.note}</p>
  </> : card.paused ? <>
          <CreditLine card={card} />
          <LicenceLine card={card} />
          <p className="mt-4 text-2xl font-bold" data-price={card.id}>
            {shownPrice(card.price, locale)} <span className="text-base font-semibold">{card.unit}</span>
          </p>
          <PausedNote card={card} locale={locale} />
  </> : <>
          <CreditLine card={card} />
          <LicenceLine card={card} />
          {isPhonicsB1 ? null : <p className="mt-4 text-2xl font-bold" data-price={card.id}>
            {shownPrice(card.price, locale)} <span className="text-base font-semibold">{card.unit}</span>
          </p>}
          <div className="story-cta mt-3 flex flex-wrap items-center gap-3">
            {/* Order-only products (Phonics) have no automatic checkout: Zalo or PayPal only. */}
            {card.orderOnly ? null : <a className="insights-button-primary" href={paymentHref(card.id, locale)} data-buy-now={card.id}>{buyCta(card.id, locale)}</a>}
            {isPortalBuyEnabled(card.id) ? (
              <a
                className="insights-button-primary portal-buy-btn"
                href={getPortalBuyUrl(card.id, locale)}
                data-portal-buy={card.id}
                data-cta={`portal-buy-${card.id}`}
                onClick={() => recordClientEvent({ event: 'checkout_start', product_id: card.id, utm_source: source ?? undefined })}
              >
                {locale === 'vi' ? 'Mua ngay' : 'Buy'}
              </a>
            ) : null}
            {isPhonicsB1 ? null : <a
              className="insights-button-secondary"
              href={href}
              data-cta={`product-page-${card.id}`}
              onClick={() => {
                if (external) {
                  recordClientEvent({ event: 'checkout_start', product_id: card.id, utm_source: source ?? undefined });
                }
              }}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {})}
            >
              {card.cta}
            </a>}
            {external ? (
              <p className="mt-2 text-sm" data-order-code={card.id}>
                {code.before} <strong>{orderCode(source, card.id)}</strong>{code.after}
              </p>
            ) : null}
            {card.delivery ? <p className="mt-2 text-sm" data-delivery={card.id}>{card.deliveryLine ?? c.delivery}</p> : null}
            {card.paypal ? <PayPalOption card={card} locale={locale} source={source} /> : null}
            <LemonSqueezyOption card={card} locale={locale} source={source} touch={touch} />
            {card.group ? <IeltsHomeLink group={card.group} locale={locale} label={c.ielts.home[card.group]} id={card.id} /> : null}
          </div>
  </>;
  // A paused product never opens a checkout, even from an old ?checkout=1 link (audit fix 4, 11 Nov 2026).
  if (checkout && !product.paused && !product.orderOnly) return <StoryClubReservePage locale={locale} productId={product.id} />;
  return (
    <main id="main-content" tabIndex={-1} className="insights-page ielts-tools-page story-club-page products-page min-h-screen" lang={locale} data-product-page-main={product.id}>
      {/* Deterrent: printing a product page gives a blank page, as on /products (Jay, 27 Oct 2026). */}
      <style>{'@media print { body { display: none !important; } }'}</style>
      <ToolHero
        locale={locale}
        // Phonics (blueprint 6.1): the H1 is the book title, as on the cover.
        title={card.category === 'phonics' ? card.title : PRODUCT_SEO[product.id][locale].title.split(' | ')[0]}
        lead={isStoryClub ? shortLead : card.problem}
        eyebrow={card.label}
        counterpart={getLocalizedHref(path, locale === 'vi' ? 'en' : 'vi')}
      >
        {isStoryClub ? <div data-story-club-first-screen>
          <p className="mt-3 text-sm" data-story-club-schedule>{schedule}</p>
          <p className="mt-2 text-sm font-semibold" data-story-club-first-session><StoryClubLiveLine locale={locale} kind="schedule" /></p>
          <p className="mt-1 text-sm" data-story-club-offer><StoryClubLiveLine locale={locale} kind="offer" /></p>
          {purchase}
        </div> : isOneToOne ? <div data-one-to-one-first-screen>{purchase}</div> : isPhonicsB1 ? <div data-phonics-first-screen>
          <p className="mt-3 text-sm font-bold" data-price={card.id}>{b1.summary(card.price)}</p>
          <div className="story-cta mt-1 flex flex-col items-start gap-1">
            <a
              className="insights-button-primary"
              href={href}
              data-cta={`product-page-${card.id}`}
              onClick={() => recordClientEvent({ event: 'checkout_start', product_id: card.id, utm_source: source ?? undefined })}
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              {b1.order}
            </a>
            <a
              className="insights-button-secondary"
              href={phonicsReaderHref(card)}
              data-phonics-reader={card.id}
              onClick={() => recordClientEvent({ event: 'reader_open', product_id: card.id, utm_content: 'products' })}
              target="_blank"
              rel="noopener noreferrer"
            >
              {b1.sample}
            </a>
          </div>
          <p className="mt-2 text-sm" data-phonics-how={card.id}>{b1.how}</p>
        </div> : null}
      </ToolHero>
      <div className="ielts-tool-content mx-auto max-w-3xl space-y-10 px-5 py-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            <li><a href={getLocalizedHref('/', locale)} className="underline underline-offset-4">{t.home}</a></li>
            <li aria-hidden="true">›</li>
            <li><a href={getLocalizedHref(PRODUCTS_PATH, locale)} className="underline underline-offset-4">{t.products}</a></li>
            <li aria-hidden="true">›</li>
            {product.group ? (
              <>
                <li><a href={`${getLocalizedHref(PRODUCTS_PATH, locale)}#ielts`} className="underline underline-offset-4">{c.ielts.crumb}</a></li>
                <li aria-hidden="true">›</li>
              </>
            ) : null}
            {PHONICS_SHOWN && card.category === 'phonics' ? (
              <>
                <li><a href={productHref(`${PRODUCTS_PATH}#phonics`, locale)} className="underline underline-offset-4" data-crumb-phonics="">{c.phonicsBand.heading}</a></li>
                <li aria-hidden="true">›</li>
              </>
            ) : null}
            {card.category === 'practice-tests' ? (
              <>
                <li><a href={productHref(`${PRODUCTS_PATH}#practice-tests`, locale)} className="underline underline-offset-4" data-crumb-practice-tests="">{c.practiceBand.heading}</a></li>
                <li aria-hidden="true">›</li>
              </>
            ) : null}
            {card.category === 'workbooks' ? (
              <>
                <li><a href={`${getLocalizedHref(PRODUCTS_PATH, locale)}#story-workbooks`} className="underline underline-offset-4" data-crumb-workbooks="">{c.workbooks}</a></li>
                <li aria-hidden="true">›</li>
              </>
            ) : null}
            <li aria-current="page" className="font-bold">{card.title}</li>
          </ol>
        </nav>
        <section className="ielts-tool-card rounded-2xl bg-white p-6 shadow-sm" aria-label={card.title} data-product={card.id}>
          {card.image ? (
            <img
              {...productImageSources(card.image)}
              sizes="(min-width: 480px) 384px, calc(100vw - 88px)"
              alt={coverAlt(c.sample, card.title)}
              width={480}
              height={480}
              loading="lazy"
              decoding="async"
              className="mb-4 aspect-square w-full max-w-sm rounded-xl object-cover"
            />
          ) : null}
          <dl className="space-y-3">
            {(['problem', 'inside', 'forWho'] as const).map((key) => (
              <div key={key}>
                <dt className="text-sm font-bold">{c.leadIns[key]}</dt>
                <dd>{card[key]}</dd>
              </div>
            ))}
            {card.books ? (
              <div data-workbook-books={card.id}>
                <dt className="text-sm font-bold">{c.leadIns.books}</dt>
                <dd>{card.books.join(' · ')}</dd>
              </div>
            ) : null}
          </dl>
          <CardLink card={card} locale={locale} />
          {card.video ? <ProductVideo slug={card.video} locale={locale} id={PRODUCT_VIDEO_ANCHOR} fallbackTitle={card.title} /> : null}
          {isStoryClub && card.video ? <p className="mt-2 text-sm" data-story-club-video-note>{locale === 'vi' ? 'Video nói “sáng thứ Bảy”. Lịch học tiếp theo chưa được ấn định.' : 'The video says Saturday mornings. The next dates are not set yet.'}</p> : null}
          <Sample card={card} copy={c.sample} onOpen={() => setViewer(true)} />
          <PhonicsSample card={card} copy={c.phonicsBand} showReader={!isPhonicsB1} />
          {isOneToOne ? (
            <p className="mt-4 text-sm">
              <a className="underline underline-offset-4" href={paymentHref(card.id, locale)} data-buy-now={card.id}>{o2o.bundle}</a>
            </p>
          ) : null}
          {!isStoryClub && !isOneToOne ? purchase : null}
        </section>
        <section aria-labelledby="product-faq-h">
          <h2 id="product-faq-h" className="text-2xl font-bold">{t.faq}</h2>
          <dl className="mt-4 space-y-4" data-product-faq={card.id}>
            {faq.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-bold">{question}</dt>
                <dd className="mt-1">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="product-related-h">
          <h2 id="product-related-h" className="text-2xl font-bold">{t.related}</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {relatedProducts(product.id, 3, locale).map((related) => (
              <li key={related.id} className="rounded-2xl bg-white p-4 shadow-sm" data-related={related.id}>
                <a href={related.category === 'phonics' || related.category === 'practice-tests' ? productHref(productPath(related.id), locale) : getLocalizedHref(productPath(related.id), locale)} className="font-bold underline underline-offset-4">
                  {related[locale].title}
                </a>
                <p className="mt-1 text-sm" data-price={related.id}>{shownPrice(related.price, locale)} · {related[locale].unit}</p>
              </li>
            ))}
          </ul>
        </section>
        <a href={getLocalizedHref(PRODUCTS_PATH, locale)} className="inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> {t.all}
        </a>
      </div>
      {viewer && card.sample ? <SampleViewer card={card} locale={locale} source={source} copy={c.viewer} onClose={closeViewer} touch={touch} /> : null}
    </main>
  );
}
