import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PRODUCTS, phonicsReaderHref } from '../src/i18n/content/products';
import { ProductPage } from '../src/components/ProductPage';

// Buy path (12 Dec 2026): Phonics Book 1's decision sits above the cover. Order-only; no new checkout.
const product = PRODUCTS.find((p) => p.id === 'phonics-b1')!;
const amp = (s: string) => s.replace(/&amp;/g, '&');
const COPY = {
  vi: ['Bé 4–7 tuổi · PDF để in · 46 tệp MP3 · 79.000₫, mua một lần', 'Đặt mua qua Zalo', 'Xem thử 14 trang miễn phí', 'Xác nhận đơn qua Zalo, rồi thanh toán bằng VietQR. Nhận tài liệu qua Google Drive trong vòng 24 giờ sau khi thanh toán.'],
  en: ['Ages 4–7 · Printable PDF · 46 MP3 tracks · ₫79,000, one-time', 'Order on Zalo', 'View the free 14-page sample', 'Confirm your order on Zalo, then pay via VietQR. Get the files via Google Drive within 24 hours of payment.'],
} as const;

test('hero: summary, order, sample, fulfilment line in that order, before the cover', { skip: 'Phonics sales paused 25 Dec 2026: restore with PHONICS_UNAVAILABLE' }, () => {
  for (const locale of ['vi', 'en'] as const) {
    const html = amp(renderToStaticMarkup(createElement(ProductPage, { product, locale })));
    const at = COPY[locale].map((text) => html.indexOf(text));
    assert.ok(at.every((i) => i > 0), `${locale}: all four present (${at})`);
    assert.deepEqual([...at].sort((a, b) => a - b), at, `${locale}: order`);
    assert.ok(at[3] < html.indexOf('ielts-tool-content'), `${locale}: above the content card`);
    assert.match(html, /insights-button-primary"[^>]*href="\/go\/zalo\/phonics-b1\?utm_source=products"/);
    assert.ok(html.includes(`class="insights-button-secondary" href="${phonicsReaderHref(product)}"`), `${locale}: 14-page reader sample`);
  }
});

test('one order button and one reader link; order code, audio, thumbnails and PayPal stay; no Buy now', { skip: 'Phonics sales paused 25 Dec 2026: restore with PHONICS_UNAVAILABLE' }, () => {
  for (const locale of ['vi', 'en'] as const) {
    const html = amp(renderToStaticMarkup(createElement(ProductPage, { product, locale })));
    const count = (s: string) => html.split(s).length - 1;
    assert.equal(count('href="/go/zalo/phonics-b1?'), 1, `${locale}: one order button`);
    assert.equal(count('data-phonics-reader="phonics-b1"'), 1, `${locale}: one reader link`);
    assert.equal(count('data-price="phonics-b1"'), 1, `${locale}: one price`);
    for (const marker of ['data-sample="phonics-b1"', 'data-phonics-audio="phonics-b1"', 'PHONICS-B1', '7.99']) assert.ok(html.includes(marker), `${locale}: ${marker}`);
    assert.doesNotMatch(html, /data-buy-now/);
  }
});

test('phones: no floating button over a product hero; the bar with Zalo in it leaves while the page shows its own main button', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const phone = css.slice(css.indexOf('html.has-price-bar body'), css.indexOf('/* Reading size'));
  assert.match(phone, /html\.has-price-bar \.zf \{\s*right: 0\.75rem;\s*bottom: calc\(0\.375rem/, 'Zalo sits inside the bar');
  assert.match(phone, /html\.has-price-bar :is\(\[data-contact-panel\], \.je-botui-shell\) \{\s*display: none;/, 'no second floating launcher');
  assert.match(phone, /html\.price-bar-away :is\(\[data-mobile-price-bar\], \.zf\) \{\s*visibility: hidden;/);
  const bar = readFileSync(new URL('../src/components/MobilePriceBar.tsx', import.meta.url), 'utf8');
  assert.match(bar, /main :is\(\[data-primary-cta\], \.insights-button-primary/);
  assert.match(bar, /classList\.toggle\('price-bar-away', onScreen\.size > 0\)/);
});
