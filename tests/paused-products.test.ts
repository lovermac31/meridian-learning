import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductPage } from '../src/components/ProductPage';
import { ProductsPage } from '../src/components/ProductsPage';
import { PAUSED_PRODUCT_IDS, PROVEN_DELIVERY_IDS } from '../src/config/pausedProducts';
import { PAUSED_COPY, PRODUCTS } from '../src/i18n/content/products';
import { createProductJsonLd } from '../src/lib/structuredData';
import { setServerLocation } from '../src/lib/ssrLocation';
import { expectedInLocale } from './helpers/starters-locale';

// Jay, 24 Dec 2026: no sale without proven delivery. The live state, on every paused product's page and card.
const BUY = /data-buy-now|data-order-code|data-viewer-order|data-paypal|data-checkout|data-payment-qr|data-paypal-link|data-lemonsqueezy|data-portal-buy|paypal\.com|checkout=1|InStock|story-club\/reserve\?/;

for (const locale of ['en', 'vi'] as const) {
  const prefix = locale === 'vi' ? '/vi' : '';
  test(`${locale}: every paused product page shows the waitlist note and nothing to buy with, even from an old checkout link`, () => {
    for (const id of PAUSED_PRODUCT_IDS) {
      if (!expectedInLocale(id, locale)) continue;
      const product = PRODUCTS.find((p) => p.id === id)!;
      assert.ok(product, id);
      for (const search of ['', '?checkout=1']) {
        setServerLocation(`${prefix}/products/${id}${search}`);
        const html = renderToStaticMarkup(createElement(ProductPage, { product, locale }));
        assert.ok(html.includes(`data-paused-waitlist="${id}"`), `${id}: note`);
        assert.ok(html.includes(PAUSED_COPY[locale].note), `${id}: words`);
        assert.doesNotMatch(html, BUY, `${id}${search}: nothing to buy with`);
      }
      assert.match(JSON.stringify(createProductJsonLd(product, locale)), /OutOfStock/, id);
    }
    setServerLocation('/');
  });

  test(`${locale}: the catalogue sells the proven workbook and the services, and only those`, () => {
    setServerLocation(`${prefix}/products`);
    const html = renderToStaticMarkup(createElement(ProductsPage, { locale }));
    setServerLocation('/');
    const onSale = [...html.matchAll(/data-buy-now="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(onSale.includes(PROVEN_DELIVERY_IDS[0]));
    for (const id of PAUSED_PRODUCT_IDS) {
      assert.ok(!onSale.includes(id), id);
      assert.ok(!html.includes(`data-cta="product-${id}"`), id);
    }
    const band = html.match(/data-audience-heroes=""[\s\S]*?<\/section>/)![0];
    assert.doesNotMatch(band, /data-audience-ielts-app|data-audience-price/, 'a hero whose product is paused shows its section, not a price or an unrelated app');
  });
}
