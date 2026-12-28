import { ArrowRight } from 'lucide-react';
import { catalogueOffer, formatVnd, type CatalogueLang } from '../lib/catalogue';
import { glue } from '../i18n/glue';
import { getLocalizedHref } from '../i18n/localizedHref';
import { privateLessonHref } from '../config/privateLessons';

// ADR-20261223-FAMILY-SITE (Jay, 23 Dec 2026): the four family options, in this order, on the home page and the private
// lesson page. Copy by Raquel (Sales); the Vietnamese is AI-written and needs a native read. Story Club is a waiting
// list, never a payment, until Jay confirms the next dates (see STORY_CLUB_ENROLMENT_OPEN).
export const MANGO_PRICE = 49000;

const OPTIONS = {
  en: [
    { key: 'sample', label: 'Free reading sample', price: 'Free', age: '', href: '/#free-sample-pack' },
    { key: 'mango', label: 'Mango story workbook', price: formatVnd(MANGO_PRICE, 'en'), age: '', href: '/products/mango-l2' },
    { key: 'story-club', label: 'Story Club: join the waiting list', price: '590,000₫ for 4 sessions', age: 'Ages 5–8', href: '/en/story-club/reserve' },
    { key: 'lesson', label: 'Private English lesson', price: formatVnd(catalogueOffer('lesson-single-family').price_vnd, 'en'), age: 'From age 6', href: privateLessonHref('en') },
  ],
  vi: [
    { key: 'sample', label: 'Bài đọc mẫu miễn phí', price: 'Miễn phí', age: '', href: '/vi#free-sample-pack' },
    { key: 'mango', label: 'Sách truyện bài tập Mango', price: formatVnd(MANGO_PRICE, 'vi'), age: '', href: '/products/mango-l2' },
    { key: 'story-club', label: 'Story Club: đăng ký danh sách chờ', price: '590.000₫ cho 4 buổi', age: '5–8 tuổi', href: '/story-club/reserve' },
    { key: 'lesson', label: 'Buổi học tiếng Anh 1 kèm 1', price: formatVnd(catalogueOffer('lesson-single-family').price_vnd, 'vi'), age: 'Từ 6 tuổi', href: privateLessonHref('vi') },
  ],
} as const;

export const FAMILY_OPTIONS = OPTIONS;

export function FamilyOptions({ lang, heading, lessonHref, showChallenge = false }: { lang: CatalogueLang; heading: string; lessonHref?: string; showChallenge?: boolean }) {
  return (
    <section aria-labelledby="family-options-heading" data-family-options="">
      <h2 id="family-options-heading" className="text-3xl font-semibold text-sb-forest">{heading}</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {OPTIONS[lang].map((option) => (
          <li key={option.key}>
            <a
              // Workbook pages take the locale prefix; the other addresses are already the right language.
              href={option.key === 'lesson' && lessonHref ? lessonHref : option.key === 'mango' ? getLocalizedHref(option.href, lang) : option.href}
              data-family-option={option.key}
              className="atlas-card atlas-card-link group flex h-full min-h-11 flex-col justify-between gap-5 p-5 text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep focus-visible:ring-offset-2"
            >
              <span className="font-display text-lg font-semibold leading-snug underline-offset-4 group-hover:underline">{glue(option.label)}</span>
              <span className="flex items-end justify-between gap-3">
                <span>
                  <span className="block font-extrabold text-sb-amber-deep">{option.price}</span>
                  {option.age ? <span className="block text-sm font-semibold text-sb-ink">{option.age}</span> : null}
                </span>
                <ArrowRight aria-hidden="true" className="mb-1 h-4 w-4 shrink-0 text-sb-amber-deep" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      {showChallenge ? (
        <p className="mt-4">
          <HolidayChallengeLink lang={lang} />
        </p>
      ) : null}
    </section>
  );
}

/** The seasonal challenge as one text link; the home shelf and the option strip share it. */
export function HolidayChallengeLink({ lang }: { lang: 'en' | 'vi' }) {
  return (
    <a href={getLocalizedHref('/products/holiday-reading-challenge', lang)} data-family-challenge="" className="inline-flex min-h-11 items-center font-bold text-sb-forest underline underline-offset-4">
      {lang === 'vi' ? 'Thử thách đọc sách kỳ nghỉ, Level 1–2 · 149.000₫' : 'Holiday Reading Challenge, Levels 1–2 · 149,000₫'}
    </a>
  );
}
