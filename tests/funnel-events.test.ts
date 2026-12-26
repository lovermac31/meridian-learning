// REVENUE-P1 option B: priced_click and form_open carry only offer_id, lang and a slug source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trafficSource, pricedClick, formOpen } from '../src/lib/conversionEvents';

test('source is utm_source, else referrer host, else direct', () => {
  assert.equal(trafficSource('?utm_source=Zalo', '', 'jurassiclearning.com'), 'zalo');
  assert.equal(trafficSource('', 'https://www.google.com/', 'jurassiclearning.com'), 'www-google-com');
  assert.equal(trafficSource('', 'https://jurassiclearning.com/vi', 'jurassiclearning.com'), 'internal');
  assert.equal(trafficSource('', '', 'jurassiclearning.com'), 'direct');
});
test('priced_click only for links with an offer id', () => {
  assert.deepEqual(pricedClick('baseline-adult', 'vi', 'direct'), { name: 'priced_click', params: { offer_id: 'baseline-adult', lang: 'vi', source: 'direct' } });
  assert.equal(pricedClick(null, 'en', 'direct'), null);
});
test('form_open only for the #book section', () => {
  assert.equal(formOpen('#book', 'en', 'direct')?.name, 'form_open');
  assert.equal(formOpen('#pricing', 'en', 'direct'), null);
});
test('no age wording in the funnel code', () => {
  assert.doesNotMatch(readFileSync('src/lib/conversionEvents.ts', 'utf8'), /18\s?\+|adult|aged|tuổi/i);
});
