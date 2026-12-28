// Code check, 28 Dec 2026: the new age and level choices in the shop reached the visit counters, in names and in the
// page address. An age somebody chooses here is often a child's, so no counter may see it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countedAddress } from '../src/lib/analyticsConsent';
import { SHOP_FILTER_VALUES } from '../src/lib/shopCatalogue';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('no counted address holds an age or a level; everything else in it stays', () => {
  const page = 'https://jurassiclearning.com/vi/products';
  for (const age of SHOP_FILTER_VALUES.age) {
    assert.equal(countedAddress(`${page}?age=${age}&for=home&utm_source=home-finder`), `${page}?for=home&utm_source=home-finder`);
    assert.equal(countedAddress(`${page}?age=${age}`), page);
  }
  for (const level of SHOP_FILTER_VALUES.level) assert.equal(countedAddress(`${page}?for=teachers&level=${level}#list`), `${page}?for=teachers#list`);
  for (const same of [page, `${page}#list`, `${page}?utm_source=zalo&package=level-1`, `${page}?for=home#a?age=4`]) assert.equal(countedAddress(same), same);
});

test('the counters are given that address, and names without the value', () => {
  assert.match(read('src/lib/analyticsConsent.ts'), /\{ \.\.\.event, url: countedAddress\(url\) \}/);
  assert.match(read('src/lib/ga4.ts'), /'config', GA4_MEASUREMENT_ID, \{ page_location: countedAddress\(window\.location\.href\), page_referrer: countedAddress\(document\.referrer\) \}/);
  assert.match(read('src/components/ProductsPage.tsx'), /key === 'age' \|\| key === 'level' \? `products_segment_\$\{key\}`/);
  assert.match(read('src/components/home/HomeSections.tsx'), /track\('home_age'\)/);
});
