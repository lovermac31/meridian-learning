/**
 * prerender-route-metadata.mjs
 *
 * Writes dist/<route>/index.html for every route in getPrerenderRoutes():
 *   1. per-route <head> tags (title, description, canonical, hreflang, OG,
 *      Twitter, robots, JSON-LD) from routeMetadata.ts, and
 *   2. the route's real page body: the React app server-rendered for that
 *      route and locale by dist-ssr/entry-server.js (built from
 *      src/entry-server.tsx), injected as the whole #root element and marked
 *      with data-ssr-route so src/main.tsx hydrates it.
 *
 * Routes in getClientOnlyRoutes() are private, noindex and token/session-gated;
 * their first render depends on request-time state the build cannot know, so
 * they keep the small static fallback and are client-rendered (createRoot).
 *
 * Run after `vite build` and `vite build --ssr src/entry-server.tsx --outDir
 * dist-ssr` (see the `build` script in package.json).
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  getClientOnlyRoutes,
  getPrerenderRoutes,
  resolveRouteMetadata,
} from '../src/lib/routeMetadata.ts';
import { getLocaleDefinition } from '../src/i18n/locales.ts';
import { resolveLocalizedRoute } from '../src/i18n/routing.ts';
import { readFileSync as readTranscriptFile } from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** URL path -> code of the deferred-entry script(s) the pages load. */
const bootstrapFiles = new Map();
const distDir = path.resolve(__dirname, '..', 'dist');
const baseIndexPath = path.join(distDir, 'index.html');
const ssrEntryPath = path.resolve(__dirname, '..', 'dist-ssr', 'entry-server.js');

// See getClientOnlyRoutes() in src/lib/routeMetadata.ts.
const CLIENT_ONLY_ROUTES = new Set(getClientOnlyRoutes());

const ROUTE_CONTENT_PATTERN =
  /<!-- prerender-route-content:start -->[\s\S]*?<!-- prerender-route-content:end -->/;

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("'", '&#39;');
}

function buildRouteFallback(pathname, metadata, locale) {
  if (pathname === '/') return null;

  const homePath = locale === 'vi' ? '/vi' : '/';
  const frameworkPath = locale === 'vi' ? '/vi/framework' : '/framework';
  const getStartedPath = locale === 'vi' ? '/vi/get-started' : '/get-started';
  const navLabel = locale === 'vi' ? 'Điều hướng chính' : 'Primary navigation';
  const brandLabel = locale === 'vi' ? 'Tiếng Anh học thuật dựa trên văn học' : 'Literature-based academic English';
  const homeLabel = locale === 'vi' ? 'Trang chủ' : 'Home';
  const frameworkLabel = locale === 'vi' ? 'Khung chương trình' : 'Framework';
  const getStartedLabel = locale === 'vi' ? 'Bắt đầu' : 'Get Started';

  return `      <main data-prerendered-route-path="${escapeAttribute(pathname)}" style="min-height:100vh;background:#101820;color:rgba(255,255,255,0.85);font-family:Aptos,'Segoe UI','Helvetica Neue',Arial,sans-serif;padding:3rem 1.5rem;box-sizing:border-box;">
        <div style="max-width:48rem;margin:0 auto;">
          <p style="margin:0 0 1rem;font-size:0.75rem;font-weight:600;color:#F26419;text-transform:uppercase;letter-spacing:0.2em;">${escapeHtml(brandLabel)}</p>
          <h1 style="margin:0 0 1.25rem;font-family:'Neuland-Inline',Copperplate,'Copperplate Gothic Light','Palatino Linotype',Georgia,serif;font-weight:400;font-size:clamp(2rem,5vw,3.8rem);color:#ffffff;line-height:1.05;">${escapeHtml(metadata.title)}</h1>
          <p style="margin:0 0 1.75rem;max-width:42rem;font-weight:300;line-height:1.7;color:rgba(255,255,255,0.74);">${escapeHtml(metadata.description)}</p>
          <nav aria-label="${escapeAttribute(navLabel)}" style="display:flex;flex-wrap:wrap;gap:1rem;line-height:1.6;">
            <a href="${escapeAttribute(homePath)}" style="color:#F26419;">${escapeHtml(homeLabel)}</a>
            <a href="${escapeAttribute(frameworkPath)}" style="color:#F26419;">${escapeHtml(frameworkLabel)}</a>
            <a href="${escapeAttribute(getStartedPath)}" style="color:#F26419;">${escapeHtml(getStartedLabel)}</a>
          </nav>
        </div>
      </main>`;
}

