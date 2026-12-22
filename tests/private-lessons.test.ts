import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PrivateLessonsPage } from '../src/components/PrivateLessonsPage';
import { FAMILY_OPTIONS, MANGO_PRICE } from '../src/components/FamilyOptions';
import { PRODUCTS } from '../src/i18n/content/products';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';

// ADR-20261223-FAMILY-SITE (Jay, 23 Dec 2026).
const page = (locale: 'en' | 'vi') => renderToStaticMarkup(createElement(PrivateLessonsPage, { locale })).replaceAll('&amp;', '&');

test('private lessons: one 800,000₫ lesson from age 6, straight to payment with a child chosen (EN + VI)', () => {
  for (const [locale, price, age, button, href] of [
    ['en', '800,000₫ for one lesson', 'From age 6', 'Book a Private English Lesson', 'https://jurassicielts.com/ai-speaking/lessons?pack=lesson_single&for=child'],
    ['vi', '800.000₫ một buổi học', 'Từ 6 tuổi', 'Đặt buổi học tiếng Anh 1 kèm 1', 'https://jurassicielts.com/ai-speaking/vi/lessons?pack=lesson_single&for=child'],
  ] as const) {
    const html = page(locale);
    for (const text of [price, age, button, `href="${href}"`]) assert.ok(html.includes(text), `${locale}: ${text}`);
    // No written deliverable, exam wording, adult age line, named teacher or 8-lesson pack.
    assert.doesNotMatch(html.replace(/<[^>]*>/g, ' '), /IELTS|Baseline|assessment|written|report|\bband\b|guarantee|18\+|Mr\.? Jay|thầy Jay|5[.,]600[.,]000|690[.,]000/i, locale);
  }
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
