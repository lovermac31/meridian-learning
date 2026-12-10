import test from 'node:test';
import assert from 'node:assert/strict';
import { isAllowedPath, isLive } from '../src/lib/payg';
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