function replaceRouteContent(html, rootElement) {
  if (!ROUTE_CONTENT_PATTERN.test(html)) {
    throw new Error('Missing prerender route content markers in base index.html');
  }

  return html.replace(
    ROUTE_CONTENT_PATTERN,
    () => `<!-- prerender-route-content:start -->\n    ${rootElement}\n    <!-- prerender-route-content:end -->`,
  );
}

/** The operator screens and the buyer's order page have no brand header, so the wordmark font is never used there. */
const NO_WORDMARK_ROUTES = new Set(['/internal/pilot-requests', '/internal/digital-orders', '/my-order']);
const dropUnusedWordmarkFont = (html, pathname) => NO_WORDMARK_ROUTES.has(pathname)
  ? html.replace(/<link\b(?=[^>]*rel="preload")(?=[^>]*as="font")(?=[^>]*href="\/fonts\/neuland-inline\.woff2")[^>]*>\s*/g, '')
  : html;

/** Client-only routes: static fallback inside #root, replaced by createRoot. */
function injectRouteFallback(html, pathname, metadata, locale) {
  const fallback = buildRouteFallback(pathname, metadata, locale);
  if (!fallback) return html;

  const output = replaceRouteContent(
    html,
    `<div id="root" data-prerendered-route-path="${escapeAttribute(pathname)}">\n${fallback}\n    </div>`,
  );
  return output;
}

/**
 * Server-rendered routes: React may emit hoistable resource hints (e.g. image
 * preloads) ahead of the app markup when rendering a fragment. Those belong in
 * <head>, never inside #root, where they would sit outside the hydrated tree.
 */
function splitLeadingHeadTags(ssrHtml) {
  const headTags = [];
  let rest = ssrHtml;
  let match;
  while ((match = /^\s*(<link\b[^>]*\/?>)/.exec(rest)) !== null) {
    headTags.push(match[1]);
    rest = rest.slice(match[0].length);
  }
  return { headTags, body: rest };
}

