import type { Locale } from '../i18n/locales';
import { catalogueLang, liveOffers, offerCta, offerData, offerHref, offerPrice, STARTING_AT } from '../lib/catalogue';
import { privateLessonHref } from '../config/privateLessons';
import { PRICING_GROUPS } from './PricingMenu';

// REVENUE-P1-20261222 (Jay via Adrian): /pricing and /vi/pricing list only the live offers in src/data/catalogue.json,
// parent-managed apart from adult, each with its price and one direct action. On-hold offers are never shown.
// Prices are visible without registration or an enquiry.
const COPY = {
  en: {
    eyebrow: 'Pricing',
    title: 'Prices',
    lead: 'Every price in Vietnamese đồng, shown before you book. Each button goes straight to its booking page. You can see every price without signing in or sending an enquiry.',
    parentNote: 'A parent or guardian books for their child. Sessions with children are never recorded.',
    parentPath: 'Private English lessons for your child',
    familyPath: 'Story workbooks and the Story Club waiting list',
  },
  vi: {
    eyebrow: 'Bảng giá',
    title: 'Bảng giá',
    lead: 'Mọi mức giá tính bằng đồng Việt Nam, hiển thị trước khi bạn đặt lịch. Mỗi nút dẫn thẳng đến trang đặt lịch. Bạn xem được mọi mức giá mà không cần đăng nhập hay gửi yêu cầu.',
    parentNote: 'Phụ huynh hoặc người giám hộ đặt lịch cho con. Buổi học với trẻ em không bao giờ được ghi âm, ghi hình.',
    parentPath: 'Học tiếng Anh 1 kèm 1 cho con',
    familyPath: 'Sách bài tập truyện và danh sách chờ Story Club',
  },
} as const;

export function PricingPage({ locale }: { locale: Locale }) {
  const lang = catalogueLang(locale);
  const c = COPY[lang];
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-sb-cream px-5 pb-16 pt-28" lang={lang} data-pricing-page="">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-bold uppercase tracking-wide text-sb-amber-deep">{c.eyebrow}</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-sb-forest">{c.title}</h1>
        <p className="mt-3 max-w-[68ch] text-base text-sb-ink">{c.lead}</p>
        {PRICING_GROUPS.map(({ audience, title }) => {
          const offers = liveOffers(audience);
          if (!offers.length) return null;
          return (
            <section key={audience} className="mt-10" data-pricing-audience={audience} aria-labelledby={`pricing-${audience}`}>
              <h2 id={`pricing-${audience}`} className="text-2xl font-bold text-sb-forest">{audience === 'adult' ? <a href={lang === 'vi' ? '/vi/business-english' : '/business-english'} data-pricing-heading="adult" className="inline-flex min-h-11 items-center underline underline-offset-4">{title[lang]}</a> : title[lang]}</h2>
              {audience === 'adult' && <a href={lang === 'vi' ? '/vi/business-english' : '/business-english'} className="mt-3 block rounded-xl bg-sb-sage px-3 py-3 text-sm font-bold text-sb-forest underline">{lang === 'vi' ? 'Tiếng Anh cho công việc · Từ cơ bản đến nâng cao' : 'Business English · Beginner to advanced'} →</a>}
              {audience === 'parent-managed' ? <p className="mt-2 text-sm text-sb-ink">{c.parentNote}</p> : null}
              <ul className="mt-4 grid gap-4 md:grid-cols-2">
                {offers.map((offer) => (
                  <li key={offer.offer_id} className="flex flex-col rounded-2xl border border-sb-border bg-white p-5 shadow-warm" data-pricing-offer={offer.offer_id}>
                    <h3 className="text-lg font-bold text-sb-forest">{offer.name[lang]}</h3>
                    <p className="mt-1 text-2xl font-bold text-sb-amber-deep">
                      {offerPrice(offer, lang)}
                      {offer.price_unit ? <span className="ml-2 text-sm font-semibold text-sb-ink">{offer.price_unit[lang]}</span> : null}
                    </p>
                    <p className="text-sm font-semibold text-sb-ink" data-starting-at="">{STARTING_AT[lang]}</p>
                    {offer.detail ? <p className="mt-2 text-sm text-sb-ink">{offer.detail[lang]}</p> : null}
                    <a
                      href={offerHref(offer, lang)}
                      {...offerData(offer, lang)}
                      className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-sb-amber-deep px-5 py-2 text-center text-sm font-bold text-white shadow-warm transition hover:bg-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2"
                    >
                      {offerCta(offer, lang)}
                    </a>
                  </li>
                ))}
              </ul>
              {audience === 'parent-managed' ? (
                <p className="mt-4 text-sm">
                  <a href={privateLessonHref(lang)} data-parent-path="" data-lang={lang} className="font-bold text-sb-forest underline underline-offset-4">{c.parentPath}</a>
                  <a href={lang === 'vi' ? '/vi/products' : '/products'} data-family-path="" className="mt-2 block font-bold text-sb-forest underline underline-offset-4">{c.familyPath}</a>
                </p>
              ) : null}
            </section>
          );
        })}
      </div>
    </main>
  );
}
