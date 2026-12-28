/**
 * Prerender the Vietnamese young-learners page to a real, indexable URL.
 *
 * Why: /young-learners-speaking/?lang=vi served byte-identical English HTML
 * (lang="en", English <title>, canonical → the English URL). The Vietnamese
 * copy only appeared after the client runtime swapped text in, so search
 * engines had no Vietnamese page to index for the site's only priced offer.
 *
 * What: take the built English page, apply the existing VI dictionary to every
 * [data-i18n] / [data-i18n-html] element exactly as pageI18n.ts does at
 * runtime, localise <head>, and write dist/vi/luyen-noi-ielts/index.html.
 *
 * The page declares data-yl-page-lang="vi" so the runtime keeps it Vietnamese
 * instead of resetting to English (see resolveInitialLang in src/yl/i18n.ts).
 *
 * No dependency added: the runtime sets textContent on 254 elements and
 * innerHTML on 10, none of which nest their own tag name, so a balanced-tag
 * scan is sufficient. Every substitution is re-checked before writing.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'dist/young-learners-speaking/index.html');
const OUT = resolve(ROOT, 'dist/vi/luyen-noi-ielts/index.html');
const VI = JSON.parse(readFileSync(resolve(ROOT, 'src/yl/i18n.vi.json'), 'utf8'));

export const SITE = 'https://jurassiclearning.com';
export const EN_PATH = '/young-learners-speaking/';
export const VI_PATH = '/vi/luyen-noi-ielts/';

const escapeText = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s) => escapeText(s).replace(/"/g, '&quot;');

/** Index of the closing tag that balances the element opened just before `from`. */
function findClose(html, tag, from) {
  const re = new RegExp(`<${tag}(?=[\\s>/])|</${tag}\\s*>`, 'gi');
  re.lastIndex = from;
  let depth = 1;
  let m;
  while ((m = re.exec(html))) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return m.index;
  }
  throw new Error(`unbalanced <${tag}> starting at ${from}`);
}

/** Replace the inner content of every element carrying attr="key". */
function localiseBody(html) {
  const re = /<([a-zA-Z][\w-]*)\b[^>]*?\sdata-i18n(-html)?="([^"]+)"[^>]*>/g;
  let out = '';
  let cursor = 0;
  let replaced = 0;
  let m;
  while ((m = re.exec(html))) {
    const [open, tag, isHtml, key] = m;
    if (!(key in VI)) continue; // keep English, exactly as the runtime falls back
    const innerStart = m.index + open.length;
    const innerEnd = findClose(html, tag, innerStart);
    out += html.slice(cursor, innerStart) + (isHtml ? VI[key] : escapeText(VI[key]));
    cursor = innerEnd;
    re.lastIndex = innerEnd;
    replaced++;
  }
  return { html: out + html.slice(cursor), replaced };
}

/** Localise attributes declared as data-i18n-attr="attr:key" (alt / aria-label), mirroring pageI18n.ts. */
function localiseAttrs(html) {
  let replaced = 0;
  const out = html.replace(/<[a-zA-Z][^>]*\sdata-i18n-attr="([\w-]+):([^"]+)"[^>]*>/g, (tag, attr, key) => {
    if (!(key in VI)) throw new Error(`missing VI attribute string "${key}"`);
    const re = new RegExp(`(\\s${attr}=")[^"]*(")`);
    if (!re.test(tag)) throw new Error(`<… data-i18n-attr="${attr}:${key}"> has no ${attr}`);
    replaced++;
    return tag.replace(re, (_, open, close) => `${open}${escapeAttr(VI[key])}${close}`);
  });
  return { html: out, replaced };
}

function setMeta(html, attr, name, value) {
  const re = new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`meta ${attr}="${name}" not found`);
  return html.replace(re, (_, open, close) => `${open}${escapeAttr(value)}${close}`);
}

