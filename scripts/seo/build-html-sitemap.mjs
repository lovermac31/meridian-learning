/** Standalone HTML directories: no client bundle and no SPA routing dependency. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolveRouteMetadata } from '../../src/lib/routeMetadata.ts';
const origin = 'https://jurassiclearning.com';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const section = p => p.includes('ai-speaking') ? 0 : p.includes('ielts-speaking-online') ? 1 : /insights|tools|cong-cu|knowledge/.test(p) ? 2 : /series|thinking-cycle|framework|methodology|cefr|teacher/.test(p) ? 3 : /legal|privacy|terms/.test(p) ? 4 : 5;
for (const [route, lang, title, description, headings] of [
  ['/site-map', 'en', 'Site map', 'Find every public Jurassic Learning learning page, grouped by purpose: speaking and writing, IELTS markets, guides, curriculum, policies and programmes.', ['Speaking and writing', 'IELTS by location and language', 'Guides and practice tools', 'Curriculum and teaching', 'Policies', 'Programmes and people']],
  ['/vi/so-do-trang', 'vi', 'Sơ đồ trang', 'Tìm các trang công khai của Jurassic Learning theo mục đích học: luyện nói và viết, IELTS theo thị trường, hướng dẫn, chương trình, chính sách và khóa học.', ['Luyện nói và viết', 'IELTS theo quốc gia và ngôn ngữ', 'Hướng dẫn và công cụ', 'Chương trình và phương pháp', 'Chính sách', 'Khóa học và đội ngũ']],
]) {
  const groups = headings.map(() => []);
  for (const p of paths) {
    let label;
    try { label = resolveRouteMetadata(p).title.split('|')[0].trim(); } catch { /* External route: readable path identifies its scope. */ }
    if (!label || /not found|404/i.test(label)) label = p.slice(1).replaceAll('/', ' · ').replaceAll('-', ' ');
    groups[section(p)].push(`<li><a href="${esc(p)}">${esc(label)} <small>(${esc(p)})</small></a></li>`);
  }
  const body = groups.map((links, i) => `<section><h2>${headings[i]}</h2><ul>${links.join('')}</ul></section>`).join('');
  await mkdir(`dist${route}`, { recursive: true });
  await writeFile(`dist${route}/index.html`, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Jurassic Learning</title><meta name="description" content="${description}"><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${origin}${route}"><link rel="alternate" hreflang="en" href="${origin}/site-map"><link rel="alternate" hreflang="vi" href="${origin}/vi/so-do-trang"><link rel="alternate" hreflang="x-default" href="${origin}/site-map"><meta property="og:type" content="website"><meta property="og:title" content="${title} | Jurassic Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${origin}${route}"><meta property="og:image" content="${origin}/images/hero-compass-960.webp"><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "@id": `${origin}${route}#webpage`, url: `${origin}${route}`, name: `${title} | Jurassic Learning`, description, inLanguage: lang, isPartOf: { "@id": `${origin}/#website` }, publisher: { "@id": `${origin}/#organization` }, primaryImageOfPage: { "@type": "ImageObject", url: `${origin}/images/hero-compass-960.webp` } }).replace(/</g, "\\u003c")}</script><style>body{font:1rem/1.6 system-ui;margin:auto;max-width:75rem;padding:2rem;color:#163d30}a{color:inherit}ul{columns:2 24rem}li{break-inside:avoid;margin:.6rem 0}small{overflow-wrap:anywhere}header a{display:inline-block;padding:.65rem .35rem;min-height:44px;min-width:44px}</style></head><body><header><nav aria-label="Main"><a href="${lang === 'vi' ? '/vi' : '/'}">Jurassic Learning</a> · <a href="${lang === 'vi' ? '/vi/products' : '/products'}" data-testid="header-products-link">${lang === 'vi' ? 'Sách & Bảng giá' : 'Books & Prices'}</a> · <a href="${lang === 'vi' ? '/site-map' : '/vi/so-do-trang'}">${lang === 'vi' ? 'English' : 'Tiếng Việt'}</a></nav></header><main><h1>${title}</h1><p>${description}</p>${body}</main></body></html>`);
}
console.log(JSON.stringify({ event: 'html_sitemap_built', pages: 2, entries: paths.length }));
