import { Fragment } from 'react';
import { glue } from '../i18n/glue';
import type { Locale } from '../i18n/locales';
import { catalogueLang, catalogueOffer, formatVnd, liveOffers, offerCta, offerData, offerHref, offerPrice, STARTING_AT } from '../lib/catalogue';
import { privateLessonHref } from '../config/privateLessons';
import { STORY_CLUB_WAITING } from '../config/storyClubOffer';
import { homeAtlas } from '../i18n/content/homeAtlas';
import { PRODUCTS } from '../i18n/content/products';
import { getLocalizedHref } from '../i18n/localizedHref';
import { shopPicture } from '../lib/shopCatalogue';
import { shownPrice } from '../lib/shownPrice';
import { AtlasImage } from './AtlasImage';
import { FAMILY_OPTIONS } from './FamilyOptions';
import { PRICING_GROUPS } from './PricingMenu';

// REVENUE-P1-20261222 (Jay via Adrian): /pricing and /vi/pricing list only the live offers in src/data/catalogue.json,
// parent-managed apart from adult, each with its price and one direct action. On-hold offers are never shown.
// Prices are visible without registration or an enquiry.
const COPY = {
  en: {
    eyebrow: 'Live lessons and speaking assessment',
    title: 'Prices',
    lead: 'You can see these prices without signing in or sending an enquiry. Each button goes straight to its booking page.',
    booksLead: 'Looking for a book, a workbook or a teacher pack?',
    booksLink: 'See every book and its price',
    packSaving: (amount: string) => `You pay ${amount} less than for eight single lessons.`,
    parentNote: 'A parent or guardian books for their child. Sessions with children are never recorded.',
    parentPath: 'Private English lessons for your child',
    familyPath: 'Story workbooks and the Story Club waiting list',
  },
  vi: {
    eyebrow: 'Buổi học trực tiếp và bài đánh giá nói',
    title: 'Bảng giá',
    lead: 'Bạn xem được các mức giá này mà không cần đăng nhập hay gửi yêu cầu. Mỗi nút dẫn thẳng đến trang đặt lịch.',
    booksLead: 'Bạn đang tìm sách, sách bài tập hay tài liệu cho giáo viên?',
    booksLink: 'Xem tất cả sách và giá',
    packSaving: (amount: string) => `Tiết kiệm ${amount} so với tám buổi học lẻ.`,
    parentNote: 'Phụ huynh hoặc người giám hộ đặt lịch cho con. Buổi học với trẻ em không bao giờ được ghi âm, ghi hình.',
    parentPath: 'Học tiếng Anh 1 kèm 1 cho con',
    familyPath: 'Sách truyện bài tập và danh sách chờ Story Club',
  },
} as const;

/** Eight single lessons minus the pack of eight, worked out from the price list itself. */
const PACK_SAVING = catalogueOffer('lesson-single-family').price_vnd * 8 - catalogueOffer('lesson-pack8-family').price_vnd;

/** "Book one lesson · 800,000₫": when the button is too narrow for one line, the price moves down whole. */
function ButtonWords({ text }: { text: string }) {
  const at = text.lastIndexOf(' · ');
  if (at < 0) return <>{text}</>;
  return (
    <span>
      <span className="inline-block">{text.slice(0, at)} ·</span>{' '}
      <span className="inline-block whitespace-nowrap">{text.slice(at + 3)}</span>
    </span>
  );
}

// The book beside its price. Name, cover and price come from its card in the shop, so the two pages always agree.
const BOOK = PRODUCTS.find((product) => product.id === 'story-workbooks-l1')!;
const BOOK_COVER = shopPicture(BOOK)!;

const FAMILY_CARD = 'atlas-card atlas-card-link relative grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden sm:grid-cols-[10.5rem_minmax(0,1fr)]';
const FAMILY_LINK = 'rounded after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber focus-visible:ring-offset-2';

/** One book with its price, and Story Club as what it is today: a waiting list, with no price and no date. */
function BooksAndClub({ lang, heading }: { lang: 'en' | 'vi'; heading: string }) {
  const { shelf, ways } = homeAtlas[lang];
  const title = BOOK[lang].title;
  return (
    <section className="mt-12" aria-labelledby="pricing-family">
      <h2 id="pricing-family" className="text-2xl font-bold text-sb-forest">
        <a href={getLocalizedHref('/products', lang)} data-family-path="" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{glue(heading)}</a>
      </h2>
      <ul className="mt-4 grid gap-4 lg:grid-cols-2 lg:gap-6">
        <li className={FAMILY_CARD}>
          <div className="book-stand aspect-auto! max-sm:px-2.5!">
            <img src={BOOK_COVER.src} srcSet={BOOK_COVER.srcSet} sizes="(min-width: 640px) 140px, 32vw" alt={shelf.cover.replace('{title}', title)} width={BOOK_COVER.width} height={BOOK_COVER.height} loading="lazy" decoding="async" />
          </div>
          <div className="flex flex-col p-4 sm:p-6">
            <h3 className="text-lg font-bold text-sb-forest"><a href={getLocalizedHref(`/products/${BOOK.id}`, lang)} className={FAMILY_LINK}>{glue(title)}</a></h3>
            <p className="mt-2 text-lg font-bold text-sb-amber-deep sm:text-2xl" data-money-for={BOOK.id}>{shownPrice(BOOK.price, lang)}</p>
            <p className="mt-2 text-sb-ink">{shelf.format.eleven}</p>
            <p className="mt-auto pt-3 font-bold text-sb-forest" aria-hidden="true">{shelf.look}</p>
          </div>
        </li>
        <li className={FAMILY_CARD}>
          <AtlasImage slug="story-club-online" sizes="300px" className="h-full w-full object-cover object-[66%_50%]" />
          <div className="flex flex-col p-4 sm:p-6">
            <h3 className="text-lg font-bold text-sb-forest"><a href={FAMILY_OPTIONS[lang].find((option) => option.key === 'story-club')!.href} className={FAMILY_LINK}>{ways.club.title}</a></h3>
            <p className="mt-2 text-sb-ink">{ways.club.body}</p>
            <p className="mt-auto pt-3 font-bold text-sb-forest" aria-hidden="true">{glue(STORY_CLUB_WAITING[lang].cta)}</p>
          </div>
        </li>
      </ul>
    </section>
  );
}

