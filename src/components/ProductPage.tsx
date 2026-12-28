import { shownPrice } from '../lib/shownPrice';
import { StoryClubReservePage } from './StoryClubReservePage';
import { buyCta, paymentHref } from '../config/payment';
import { PHONICS_SHOWN } from '../config/phonicsHold';
import { Fragment, useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import { getLocalizedHref } from '../i18n/localizedHref';
import { glue } from '../i18n/glue';
import { OtherLanguageLink } from './catalogue/OtherLanguageLink';
import { PRODUCTS_PATH, cardLink, phonicsReaderHref, productsPage, type Product, type ProductCard } from '../i18n/content/products';
import { PRODUCT_SEO, productFaq, productPath, relatedProducts } from '../i18n/content/productSeo';
import { ProductVideo } from './ProductVideo';
import { StoryClubLiveLine } from './StoryClubLiveLine';
import { PRODUCT_VIDEO_ANCHOR } from '../i18n/content/productVideos';
import { CardLink, CreditLine, LicenceLine, IeltsHomeLink, PausedNote, LemonSqueezyOption, PayPalOption, PhonicsSample, SampleViewer, productHref, useVisitorSource } from './ProductsPage';
import { ProductGallery } from './catalogue/ProductGallery';
import { RelatedProducts } from './catalogue/RelatedProducts';
import { SetShelf } from './catalogue/SetShelf';
import { SHOP_COPY, agesText, levelsText } from './catalogue/shopCopy';
import { STORY_CLUB_WAITING } from '../config/storyClubOffer';
import { shopFacts, unitLines } from '../lib/shopCatalogue';
import { ORDER_CODE_COPY, isPhonicsPaused, orderCode, zaloHref } from '../lib/productsSource';
import { recordClientEvent } from '../lib/tracker';
import { isPortalBuyEnabled, getPortalBuyUrl } from '../config/portalBuy';
import { useFirstTouch, withFirstTouch } from '../lib/utmFirstTouch';

const COPY: Record<Locale, { home: string; products: string; order: string; terms: string; film: string; faq: string; related: string; all: string }> = {
  en: { home: 'Home', products: 'Products', order: 'Price and order', terms: 'Terms and conditions', film: 'See it in a short video', faq: 'Questions', related: 'You may also need', all: 'All products and prices' },
  vi: { home: 'Trang chủ', products: 'Sản phẩm', order: 'Giá và đặt mua', terms: 'Điều khoản và điều kiện', film: 'Xem qua video ngắn', faq: 'Câu hỏi thường gặp', related: 'Có thể bạn cũng cần', all: 'Tất cả sản phẩm và học phí' },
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

// One product's own page (Jay, 27 Oct 2026: every product findable on Google and Bing). Search engines index this page
// for the product. Since 28 Dec 2026 it also carries what the catalogue card no longer shows: the long details, the
// licence, the delivery line and every way to pay.
//
// Layout (blueprint, "Product detail"): pictures on the left, the decision on the right, both on the first screen of a
// laptop. On a phone: name, picture, price and button. Three products put the button before the picture: Story Club,
// 1-to-1 lessons and Phonics Book 1. The document order is the order on a phone.
export function ProductPage({ product, locale }: { product: Product; locale: Locale }) {
  const c = productsPage(locale);
  const t = COPY[locale];
  const words = SHOP_COPY[locale];
  const card = toCard(product, locale);
  const facts = shopFacts(product.id);
  const { beside, format, note } = unitLines(card.unit);
  const source = useVisitorSource();
  const touch = useFirstTouch();
  // The open sample page, counted from 0; null while the viewer is closed.
  const [viewer, setViewer] = useState<number | null>(null);
  const [checkout, setCheckout] = useState(false);
  useEffect(() => { setCheckout(new URLSearchParams(window.location.search).get('checkout') === '1'); }, [product.id]);
  // The start script hides this page on an order address. Here the order page has just taken its place, or there is nothing to order.
  useEffect(() => { if (checkout) delete document.documentElement.dataset.order; }, [checkout]);
  const external = card.href === 'zalo';
  const href = external ? withFirstTouch(zaloHref(source, product.id), touch) : productHref(card.href, locale);
  const code = ORDER_CODE_COPY[locale];
  const faq = productFaq(product, locale);
  // /products/<id>#<id>-sample opens the viewer, as the catalogue does for its cards.
  useEffect(() => {
    if (card.sample && window.location.hash === `#${card.id}-sample`) setViewer(0);
  }, [card.id, card.sample]);
  const closeViewer = () => {
    setViewer(null);
    if (window.location.hash !== `#${card.id}-sample`) return;
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    // A viewer opened by its link had no button to go back to: the keyboard continues at the page's own sample button.
    window.requestAnimationFrame(() => {
      if (document.activeElement === document.body) document.querySelector<HTMLElement>('[data-sample-link]')?.focus({ preventScroll: true });
    });
  };
  const isStoryClub = product.id === 'story-club';
  const isOneToOne = product.id === 'one-to-one' && !card.paused;
  const isPhonicsB1 = product.id === 'phonics-b1' && !card.paused;
  const buyFirst = isStoryClub || isOneToOne || isPhonicsB1;
  const o2o = ONE_TO_ONE[locale];
  const b1 = PHONICS_B1[locale];
  const inquiryHref = withFirstTouch(`/go/zalo/${product.id}?utm_source=${source ?? 'products'}&utm_content=one-to-one-inquiry&locale=${locale}`, touch);
  const recordOrder = () => recordClientEvent({ event: 'checkout_start', product_id: card.id, utm_source: source ?? undefined });
  // The same state as the page's structured data. A held Phonics book says nothing here: its links lead to the hold page.
  const forSale = facts.status === 'sale' || facts.status === 'order';
  const status = isPhonicsPaused(card.id) ? null : forSale ? words.available : words.status[facts.status];

  // The figure is the paragraph's own text, so the dollars beside it are this product's (src/money/props.ts).
  const price = (figure: string, unit: string | null = null, long = false) => (
    <div className="product-price-row">
      <p className={`product-price${long ? ' product-price-long' : ''}`} data-price={card.id}>{figure}{unit ? <span className={`product-price-unit${unit.length < 20 ? ' whitespace-nowrap' : ''}`}> {unit}</span> : null}</p>
      {status ? <p className="product-status" data-product-status={facts.status}>{status}</p> : null}
    </div>
  );
  const unitPrice = <>
    {price(shownPrice(card.price, locale), beside)}
    {note ? <p className="product-note" data-price-note={card.id}>{note}</p> : null}
  </>;
  const orderCodeLine = external ? (
    <p className="product-note" data-order-code={card.id}>{code.before} <strong>{orderCode(source, card.id)}</strong>{code.after}</p>
  ) : null;
  const deliveryLine = card.delivery ? <p className="product-note" data-delivery={card.id}>{card.deliveryLine ?? c.delivery}</p> : null;
  const otherWays = <>
    {card.paypal && !card.licence ? <p className="product-note" data-use-rule={card.id} data-money-for={card.id}>{card.forWho}</p> : null}
    {card.paypal ? <PayPalOption card={card} locale={locale} source={source} /> : null}
    <LemonSqueezyOption card={card} locale={locale} source={source} touch={touch} />
  </>;

  const purchase = isOneToOne ? <>
    {price(o2o.price(card.price), null, true)}
    <div className="story-cta product-actions">
      <a
        className="insights-button-primary"
        href={inquiryHref}
        data-cta={`product-page-${card.id}`}
        data-inquiry="one-to-one"
        data-primary-cta=""
        // No client-side event here: /go/zalo records a server-side zalo_click (product_id, utm_*), keeping inquiries apart from checkout counts.
        target="_blank"
        rel="noopener noreferrer nofollow"
      >
        {o2o.inquiry}
      </a>
    </div>
    <p className="product-note product-note-strong" data-confirm-first={card.id}>{o2o.confirm}</p>
    <p className="product-note" data-service-note={card.id}>{o2o.note}</p>
  </> : card.paused ? <>
    {unitPrice}
    <PausedNote card={card} locale={locale} />
  </> : isPhonicsB1 ? <>
    {price(b1.summary(card.price), null, true)}
    <div className="story-cta product-actions">
      <a className="insights-button-primary" href={href} data-cta={`product-page-${card.id}`} data-primary-cta="" onClick={recordOrder} target="_blank" rel="noopener noreferrer nofollow">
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
    <p className="product-note" data-phonics-how={card.id}>{b1.how}</p>
    {orderCodeLine}
    {deliveryLine}
    {otherWays}
  </> : <>
    {unitPrice}
    {isStoryClub ? <>
      <p className="product-note product-note-strong" data-story-club-first-session><StoryClubLiveLine locale={locale} kind="schedule" /></p>
      <p className="product-note" data-story-club-offer><StoryClubLiveLine locale={locale} kind="offer" /></p>
    </> : null}
    <div className="story-cta product-actions">
      {/* Order-only products (practice tests, Phonics) have no automatic checkout: the order on Zalo is their main button. */}
      {card.orderOnly ? null : <a className="insights-button-primary" href={paymentHref(card.id, locale)} data-buy-now={card.id} data-primary-cta="">{buyCta(card.id, locale)}</a>}
      {isPortalBuyEnabled(card.id) ? (
        <a
          className="insights-button-primary portal-buy-btn"
          href={getPortalBuyUrl(card.id, locale)}
          data-portal-buy={card.id}
          data-cta={`portal-buy-${card.id}`}
          onClick={recordOrder}
        >
          {locale === 'vi' ? 'Mua ngay' : 'Buy'}
        </a>
      ) : null}
      <a
        className={card.orderOnly ? 'insights-button-primary' : 'insights-button-secondary'}
        href={href}
        data-cta={`product-page-${card.id}`}
        data-primary-cta={card.orderOnly ? '' : undefined}
        onClick={external ? recordOrder : undefined}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {})}
      >
        {card.cta}
      </a>
    </div>
    {facts.status === 'waitlist' ? <p className="product-note" data-waiting-line={card.id}>{STORY_CLUB_WAITING[locale].line}</p> : null}
    {orderCodeLine}
    {deliveryLine}
    {otherWays}
  </>;

  // The purchase block names itself for the products that put it first: the Zalo bubble waits until it has scrolled away.
  const firstScreen = isStoryClub ? { 'data-story-club-first-screen': '' } : isOneToOne ? { 'data-one-to-one-first-screen': '' } : isPhonicsB1 ? { 'data-phonics-first-screen': '' } : {};
  const buy = (
    <section className="product-buy" aria-label={t.order} {...firstScreen}>
      {/* The AI credit and the buyer's licence in full stand above the price, on every screen (Jay, 11 and 17 Nov 2026). */}
      <CreditLine card={card} />
      <LicenceLine card={card} />
      {purchase}
    </section>
  );
  const side = (
    <div className="product-side" data-product={card.id}>
      <ProductGallery card={card} locale={locale} sample={c.sample} onOpen={setViewer} />
      <PhonicsSample card={card} copy={c.phonicsBand} showReader={!isPhonicsB1} />
    </div>
  );

  const ages = facts.ages ? agesText(facts.ages, locale) : null;
  const levels = levelsText(facts, locale);
  const lead = isStoryClub ? (locale === 'vi' ? 'Nhóm học trực tuyến qua truyện cho bé 5–8 tuổi.' : 'Online story groups for children aged 5–8.') : card.problem;
  const shop = getLocalizedHref(PRODUCTS_PATH, locale);
  const crumbs: { href: string; text: string; mark?: Record<string, string> }[] = [
    { href: getLocalizedHref('/', locale), text: t.home },
    { href: shop, text: t.products },
    ...(product.group ? [{ href: `${shop}#ielts`, text: c.ielts.crumb }] : []),
    ...(PHONICS_SHOWN && card.category === 'phonics' ? [{ href: productHref(`${PRODUCTS_PATH}#phonics`, locale), text: c.phonicsBand.heading, mark: { 'data-crumb-phonics': '' } }] : []),
    ...(card.category === 'practice-tests' ? [{ href: productHref(`${PRODUCTS_PATH}#practice-tests`, locale), text: c.practiceBand.heading, mark: { 'data-crumb-practice-tests': '' } }] : []),
    ...(card.category === 'workbooks' ? [{ href: `${shop}#story-workbooks`, text: c.workbooks, mark: { 'data-crumb-workbooks': '' } }] : []),
  ];

  // A paused product never opens a checkout, even from an old ?checkout=1 link (audit fix 4, 11 Nov 2026).
  if (checkout && !product.paused && !product.orderOnly) return <StoryClubReservePage locale={locale} productId={product.id} />;
  return (
    <main id="main-content" tabIndex={-1} className="insights-page ielts-tools-page story-club-page products-page product-page min-h-screen" lang={locale} data-product-page-main={product.id}>
      {/* Deterrent: printing a product page gives a blank page, as on /products (Jay, 27 Oct 2026). */}
      <style>{'@media print { body { display: none !important; } }'}</style>
      <div className="product-top">
        <div className="product-top-inner">
          <div className="product-bar">
            <nav aria-label="Breadcrumb">
              <ol>
                {crumbs.map((crumb) => (
                  <Fragment key={crumb.href}>
                    <li><a href={crumb.href} {...crumb.mark}>{crumb.text}</a></li>
                    <li aria-hidden="true">›</li>
                  </Fragment>
                ))}
                <li aria-current="page">{card.title}</li>
              </ol>
            </nav>
          </div>
          <div className="product-first">
            <header className="product-head">
              <p className="product-eyebrow">{card.label}</p>
              {/* Phonics (blueprint 6.1): the H1 is the book title, as on the cover. */}
              <h1 className="product-title">{glue(card.category === 'phonics' ? card.title : PRODUCT_SEO[product.id][locale].title.split(' | ')[0])}</h1>
              <p className="product-lead">{lead}</p>
              {ages || levels || format || isStoryClub ? (
                <dl className="product-facts">
                  {ages ? <div data-age-guide={card.id}><dt>{words.groups.age}</dt><dd>{ages}</dd></div> : null}
                  {levels ? <div data-level-guide={card.id}><dt>{words.groups.level}</dt><dd>{levels}</dd></div> : null}
                  {format ? <div data-format={card.id}><dt>{words.format}</dt><dd>{format}</dd></div> : null}
                  {isStoryClub ? <div data-story-club-schedule><dt>{words.lessonFormat}</dt><dd>{locale === 'vi' ? '30 phút · Google Meet · Tối đa 6 bé' : '30 minutes · Google Meet · Up to 6 children'}</dd></div> : null}
                </dl>
              ) : null}
            </header>
            {buyFirst ? <>{buy}{side}</> : <>{side}{buy}</>}
          </div>
        </div>
      </div>
      <div className="ielts-tool-content product-more">
        {card.books && card.books.length > 1 ? <SetShelf id={card.id} books={card.books} level={facts.levels[0]} locale={locale} /> : null}
        <section className="product-details" aria-label={card.title}>
          <div>
            <h2>{c.leadIns.inside}</h2>
            <p data-money-for={card.id}>{card.inside}</p>
            <CardLink card={card} locale={locale} />
            {isOneToOne ? <p><a href={paymentHref(card.id, locale)} data-buy-now={card.id}>{o2o.bundle}</a></p> : null}
          </div>
          <div>
            <h2>{c.leadIns.forWho}</h2>
            {/* The page opens with this sentence; where it opens with another one (Story Club), it stands here. */}
            {lead !== card.problem ? <p>{card.problem}</p> : null}
            <p data-money-for={card.id}>{card.forWho}</p>
            <p><a className="inline-flex min-h-11 items-center" href={getLocalizedHref('/legal/terms', locale)} data-product-terms={card.id}>{t.terms}</a></p>
            {card.group ? <IeltsHomeLink group={card.group} locale={locale} label={c.ielts.home[card.group]} id={card.id} /> : null}
          </div>
        </section>
        {/* A film and the questions stand side by side on a wide screen: neither leaves half a row empty. */}
        <div className="product-pair">
          {card.video ? (
            <section className="product-film" aria-labelledby="product-film-h">
              <h2 id="product-film-h">{t.film}</h2>
              <ProductVideo
                slug={card.video}
                locale={locale}
                id={PRODUCT_VIDEO_ANCHOR}
                fallbackTitle={card.title}
                note={isStoryClub ? <span data-story-club-video-note>{locale === 'vi' ? 'Video nói “sáng thứ Bảy”. Lịch học tiếp theo chưa được ấn định.' : 'The video says Saturday mornings. The next dates are not set yet.'}</span> : undefined}
              />
            </section>
          ) : null}
          <section aria-labelledby="product-faq-h">
            <h2 id="product-faq-h">{t.faq}</h2>
            <div className="shop-questions" data-product-faq={card.id}>
              {faq.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{glue(question)}<ChevronDown aria-hidden="true" /></summary>
                  <p data-money-for={card.id}>{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <RelatedProducts products={relatedProducts(product.id, 3, locale)} locale={locale} heading={t.related} />
        <p className="product-back">
          <a href={shop}><ArrowLeft aria-hidden="true" /> {t.all}</a>
          <OtherLanguageLink path={`${PRODUCTS_PATH}/${product.id}`} locale={locale} />
        </p>
      </div>
      {viewer !== null && card.sample ? <SampleViewer card={card} locale={locale} source={source} copy={c.viewer} onClose={closeViewer} initialPage={viewer} touch={touch} /> : null}
    </main>
  );
}
