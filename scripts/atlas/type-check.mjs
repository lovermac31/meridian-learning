// Lists the computed heading font, weight and size on given pages, so English and Vietnamese pages can be compared.
// Usage: node scripts/atlas/type-check.mjs <distDir> <route,route> [port]
// With "all" instead of routes it finds the fewest pages that together show every heading style, and lists serif headings that are not weight 600.
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';
const [dist, routes, port = '4396'] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = createServer((q, s) => {
  let f = join(dist, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }); s.end(readFileSync(f));
}).listen(Number(port));
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.route('**/*', (r) => { const u = new URL(r.request().url()); return u.host === `localhost:${port}` && !u.pathname.startsWith('/api/') ? r.continue() : r.abort(); });
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name === 'index.html' ? [join(d, e.name)] : []));
const cover = () => {
  const pages = walk(dist).filter((f) => !f.includes('/film/')).map((f) => [f.slice(dist.length, -'index.html'.length).replace(/(.)\/$/, '$1') || '/', new Set([...readFileSync(f, 'utf8').matchAll(/<(h[123])\b([^>]*)>/g)].map((m) => { const c = /class="([^"]*)"/.exec(m[2])?.[1]; return `${m[1]}|${c || `none in ${f.slice(dist.length).split('/').slice(1, 3).join('/')}`}`; }))]);
  const left = new Set(pages.flatMap(([, s]) => [...s])); const picked = [];
  while (left.size) { const [r, s] = pages.map(([r, s]) => [r, [...s].filter((x) => left.has(x))]).sort((x, y) => y[1].length - x[1].length)[0]; if (!s.length) break; picked.push(r); s.forEach((x) => left.delete(x)); }
  return picked;
};
if (routes === 'all') {
  const seen = new Map(); const picked = cover(); console.log(`${picked.length} pages cover every heading style`);
  for (const route of picked) {
    await page.goto(`http://localhost:${port}${/^\/(young-learners-speaking|challenges|site-map)\b|^\/vi\/(luyen-noi-ielts|so-do-trang)/.test(route) ? `${route}/` : route}`, { waitUntil: 'load' }); await page.waitForTimeout(400);
    for (const [k, v] of await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].map((e) => { const c = getComputedStyle(e); return [`${e.tagName} ${c.fontWeight} ${c.fontFamily.split(',')[0]} .${e.className}`, e.innerText.slice(0, 40)]; }))) if (!seen.has(k)) seen.set(k, `${route} | ${v}`);
  }
  for (const [k, v] of [...seen].sort()) if (!(k.includes('Noto Serif') && / 600 /.test(k))) console.log(`${k.slice(0, 150)}  <-  ${v}`);
  await browser.close(); server.close(); process.exit(0);
}
for (const route of routes.split(',')) {
  await page.goto(`http://localhost:${port}${route}`, { waitUntil: 'load' }); await page.waitForTimeout(400);
  const rows = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].filter((e) => e.offsetParent).slice(0, 6).map((e) => { const c = getComputedStyle(e); return `${e.tagName} ${c.fontWeight} ${c.fontSize} ${c.fontFamily.split(',')[0]} | ${e.innerText.slice(0, 44).replace(/\n/g, ' ')}`; }));
  console.log(`\n${route}\n  ${rows.join('\n  ')}`);
}
await browser.close(); server.close();