const OUTLINED_BOUNDARY_PATTERNS = [
  ['pending Suspense boundary', /<!--\$\?-->/],
  ['client-rendered Suspense boundary', /<!--\$!-->/],
  ['outlined boundary template', /<template id="B:/],
  ['streaming completion script', /\$RC\(/],
];

function assertStaticMarkup(pathname, ssrHtml) {
  for (const [label, pattern] of OUTLINED_BOUNDARY_PATTERNS) {
    if (pattern.test(ssrHtml)) {
      throw new Error(`[prerender-route-metadata] ${pathname}: server render contains a ${label}; the page body would be hidden or client-rendered`);
    }
  }
}

const HERO_PRELOAD_ROUTES = new Set(['/', '/vi']);

/**
 * Perf (27 Oct): the compass backdrop of the insights/products hero is the LCP
 * element on most routes. Its <picture> shows the 640 file up to 640 px wide and
 * the 960 file above, so the preloads carry the same media queries: exactly one
 * file downloads. (The template used to preload one srcset for every route, which
 * on phones fetched the 960 file at high priority and then the 640 file as well.)
 */
const COMPASS_BACKDROP = '/images/hero-compass-bg-640.webp';
const COMPASS_PRELOADS = [
  '<link rel="preload" as="image" href="/images/hero-compass-bg-640.webp" type="image/webp" media="(max-width: 640px)" fetchpriority="high" />',
  '<link rel="preload" as="image" href="/images/hero-compass-bg-960.webp" type="image/webp" media="(min-width: 641px)" fetchpriority="high" />',
];

function injectServerRenderedRoute(html, pathname, ssrHtml) {
  assertStaticMarkup(pathname, ssrHtml);
  const { headTags, body } = splitLeadingHeadTags(ssrHtml);
  const attribute = escapeAttribute(pathname);

  let output = replaceRouteContent(
    html,
    `<div id="root" data-prerendered-route-path="${attribute}" data-ssr-route="${attribute}">${body}</div>`,
  );

  let newHeadTags = headTags.filter((tag) => {
    const href = /href="([^"]*)"/.exec(tag)?.[1];
    return !href || !output.includes(`href="${href}"`);
  });

  // WP3 (A2 P5): on the homepage the LCP element is the overhaul hero image.
  // React emits its responsive preload (imagesrcset/imagesizes from the img's
  // srcSet/sizes), but appended at </head> it sits behind the scripts and
  // JSON-LD. For / and /vi only: put the hero preload first in <head>.
  if (HERO_PRELOAD_ROUTES.has(pathname)) {
    const heroPreloads = newHeadTags.filter((tag) => /rel="preload"/.test(tag) && /as="image"/.test(tag));
    if (heroPreloads.length > 0) {
      output = output.replace(
        /(<meta name="viewport"[^>]*\/>)/,
        (match) => `${match}\n    ${heroPreloads.join('\n    ')}`,
      );
      newHeadTags = newHeadTags.filter((tag) => !heroPreloads.includes(tag));
    }
  }

  if (body.includes(COMPASS_BACKDROP)) {
    newHeadTags = newHeadTags.filter((tag) => !tag.includes('/images/hero-compass-bg-'));
    output = output.replace(
      /(<meta name="viewport"[^>]*\/>)/,
      (match) => `${match}\n    ${COMPASS_PRELOADS.join('\n    ')}`,
    );
  }

  if (newHeadTags.length > 0) {
    output = output.replace('</head>', `${newHeadTags.map((tag) => `    ${tag}`).join('\n')}\n  </head>`);
  }

  return deferAppScriptUntilHeroPaint(output, pathname);
}

/**
 * LCP (16 Oct on / and /vi; every server-rendered route since 27 Oct, where
 * mobile LCP was 3.3-7.1 s for the same reason): the server-rendered body is complete and styled
 * without JavaScript, but the module entry and its four modulepreloads used to
 * download and evaluate (hydration) before the browser produced its first
 * frame — so the hero image only painted after ~260 KB of JS, and Lighthouse's
 * simulated mobile LCP charged all of it (3.64 s). Here the entry is started
 * by a tiny inline bootstrap only after the hero <img> has painted: the
 * page paints first, React hydrates the same markup after.
 * The modulepreloads are dropped because main.js imports the same chunks.
 * Trade-off: interactivity (menu, contact panel) starts after the hero image
 * rather than in parallel with it; a 3 s cap bounds that on slow images.
 */
