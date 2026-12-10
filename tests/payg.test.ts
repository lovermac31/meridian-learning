import test from 'node:test';
import assert from 'node:assert/strict';
import { PAYG_LANGS, chooseLang, isAllowedPath, isLive, priceFor } from '../src/lib/payg';
import { PAYG } from '../src/lib/paygConfig';

const range = { start: '2026-12-15T00:00:00+07:00', end: '2026-12-20T00:00:00+07:00' };

test('the pop-up is live only between start and end', () => {
  assert.equal(isLive(range, Date.parse('2026-12-14T23:59:59+07:00')), false);
  assert.equal(isLive(range, Date.parse(range.start)), true);
  assert.equal(isLive(range, Date.parse(range.end)), false);
  assert.equal(isLive({ start: '', end: '' }, Date.now()), false);
});

test('only the listed routes open it, in both languages', () => {
  for (const path of ['/', '/vi', '/products', '/vi/story-club']) assert.equal(isAllowedPath(PAYG.routes, path), true, path);
  for (const path of ['/story-club/reserve', '/get-started', '/legal/privacy', '/external/pilot', '/internal/pilot-requests', '/tools/ielts-band-score-calculator'])
    assert.equal(isAllowedPath(PAYG.routes, path), false, path);
});

test('the committed window is 14 to 20 December, Vietnam time', () => {
  assert.equal(isLive(PAYG, Date.parse('2026-12-13T23:59:59+07:00')), false);
  assert.equal(isLive(PAYG, Date.parse('2026-12-14T00:00:00+07:00')), true);
  assert.equal(isLive(PAYG, Date.parse('2026-12-20T23:59:59+07:00')), true);
  assert.equal(isLive(PAYG, Date.parse('2026-12-21T00:00:00+07:00')), false);
});

test('language: saved pick, then translated page, then browser, then English', () => {
  assert.equal(chooseLang('th', 'vi', ['es-MX']), 'th');
  assert.equal(chooseLang(null, 'vi', ['es-MX']), 'vi');
  assert.equal(chooseLang(null, 'en', ['zh-CN', 'en']), 'zh');
  assert.equal(chooseLang('xx', '', ['de']), 'en');
});

test('every language has every line; non-English offer pages are announced', () => {
  for (const lang of PAYG_LANGS) {
    const { english, points, ...rest } = PAYG.copy[lang];
    for (const [key, value] of Object.entries(rest)) assert.ok(value.length > 0, `${lang} ${key}`);
    assert.equal(points.length, 2, lang);
    assert.equal(english === '', lang === 'en' || lang === 'vi', lang);
  }
});

test('price follows the market: dong in Vietnam, yuan for Chinese, US dollars elsewhere', () => {
  assert.equal(priceFor(PAYG.amount, 'en', 'Asia/Ho_Chi_Minh'), '800,000 VND');
  assert.equal(priceFor(PAYG.amount, 'vi', 'America/New_York'), PAYG.amount.vi);
  assert.equal(priceFor(PAYG.amount, 'zh', 'Asia/Shanghai'), '约 ¥207（US$31）');
  for (const lang of ['en', 'es', 'th', 'ar'] as const) assert.equal(priceFor(PAYG.amount, lang, 'Asia/Dubai'), 'US$31');
});
