// Lab speed check: the original build and the new build, measured in turn on the same machine so background load hits both.
// Usage: node scripts/atlas/perf.mjs <before> <after> <out.json> [runs]   Env: ROUTES="/,/products" SIZES=m,d
// <before> and <after>: a built folder, or the address of a running preview on this machine (http://127.0.0.1:4392), or "-" for none.
// The academy, the book library and the game are measured the same way; give their pages in ROUTES.
// Phone: 4x slower processor, 1.6 Mbit/s, 150 ms delay. Desktop: 10 Mbit/s, 40 ms. Outside addresses are blocked.
// This is a lab result. It is not the p75 of real visitors, which only live field data can give.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import { chromium } from '@playwright/test';

const [before, after, out, runs = '5'] = process.argv.slice(2);
if (!before || !after || !out || (before === '-' && after === '-')) throw new Error('Usage: perf.mjs <before folder, address or -> <after folder, address or -> <out.json> [runs]');
const routes = (process.env.ROUTES || '/,/vi/,/products,/series/level-1-foundation,/free-stories,/story-club,/framework,/business-english,/products/mango-l2,/products/mango-l2?checkout=1').split(',');
const sizes = { m: { width: 390, height: 844, cpu: 4, kbps: 1600, rtt: 150 }, d: { width: 1440, height: 900, cpu: 1, kbps: 10000, rtt: 40 } };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };
const packed = new Map();

function serve(root) {
  if (root === '-') return null;
  if (/^http:/.test(root)) {
    if (new URL(root).hostname !== '127.0.0.1') throw new Error('Only previews on this machine: http://127.0.0.1:<port>');
    return { base: new URL(root).origin };
  }
  return new Promise((done) => {
    const server = createServer((q, s) => {
      const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
      const file = [join(root, path), join(root, path, 'index.html')].find((f) => existsSync(f) && statSync(f).isFile());
      if (!file) { s.writeHead(404); return s.end(); }
      const type = types[extname(file)] || 'application/octet-stream';
      const text = /text|javascript|json|svg/.test(type);
      if (!packed.has(file)) packed.set(file, text ? brotliCompressSync(readFileSync(file), { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) : readFileSync(file));
      s.writeHead(200, { 'content-type': type, 'cache-control': 'public, max-age=60', ...(text ? { 'content-encoding': 'br' } : {}) });
      s.end(packed.get(file));
    }).listen(0, '127.0.0.1', () => done({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

const watch = () => {
  window.__v = { lcp: 0, lcpEl: '', cls: 0, tbt: 0, fcp: 0, inp: 0 };
  const on = (type, fn, more = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...more }); } catch { /* not supported */ } };
  on('largest-contentful-paint', (e) => { window.__v.lcp = e.startTime; window.__v.lcpEl = (e.element?.tagName || '') + ' ' + (e.url ? e.url.split('/').pop() : (e.element?.textContent || '').trim().slice(0, 40)); });
  let from = 0, last = 0, sum = 0; // The worst burst of shifts, as the Web Vitals definition counts it.
  on('layout-shift', (e) => { if (e.hadRecentInput) return; if (e.startTime - last > 1000 || e.startTime - from > 5000) { from = e.startTime; sum = 0; } last = e.startTime; sum += e.value; window.__v.cls = Math.max(window.__v.cls, sum); });
  on('longtask', (e) => { window.__v.tbt += Math.max(0, e.duration - 50); });
  on('paint', (e) => { if (e.name === 'first-contentful-paint') window.__v.fcp = e.startTime; });
  on('event', (e) => { if (e.interactionId) window.__v.inp = Math.max(window.__v.inp, e.duration); }, { durationThreshold: 16 });
};

const at = (list, q) => { const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)]; };
const sides = { before: await serve(before), after: await serve(after) };
const browser = await chromium.launch();
const samples = [];
for (const size of (process.env.SIZES || 'm,d').split(',')) for (const route of routes) for (let n = 0; n < Number(runs); n++) {
  for (const side of (n % 2 ? ['after', 'before'] : ['before', 'after']).filter((x) => sides[x])) {
    const c = sizes[size];
    const context = await browser.newContext({ viewport: { width: c.width, height: c.height }, isMobile: size === 'm', hasTouch: size === 'm', deviceScaleFactor: size === 'm' ? 2 : 1 });
    await context.route((u) => u.hostname !== '127.0.0.1' || u.pathname.startsWith('/api/'), (r) => r.abort());
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: c.rtt, downloadThroughput: c.kbps * 125, uploadThroughput: 750 * 125 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: c.cpu });
    let bytes = 0; cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
    await page.addInitScript(watch);
    const r = await page.goto(sides[side].base + route, { waitUntil: 'load', timeout: 90000 }).catch(() => null);
    if (!r || r.status() !== 200) { samples.push({ size, route, side, failed: r?.status() ?? 'timeout' }); await context.close(); continue; }
    await page.waitForTimeout(2500);
    const loadedKb = Math.round(bytes / 1024);
    for (const spot of ['header button:visible', 'summary:visible']) { const el = page.locator(spot).first(); if (await el.count()) await el.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(350); }
    samples.push({ size, route, side, kb: loadedKb, ...(await page.evaluate(() => window.__v)) });
    await context.close();
  }
}
await browser.close(); Object.values(sides).forEach((s) => s?.server?.close());
const rows = [];
for (const size of (process.env.SIZES || 'm,d').split(',')) for (const route of routes) {
  const row = { size, route };
  for (const side of ['before', 'after']) {
    const s = samples.filter((x) => x.size === size && x.route === route && x.side === side && !x.failed);
    row[side] = !sides[side] ? { n: 0, failed: 'not measured' } : s.length ? { n: s.length, lcp: Math.round(at(s.map((x) => x.lcp), 0.5)), lcp75: Math.round(at(s.map((x) => x.lcp), 0.75)), lcpFromTo: [Math.round(Math.min(...s.map((x) => x.lcp))), Math.round(Math.max(...s.map((x) => x.lcp)))], cls75: +at(s.map((x) => x.cls), 0.75).toFixed(3), tbt: Math.round(at(s.map((x) => x.tbt), 0.5)), inp75: Math.round(at(s.map((x) => x.inp), 0.75)), kb: at(s.map((x) => x.kb), 0.5), el: s.at(-1).lcpEl } : { n: 0, failed: samples.find((x) => x.size === size && x.route === route && x.side === side)?.failed };
  }
  rows.push(row);
  const f = (x) => x.n ? `LCP ${x.lcp}/${x.lcp75} (${x.lcpFromTo.join('-')}) CLS ${x.cls75} TBT ${x.tbt} INP ${x.inp75} ${x.kb}KB` : (x.failed === 'not measured' ? '-' : `failed ${x.failed}`);
  console.log(`${size} ${route.padEnd(22)} before ${f(row.before)} | after ${f(row.after)} | ${row.after.el || ''}`);
}
writeFileSync(out, JSON.stringify({ runs: Number(runs), rows, samples }, null, 1));
