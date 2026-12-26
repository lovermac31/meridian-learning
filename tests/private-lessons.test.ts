import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PrivateLessonsPage } from '../src/components/PrivateLessonsPage';
import { FAMILY_OPTIONS, MANGO_PRICE } from '../src/components/FamilyOptions';
import { PRODUCTS } from '../src/i18n/content/products';
import { LESSON_PACK_VND, paidOffer } from '../src/config/payment';
import catalogue from '../src/data/catalogue.json';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';

// ADR-20261223-FAMILY-SITE (Jay, 23 Dec 2026).
const TEACHER = {
  en: 'Your child will learn with Mr. Jay or another native English-speaking teacher from the Jurassic Learning teaching team. Each private lesson is adapted to your child\'s age, English level and learning needs.',
  vi: 'Con sẽ học cùng thầy Jay hoặc một giáo viên bản ngữ tiếng Anh khác trong đội ngũ giáo viên của Jurassic Learning. Mỗi buổi học 1 kèm 1 được điều chỉnh theo độ tuổi, trình độ tiếng Anh và nhu cầu học tập của con.',
};
const page = (locale: 'en' | 'vi') => renderToStaticMarkup(createElement(PrivateLessonsPage, { locale })).replaceAll('&amp;', '&').replaceAll('&#x27;', "'");

test('private lessons: one 800,000₫ lesson from age 6, straight to payment with a child chosen (EN + VI)', () => {
  for (const [locale, price, age, button, href] of [
    ['en', '800,000₫ for one lesson', 'From age 6', 'Book a Private English Lesson', 'https://jurassicielts.com/ai-speaking/lessons?pack=lesson_single&for=child'],
    ['vi', '800.000₫ một buổi học', 'Từ 6 tuổi', 'Đặt buổi học tiếng Anh 1 kèm 1', 'https://jurassicielts.com/ai-speaking/vi/lessons?pack=lesson_single&for=child'],
  ] as const) {
    const html = page(locale);
    for (const text of [price, age, button, `href="${href}"`]) assert.ok(html.includes(text), `${locale}: ${text}`);
    // Jay's exact teacher sentence, once. Apart from it: no written deliverable, exam wording, adult age line, named teacher or 8-lesson pack.
    assert.equal(html.split(TEACHER[locale]).length - 1, 1, `${locale}: teacher sentence`);
    assert.doesNotMatch(html.replace(TEACHER[locale], '').replace(/<[^>]*>/g, ' '), /IELTS|Baseline|assessment|written|report|\bband\b|guarantee|18\+|Mr\.? Jay|thầy Jay|5[.,]600[.,]000|690[.,]000/i, locale);
  }
});

test('8-lesson package: the amount charged is the catalogue price, whatever the display copy says', () => {
  assert.equal(LESSON_PACK_VND, 5_600_000);
  assert.equal(paidOffer('one-to-one')?.amount, LESSON_PACK_VND);
  assert.ok(JSON.stringify(catalogue).includes('5600000'));
});

test('family options: sample, Mango, Story Club waiting list, lesson, in that order and at the live prices', () => {
  assert.equal(PRODUCTS.find((p) => p.id === 'mango-l2')?.price.replace(/\D/g, ''), String(MANGO_PRICE));
  for (const lang of ['en', 'vi'] as const) {
    assert.deepEqual(FAMILY_OPTIONS[lang].map((o) => o.key), ['sample', 'mango', 'story-club', 'lesson']);
    assert.deepEqual(FAMILY_OPTIONS[lang].map((o) => o.price.replace(/\D/g, '').slice(0, 6)), ['', '49000', '590000', '800000']);
    assert.match(FAMILY_OPTIONS[lang][2].label, /waiting list|danh sách chờ/);
  }
});

test('private lessons: both addresses are public pages with their own title', () => {
  const routes = getExpectedPublicIndexableRoutes();
  for (const path of ['/private-lessons', '/vi/private-lessons']) assert.ok(routes.includes(path), path);
  assert.match(resolveRouteMetadata('/private-lessons').title, /Private English Lessons/);
  assert.match(resolveRouteMetadata('/vi/private-lessons').title, /1 kèm 1/);
});

test('every parent-managed lesson link in the price catalogue opens the child booking page', () => {
  const lessons = catalogue.offers.filter((o) => o.audience === 'parent-managed' && /\/lessons\?/.test(o.destination?.en ?? ''));
  assert.deepEqual(lessons.map((o) => o.price_vnd).sort((a, b) => a - b), [800_000, 5_600_000]);
  for (const o of lessons) for (const href of [o.destination!.en, o.destination!.vi]) {
    assert.equal(new URL(href).searchParams.get('for'), 'child', `${o.offer_id}: ${href}`);
  }
});
