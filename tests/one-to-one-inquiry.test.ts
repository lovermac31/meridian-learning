import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PRODUCTS } from '../src/i18n/content/products';
import { ProductPage } from '../src/components/ProductPage';
import { withFirstTouch } from '../src/lib/utmFirstTouch';

// P1 (9 Dec 2026): the 1-to-1 page has ONE primary action, a Zalo inquiry about lesson times. Prices and the payment link are unchanged.
const product = PRODUCTS.find((p) => p.id === 'one-to-one')!;

test('vi page: one primary CTA "Hỏi lịch học 1 kèm 1", service-vs-JurassicIELTS line, prices and payment link kept', () => {
  const html = renderToStaticMarkup(createElement(ProductPage, { product, locale: 'vi' }));
  assert.equal(html.split('insights-button-primary').length - 1, 1, 'exactly one primary button');
  assert.match(html, /insights-button-primary"[^>]*href="\/go\/zalo\/one-to-one\?[^"]*utm_content=one-to-one-inquiry[^"]*"[^>]*>Hỏi lịch học 1 kèm 1</);
  assert.match(html, /data-service-note="one-to-one"[^>]*>[^<]*Jurassic English[^<]*JurassicIELTS/);
  assert.ok(html.includes("Học tiếng Anh 1 kèm 1 với thầy Jay tại Jurassic English. Nếu bạn muốn đánh giá kỹ năng IELTS, JurassicIELTS cung cấp dịch vụ riêng."));
  assert.match(html, /800\.000₫/); assert.match(html, /5\.600\.000₫/);
  assert.match(html, /data-buy-now="one-to-one"/, 'existing payment link is still there');
});

test('the inquiry CTA sits in the hero (first screen), before the content card', () => {
  const html = renderToStaticMarkup(createElement(ProductPage, { product, locale: 'vi' }));
  assert.ok(html.includes('data-one-to-one-first-screen'));
  assert.ok(html.indexOf('data-inquiry="one-to-one"') < html.indexOf('data-product-page-main') + 4000);
  assert.equal(html.split('data-inquiry="one-to-one"').length - 1, 1, 'rendered once, not duplicated below');
});

test('en page has the same shape', () => {
  const html = renderToStaticMarkup(createElement(ProductPage, { product, locale: 'en' }));
  assert.equal(html.split('insights-button-primary').length - 1, 1);
  assert.match(html, /Ask about 1-to-1 lesson times/);
  assert.match(html, /data-buy-now="one-to-one"/);
});

test('first-touch utm_source, utm_campaign and utm_content ride on the inquiry link', () => {
  const link = withFirstTouch('/go/zalo/one-to-one?utm_source=products&utm_content=one-to-one-inquiry&locale=vi',
    { utm_source: 'facebook', utm_medium: 'paid', utm_campaign: 'je-1to1-dec', utm_content: 'variant-b' });
  const q = new URL(link, 'https://x.test').searchParams;
  assert.equal(q.get('utm_source'), 'facebook'); assert.equal(q.get('utm_campaign'), 'je-1to1-dec'); assert.equal(q.get('utm_content'), 'variant-b'); assert.equal(q.get('locale'), 'vi');
  const none = withFirstTouch('/go/zalo/one-to-one?utm_source=products&utm_content=one-to-one-inquiry&locale=vi', {});
  assert.match(none, /utm_content=one-to-one-inquiry/);
});

test('inquiry link never records checkout_start; it is counted server-side as zalo_click by /go/zalo', () => {
  const src = readFileSync(new URL('../src/components/ProductPage.tsx', import.meta.url), 'utf8');
  const start = src.indexOf('data-inquiry="one-to-one"');
  const block = src.slice(src.lastIndexOf('<a', start), src.indexOf('</a>', start));
  assert.doesNotMatch(block, /checkout_start|recordClientEvent/);
  const api = readFileSync(new URL('../api/go/zalo.ts', import.meta.url), 'utf8');
  assert.match(api, /event: 'zalo_click'[\s\S]*product_id: product[\s\S]*utm_campaign: utmCampaign/);
});
