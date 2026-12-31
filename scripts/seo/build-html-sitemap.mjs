/** Standalone HTML directories: no client bundle and no SPA routing dependency. */
import { glue } from '../../src/i18n/glue.ts';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolveRouteMetadata } from '../../src/lib/routeMetadata.ts';
const origin = 'https://jurassiclearning.com';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
// Each map lists the pages in its own language. Whatever is not Vietnamese stands on the English map, so no page is lost (VI-13).
// /story-club/reserve is Vietnamese too: its English twin is /en/story-club/reserve.
const isVietnamese = p => p.split('/').includes('vi') || p === '/story-club/reserve';
// routeMetadata does not know the pages of the academy app or these two maps, so their own titles stand here.
const NAMES = {
  '/site-map': 'Site map',
  '/vi/so-do-trang': 'Sơ đồ trang',
  '/student-academy': 'Kids Academy: Literature-Based English',
  '/student-academy/stories': 'Level stories',
  '/vi/student-academy/stories': 'Truyện theo cấp độ',
  '/student-academy/referrals': 'Family Rewards',
  '/school-framework': 'School Framework',
  '/interactive-demo': 'Interactive Demo: Academy Pathway',
  '/evidence': 'Evidence and Responsible Claims',
  '/book-diagnostic': 'Book a Student Thinking Diagnostic',
};
const section = p => p.includes('ai-speaking') ? 0 : p.includes('ielts-speaking-online') ? 1 : /insights|tools|cong-cu|knowledge/.test(p) ? 2 : /series|thinking-cycle|framework|methodology|cefr|teacher/.test(p) ? 3 : /legal|privacy|terms/.test(p) ? 4 : 5;
// Living Story Atlas look: the main site's fonts, palette and paper details, with no client code.
const faces = (await readFile('index.html', 'utf8')).match(/@font-face\{font-family:"Noto Serif[^}]*\}/g).join('');
const css = `${faces}*{box-sizing:border-box}body{margin:0;background:#faf5e9;color:#14243a;font:1rem/1.6 "Aptos","Segoe UI","Helvetica Neue",Arial,sans-serif}
header,.intro{padding:1rem max(1.25rem,calc((100% - 75rem)/2));background:linear-gradient(90deg,transparent calc(50% - 670px),#1e4d3b calc(50% - 602px),#1e4d3b calc(50% + 602px),transparent calc(50% + 670px)),url(/images/atlas/contours-forest.svg) 0 0/600px #1e4d3b;color:#fff}.intro{padding-bottom:2.5rem;margin-bottom:2rem;background-position:0 0,0 -76px}
nav{color:#ead7a8}nav a{display:inline-flex;align-items:center;min-width:44px;min-height:44px;padding:.35rem;color:#fff;font-weight:700;text-underline-offset:4px}
h1,h2{margin:0;font-family:"Noto Serif","Noto Serif Fallback",Georgia,serif;font-weight:600;line-height:1.2}h1{font-size:clamp(2rem,4vw,3rem)}.intro p{max-width:62ch;margin:.75rem 0 0}.intro a{padding:.8rem 0;color:#fff;font-weight:700;text-underline-offset:4px}
main{padding-bottom:3rem}section{width:min(75rem,calc(100% - 2.5rem));margin:0 auto 1.5rem;padding:1.5rem;background:#fffdf8;border:1px solid #e3d6b8;border-left:4px solid #c6a15b;border-radius:18px}
h2{color:#1e4d3b;font-size:1.4rem}ul{margin:.75rem 0 0;padding:0;list-style:none;columns:3 20rem;column-gap:2rem}li{break-inside:avoid}
li a{display:block;min-height:44px;padding:.5rem 0;border-bottom:1px solid #efe6d0;color:#14243a;font-weight:600;text-decoration:none}li a:hover{color:#1e4d3b;text-decoration:underline}
small{display:block;color:#55606e;font-weight:400;overflow-wrap:anywhere}a:focus-visible{outline:3px solid #c6a15b;outline-offset:3px}`;
for (const [route, lang, title, description, headings, otherMap] of [
  ['/site-map', 'en', 'Site map', 'Find every public Jurassic Learning page in English by purpose: guides, curriculum and teaching, policies, books, lessons and programmes.', ['Speaking and writing', 'IELTS by location and language', 'Guides and practice tools', 'Curriculum and teaching', 'Policies', 'Programmes and people'], 'Pages in Vietnamese are on the <a href="/vi/so-do-trang" hreflang="vi">Vietnamese site map</a>.'],
  ['/vi/so-do-trang', 'vi', 'Sơ đồ trang', 'Tìm mọi trang tiếng Việt của Jurassic Learning theo mục đích: sách, buổi học, khóa học, chương trình, phương pháp giảng dạy và chính sách.', ['Luyện nói và viết', 'IELTS theo quốc gia và ngôn ngữ', 'Hướng dẫn và công cụ', 'Chương trình và phương pháp', 'Chính sách', 'Khóa học và đội ngũ'], 'Các trang tiếng Anh có trong <a href="/site-map" hreflang="en">sơ&nbsp;đồ trang tiếng&nbsp;Anh</a>.'],
]) {
  const groups = headings.map(() => []);
  for (const p of paths.filter(p => isVietnamese(p) === (lang === 'vi'))) {
    let label = NAMES[p];
    if (!label) try { label = resolveRouteMetadata(p).title.split('|')[0].trim(); } catch { /* External route: readable path identifies its scope. */ }
    if (!label || /not found|404/i.test(label)) label = p.slice(1).split('/').map((part) => part.charAt(0).toUpperCase() + part.slice(1).replaceAll('-', ' ')).join(' · ');
    groups[section(p)].push(`<li><a href="${esc(p)}">${esc(glue(label))} <small>(${esc(p)})</small></a></li>`);
  }
  // A group with no public page is left out instead of showing an empty heading.
  const body = groups.map((links, i) => (links.length ? `<section><h2>${glue(headings[i])}</h2><ul>${links.join('')}</ul></section>` : '')).join('');
  await mkdir(`dist${route}`, { recursive: true });
  await writeFile(`dist${route}/index.html`, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Jurassic Learning</title><meta name="description" content="${description}"><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${origin}${route}"><link rel="alternate" hreflang="en" href="${origin}/site-map"><link rel="alternate" hreflang="vi" href="${origin}/vi/so-do-trang"><link rel="alternate" hreflang="x-default" href="${origin}/site-map"><meta property="og:type" content="website"><meta property="og:title" content="${title} | Jurassic Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin}${route}"><meta property="og:image" content="${origin}/images/hero-compass-960.webp"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "@id": `${origin}${route}#webpage`, url: `${origin}${route}`, name: `${title} | Jurassic Learning`, description, inLanguage: lang, isPartOf: { "@id": `${origin}/#website` }, publisher: { "@id": `${origin}/#organization` }, primaryImageOfPage: { "@type": "ImageObject", url: `${origin}/images/hero-compass-960.webp` } }).replace(/</g, "\\u003c")}</script><style>${css}</style></head><body><header><nav aria-label="Main"><a href="${lang === 'vi' ? '/vi' : '/'}">Jurassic Learning</a> · <a href="${lang === 'vi' ? '/vi/products' : '/products'}" data-testid="header-products-link">${lang === 'vi' ? 'Sách & Bảng giá' : 'Books & Prices'}</a> · <a href="${lang === 'vi' ? '/site-map' : '/vi/so-do-trang'}" lang="${lang === 'vi' ? 'en' : 'vi'}">${lang === 'vi' ? 'English' : 'Tiếng Việt'}</a></nav></header><main><div class="intro"><h1>${title}</h1><p>${description}</p><p>${otherMap}</p><p><a href="/reading-at-home/" lang="en">Reading at home</a> · <a href="/vi/doc-tieng-anh-tai-nha/" lang="vi">Đọc cùng con</a> · <a href="/zh/english-reading/" lang="zh-Hans">中文阅读指南</a></p></div>${body}</main></body></html>`);
}
console.log(JSON.stringify({ event: 'html_sitemap_built', pages: 2, entries: paths.length, vietnamese: paths.filter(isVietnamese).length }));
