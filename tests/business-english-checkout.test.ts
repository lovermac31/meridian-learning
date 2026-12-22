import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BUSINESS_FORMATS } from '../src/config/businessEnglish';
import { FAQ, PROGRESS, TERMS, TRACKS, WHO } from '../src/i18n/content/businessGuide';
import { catalogueOffer } from '../src/lib/catalogue';
import { paymentHref } from '../src/config/payment';
import { resolveRouteMetadata } from '../src/lib/routeMetadata';
import { renderRoute } from '../src/entry-server';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('every business format has its own payment prefix and a sound price', () => {
  assert.equal(BUSINESS_FORMATS.length, 6);
  assert.equal(new Set(BUSINESS_FORMATS.map((f) => f.prefix)).size, 6);
  const api = read('api/sample-pack.ts');
  for (const f of BUSINESS_FORMATS) {
    assert.match(f.prefix, /^PR1[A-Z]$/);
    assert.ok(!api.includes(`'${f.prefix}'`), `${f.prefix} is already used by another offer`);
    assert.ok(Number.isSafeInteger(f.amountVnd) && f.amountVnd > 0);
    assert.ok(f.min >= 1 && f.max >= f.min);
  }
});

test('private online costs the same as the catalogue 1-to-1 lesson', () => {
  const online = BUSINESS_FORMATS.find((f) => f.id === 'be-private-online');
  assert.equal(online?.amountVnd, catalogueOffer('lesson-single-adult').price_vnd);
});

test('the learners heading links to the course from the menu and the pricing page', () => {
  for (const file of ['src/components/PricingMenu.tsx', 'src/components/PricingPage.tsx']) {
    const source = read(file);
    assert.match(source, /'\/vi\/business-english' : '\/business-english'\}[^\n]*data-pricing-heading="adult"/);
  }
  const navbar = readFileSync(new URL('../src/components/Navbar.tsx', import.meta.url), 'utf8');
  assert.match(navbar, /'\/vi\/business-english' : '\/business-english'\}\s+onClick=\{\(\) => setIsMobileMenuOpen\(false\)\}\s+data-testid="drawer-business-english-link"/);
});

test('page copy is complete in both languages and has no draft markers', () => {
  const pairs: Array<{ en: string; vi: string }> = [];
  const walk = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    const v = value as Record<string, unknown>;
    if (typeof v.en === 'string' && typeof v.vi === 'string') pairs.push({ en: v.en, vi: v.vi });
    else Object.values(v).forEach(walk);
  };
  [WHO, TRACKS, PROGRESS, TERMS, FAQ].forEach(walk);
  assert.ok(pairs.length > 40);
  for (const { en, vi } of pairs) assert.ok(en.trim() && vi.trim() && en !== vi);
  const all = JSON.stringify(pairs) + read('src/components/BusinessEnglish.tsx') + read('src/components/BusinessCheckout.tsx');
  assert.doesNotMatch(all, /\bproposed\b|dự kiến|đề xuất\)|TBD/i);
});

test('the checkout page renders in both languages, unindexed, and the course page links to it', async () => {
  for (const [prefix, label, waiting] of [['', 'Get my payment code', 'Issued at step 3'], ['/vi', 'Lấy mã thanh toán', 'Cấp ở bước 3']]) {
    const html = await renderRoute(`${prefix}/business-english/checkout`);
    assert.ok(html.includes(label) && html.includes(waiting) && html.includes('data-business-checkout="be-private-in-person"'));
    assert.doesNotMatch(html, /be-vietqr|img\.vietqr|qr\.sepay/);
    assert.ok((await renderRoute(`${prefix}/business-english`)).includes(`href="${prefix}/business-english/checkout?format=`));
  }
  assert.equal(resolveRouteMetadata('/business-english/checkout').robots, 'noindex, nofollow');
  BUSINESS_FORMATS.forEach((format, index) => {
    assert.equal(paymentHref(format.id, 'vi'), `/vi/business-english/checkout?format=${index + 1}`);
    assert.equal(paymentHref(format.id, 'en'), `/business-english/checkout?format=${index + 1}`);
  });
});

test('the page refuses a payment code whose amount is missing or differs from the price shown', () => {
  const source = readFileSync(new URL('../src/components/BusinessCheckout.tsx', import.meta.url), 'utf8');
  assert.match(source, /if \(body\.amount !== format\.amountVnd\) throw new Error\('bad_amount'\)/);
  assert.doesNotMatch(source, /body\.amount\s*:\s*format\.amountVnd/);
});
