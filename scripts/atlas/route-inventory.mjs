// Writes docs/atlas/ROUTES.csv from the built site: every HTML page, its page family, index state and sitemap state,
// then the pages of the connected sites, which are written by hand in docs/atlas/ROUTES-OTHER.csv.
// The sweep (capture.mjs) opens only rows of kind "app" and "static". The first four columns hold no commas.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.html') ? [join(d, e.name)] : []));
const files = walk('dist');
const site = (() => { try { return readFileSync('dist/sitemap.xml', 'utf8'); } catch { return ''; } })();
const family = (r) => {
  const p = r.replace(/^\/(vi|en|es|pt|id|ms|th|ar|bn|ur)(?=\/)/, '');
  if (p === '/') return 'home';
  if (/^\/(internal|external|plans-pricing-access|my-order|mock-report-pass)/.test(p)) return 'protected';
  if (/^\/film|googlea|404|phonics-unavailable/.test(p)) return 'utility-static';
  if (/ielts-speaking-online|insights|\/tools\/|cong-cu|luyen-noi|live-speaking|official-announcement|business-english|about|ve-thay/.test(p)) return 'adult-professional';
  if (/^\/products\/$/.test(p)) return 'catalogue';
  if (/^\/products\//.test(p)) return 'product';
  if (/^\/series|thinking-cycle|framework|syllabus/.test(p)) return 'academy';
  if (/story-club|free-stories|young-learners|challenges|private-lessons/.test(p)) return 'reading-club';
  if (/teacher|methodology|cefr|audit|pilot|companies|discovery|centres|schools|worldwise/.test(p)) return 'institution';
  return 'support';
};
const look = {}; // static pages: which of them carry the new look
const rows = files.map((f) => {
  const h = readFileSync(f, 'utf8');
  const route = '/' + f.replace(/^dist\//, '').replace(/index\.html$/, '');
  const robots = /<meta[^>]+robots[^>]+>/.exec(h)?.[0] ?? '';
  look[route] = /Noto Serif/.test(h);
  return [route, family(route), robots.includes('noindex') ? 'noindex' : 'index', h.includes('id="root"') ? 'app' : 'static', site.includes(`jurassiclearning.com${route}<`) || site.includes(`jurassiclearning.com${route.replace(/\/$/, '')}<`) ? 'yes' : 'no'];
});
// Pages this domain serves from a separately deployed app (vercel.json rewrites). They are not in dist/.
const PROXIED = ['/student-academy', '/student-academy/stories', '/student-academy/referrals', '/vi/student-academy/stories', '/school-framework', '/interactive-demo', '/evidence', '/book-diagnostic', '/ai-speaking'];
const listed = (r) => (site.includes(`jurassiclearning.com${r}<`) || site.includes(`jurassiclearning.com${r}/<`) ? 'yes' : 'no');
for (const r of PROXIED) rows.push([r, r === '/ai-speaking' ? 'adult-professional' : /academy/.test(r) ? 'academy' : 'institution', 'index', r === '/ai-speaking' ? 'proxied-ai-speaking' : 'proxied-academy-app', listed(r)]);
rows.sort((a, b) => (a[0] < b[0] ? -1 : 1));
// Pages the live site forwards to another address (vercel.json redirects without conditions): built here, never seen there.
const pattern = (source) => new RegExp(`^${source
  .replace(/\/:\w+\*/g, '(?:/(?:.*))?')
  .replace(/(?<!\?):\w+(\((?:[^()]|\([^()]*\))*\))/g, '$1')
  .replace(/(?<!\?):\w+/g, '[^/]+')}$`);
const forwards = JSON.parse(readFileSync('vercel.json', 'utf8')).redirects.filter((r) => !r.has && !r.missing).map((r) => [pattern(r.source), r.destination]);
for (const row of rows) row.push(forwards.find(([source]) => source.test(row[0]))?.[1] ?? '');
// Owner site, open or protected, new look or not and why, and how the page is checked.
const cell = (v) => (/[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
for (const row of rows) {
  const [route, fam, , kind] = row;
  const academy = kind === 'proxied-academy-app';
  const redesigned = kind === 'proxied-ai-speaking' ? 'no: another app serves it, and the live site forwards it'
    : /^\/film\//.test(route) ? 'no: the film pages stay as they are'
    : /^\/google/.test(route) ? 'no: ownership file for Google'
    : kind === 'static' && !look[route] ? 'no'
    : row[5] ? 'yes; the live site forwards visitors to another address' : 'yes';
  const checked = kind === 'proxied-ai-speaking' ? 'not opened on the preview: another app'
    : academy ? 'extra-routes.mjs on the preview: phone and computer, accessibility rules, one heading, width'
    : 'sweep (capture.mjs): phone and computer, accessibility rules, one heading, width; results in ROUTE-RESULTS.csv';
  row.push(academy ? 'academy' : kind === 'proxied-ai-speaking' ? 'other site' : 'main', fam === 'protected' ? 'needs a code or a sign-in; no real data was opened' : 'public', redesigned, checked);
}
const other = readFileSync('docs/atlas/ROUTES-OTHER.csv', 'utf8').trim().split('\n').slice(1);
writeFileSync('docs/atlas/ROUTES.csv', 'route,family,index,kind,in_sitemap,live_redirect,site,access,redesigned,checked_by\n' + rows.map((r) => r.map(cell).join(',')).concat(other).join('\n') + '\n');
const count = (i) => rows.reduce((m, r) => ({ ...m, [r[i]]: (m[r[i]] ?? 0) + 1 }), {});
console.log(rows.length, count(1), count(2), count(3), 'sitemap', count(4));
console.log(rows.filter((r) => r[5]).length, 'forwarded to another site when live;', other.length, 'rows for connected sites');
