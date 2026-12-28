/**
 * Every "(US$N)" shown next to a VND price must equal what PayPal charges
 * (usdFromVnd, the approved FX), so it carries no "~" or "≈" (one price form on every page, 28 Dec 2026). The 15 Oct audit found the page saying ~$220
 * while checkout charged US$217; this keeps the two from drifting again.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { usdFromVnd } from '../src/lib/paypal.ts';

const ROOT = resolve(import.meta.dirname, '..');
const FILES = ['young-learners-speaking/index.html', 'src/yl/i18n.vi.json', 'src/i18n/content/overhaul.ts'];
// "5.600.000₫ total (US$217)", "Tổng 5.600.000₫ (US$217)", "800.000₫ (US$31)"
const ESTIMATE = /(\d{1,3}(?:[.,]\d{3})+)₫(?: total)? \(US\$([\d,]+)\)/g;

test('USD estimates next to VND prices match the PayPal amount', () => {
  let checked = 0;
  for (const file of FILES) {
    const text = readFileSync(resolve(ROOT, file), 'utf8');
    for (const m of text.matchAll(ESTIMATE)) {
      const vnd = Number(m[1].replace(/[.,]/g, ''));
      const shown = Number(m[2].replaceAll(',', ''));
      assert.equal(shown, usdFromVnd(vnd), `${file}: ${m[0]} should show US$${usdFromVnd(vnd)}`);
      checked++;
    }
  }
  assert.ok(checked >= 12, `expected at least 12 estimates, found ${checked}`);
});

test('a stated reference rate is the rate behind the figures it describes', async () => {
  const { VND_PER_USD } = await import('../src/lib/paypal.ts');
  const { RATE_VND_PER_USD } = await import('../src/money/currency.ts');
  // The two young learners footnotes describe the "≈" conversions (the US$ figures are checked above); overhaul.ts records the checkout rate.
  for (const [file, rate] of [['young-learners-speaking/index.html', RATE_VND_PER_USD], ['src/yl/i18n.vi.json', RATE_VND_PER_USD], ['src/i18n/content/overhaul.ts', VND_PER_USD]] as const) {
    const shown = ['en-US', 'de-DE'].map((l) => `1 USD ≈ ${rate.toLocaleString(l)}₫`); // comma on English pages, point in Vietnamese
    const stated = readFileSync(resolve(ROOT, file), 'utf8').match(/1 USD ≈ [\d.,]+₫/g) ?? [];
    assert.ok(stated.length > 0, `${file}: states no rate`);
    for (const line of stated) assert.ok(shown.includes(line), `${file}: ${line}`);
  }
});
