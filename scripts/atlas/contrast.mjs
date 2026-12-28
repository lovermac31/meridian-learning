// Measures text contrast the way axe cannot: axe gives up when text sits over a background picture (our contour pattern),
// so this walks up to the nearest solid colour, blends every see-through layer on the way, and works out the ratio itself.
// It also lists pages whose title and first section heading start at slightly different left edges.
// Usage: node scripts/atlas/contrast.mjs <distDir> <all|route,route> [width] [port]
// Needs 4.5:1 for normal text and 3:1 for large text (24px, or 18.66px bold). Text over photos or gradients is counted, not judged.
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const [dist, routes, width = '1440', port = '4397'] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = createServer((q, s) => {
  let f = join(dist, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f) && !extname(f)) f = join(dist, 'index.html');
  if (!existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); s.end(readFileSync(f));
}).listen(Number(port));

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name === 'index.html' ? [join(d, e.name)] : []));
const list = routes === 'all'
  ? walk(dist).filter((f) => !f.includes('/film/')).map((f) => f.slice(dist.replace(/\/$/, '').length, -'index.html'.length) || '/').sort()
  : routes.split(',');

const measure = () => {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const memo = new Map();
  const rgba = (value) => {
    if (!memo.has(value)) { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1); const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data; memo.set(value, [r, g, b, a / 255]); }
    return memo.get(value);
  };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = (c) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const isPattern = (img) => /svg/i.test(img) && !/gradient/i.test(img);
  const low = []; let judged = 0; let unjudged = 0;
  const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (nodes.nextNode()) {
    const text = nodes.currentNode.textContent.trim(); const el = nodes.currentNode.parentElement;
    if (!/[\p{L}\p{N}]/u.test(text) || seen.has(el) || el.closest('script,style,noscript,[disabled],[aria-disabled="true"],option')) continue;
    seen.add(el);
    const box = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (box.width < 2 || box.height < 2 || cs.visibility === 'hidden' || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const layers = []; let photo = false; let fade = 1; let base = [255, 255, 255, 1];
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n); const bg = rgba(s.backgroundColor);
      if (s.backgroundImage !== 'none' && !isPattern(s.backgroundImage)) { photo = true; break; }
      if (bg[3] > 0) layers.push(bg);
      if (bg[3] >= 0.995) { base = layers.pop(); break; }
      fade *= Number(s.opacity);
    }
    if (photo) { unjudged += 1; continue; }
    const back = layers.reverse().reduce((under, layer) => over(layer, under), base);
    const ink = rgba(cs.color); const front = over([ink[0], ink[1], ink[2], ink[3] * fade], back);
    const [hi, lo] = [lum(front), lum(back)].sort((a, b) => b - a); const ratio = (hi + 0.05) / (lo + 0.05);
    const size = parseFloat(cs.fontSize); const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
    judged += 1;
    if (ratio < (large ? 3 : 4.5) - 0.005) {
      el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect();
      const stack = document.elementsFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2);
      const cover = stack.find((n) => !n.contains(el) && !el.contains(n) && (n.tagName === 'IMG' || n.tagName === 'VIDEO' || rgba(getComputedStyle(n).backgroundColor)[3] > 0.5));
      low.push({ ratio: ratio.toFixed(2), front: hex(front), back: hex(back), size: Math.round(size), large, over: cover ? cover.tagName.toLowerCase() : '', cls: String(el.className?.baseVal ?? el.className).slice(0, 70), tag: el.tagName.toLowerCase(), text: text.slice(0, 40) });
    }
  }
  scrollTo(0, 0);
  const h1 = [...document.querySelectorAll('h1')].find((e) => e.offsetParent);
  const h2 = h1 && [...document.querySelectorAll('h2')].find((e) => e.offsetParent && e.getBoundingClientRect().top > h1.getBoundingClientRect().bottom + 80 && getComputedStyle(e).textAlign !== 'center');
  const gap = h1 && h2 && getComputedStyle(h1).textAlign !== 'center' ? Math.round(h1.getBoundingClientRect().left - h2.getBoundingClientRect().left) : 0;
  return { low, judged, unjudged, gap };
};

const browser = await chromium.launch(); const groups = new Map(); const edges = []; const failed = []; const thin = []; let judged = 0; let unjudged = 0;
const queue = [...list];
const openPage = async () => {
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 }, reducedMotion: 'reduce' });
  await page.route('**/*', (r) => { const u = new URL(r.request().url()); return u.host === `localhost:${port}` && !u.pathname.startsWith('/api/') ? r.continue() : r.abort(); });
  return page;
};
// A tab that stops answering must not stop the whole run: each page has 90 seconds, then it is listed as failed and a new tab takes over.
const within = (work, ms) => { let t; return Promise.race([work, new Promise((_, no) => { t = setTimeout(() => no(new Error(`no answer in ${ms / 1000}s`)), ms); })]).finally(() => clearTimeout(t)); };
let done = 0;
const worker = async () => {
  let page = await openPage();
  for (let route = queue.shift(); route; route = queue.shift()) {
    try {
      const m = await within((async () => {
        await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('h1', { state: 'attached', timeout: 20000 }); await page.waitForTimeout(500);
        return page.evaluate(measure);
      })(), 90000);
      judged += m.judged; unjudged += m.unjudged; if (m.judged < 12) thin.push(`${route} (${m.judged})`);
      if (Math.abs(m.gap) >= 4 && Math.abs(m.gap) <= 48) edges.push(`${route} ${m.gap}px`);
      for (const x of m.low) {
        const k = `${x.ratio} ${x.front} on ${x.back} ${x.large ? 'large' : `${x.size}px`}${x.over ? ` [over ${x.over}]` : ''} <${x.tag}> ${x.cls}`;
        const g = groups.get(k) ?? { n: 0, routes: new Set(), text: x.text }; g.n += 1; g.routes.add(route); groups.set(k, g);
      }
    } catch (e) { failed.push(`${route}: ${String(e.message).split('\n')[0]}`); page.close().catch(() => {}); page = await openPage(); }
    done += 1; if (done % 25 === 0) process.stderr.write(`${done}/${list.length} pages, ${failed.length} failed\n`);
  }
  page.close().catch(() => {});
};
await Promise.all([worker(), worker(), worker()]);
console.log(`${list.length} pages at ${width}px: ${judged} texts judged, ${unjudged} over photos or gradients not judged, ${groups.size} low-contrast styles, ${failed.length} pages failed to load`);
for (const f of failed) console.log(`FAILED ${f}`);
if (thin.length) console.log(`pages with fewer than 12 texts, check they really loaded: ${thin.join(', ')}`);
for (const [k, g] of [...groups].sort((a, b) => b[1].routes.size - a[1].routes.size)) console.log(`${g.routes.size} pages, ${g.n} texts | ${k} | "${g.text}" | ${[...g.routes][0]}`);
console.log(`title and first section start at different left edges on ${edges.length} pages: ${edges.join(', ')}`);
await browser.close(); server.close();
process.exit(groups.size || failed.length ? 1 : 0);