export function PricingPage({ locale }: { locale: Locale }) {
  const lang = catalogueLang(locale);
  const c = COPY[lang];
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-sb-cream px-5 pb-16 pt-28" lang={lang} data-pricing-page="">
      <div className="mx-auto max-w-7xl">
        {/* Two columns from 1024 px, so a parent and an adult learner each see their own prices without scrolling. */}
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-6">
        <div className="lg:self-center">
          <p className="atlas-eyebrow">{glue(c.eyebrow)}</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-sb-forest">{glue(c.title)}</h1>
          <p className="mt-3 max-w-[68ch] text-base text-sb-ink">{c.lead}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-base text-sb-ink">
            <span>{c.booksLead}</span>{' '}
            <a href={lang === 'vi' ? '/vi/products' : '/products'} data-books-path="" className="inline-flex min-h-11 items-center font-bold text-sb-forest underline underline-offset-4">{glue(c.booksLink)}</a>
          </p>
        </div>
        {/* On a phone the first price and its button stay on the first screen: the picture follows the lesson prices. */}
        {PRICING_GROUPS.map(({ audience, title }) => {
          const offers = liveOffers(audience);
          if (!offers.length) return null;
          return (
            <Fragment key={audience}>
            <section className="mt-10 lg:row-span-4 lg:grid lg:grid-rows-subgrid" data-pricing-audience={audience} aria-labelledby={`pricing-${audience}`}>
              <h2 id={`pricing-${audience}`} className="flex min-h-11 items-center text-2xl font-bold text-sb-forest">{audience === 'adult' ? <a href={lang === 'vi' ? '/vi/business-english' : '/business-english'} data-pricing-heading="adult" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{glue(title[lang])}</a> : glue(title[lang])}</h2>
              {audience === 'adult' && <a href={lang === 'vi' ? '/vi/business-english' : '/business-english'} className="mt-3 flex items-center rounded-xl lg:self-center bg-sb-sage px-3 py-3 text-sm font-bold text-sb-forest underline">{glue(lang === 'vi' ? 'Tiếng Anh cho công việc · Từ cơ bản đến nâng cao' : 'Business English · Beginner to advanced')} →</a>}
              {audience === 'parent-managed' ? <p className="mt-1 text-sm text-sb-ink lg:mt-3 lg:py-3">{c.parentNote}</p> : null}
              <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-1 lg:content-start">
                {offers.map((offer) => (
                  <li key={offer.offer_id} className="flex flex-col rounded-2xl border border-sb-border bg-white p-5 shadow-warm" data-pricing-offer={offer.offer_id}>
                    <h3 className="text-lg font-bold text-sb-forest">{glue(offer.name[lang])}</h3>
                    <p className="mt-2 text-sm font-semibold text-sb-ink" data-starting-at="">{glue(STARTING_AT[lang])}</p>
                    <p className="flex flex-wrap items-baseline gap-x-2 text-2xl font-bold text-sb-amber-deep">
                      {offerPrice(offer, lang)}
                      {offer.price_unit ? <span className="whitespace-nowrap text-sm font-semibold text-sb-ink">{glue(offer.price_unit[lang])}</span> : null}
                    </p>
                    {offer.detail ? <p className="mt-2 text-sm text-sb-ink">{offer.detail[lang]}</p> : null}
                    {offer.offer_id === 'lesson-pack8-family' && PACK_SAVING > 0 ? <p className="mt-2 text-sm font-bold text-sb-forest" data-pack-saving="">{c.packSaving(formatVnd(PACK_SAVING, lang))}</p> : null}
                    <a
                      href={offerHref(offer, lang)}
                      {...offerData(offer, lang)}
                      className="atlas-button mt-4"
                    >
                      <ButtonWords text={glue(offerCta(offer, lang))} />
                    </a>
                  </li>
                ))}
              </ul>
              {audience === 'parent-managed' ? (
                <p className="mt-2 text-sm">
                  <a href={privateLessonHref(lang)} data-parent-path="" data-lang={lang} className="inline-flex min-h-11 items-center font-bold text-sb-forest underline underline-offset-4">{glue(c.parentPath)}</a>
                </p>
              ) : null}
            </section>
            {audience === 'parent-managed' ? <AtlasImage plate slug="private-lesson-online" sizes="(min-width: 1024px) 424px, calc(100vw - 58px)" className="mt-4 aspect-[4/3] sm:aspect-[16/9] lg:col-start-2 lg:row-start-1 lg:mt-0 lg:w-full lg:max-w-[27.5rem] lg:self-start lg:justify-self-end" /> : null}
            </Fragment>
          );
        })}
        </div>
        <BooksAndClub lang={lang} heading={c.familyPath} />
      </div>
    </main>
  );
}