function deferAppScriptUntilHeroPaint(html, pathname) {
  const entryPattern = /\s*<script type="module" crossorigin src="(\/assets\/main-[^"]+\.js)"><\/script>/;
  const src = entryPattern.exec(html)?.[1];
  if (!src) {
    throw new Error(`[prerender-route-metadata] ${pathname}: main module script not found; cannot defer it`);
  }
  // Chrome: start on the hero's own largest-contentful-paint entry (reported
  // after the frame is presented; frame callbacks alone can run while the
  // first frame is still held). If the first LCP entry is another element
  // (phones <= ~360 px, where the intro <p> outsizes the hero), the hero may
  // never get one: also wait for the hero to decode, then two frames, and
  // start on whichever comes first.
  // Without LCP support: the same decode + two frames. Any tap/key, or 3 s,
  // starts it immediately.
  // Taps on a button[type=button] (menu and contact toggles; on /products the
  // "See the sample pages" button) before hydration have no handler yet. They are held (stopPropagation, so
  // a half-hydrated React cannot also act on them) and clicked again by stable identity in order
  // Never fall back to a button ordinal: hydration can replace nodes and change
  // their order (e.g. a consent tap must never open a contact dialog).
  // Replay a disconnected node only when its identity has one unique match.
  // Once AppRoot's first effect fires 'je:hydrated' (50 ms apart, so React
  // re-renders between two taps on the same toggle).
  // Form submits before hydration (the free sample pack form) would otherwise
  // run the browser's native GET to the same URL — the visitor's email in the
  // query string and no lead sent. They are held too and re-submitted 1.6 s
  // after hydration (/api/sample-pack rejects a submit < 1.5 s after the form mounts).
  const bootstrap =
    `(function(){var d=false,w=false,h=false,q=[],fq=[];function go(){if(document.readyState==='loading'){w=true;return}if(d)return;d=true;var s=document.createElement('script');` +
    `s.type='module';s.crossOrigin='anonymous';s.src=${JSON.stringify(src)};document.head.appendChild(s)}` +
    `function T(){return document.querySelectorAll('#root button[type="button"]')}` +
    `function K(b){return [b.id,b.getAttribute('aria-label')||'',b.getAttribute('name')||'',b.textContent.trim()].join('|')}` +
    `function tap(e){if(h)return;var b=e.target&&e.target.closest&&e.target.closest('#root button[type="button"]');` +
    `if(!b)return;e.stopPropagation();q.push([b,K(b)]);go()}` +
    `function sub(e){if(h)return;var f=e.target;if(!f||!f.closest||!f.closest('#root'))return;` +
    `e.preventDefault();e.stopPropagation();if(fq.indexOf(f)<0)fq.push(f);go()}` +
    `document.addEventListener('click',tap,true);document.addEventListener('submit',sub,true);` +
    `addEventListener('je:hydrated',function(){h=true;document.removeEventListener('click',tap,true);document.removeEventListener('submit',sub,true);` +
    `if(fq.length)setTimeout(function(){fq.forEach(function(f){if(f.isConnected&&f.requestSubmit)f.requestSubmit()})},1600);` +
    `setTimeout(function r(){var x=q.shift();if(!x)return;var a=[].filter.call(T(),function(b){return K(b)===x[1]});var b=x[0].isConnected&&K(x[0])===x[1]?x[0]:a.length===1?a[0]:null;if(b)b.click();setTimeout(r,50)},0)},{once:true});` +
    `addEventListener('pointerdown',go,{once:true,passive:true});addEventListener('keydown',go,{once:true});` +
    `function hero(){return document.querySelector('#root img[fetchpriority="high"]')}` +
    `function next(){requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(go,0)})})}` +
    `function start(){var i=hero();if(!i||!i.decode){next();return}i.decode().then(next,next)}` +
    `function boot(){if(w){go();return}setTimeout(go,3000);var P=window.PerformanceObserver,t=P&&P.supportedEntryTypes;` +
    `if(t&&t.indexOf('largest-contentful-paint')>-1){var f=false;new P(function(l,o){var i=hero();` +
    `if(!i||l.getEntries().some(function(e){return e.element===i})){o.disconnect();setTimeout(go,0)}else if(!f){f=true;start()}})` +
    `.observe({type:'largest-contentful-paint',buffered:true});return}` +
    `start()}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()})()`;
  // Shipped as a file, not inline, so the Content-Security-Policy in vercel.json
  // can refuse inline scripts. It blocks in the head, beside the stylesheet that
  // already gates first paint, so no tap or form submit can happen before the
  // listeners that hold them exist. The app itself waits for DOMContentLoaded:
  // started on a half-received page it hydrates partial markup (React error 418).
  const bootstrapPath = `/assets/deferred-entry-${createHash('sha256').update(bootstrap).digest('hex').slice(0, 10)}.js`;
  bootstrapFiles.set(bootstrapPath, bootstrap);
  return html
    .replace(entryPattern, '')
    .replace(/\s*<link rel="modulepreload" crossorigin href="\/assets\/[^"]+\.js">/g, '')
    .replace(/<link rel="stylesheet"/, `<script src="${bootstrapPath}"></script>\n    <link rel="stylesheet"`);
}



