// Design review, 28 Dec 2026: on a product's own page the phone bar offered a private lesson, not the product.
// The bar now carries that page's own button, and presses it, so the click is counted once and in the same way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installConversionEvents } from '../src/lib/conversionEvents';
import { headerCta, isProductPath } from '../src/lib/headerCta';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const copy = { cta: 'c', ctaMobile: 'm', ctaHref: '/x', sampleCta: 's' };

test('only one product\'s own page counts as a product page', () => {
  for (const path of ['/products/story-workbooks-l3', '/products/story-workbooks-l3/', '/vi/products/one-to-one', '/vi/products/parent-pack-l2/']) assert.equal(isProductPath(path), true, path);
  for (const path of ['/', '/products', '/products/', '/vi/products', '/private-lessons', '/centres/level-1', '/story-club']) assert.equal(isProductPath(path), false, path);
});

test('the phone bar presses the page\'s own button and adds no second count', () => {
  const bar = read('src/components/MobilePriceBar.tsx');
  assert.match(bar, /main \.product-buy a\[data-primary-cta\]/);
  assert.match(bar, /event\.preventDefault\(\);\s*button\.click\(\);/);
  assert.match(bar, /!product && cta\.offerId \?/, 'no offer data of another product on this button');
  const page = read('src/components/ProductPage.tsx');
  assert.match(page, /data-buy-now=\{card\.id\} data-primary-cta=""/);
  assert.match(page, /data-primary-cta=\{card\.orderOnly \? '' : undefined\}/);
});

test('the header button on a product page keeps its words and address, as an outline', () => {
  const navbar = read('src/components/Navbar.tsx');
  assert.match(navbar, /isProductPath\(getCurrentPathname\(\)\) \? NAV_CTA_QUIET : NAV_CTA\}/);
  assert.deepEqual(headerCta('/products/story-workbooks-l3', 'en', copy), headerCta('/story-club', 'en', copy));
});

test('one tap on the phone bar of the Story Club page counts one waiting-list click', () => {
  const previous = { window: Object.getOwnPropertyDescriptor(globalThis, 'window'), document: Object.getOwnPropertyDescriptor(globalThis, 'document'), navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator') };
  const counted: string[] = [];
  let onClick: ((event: unknown) => void) | undefined;
  const location = { pathname: '/products/story-club', search: '', hash: '', hostname: 'jurassiclearning.com', href: 'https://jurassiclearning.com/products/story-club' };
  const give = (key: string, value: unknown) => Object.defineProperty(globalThis, key, { value, configurable: true });
  give('window', { location, va: (_: string, event: { name: string }) => counted.push(event.name), addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => null, setItem() {} } });
  give('document', { referrer: '', documentElement: { lang: 'en' }, addEventListener: (_: string, listener: typeof onClick) => { onClick = listener; }, removeEventListener() {} });
  give('navigator', { doNotTrack: '0', globalPrivacyControl: false });
  const remove = installConversionEvents();
  try {
    const link = (attributes: Record<string, string>) => {
      const all: Record<string, string> = { href: '/story-club/reserve', ...attributes };
      const element = { getAttribute: (name: string) => all[name] ?? null, hasAttribute: (name: string) => name in all };
      return { closest: () => element };
    };
    const bar = link({ 'data-bar-product': '', 'data-lang': 'en' });
    const own = link({ 'data-primary-cta': '' });
    // The bar's own click handler presses the page's button, so the counter hears both.
    onClick!({ target: bar }); onClick!({ target: own });
    assert.deepEqual(counted, ['reserve_click']);
    // With a key held the bar opens its address in a new tab and presses nothing, so the bar itself counts.
    onClick!({ target: bar, metaKey: true });
    assert.deepEqual(counted, ['reserve_click', 'reserve_click']);
  } finally {
    remove();
    for (const [key, descriptor] of Object.entries(previous)) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else Reflect.deleteProperty(globalThis, key);
  }
});
