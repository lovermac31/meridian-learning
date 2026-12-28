// Walks the main journeys the way a visitor would and stops before anything is sent or paid.
// Every request to another site, to /api/ and to /go/ is blocked, so no payment, message or booking can leave this machine.
// Usage: node scripts/atlas/journeys.mjs <distDir> <outDir> [chromium|webkit|firefox] [path to a Playwright that has that browser]
// ONLY=<pattern> walks just the journeys whose name matches. A page that stops answering fails by name after 60 seconds instead of hanging the run.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';

const [dist, out, engine = 'chromium', modulePath = '@playwright/test'] = process.argv.slice(2);
if (!dist || !out) throw new Error('Usage: journeys.mjs <distDir> <outDir> [engine] [playwright path]');
const playwright = createRequire(import.meta.url)(modulePath);
mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const server = createServer((q, s) => {
  let f = join(dist, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f) && !extname(f)) f = join(dist, 'index.html');
  if (!existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); s.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await playwright[engine].launch();
const results = []; const blockedPosts = [];
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const within = (work, what, ms = 60000) => { let t; return Promise.race([work, new Promise((_, no) => { t = setTimeout(() => no(new Error(`${what}: no answer in ${ms / 1000}s`)), ms); })]).finally(() => clearTimeout(t)); };
const SIZES = { d: [1440, 900], t: [768, 1024], s: [360, 800], m: [390, 844], l: [430, 932] };

async function open(w, h, more = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, locale: 'en-GB', reducedMotion: 'reduce', ...more });
  await context.route('**/*', (r) => { const u = new URL(r.request().url()); return u.origin === base && !/^\/(api|go)\//.test(u.pathname) ? r.continue() : r.abort(); });
  const page = await context.newPage(); page.faults = [];
  page.setDefaultTimeout(20000);
  page.on('pageerror', (e) => page.faults.push(e.message.split('\n')[0]));
  page.on('request', (r) => { if (r.method() !== 'GET') blockedPosts.push(`${r.method()} ${r.url().replace(base, '').slice(0, 80)}`); });
  return page;
}
const go = async (page, path) => { await page.goto(base + path, { waitUntil: 'load' }); await page.locator('h1').first().waitFor({ state: 'visible' }); await page.waitForTimeout(400); };
const at = async (page, path) => { await page.waitForURL((u) => u.pathname + u.search === path || u.pathname === path); await page.locator('h1').first().waitFor({ state: 'visible' }); await page.waitForTimeout(400); };
const press = async (page, href) => { const a = page.locator(`main a[href="${href}"]:visible, header a[href="${href}"]:visible, nav a[href="${href}"]:visible`).first(); await a.scrollIntoViewIfNeeded(); await a.click(); };
const sees = async (page, text) => { await page.locator(`main :text("${text}"):visible`).first().waitFor({ state: 'visible' }); };
const health = (page) => page.evaluate(() => ({
  over: document.documentElement.scrollWidth - innerWidth,
  broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src') && !/^https?:/.test(i.getAttribute('src'))).map((i) => i.getAttribute('src')),
}));

async function journey(name, size, run, more) {
  if (only && !only.test(name)) return;
  const [w, h] = Array.isArray(size) ? size : SIZES[size]; const page = await open(w, h, more); const steps = [];
  let fault = '';
  try { await run(page, (s) => steps.push(s)); const x = await within(health(page), 'last look'); if (x.over > 0) fault = `page is ${x.over}px too wide`; if (x.broken.length) fault = `missing pictures: ${x.broken.slice(0, 3)}`; if (page.faults.length) fault = `script error: ${page.faults[0]}`; } catch (e) { fault = e.message.split('\n')[0].slice(0, 220); }
  const label = `${name}-${w}`;
  await page.screenshot({ path: join(out, `${engine}-${label}.jpg`), type: 'jpeg', quality: 70 }).catch(() => {});
  results.push({ journey: name, width: w, ok: !fault, steps, fault });
  console.log(`${fault ? 'FAIL' : 'pass'} ${name} ${w}px: ${steps.join(' > ')}${fault ? ` | ${fault}` : ''}`);
  await within(page.context().close(), 'closing', 15000).catch((e) => console.log(`  (${e.message})`));
}

for (const size of ['d', 'm']) {
  await journey('parent-buys-a-workbook', size, async (p, step) => {
    await go(p, '/'); step('home');
    await p.locator('nav a[href="/products"]:visible').first().click(); await at(p, '/products'); step('products');
    await press(p, '/products/mango-l2'); await at(p, '/products/mango-l2'); await sees(p, '49,000₫'); step('product, 49,000₫');
    await press(p, '/products/mango-l2?checkout=1'); await p.waitForURL(/checkout=1/); await sees(p, '49,000₫'); await p.locator('main form:visible, main [role="dialog"]:visible, [role="dialog"]:visible, main input:visible').first().waitFor({ state: 'visible' }); step('order form open, same price, nothing sent');
  });
  await journey('vietnamese-parent', size, async (p, step) => {
    await go(p, '/products/mango-l2'); step('English product');
    await press(p, '/vi/products/mango-l2'); await at(p, '/vi/products/mango-l2'); await sees(p, '49.000₫'); step('Vietnamese product, 49.000₫');
    if ((await p.locator('html').getAttribute('lang')) !== 'vi') throw new Error('page language is not vi'); step('page language is Vietnamese');
    await go(p, '/vi/products'); await sees(p, '49.000₫'); step('Vietnamese catalogue');
  });
  // Two faults found in the code reading of 28 Dec 2026: the menu left a filter on, and the language buttons lost it.
  await journey('shop-filters-follow-the-address', size, async (p, step) => {
    const cards = () => p.locator('main .shop-card').count();
    const pressed = (id) => p.locator(`main .shop-chip[aria-pressed="true"]:not(.shop-chip-all)`).filter({ hasText: id }).count();
    const inMenu = async (href) => { const link = p.locator(`header a[href="${href}"]:visible, nav a[href="${href}"]:visible`).first(); if (!(await link.count())) await p.locator('header button[aria-expanded]:visible, nav button[aria-expanded]:visible').last().click(); await link.click(); };
    await go(p, '/products'); const all = await cards(); step(`${all} products`);
    await go(p, '/products?for=teachers'); await p.waitForFunction((n) => document.querySelectorAll('main .shop-card').length < n, all); step(`for teachers: ${await cards()}`);
    await inMenu('/products'); await p.waitForFunction((n) => document.querySelectorAll('main .shop-card').length === n, all); step('the menu shows every product again');
    await p.locator('main .shop-chip:visible').filter({ hasText: '8–10' }).first().click(); await p.waitForURL(/age=8-10/); step('8–10 chosen');
    const vi = p.locator('button[aria-pressed="false"]:visible').filter({ hasText: 'VI' }).first(); if (!(await vi.count())) await p.locator('header button[aria-expanded]:visible, nav button[aria-expanded]:visible').last().click();
    await vi.click(); await p.waitForURL(/\/vi\/products\?age=8-10/); await p.waitForFunction(() => document.documentElement.lang === 'vi');
    if (!(await pressed('8–10'))) throw new Error('the Vietnamese shop lost the chosen age'); step('Vietnamese shop, 8–10 still chosen');
  });
  await journey('story-club-waiting-list', size, async (p, step) => {
    await go(p, '/'); await press(p, '/en/story-club/reserve'); await at(p, '/en/story-club/reserve'); step('home to waiting list');
    const unnamed = await p.evaluate(() => [...document.querySelectorAll('main input:not([type=hidden]), main select, main textarea')].filter((e) => e.offsetParent && !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).map((e) => e.name || e.id));
    if (unnamed.length) throw new Error(`fields without a label: ${unnamed}`); step('every field has a label');
    if (await p.locator('main :text-matches("pay now|card number", "i"):visible').count()) throw new Error('asks for payment'); step('no payment asked');
  });
  await journey('young-reader', size, async (p, step) => {
    await go(p, '/free-stories'); const cards = await p.locator('[data-free-story]:visible').count(); if (!cards) throw new Error('no story cards'); step(`free stories: ${cards} cards`);
    const waiting = await p.locator('[data-pending-pdf]:visible').count(); step(`${cards - waiting} ready to download, ${waiting} marked as not ready yet`);
    await p.locator('[data-free-story-whole]:visible').first().click(); await p.waitForURL(/\/products\/story-workbooks-l1/); await p.locator('h1').first().waitFor({ state: 'visible' }); step('card opens the workbook page');
    await p.locator('main button:visible').filter({ hasText: /sample/i }).first().click(); await p.locator('[role="dialog"] img:visible, dialog img:visible').first().waitFor({ state: 'visible' }); step('sample pages open');
    await p.keyboard.press('Escape'); await p.locator('[role="dialog"]:visible, dialog[open]').first().waitFor({ state: 'hidden' }); step('Escape closes them');
  });
  await journey('school-or-centre', size, async (p, step) => {
    await go(p, '/centres/level-1'); step('centres');
    await go(p, '/schools/demo-request'); await p.locator('main form:visible').first().waitFor({ state: 'visible' }); step('request form');
    const unnamed = await p.evaluate(() => [...document.querySelectorAll('main form input:not([type=hidden]), main form select, main form textarea')].filter((e) => e.offsetParent && !e.labels?.length && !e.getAttribute('aria-label')).map((e) => e.name || e.id));
    if (unnamed.length) throw new Error(`fields without a label: ${unnamed}`); step('every field has a label, nothing sent');
  });
  await journey('adult-learner', size, async (p, step) => {
    await go(p, '/business-english'); step('Business English');
    await press(p, '/business-english/checkout'); await at(p, '/business-english/checkout'); await p.locator('main :text-matches("[0-9]{3},000"):visible').first().waitFor({ state: 'visible' }); step('checkout shows a price, nothing sent');
  });
  await journey('private-lesson', size, async (p, step) => {
    await go(p, '/private-lessons'); await sees(p, '800,000₫'); step('private lessons, 800,000₫');
    await go(p, '/products/one-to-one'); step('lesson packages');
  });
  await journey('help-and-legal', size, async (p, step) => {
    await go(p, '/'); const foot = await p.locator('footer a').evaluateAll((l) => l.map((a) => a.getAttribute('href')));
    for (const want of ['/legal/privacy', '/legal/terms']) if (!foot.some((h) => h?.includes(want))) throw new Error(`footer has no ${want}`);
    if (!foot.some((h) => /^mailto:|zalo/i.test(h || ''))) throw new Error('footer has no way to contact us'); step('footer: privacy, terms, contact');
    await go(p, '/legal/privacy'); step('privacy notice'); await go(p, '/legal/terms'); step('terms');
  });
  await journey('skip-link-and-visible-focus', size, async (p, step) => {
    if (engine === 'webkit') { step('not tested here: Safari leaves links out of the Tab order unless the user turns that on'); return; }
    await go(p, '/'); await p.keyboard.press('Tab');
    const first = await p.evaluate(() => document.activeElement?.textContent?.trim() || ''); if (!/skip/i.test(first)) throw new Error(`first Tab stop is "${first.slice(0, 40)}", not a skip link`); step('first Tab: skip link');
    const plain = [];
    for (let i = 0; i < 14; i += 1) { await p.keyboard.press('Tab'); const f = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e); return { name: (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30), seen: (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 1) || c.boxShadow !== 'none' }; }); if (f && !f.seen) plain.push(f.name); }
    if (plain.length) throw new Error(`no visible focus on: ${plain.join('; ')}`); step('next 14 stops all show focus');
  });
}
await journey('menu-by-keyboard', 'm', async (p, step) => {
  await go(p, '/'); const b = p.locator('button[aria-controls][aria-expanded]:visible').first(); await b.focus(); await p.keyboard.press('Enter');
  await p.locator('[aria-label="Site navigation"]:visible').first().waitFor({ state: 'visible' }); await p.waitForTimeout(400); step('Enter opens the menu');
  if (!(await p.evaluate(() => Boolean(document.activeElement?.closest('[aria-label="Site navigation"], [role="dialog"]'))))) throw new Error('focus did not move into the menu'); step('focus moves in');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500); if ((await b.getAttribute('aria-expanded')) !== 'false') throw new Error('Escape did not close the menu');
  if (!(await b.evaluate((e) => e === document.activeElement))) throw new Error('focus did not return to the menu button'); step('Escape closes it and focus returns');
});