function upsertTag(html, { marker, replacement, insertAfterPattern }) {
  if (html.includes(marker)) {
    const pattern = new RegExp(`${marker}[\\s\\S]*?-->`, 'g');
    return html.replace(pattern, replacement);
  }

  if (!insertAfterPattern) {
    return `${html}\n${replacement}`;
  }

  return html.replace(insertAfterPattern, (match) => `${match}\n${replacement}`);
}

function replaceMetaTag(html, pattern, replacement) {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }

  return html.replace('</head>', `  ${replacement}\n  </head>`);
}

function injectMetadata(html, pathname) {
  const metadata = resolveRouteMetadata(pathname);
  const locale = resolveLocalizedRoute(pathname).locale;
  const htmlLang = metadata.htmlLang;

  let output = html.replace(/<html lang="[^"]*"(?: dir="[^"]*")?>/, `<html lang="${escapeHtml(htmlLang)}"${htmlLang === 'ar' || htmlLang === 'ur' ? ' dir="rtl"' : ''}>`);
  output = output.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(metadata.title)}</title>`);
  output = replaceMetaTag(
    output,
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(metadata.description)}" />`,
  );

  output = replaceMetaTag(
    output,
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(metadata.og.title)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(metadata.og.description)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeHtml(metadata.og.url)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta property="og:image" content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${escapeHtml(metadata.og.image)}" />`,
  );
  if (metadata.og.imageWidth) {
    output = replaceMetaTag(
      output,
      /<meta property="og:image:width" content="[^"]*"\s*\/>/,
      `<meta property="og:image:width" content="${escapeHtml(String(metadata.og.imageWidth))}" />`,
    );
  }
  if (metadata.og.imageHeight) {
    output = replaceMetaTag(
      output,
      /<meta property="og:image:height" content="[^"]*"\s*\/>/,
      `<meta property="og:image:height" content="${escapeHtml(String(metadata.og.imageHeight))}" />`,
    );
  }
  output = replaceMetaTag(
    output,
    /<meta property="og:type" content="[^"]*"\s*\/>/,
    `<meta property="og:type" content="${escapeHtml(metadata.og.type)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta property="og:site_name" content="[^"]*"\s*\/>/,
    `<meta property="og:site_name" content="${escapeHtml(metadata.og.siteName)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta property="og:locale" content="[^"]*"\s*\/>/,
    `<meta property="og:locale" content="${escapeHtml(metadata.og.locale)}" />`,
  );

  output = replaceMetaTag(
    output,
    /<meta name="twitter:card" content="[^"]*"\s*\/>/,
    `<meta name="twitter:card" content="${escapeHtml(metadata.twitter.card)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(metadata.twitter.title)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(metadata.twitter.description)}" />`,
  );
  output = replaceMetaTag(
    output,
    /<meta name="twitter:image" content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${escapeHtml(metadata.twitter.image)}" />`,
  );

  if (metadata.robots) {
    output = replaceMetaTag(
      output,
      /<meta name="robots" content="[^"]*"\s*\/>/,
      `<meta name="robots" content="${escapeHtml(metadata.robots)}" />`,
    );
  } else {
    output = output.replace(/\s*<meta name="robots" content="[^"]*"\s*\/>/g, '');
  }

  if (metadata.canonical) {
    if (/<link rel="canonical" href="[^"]*"\s*\/>/.test(output)) {
      output = output.replace(
        /<link rel="canonical" href="[^"]*"\s*\/>/,
        `<link rel="canonical" href="${escapeHtml(metadata.canonical)}" />`,
      );
    } else {
      output = output.replace(
        /(<meta property="og:url" content="[^"]*"\s*\/>)/,
        `$1\n    <link rel="canonical" href="${escapeHtml(metadata.canonical)}" />`,
      );
    }
  } else {
    output = output.replace(/\s*<link rel="canonical" href="[^"]*"\s*\/>/g, '');
  }

  // Phase 14 — render <link rel="alternate" hreflang="..."> tags from
  // the metadata's `alternates` array. routeMetadata.ts populates this
  // for every released en/vi route pair (and `x-default` pointing to
  // the canonical English route); routes without a released VI variant
  // get only `en` + `x-default`. We strip any pre-existing alternate
  // tags first so re-runs of the prerender stay idempotent.
  output = output.replace(/\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*"\s*\/>/g, '');
  if (metadata.alternates?.length) {
    const alternateTags = metadata.alternates
      .map(
        (alt) =>
          `    <link rel="alternate" hreflang="${escapeHtml(alt.hrefLang)}" href="${escapeHtml(alt.href)}" />`,
      )
      .join('\n');
    output = output.replace('</head>', `${alternateTags}\n  </head>`);
  }

  output = output.replace(/\s*<script type="application\/ld\+json" data-prerendered-route="true">[\s\S]*?<\/script>/g, '');
  const jsonLd = metadata.jsonLd?.length
    ? metadata.jsonLd
        .map((block) => withTranscript(block, locale))
        .map((block) => `    <script type="application/ld+json" data-prerendered-route="true">${JSON.stringify(block)}</script>`)
        .join('\n')
    : '';

  if (jsonLd) {
    output = output.replace('</head>', `${jsonLd}\n  </head>`);
  }

  return { html: output, metadata, locale };
}

