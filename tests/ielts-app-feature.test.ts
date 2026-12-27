import { expectedInLocale } from './helpers/starters-locale';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HomeOverhaul } from '../src/components/HomeOverhaul';
import { ProductsPage } from '../src/components/ProductsPage';
import { setServerLocation } from '../src/lib/ssrLocation';
import { ieltsAppHref } from '../src/lib/ieltsApp';
import { PRODUCTS } from '../src/i18n/content/products';

// The IELTS Speaking app as a main-page feature (Jay + CEO, 2 Nov 2026): one strip directly under the home hero and a
// free card on top of the /products IELTS group. Jay's wording only; practice, never a score. Header unchanged.
const amp = (s: string) => s.replaceAll('&amp;', '&');

test('home: no IELTS banner, strip, card or Baseline; only the FAQ points IELTS learners to JurassicIELTS.com, EN + VI (ADR-20261223-FAMILY-SITE)', () => {
  for (const path of ['/', '/vi']) {
    setServerLocation(path);
    const html = amp(renderToStaticMarkup(createElement(HomeOverhaul, { onNavigate: () => {} })));
    setServerLocation('/');
    assert.doesNotMatch(html, /data-ielts-app-(?:strip|banner|entrance)|data-ielts-handoff/, `${path}: no app strip, banner or band`);
    assert.doesNotMatch(html, /data-home-free-tools|band-score-calculator/, `${path}: no calculator link`);
    const sales = html.slice(0, html.indexOf('aria-labelledby="faq-heading"'));
    assert.doesNotMatch(sales, /IELTS|Baseline|690[.,]000/, `${path}: no IELTS in the sales sections`);
    assert.doesNotMatch(html, /href="[^"]*(?:app\.)?jurassicielts\.com\/(?!ai-speaking\/(?:vi\/)?lessons)/, `${path}: no button leaves for JurassicIELTS`);
    assert.doesNotMatch(html, /band \d|guarantee|written (?:report|teacher)|priority plan/i, path);
    for (const option of ['sample', 'mango', 'story-club', 'lesson']) assert.ok(html.includes(`data-family-option="${option}"`), `${path}: ${option}`);
  }
  assert.equal(ieltsAppHref('home'), 'https://app.jurassicielts.com/?utm_source=site&utm_medium=entrance&utm_content=home');
  for (const file of ['public/images/ielts-app-screen.webp', 'public/images/w/ielts-app-screen-640.webp']) assert.equal(readFileSync(file).subarray(8, 12).toString(), 'WEBP', file);
});

test('/products: IELTS is one moved card, no banner; prices and cards unchanged', () => {
  // IELTS migration P6: the IELTS group (with its free app card) left /products. #ielts is now the one moved card,
  // with no app card, no IELTS groups and no priced card; no IELTS banner either.
  for (const [locale, title, solutions] of [['en', 'Free: IELTS Speaking practice, 2 attempts', 'https://jurassicielts.com/solutions/?utm_source=jurassiclearning&utm_medium=moved'], ['vi', 'Miễn phí: luyện IELTS Speaking, 2 lượt thử', 'https://jurassicielts.com/vi/solutions/?utm_source=jurassiclearning&utm_medium=moved']] as const) {
    setServerLocation(locale === 'vi' ? '/vi/products' : '/products');
    const html = amp(renderToStaticMarkup(createElement(ProductsPage, { locale })));
    const section = html.slice(html.indexOf('<section id="ielts"'), html.indexOf('</section>', html.indexOf('<section id="ielts"')));
    assert.ok(section.includes('data-ielts-moved=""'), `${locale}: #ielts is the moved card`);
    assert.ok(!html.includes('data-ielts-app-card'), `${locale}: no in-catalogue IELTS app card`);
    assert.ok(!html.includes(`>${title}<`), `${locale}: no app card title`);
    assert.ok(!section.includes('data-ielts-group='), `${locale}: no IELTS groups`);
    assert.ok(section.includes(`href="${solutions}"`), `${locale}: the moved card links JurassicIELTS /solutions/`);
    assert.doesNotMatch(html, /data-ielts-app-banner/, `${locale}: no IELTS banner (ADR-20261223-FAMILY-SITE)`);
    assert.doesNotMatch(section, /<li |data-price=/, `${locale}: not a priced product card`);
    assert.equal((html.match(/<li [^>]*id="/g) ?? []).length, PRODUCTS.filter((p) => p.live && p.section !== 'ielts' && expectedInLocale(p.id, locale)).length, `${locale}: one card per live non-IELTS product (a held Starters product has no /vi card), read from the data (38 on 17 Nov 2026 with Thinking Expeditions Level 2; Phonics Books 1 and 2, the five Story Workbooks, the Mango single workbook, the Reading & Reasoning single story, Thinking Expeditions Level 1 and the rest; the 14 IELTS cards moved to jurassicielts.com)`);
  }
});
