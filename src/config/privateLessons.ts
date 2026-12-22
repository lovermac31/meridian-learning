import type { CatalogueLang } from '../lib/catalogue';

/** ADR-20261223-FAMILY-SITE (Jay, 23 Dec 2026): the 800,000₫ one-to-one English lesson is the main family booking offer. */
export const PRIVATE_LESSONS_PATH = '/private-lessons';
export const privateLessonHref = (lang: CatalogueLang) => (lang === 'vi' ? `/vi${PRIVATE_LESSONS_PATH}` : PRIVATE_LESSONS_PATH);

/** Button wording by Raquel. The short forms are for narrow phones only. */
export const PRIVATE_LESSON_CTA = {
  en: { label: 'Book a Private English Lesson', mobileLabel: 'Book a Private Lesson' },
  vi: { label: 'Đặt buổi học tiếng Anh 1 kèm 1', mobileLabel: 'Đặt buổi học 1 kèm 1' },
} as const;