async function writeBootstrapFiles() {
  for (const [urlPath, code] of bootstrapFiles) await fs.writeFile(path.join(distDir, urlPath), code, 'utf8');
}

async function writeRouteHtml(route, html) {
  const filePath =
    route === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, route.replace(/^\/+/, ''), 'index.html');

  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, html, 'utf8');
}

async function loadServerRenderer() {
  // Match production: Vercel builds with NODE_ENV=production, and React's
  // development server build is slower and warns differently.
  process.env.NODE_ENV ??= 'production';
  try {
    await fs.access(ssrEntryPath);
  } catch {
    throw new Error(
      `[prerender-route-metadata] ${path.relative(process.cwd(), ssrEntryPath)} is missing — run \`vite build --ssr src/entry-server.tsx --outDir dist-ssr\` first (npm run build does this).`,
    );
  }
  const { renderRoute } = await import(pathToFileURL(ssrEntryPath).href);
  return renderRoute;
}

// Video SEO (27 Oct 2026): a VideoObject's transcript in the page language, from src/content/videoTranscripts.json.
// Added here, in the prerendered HTML only, so ~27 KB of subtitle text stays out of the app bundle.
const VIDEO_TRANSCRIPTS = JSON.parse(readTranscriptFile(new URL('../src/content/videoTranscripts.json', import.meta.url), 'utf8'));
function withTranscript(block, locale) {
  if (block?.['@type'] !== 'VideoObject') return block;
  const slug = String(block.contentUrl ?? '').match(/\/videos\/([^/]+)\/video\.mp4$/)?.[1];
  const text = slug && VIDEO_TRANSCRIPTS[slug]?.[locale === 'vi' ? 'vi' : 'en'];
  return text ? { ...block, transcript: text } : block;
}

async function main() {
  const baseHtml = await fs.readFile(baseIndexPath, 'utf8');
  const routes = getPrerenderRoutes();
  const renderRoute = await loadServerRenderer();
  let serverRendered = 0;

  // Sequential on purpose: the server entry keeps the route being rendered in
  // module state (src/lib/ssrLocation.ts).
  for (const route of routes) {
    const { html: withMetadata, metadata, locale } = injectMetadata(baseHtml, route);
    let html;
    if (CLIENT_ONLY_ROUTES.has(route)) {
      html = injectRouteFallback(dropUnusedWordmarkFont(withMetadata, route), route, metadata, locale);
    } else {
      html = injectServerRenderedRoute(dropUnusedWordmarkFont(withMetadata, route), route, await renderRoute(route));
      serverRendered += 1;
    }
    await writeRouteHtml(route, html);
  }
  await writeBootstrapFiles();

  console.log(
    `[prerender-route-metadata] generated ${routes.length} route HTML files ` +
      `(${serverRendered} server-rendered, ${routes.length - serverRendered} client-only)`,
  );
}

await main();
