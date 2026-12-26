import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { isHeldPhonicsPage, isPhonicsHoldHost, PHONICS_HELD_HOSTS } from '../src/config/phonicsHold';
import { PHONICS_BOOKS } from '../src/i18n/content/products';
import { getExpectedPublicIndexableRoutes } from '../src/lib/routeMetadata';

// Publication hold (27 Dec 2026): no public path of the phonics series is served on jurassiclearning.com or www.
// Vercel matches `source` with path-to-regexp 6.x {strict, sensitive, delimiter: '/'} and applies redirects before the
// static files, so every phonics file and page is run through the same matcher here.

type Rule = { source: string; destination: string; permanent?: boolean; has?: Array<{ type: string; value?: string }> };
type P2R = { match: (s: string, o?: object) => (p: string) => false | object };
const match = (createRequire(import.meta.url)('path-to-regexp-updated') as P2R).match;
const { redirects } = JSON.parse(fs.readFileSync('vercel.json', 'utf8')) as { redirects: Rule[] };
const HELD = '/phonics-unavailable.html';

const firstMatch = (host: string, pathname: string) =>
  redirects.find((rule) =>
    (rule.has ?? []).every((c) => c.type === 'host' && c.value === host) &&
    Boolean(match(rule.source, { strict: true, sensitive: true, delimiter: '/' })(pathname)));

/** Every file in public/ that belongs to the series, as the address it is served at. */
const files = fs.readdirSync('public', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `/${path.relative('public', path.join(entry.parentPath, entry.name)).split(path.sep).join('/')}`)
  .filter((address) => /phonics/i.test(address) && address !== HELD);
const pages = PHONICS_BOOKS.flatMap((book) => [`/products/${book.id}`, `/vi/products/${book.id}`]);
const series = [...files, ...pages, ...pages.map((page) => `${page}/`)];

test('the series has files in every public folder the rules name', () => {
  for (const folder of ['/audio/phonics/', '/images/products/phonics-', '/images/products/w/phonics-', '/samples/phonics-', '/samples/pages/phonics-', '/samples/small/phonics-']) {
    assert.ok(files.some((address) => address.startsWith(folder)), folder);
  }
  assert.equal(pages.length, PHONICS_BOOKS.length * 2);
});

test('both new hosts send every phonics file and page to the unavailable page, temporarily', () => {
  assert.deepEqual([...PHONICS_HELD_HOSTS], ['jurassiclearning.com', 'www.jurassiclearning.com']);
  for (const host of PHONICS_HELD_HOSTS) {
    for (const address of series) {
      const rule = firstMatch(host, address);
      assert.equal(rule?.destination, HELD, `${host}${address}`);
      assert.equal(rule?.permanent, false, `${host}${address}: the hold is temporary`);
    }
  }
});

test('other hosts are unchanged and only phonics addresses are held', () => {
  for (const host of ['jurassicenglish.com', 'www.jurassicenglish.com']) {
    for (const address of series) assert.notEqual(firstMatch(host, address)?.destination, HELD, `${host}${address}`);
  }
  for (const rule of redirects.filter((r) => r.destination === HELD && !r.source.startsWith('/go/zalo/'))) {
    assert.ok(rule.has?.some((c) => c.type === 'host' && isPhonicsHoldHost(c.value ?? '')), rule.source);
  }
  for (const address of [HELD, '/', '/products', '/products/story-club', '/samples/pages/teacher-pack-l1-pg01.webp', '/images/products/story-club.webp', '/audio/starters/starters-practice-test-1-clip.mp3']) {
    assert.notEqual(firstMatch('jurassiclearning.com', address)?.destination, HELD, address);
  }
});

test('the sitemap leaves the held pages out', () => {
  const routes = getExpectedPublicIndexableRoutes().map((route) => (typeof route === 'string' ? route : (route as { path: string }).path));
  assert.ok(routes.some(isHeldPhonicsPage), 'the phonics pages are still ordinary routes');
  for (const page of pages) assert.ok(isHeldPhonicsPage(page), page);
  assert.equal(isHeldPhonicsPage('/products'), false);
  assert.match(fs.readFileSync('scripts/generate-sitemap.mjs', 'utf8'), /!isHeldPhonicsPage\(p\)/);
  if (fs.existsSync('dist/sitemap.xml')) assert.doesNotMatch(fs.readFileSync('dist/sitemap.xml', 'utf8'), /\/products\/phonics-/);
});
