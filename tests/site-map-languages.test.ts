import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

// VI-13 (28 Dec 2026): each HTML site map lists the pages in its own language, and the two together list every public page.
const VI = ['/vi', '/vi/products', '/vi/pricing', '/vi/so-do-trang', '/vi/student-academy/stories', '/ai-speaking/vi/pricing', '/story-club/reserve'];
// "/videos" only starts with the letters "vi"; "/ms/..." is a page in a third language.
const EN = ['/', '/products', '/pricing', '/site-map', '/student-academy/stories', '/ai-speaking/pricing', '/en/story-club/reserve', '/videos', '/ms/insights/ielts'];

/** The real script on a small sitemap.xml, in a folder of its own. */
function buildMaps() {
  const root = process.cwd();
  const folder = mkdtempSync(path.join(tmpdir(), 'jl-site-map-'));
  try {
    mkdirSync(path.join(folder, 'dist'));
    copyFileSync('index.html', path.join(folder, 'index.html'));
    writeFileSync(path.join(folder, 'dist/sitemap.xml'), [...EN, ...VI].map((p) => `<loc>https://jurassiclearning.com${p}</loc>`).join('\n'));
    const tsx = pathToFileURL(createRequire(path.join(root, 'package.json')).resolve('tsx')).href;
    execFileSync(process.execPath, ['--import', tsx, path.join(root, 'scripts/seo/build-html-sitemap.mjs')], { cwd: folder });
    return { en: readFileSync(path.join(folder, 'dist/site-map/index.html'), 'utf8'), vi: readFileSync(path.join(folder, 'dist/vi/so-do-trang/index.html'), 'utf8') };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
const entries = (html: string) => new Map([...html.matchAll(/<li><a href="([^"]*)">(.*?) <small>/g)].map((m) => [m[1], m[2]]));

test('the Vietnamese map lists the Vietnamese pages, the English map all others, and no page is lost', () => {
  const maps = buildMaps();
  const vi = entries(maps.vi), en = entries(maps.en);
  assert.deepEqual([...vi.keys()].sort(), [...VI].sort());
  assert.deepEqual([...en.keys()].sort(), [...EN].sort());

  // Each page leads to the other map, in the menu and in the first lines.
  assert.match(maps.vi, /<header>.*<a href="\/site-map" lang="en">English<\/a>.*<\/header>.*<a href="\/site-map" hreflang="en">sơ&nbsp;đồ trang tiếng&nbsp;Anh<\/a>/s);
  assert.match(maps.en, /<header>.*<a href="\/vi\/so-do-trang" lang="vi">Tiếng Việt<\/a>.*<\/header>.*<a href="\/vi\/so-do-trang" hreflang="vi">Vietnamese site map<\/a>/s);

  // Names, not addresses read aloud ("Vi · So do trang").
  assert.equal(vi.get('/vi/so-do-trang'), 'Sơ\u00a0đồ trang');
  assert.equal(vi.get('/vi/student-academy/stories'), 'Truyện theo cấp\u00a0độ');
  assert.equal(en.get('/student-academy/stories'), 'Level stories');
  for (const [address, name] of vi) if (address.startsWith('/vi')) assert.doesNotMatch(name, /^Vi( ·|$)/, address);
});