const PAGES = ['/', '/vi', '/products', '/products/mango-l2', '/series/level-1-foundation', '/free-stories', '/story-club', '/private-lessons', '/business-english', '/framework', '/centres/level-1', '/teacher-standards', '/knowledge', '/legal/privacy', '/vi/products', '/vi/private-lessons'];
const look = (name, size, more) => journey(name, size, async (p, step) => {
  for (const path of PAGES) { await within(go(p, path), `${path} opening`); await within(p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); }), `${path} scrolling`); const x = await within(health(p), `${path} checking`); if (x.over > 0) throw new Error(`${path} is ${x.over}px too wide`); if (x.broken.length) throw new Error(`${path} missing ${x.broken[0]}`); if (p.faults.length) throw new Error(`${path} ${p.faults[0]}`); }
  step(`${PAGES.length} pages: no sideways scroll, no missing picture, no script error`);
}, more);
for (const size of Object.keys(SIZES)) await look('pages', size);
await look('zoom-200-percent', [720, 450], { deviceScaleFactor: 2 });
await look('narrow-320', [320, 640]);
await journey('reduced-motion', 'd', async (p, step) => {
  for (const path of ['/', '/products', '/story-club', '/free-stories']) { await go(p, path); const n = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length); if (n) throw new Error(`${path} keeps ${n} endless animations`); }
  step('no endless animation on 4 pages');
});

await browser.close(); server.close();
const failed = results.filter((r) => !r.ok);
writeFileSync(join(out, `${engine}.json`), `${JSON.stringify({ engine, version: browser.version?.() ?? '', results, blockedPosts: [...new Set(blockedPosts)] }, null, 2)}\n`);
console.log(`${engine}: ${results.length - failed.length} of ${results.length} passed; ${blockedPosts.length} outgoing messages tried and blocked`);
process.exit(failed.length ? 1 : 0);
