/**
 * generate-sitemap.mjs
 *
 * Generates dist/sitemap.xml from the authoritative prerender route list.
 * Run after `vite build` and `prerender-route-metadata.mjs`.
 *
 * Route source of truth: getExpectedPublicIndexableRoutes()
 * — the same function used by validate-prerender-routes.mjs to verify
 *   prerender coverage. Only indexable public routes are included;
 *   private/noindex routes (available-soon, plans-pricing-access) and
 *   scaffolded-but-unreleased /vi/* routes are excluded automatically.
 */

import { writeWatchPage } from './watch-pages.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata.ts';
import { createLastmodResolver } from './lib/sitemap-lastmod.mjs';
import { getSeoPage, isInternationalMarketPath, getInternationalAlternates } from '../src/lib/seoPages.ts';
import { videosForPath } from '../src/lib/videoSeo.ts';
import { isMovedToJurassicielts } from '../src/config/movedToJurassicielts.ts';
import { isHeldPhonicsPage } from '../src/config/phonicsHold.ts';

const xml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Video sitemap (27 Oct 2026): one <video:video> per film shown on the page, from the same manifest as its VideoObject.
// Google's limits: title ≤ 100 characters, description ≤ 2048, duration in whole seconds.
function videoLines(video) {
  return [
    '    <video:video>',
    `      <video:thumbnail_loc>${xml(video.thumbnailUrl)}</video:thumbnail_loc>`,
    `      <video:title>${xml(video.name.slice(0, 100))}</video:title>`,
    `      <video:description>${xml(video.description.slice(0, 2048))}</video:description>`,
    `      <video:content_loc>${xml(video.contentUrl)}</video:content_loc>`,
    `      <video:duration>${Math.max(1, Math.round(video.seconds))}</video:duration>`,
    `      <video:publication_date>2026-10-27</video:publication_date>`,
    `      <video:family_friendly>yes</video:family_friendly>`,
    '    </video:video>',
  ];
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir   = path.resolve(__dirname, '..', 'dist');
const SITE_URL  = 'https://jurassiclearning.com';

// Per-URL lastmod = most recent commit touching that page's own source files
// (scripts/lib/sitemap-lastmod.mjs). Omitted — never guessed — when history is
// shallow/unavailable or the URL has no honest source mapping. (Phase 16 used
// one repo-wide commit date for every URL, which told crawlers nothing.)
const lastmodResolver = createLastmodResolver({ cwd: path.resolve(__dirname, '..') });

function lastmodLine(pathname) {
  const lastmod = lastmodResolver.lastmodFor(pathname);
  return lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : [];
}

const toolPairs = [
  ['/en/story-club/reserve', '/story-club/reserve'],
  ['/tools/ielts-band-score-calculator', '/vi/cong-cu/tinh-diem-ielts'],
  ['/tools/ielts-speaking-part-2-timer', '/vi/cong-cu/dong-ho-ielts-speaking-part-2'],
];
const published = new Set();
function toolAlternates(pathname) {
  // Include only reciprocal translations that are actually in this release.
  if (/^\/(vi\/)?(products|thinking-cycle|series|student-academy)(\/|$)/.test(pathname)) {
    const en = pathname.replace(/^\/vi\//, '/');
    const vi = '/vi' + en;
    if (published.has(en) && published.has(vi)) {
      return [['en', en], ['vi', vi], ['x-default', en]].map(([lang, path]) =>
        `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}${path}" />`);
    }
  }
  const seoPage = getSeoPage(pathname);
  if (seoPage) {
    if (isInternationalMarketPath(seoPage.path)) return (getInternationalAlternates(pathname) ?? []).map(
      ({ hrefLang, href }) => `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}" />`,
    );
    // Same alternates as the page's own <head> (one source): an English-only page lists itself + x-default,
    // never a `vi` entry pointing at an English URL.
    return (resolveRouteMetadata(pathname).alternates ?? []).map(
      ({ hrefLang, href }) => `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}" />`,
    );
  }
  const pair = toolPairs.find(([en, vi]) => pathname === en || pathname === vi);
  if (!pair) return [];
  const [en, vi] = pair;
  return [
    `    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${en}" />`,
    `    <xhtml:link rel="alternate" hreflang="vi" href="${SITE_URL}${vi}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${en}" />`,
  ];
}

function buildUrl(pathname) {
  // Root en path is served at / — every other path appends as-is.
  const loc = pathname === '/' ? `${SITE_URL}/` : `${SITE_URL}${pathname}`;
  return [
    '  <url>',
    `    <loc>${loc}</loc>`,
    ...toolAlternates(pathname),
    ...lastmodLine(pathname),

    '  </url>',
  ].join('\n');
}

/**
 * Static landing pages that live in public/ and are served as standalone
 * HTML — not part of the Vite SPA route system. These are appended to the
 * sitemap so they are
 * discovered by search engines without touching routeMetadata.ts.
 */
const STATIC_EXTRA_URLS = [
  ...['/reading-at-home/', '/vi/doc-tieng-anh-tai-nha/', '/zh/english-reading/'].map(pathname => ({ loc: SITE_URL + pathname })),
  ...['/site-map', '/vi/so-do-trang'].map(pathname => ({ loc: `${SITE_URL}${pathname}` })),
  // Rename announcement pages in public/new-name/, listed at their canonical (trailing slash) addresses.
  ...['/new-name/en/', '/new-name/vi/'].map(pathname => ({ loc: `${SITE_URL}${pathname}` })),
  // Read-only live audit: final, self-canonical public routes linked by the external apps.
  ...[
    '/ai-speaking/exam',
    '/ai-speaking/lessons',
    '/ai-speaking/privacy',
    '/ai-speaking/solutions',
    '/ai-speaking/terms',
    '/ai-speaking/vi/baseline',
    '/ai-speaking/vi/lessons',
    '/ai-speaking/vi/pricing',
    '/ai-speaking/vi/samples',
    '/ai-speaking/vi/samples/advanced',
    '/ai-speaking/vi/samples/intermediate',
    '/ai-speaking/vi/solutions',
    '/ai-speaking/vi/writing',
    '/ai-speaking/writing',
    '/student-academy/stories',
    '/ai-speaking/vi/writing/demo',
    '/ai-speaking/vi/writing/sample',
    '/ai-speaking/writing/demo',
    '/ai-speaking/writing/sample',
    '/vi/student-academy',
    '/vi/student-academy/stories',
  ].map((pathname) => ({
    loc: `${SITE_URL}${pathname}`,
  })),
  {
    loc: `${SITE_URL}/challenges/one-change`,
  },
  {
    // Jurassic AI Speaking (adults 18+) — separate Next.js app served via vercel.json rewrite
    loc: `${SITE_URL}/ai-speaking`,
  },
  {
    loc: `${SITE_URL}/ai-speaking/pricing`,
  },
  {
    loc: `${SITE_URL}/ai-speaking/vi`,
  },
  {
    loc: `${SITE_URL}/ai-speaking/samples`,
  },
  ...['intermediate', 'advanced'].map((tier) => ({
    loc: `${SITE_URL}/ai-speaking/samples/${tier}`,
  })),
  {
    loc: `${SITE_URL}/ai-speaking/baseline`,
  },
];

function buildStaticUrl({ loc }) {
  return [
    '  <url>',
    `    <loc>${loc}</loc>`,
    ...lastmodLine(new URL(loc).pathname),
    '  </url>',
  ].join('\n');
}

// IELTS migration P7: the exam, solutions and ladder pages stay served on JE for 30 days after C5 (saved reports and bookings
// live in JE-origin storage), but their canonical moves to jurassicielts.com after C4, so they are not advertised from JE.
// Remove with the vercel.json hold.
const isHeldAiSpeaking = (pathname) => /^\/ai-speaking\/(?:vi\/)?(?:exam|solutions|ladder)(?:\/|$)/.test(pathname);

async function main() {
  // Pages moved to jurassicielts.com (redirected in vercel.json) leave the sitemap, as do the held phonics pages.
  const routes  = getExpectedPublicIndexableRoutes().filter((route) => { const p = typeof route === 'string' ? route : route.path ?? route; return !isMovedToJurassicielts(p) && !isHeldAiSpeaking(p) && !isHeldPhonicsPage(p); });
  for (const route of routes) published.add(typeof route === "string" ? route : route.path);
  const urlTags = routes.map(buildUrl).join('\n');
  const extraTags = STATIC_EXTRA_URLS.filter((entry) => !isMovedToJurassicielts(new URL(entry.loc).pathname) && !isHeldAiSpeaking(new URL(entry.loc).pathname)).map(buildStaticUrl).join('\n');

  const watch = [];
  const seen = new Set();
  for (const route of published) {
    if (route.startsWith('/vi/')) continue;
    for (const video of videosForPath(route)) {
      if (seen.has(video.slug)) continue;
      seen.add(video.slug);
      const url = await writeWatchPage(distDir, video);
      watch.push('  <url>', '    <loc>' + xml(url) + '</loc>', ...videoLines(video), '  </url>');
    }
  }
  const documentXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    urlTags,
    extraTags,
    ...watch,
    '</urlset>',
    '', // trailing newline
  ].join('\n');

  await fs.mkdir(distDir, { recursive: true });
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), documentXml, 'utf8');

  const datedCount = (documentXml.match(/<lastmod>/g) ?? []).length;
  const totalCount = routes.length + STATIC_EXTRA_URLS.length;
  console.log(`[generate-sitemap] wrote ${routes.length} URLs, ${seen.size} watch pages (+${STATIC_EXTRA_URLS.length} static) to dist/sitemap.xml`);
  console.log(
    lastmodResolver.status === 'ok'
      ? `[generate-sitemap] lastmod from per-page git history on ${datedCount}/${totalCount} URLs (others omitted: shared-pool pages, other-project pages and sweep-only history are never stamped)`
      : `[generate-sitemap] lastmod omitted on all URLs: ${lastmodResolver.reason}`,
  );
}

await main();
