// AXE=1 runs the accessibility rules as well. LIST=<ROUTES.csv> visits every address in that file; CSV=<file> writes one line per page and width.
// WORKERS=<n> sets how many pages run at once. A page that stops answering is tried again in a new browser, three times at most, and counted. Usage: node scripts/atlas/capture.mjs <distDir> <outDir> [port]. Serves a built dist locally, blocks every other host and all
// API calls, and captures one page per family at desktop and phone widths, with overflow, image and axe results in results.json.
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const [dist, out, port = '4391'] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.xml': 'text/xml' };
const server = createServer((q, s) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
  let f = join(dist, path);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  // SPA=1 serves a client-only build, where routes have no HTML file of their own.
  if (!existsSync(f) && process.env.SPA && !extname(f)) f = join(dist, 'index.html');
  if (!existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); s.end(readFileSync(f));
});
// RUNNING=1 captures an app that is already serving on that port (the academy app) instead of a built folder.
if (!process.env.RUNNING) server.listen(Number(port));
const LISTED = process.env.LIST ? readFileSync(process.env.LIST, 'utf8').trim().split('\n').slice(1).map((l) => l.split(',')).filter((c) => /^(app|static)$/.test(c[3])) : null;
const FAMILY = Object.fromEntries((LISTED ?? []).map((c) => [c[0], c[1]]));
const ROUTES = LISTED ? LISTED.map((c) => c[0]) : (process.env.ROUTES ?? '/,/vi/,/products/,/vi/products/,/products/story-workbooks-l1/,/products/ielts-writing-band-up/,/series/level-1-foundation/,/series/level-1-foundation/syllabus/,/series/compare/,/thinking-cycle/analyze/,/framework/,/story-club/,/story-club/reserve/,/free-stories/,/private-lessons/,/teacher-standards/,/methodology/,/pilot-programme/,/companies/,/pricing/,/knowledge/,/insights/,/ielts-speaking-online/,/business-english/,/business-english/checkout/,/about/nathaniel-jay-adams/,/get-started/,/legal/privacy/,/my-order/,/young-learners-speaking/,/challenges/one-change/').split(',');
mkdirSync(out, { recursive: true });
const results = []; let retried = 0;
const run = async (browser, route, [name, width, height]) => {
  const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })).newPage();
  const bad = []; const errors = [];
  await page.route('**/*', (r) => { const u = new URL(r.request().url()); return u.host === `localhost:${port}` && !u.pathname.startsWith('/api/') ? r.continue() : r.abort(); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/_vercel/')) bad.push(new URL(r.url()).pathname); });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  // Canonical links carry no trailing slash; only the static folders keep one.
  const url = /^\/(young-learners-speaking|challenges|site-map)\b|^\/vi\/(luyen-noi-ielts|so-do-trang)/.test(route) ? route : route.replace(/(.)\/$/, '$1');
  await page.goto(`http://localhost:${port}${url}`, { waitUntil: 'load' });
  await page.waitForTimeout(700);
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth, height: document.body.scrollHeight, h1: document.querySelectorAll('h1').length, title: document.querySelector('h1')?.innerText.slice(0, 70), broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc && i.getClientRects().length).map((i) => i.currentSrc.slice(-60)) }));
  // AXE=1 adds the WCAG 2.2 AA rules; each entry is the rule, how many elements, and the first three.
  const axe = process.env.AXE ? (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map((v) => ({ id: v.id, n: v.nodes.length, at: v.nodes.slice(0, 3).map((x) => `${x.target.join(' ').slice(-90)} | ${(x.any[0]?.message ?? '').replace(/.*insufficient color contrast of /, '').slice(0, 110)}`) })) : undefined;
  const slug = route.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home';
  await page.screenshot({ path: join(out, `${slug}-${name}.jpg`), type: 'jpeg', quality: 60, fullPage: true });
  await page.context().close();
  return { route, view: name, ...m, axe, bad: [...new Set(bad)], errors };
};
const LIMIT = Number(process.env.LIMIT ?? 90000);
const within = (work, ms) => { let t; return Promise.race([work, new Promise((_, no) => { t = setTimeout(() => no(new Error(`no answer in ${ms / 1000}s`)), ms); })]).finally(() => clearTimeout(t)); };
async function worker() {
  let browser = await chromium.launch(); let used = 0;
  const renew = async () => { await within(browser.close(), 8000).catch(() => {}); browser = await chromium.launch(); used = 0; };
  for (let j; (j = jobs.shift()); ) {
    for (let tries = 1; ; tries += 1) {
      const work = run(browser, ...j); work.catch(() => {});
      try { results.push({ ...(await within(work, LIMIT)), tries }); break; } catch (e) {
        await renew();
        if (tries === 3) { results.push({ route: j[0], view: j[1][0], failed: String(e).slice(0, 200), tries }); break; }
        retried += 1;
      }
    }
    if ((used += 1) >= 40) await renew();
    if (results.length % 50 === 0) console.log(`  ${results.length} done, ${jobs.length} waiting, ${retried} tried again`);
  }
  await within(browser.close(), 8000).catch(() => {});
}
const jobs = ROUTES.flatMap((r) => [['d', 1440, 900], ['m', 390, 844], ['t', 1024, 768]].filter(([n]) => (process.env.SIZES ?? 'd,m').split(',').includes(n)).map((v) => [r, v]));
await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 6) }, worker));
writeFileSync(join(out, 'results.json'), JSON.stringify(results.sort((a, b) => (a.route + a.view < b.route + b.view ? -1 : 1)), null, 1));
const flag = results.filter((r) => r.failed || r.overflow > 0 || r.broken?.length || r.bad?.length || r.errors?.length || r.axe?.length || r.h1 !== 1 || /could not (be found|find that page)|không tìm thấy/i.test(r.title ?? ''));
console.log(`${results.length} captures, ${flag.length} flagged, ${retried} tried again after the browser stopped answering`); for (const f of flag) console.log(JSON.stringify(f).slice(0, 300));
if (process.env.AXE) { const by = {}; for (const r of results) for (const v of r.axe ?? []) (by[v.id] ??= []).push(`${r.route} ${r.view} x${v.n}: ${v.at[0]}`); for (const [id, w] of Object.entries(by)) { console.log(`AXE ${id}: ${w.length} pages`); for (const l of w.slice(0, 6)) console.log('  ' + l); } }
if (process.env.CSV) writeFileSync(process.env.CSV, `route,family,view,heading,h1,overflow_px,missing_pictures,failed_requests,script_errors,axe_issues,tries,result\n${results.map((r) => [r.route, FAMILY[r.route] ?? '', r.view, `"${(r.title ?? '').replace(/\s+/g, ' ').replace(/"/g, "'")}"`, r.h1 ?? '', r.overflow ?? '', r.broken?.length ?? '', r.bad?.length ?? '', r.errors?.length ?? '', r.axe?.reduce((n, v) => n + v.n, 0) ?? '', r.tries, flag.includes(r) ? 'LOOK' : 'ok'].join(',')).join('\n')}\n`);
server.close(); process.exit(0);