function localiseHead(html) {
  let h = html
    .replace(/<html\b([^>]*?)\slang="[^"]*"/, '<html$1 lang="vi" data-yl-page-lang="vi"')
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeText(VI['meta.title'])}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${SITE}${VI_PATH}$2`);

  h = setMeta(h, 'name', 'description', VI['meta.description']);
  h = setMeta(h, 'property', 'og:title', VI['meta.ogTitle']);
  h = setMeta(h, 'property', 'og:description', VI['meta.ogDescription']);
  h = setMeta(h, 'property', 'og:url', `${SITE}${VI_PATH}`);
  h = setMeta(h, 'property', 'og:locale', 'vi_VN');
  // Vietnamese display text uses the native sans stack, so the Latin-only hero
  // font is unused here. Keep the Neuland preload used by the brand wordmark.
  h = h.replace(/<link\b(?=[^>]*rel="preload")(?=[^>]*as="font")(?=[^>]*href="https:\/\/fonts\.gstatic\.com\/s\/lilitaone\/)[^>]*>\s*/g, '');
  h = setMeta(h, 'name', 'twitter:title', VI['meta.twitterTitle']);
  h = setMeta(h, 'name', 'twitter:description', VI['meta.twitterDescription']);
  return h;
}

/** The page references its images relatively; anchor them to the EN page's asset tree. */
function absolutiseAssets(html) {
  return html.replace(/(\s(?:src|href|srcset|content|data-src)=")assets\//g, `$1${EN_PATH}assets/`)
             .replace(/(,\s*)assets\//g, `$1${EN_PATH}assets/`);
}

/** Links that name their Vietnamese page in data-href-vi open it here; the English one is kept for the language switch. */
function localiseViHrefs(html) {
  return html.replace(/<a\b[^>]*\sdata-href-vi="([^"]+)"[^>]*>/g, (tag, vi) =>
    tag.replace(/\shref="([^"]*)"/, (_, en) => ` href="${vi}" data-href-en="${en}"`));
}

/** 1-to-1 lesson checkout links open the Vietnamese checkout (mirrors lessonsHref in pageI18n.ts). */
function localiseToolLinks(html) {
  return html.replaceAll('href="/tools/ielts-band-score-calculator"', 'href="/vi/cong-cu/tinh-diem-ielts"')
    .replaceAll('href="/tools/ielts-speaking-part-2-timer"', 'href="/vi/cong-cu/dong-ho-ielts-speaking-part-2"')
    // IELTS Writing intro (header door + footer): the VI page is live and self-canonical (mirrors LOCALIZED_STATIC_HREFS).
    .replaceAll('href="/ai-speaking/writing"', 'href="/ai-speaking/vi/writing"')
    // Header Products links (door beside the CTA, link row, menu panel) open the Vietnamese catalogue.
    .replaceAll('href="/products"', 'href="/vi/products"')
    // Header Story Club door (Option A, 15 Nov 2026): the Vietnamese Story Club page.
    .replaceAll('href="/story-club"', 'href="/vi/story-club"');
}

function localiseLessonLinks(html) {
  return html.replace(/(<a\b[^>]*\sdata-lessons-pack="([^"]+)"[^>]*\shref=")[^"]*"/g,
    (_m, head, pack) => `${head}/ai-speaking/lessons?lang=vi&amp;pack=${encodeURIComponent(pack)}"`);
}

/**
 * Live Speaking Baseline CTAs open the Vietnamese booking page (mirrors
 * baselineHref in src/lib/baselineLink.ts). Rewrites href inside each
 * <a ... data-baseline-link ...> tag, whatever the attribute order.
 */
export const VI_BASELINE_HREF = 'https://jurassicielts.com/ai-speaking/vi/baseline?for=child#book'; // REVENUE-P1: catalogue baseline-family VI (baselineHref)
function localiseBaselineLinks(html) {
  return html.replace(/<a\b[^>]*\sdata-baseline-link\b[^>]*>/g,
    (tag) => tag.replace(/\shref="[^"]*"/, ` href="${VI_BASELINE_HREF}"`));
}

export function buildViPage(enHtml) {
  const body = localiseBody(enHtml);
  const attrs = localiseAttrs(body.html);
  const html = absolutiseAssets(localiseToolLinks(localiseBaselineLinks(localiseLessonLinks(localiseViHrefs(localiseHead(attrs.html))))));
  return { html, replaced: body.replaced, attrsReplaced: attrs.replaced };
}

// Run only when executed directly (tests import buildViPage without writing).
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const en = readFileSync(SRC, 'utf8');
  const { html, replaced, attrsReplaced } = buildViPage(en);
  const expected = (en.match(/\sdata-i18n(-html)?="/g) || []).length;
  const expectedAttrs = (en.match(/\sdata-i18n-attr="/g) || []).length;
  if (replaced !== expected || attrsReplaced !== expectedAttrs) {
    throw new Error(`[prerender-yl-vi] localised ${replaced}/${expected} elements and ${attrsReplaced}/${expectedAttrs} attributes — refusing to write a partial page`);
  }
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, html);
  console.log(`[prerender-yl-vi] wrote ${VI_PATH} (${replaced}/${expected} elements, ${attrsReplaced}/${expectedAttrs} attributes localised)`);
}
