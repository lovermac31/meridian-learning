import { ArrowRight } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import { catalogueLang, catalogueOffer, offerData, offerHref } from '../lib/catalogue';
import { PRIVATE_LESSON_CTA } from '../config/privateLessons';
import { getOverhaulContent } from '../i18n/content/overhaul';
import { glue } from '../i18n/glue';
import { FamilyOptions } from './FamilyOptions';
import { TeacherPortrait } from './TeacherPortrait';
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
    teacher: 'Your child will learn with Mr. Jay or another native English-speaking teacher from the Jurassic Learning teaching team. Each private lesson is adapted to your child\'s age, English level and learning needs.',
    price: '800,000₫ for one lesson',
    useBy: 'Use within 5 weeks of payment.',
    privacy: 'Lessons are not recorded.',
    changes: 'Cancel or move a lesson at least 24 hours ahead and it returns to your balance. After that, or if the lesson is missed, it counts as used.',
    before: 'You choose the time after payment.',
    // Moved here from the home page's label "Hanoi & live online (GMT+3 to GMT+8)", 28 Dec 2026: a family abroad needs it before paying.
    zones: 'Live lessons for time zones GMT+3 to GMT+8.',
    // 28 Dec 2026: the button leaves this site, so the parent is told before pressing it. The site's name holds an exam
    // word, which Jay's rule keeps off this page (tests/private-lessons.test.ts), so it is not named.
    where: 'You book and pay on our sister site. Choose "1 lesson" there.',
    steps: ['Pay for one lesson by bank transfer.', 'Choose a time from our lesson calendar.', 'Join on Google Meet.'],
  },
  vi: {
    title: 'Học tiếng Anh 1 kèm 1 cho con',
    intro: 'Một giáo viên, một học viên, 60 phút trực tuyến qua Google Meet. Buổi học có thể tập trung vào đọc, hiểu truyện, giải thích ý kiến hoặc tự tin nói tiếng Anh.',
    age: 'Từ 6 tuổi.',
    // AI-written draft: needs a native reading before publication.
    teacher: 'Con sẽ học cùng thầy Jay hoặc một giáo viên bản ngữ tiếng Anh khác trong đội ngũ giáo viên của Jurassic Learning. Mỗi buổi học 1 kèm 1 được điều chỉnh theo độ tuổi, trình độ tiếng Anh và nhu cầu học tập của con.',
    price: '800.000₫ một buổi học',
    useBy: 'Dùng trong 5 tuần kể từ khi thanh toán.',
    privacy: 'Buổi học không được ghi âm, ghi hình.',
    changes: 'Hủy hoặc đổi lịch trước giờ học ít nhất 24 giờ thì buổi học được hoàn lại vào số buổi còn lại. Muộn hơn, hoặc vắng mặt, buổi học được tính là đã dùng.',
    before: 'Bạn chọn giờ học sau khi thanh toán.',
    zones: 'Học trực tiếp cho các múi giờ từ GMT+3 đến GMT+8.',
    // AI-written: needs a native reading.
    where: 'Bạn đặt lịch và thanh toán trên một trang khác của chúng tôi. Tại đó, hãy chọn "1 buổi học".',
    steps: ['Thanh toán một buổi học bằng chuyển khoản.', 'Chọn giờ học theo lịch học của chúng tôi.', 'Vào học qua Google Meet.'],
  },
} as const;

export function PrivateLessonsPage({ locale }: { locale: Locale }) {
  const lang = catalogueLang(locale);
  const c = PRIVATE_LESSONS_COPY[lang];
  const offer = catalogueOffer('lesson-single-family');
  const payHref = offerHref(offer, lang);
  const { jay } = getOverhaulContent(locale).home;
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-sb-cream px-4 pb-16 pt-28 sm:px-6" lang={lang} data-private-lessons-page="">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-14">
          <div>
            <h1 className="font-display text-4xl leading-tight text-sb-forest sm:text-5xl">{glue(c.title)}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-sb-ink">{c.intro}</p>
            <p className="mt-4 max-w-2xl text-base font-bold text-sb-forest" data-lesson-age="">{c.age}</p>
            <div className="mt-6 max-w-2xl">
              <TeacherPortrait alt={jay.portraitAlt}>
                <p className="text-base leading-relaxed text-sb-ink" data-lesson-teacher="">{c.teacher}</p>
              </TeacherPortrait>
            </div>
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
              className="atlas-button mt-4 w-full"
            >
              <span className="text-balance">{PRIVATE_LESSON_CTA[lang].label}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
            </a>
            <p className="mt-3 text-sm leading-relaxed text-sb-ink" data-lesson-where="">{c.where}</p>
            <p className="mt-3 text-sm font-bold text-sb-forest">{c.before}</p>
            <p className="mt-1 text-sm text-sb-slate" data-lesson-zones>{c.zones}</p>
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
