import { ArrowRight } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import { catalogueLang, catalogueOffer, offerData, offerHref } from '../lib/catalogue';
import { PRIVATE_LESSON_CTA } from '../config/privateLessons';
import { getOverhaulContent } from '../i18n/content/overhaul';
import { FamilyOptions } from './FamilyOptions';
import { trackCtaClick } from '../lib/analytics';

// ADR-20261223-FAMILY-SITE: /private-lessons and /vi/private-lessons. Copy by Raquel, word for word; the Vietnamese is
// AI-written and needs a native read. The button opens the existing payment and calendar page with a child already
// chosen and one lesson selected. No written report, assessment or plan is promised, and no teacher is named.
export const PRIVATE_LESSONS_COPY = {
  en: {
    title: 'Private English lessons for your child',
    intro: 'One teacher, one child, 60 minutes live on Google Meet. Lessons can work on reading, understanding stories, explaining ideas or speaking with confidence.',
    age: 'From age 6.',
    // Jay's own wording, 23 Dec 2026. Do not reword; it promises no particular teacher and no automatic allocation.
    teacher: 'Your child will learn with Mr. Jay or another native English-speaking teacher from the Jurassic English teaching team. Each private lesson is adapted to your child\'s age, English level and learning needs.',
    price: '800,000₫ for one lesson',
    useBy: 'Use within 5 weeks of payment.',
    privacy: 'Lessons are not recorded.',
    changes: 'Cancel or move a lesson at least 24 hours ahead and it returns to your balance. After that, or if the lesson is missed, it counts as used.',
    before: 'You choose the time after payment.',
    steps: ['Pay for one lesson by bank transfer.', 'Choose a time from our lesson calendar.', 'Join on Google Meet.'],
  },
  vi: {
    title: 'Học tiếng Anh 1 kèm 1 cho con',
    intro: 'Một giáo viên, một học viên, 60 phút trực tuyến qua Google Meet. Buổi học có thể tập trung vào đọc, hiểu truyện, giải thích ý kiến hoặc tự tin nói tiếng Anh.',
    age: 'Từ 6 tuổi.',
    // AI-written draft: needs a native reading before publication.
    teacher: 'Con bạn sẽ học với thầy Jay hoặc một giáo viên bản ngữ tiếng Anh khác trong đội ngũ giáo viên của Jurassic English. Mỗi buổi học 1 kèm 1 được điều chỉnh theo độ tuổi, trình độ tiếng Anh và nhu cầu học tập của con.',
    price: '800.000₫ một buổi học',
    useBy: 'Dùng trong 5 tuần kể từ khi thanh toán.',
    privacy: 'Buổi học không được ghi âm, ghi hình.',
    changes: 'Hủy hoặc đổi lịch trước giờ học ít nhất 24 giờ thì buổi học được hoàn lại vào số buổi còn lại. Muộn hơn, hoặc vắng mặt, buổi học được tính là đã dùng.',
    before: 'Bạn chọn giờ học sau khi thanh toán.',
    steps: ['Thanh toán một buổi học bằng chuyển khoản.', 'Chọn giờ học theo lịch học của chúng tôi.', 'Vào học qua Google Meet.'],
  },
} as const;

export function PrivateLessonsPage({ locale }: { locale: Locale }) {
  const lang = catalogueLang(locale);
  const c = PRIVATE_LESSONS_COPY[lang];
  const offer = catalogueOffer('lesson-single-family');
  const payHref = offerHref(offer, lang);
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-sb-cream px-5 pb-16 pt-28" lang={lang} data-private-lessons-page="">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-start">
          <div>
            <h1 className="font-display text-4xl leading-tight text-sb-forest sm:text-5xl">{c.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-sb-ink">{c.intro}</p>
            <p className="mt-4 max-w-2xl text-base font-bold text-sb-forest" data-lesson-age="">{c.age}</p>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-sb-ink" data-lesson-teacher="">{c.teacher}</p>
          </div>
          <div className="rounded-2xl border border-sb-border bg-white p-6 shadow-warm">
            <p className="text-2xl font-extrabold text-sb-amber-deep">{c.price}</p>
            <a
              href={payHref}
              {...offerData(offer, lang)}
              onClick={() => {
                try {
                  trackCtaClick({ label: 'private_lesson_book', type: 'primary', segment: 'parent_student' });
                } catch {
                  /* Measurement must not block navigation. */
                }
              }}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-sb-amber-deep px-5 py-3 text-center font-extrabold text-white shadow-warm transition hover:bg-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber focus-visible:ring-offset-2"
            >
              <span className="text-balance">{PRIVATE_LESSON_CTA[lang].label}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
            </a>
            <p className="mt-4 text-sm font-bold text-sb-forest">{c.before}</p>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-sb-ink">
              {c.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <div className="mt-4 space-y-2 border-t border-sb-border pt-4 text-sm leading-relaxed text-sb-ink">
              <p>{c.useBy}</p>
              <p>{c.changes}</p>
              <p>{c.privacy}</p>
            </div>
          </div>
        </div>
        <div className="mt-14">
          <FamilyOptions lang={lang} heading={getOverhaulContent(locale).home.pricing.entryLabel} lessonHref={payHref} />
        </div>
      </div>
    </main>
  );
}
