/**
 * sitemap-lastmod.mjs — honest per-URL <lastmod> for dist/sitemap.xml.
 *
 * A URL's lastmod is the committer date of the most recent commit touching
 * that page's OWN source/content files (the map below). Shared chrome
 * (Navbar, Footer, App shell, routeMetadata, UI strings) is deliberately not
 * mapped, so a layout change does not re-date every URL.
 *
 * Granularity is per file: content modules hold both locales, and some hold
 * several pages (e.g. src/lib/seriesContent.ts has all five levels), so an
 * edit to one level re-dates its siblings. Page components are mapped too
 * (they carry markup and some copy), so a code-only change to a page
 * component also re-dates it. Both over-report freshness slightly; neither
 * invents a date.
 *
 * Sitewide sweeps do not count. A commit that touches SWEEP_MIN_MAPPED_FILES
 * or more mapped page files at once (alt-text pass, title/meta length pass,
 * wording sweep) is a maintenance sweep, not an edit of any one page, and
 * dating every page with it is the bulk stamping search engines learn to
 * ignore. Such commits are skipped and the page keeps the date of its last
 * real edit (11 Nov 2026 audit: 66% of URLs shared one sweep date).
 *
 * Shared pools do not date a page either. One file that holds many pages'
 * content (products.ts for ~90 product pages, seoPages.json for the country and
 * Insights pages) or a card that many pages render (assetLinks.json) changes when
 * ONE entry changes, so using its date would stamp every sibling. Pages whose only
 * sources are shared pools therefore get no lastmod; pages with their own files
 * are dated by those files alone.
 *
 * When lastmod cannot be known honestly it is OMITTED (allowed by the sitemap
 * protocol), never guessed:
 *   - git is unavailable or this is not a git checkout;
 *   - the checkout is shallow (`git rev-parse --is-shallow-repository` is
 *     true). Vercel clones with --depth=10 by default; in a shallow clone the
 *     oldest fetched commit appears to "add" every file, so per-file dates
 *     would be fabricated. Setting VERCEL_DEEP_CLONE=true on the Vercel project
 *     gives the build full history;
 *   - the URL has no source mapping (pages served by other Vercel projects via
 *     rewrites — their deploy source is not this build's checkout);
 *   - git returns no commit for the mapped files.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ASSET_LINK_SOURCES = ['src/content/assetLinks.json', 'src/components/AssetNextStep.tsx'];
const ASSET_LINK_PATHS = new Set(JSON.parse(fs.readFileSync(new URL('../../src/content/assetLinks.json', import.meta.url), 'utf8')).map(card => card.path));

const component = (name) => `src/components/${name}.tsx`;
const content = (name) => `src/i18n/content/${name}.ts`;

const SERIES_SOURCES = [component('SeriesExperience'), content('series'), 'src/lib/seriesContent.ts'];
const SYLLABUS_SOURCES = [
  component('SyllabusExperience'),
  content('syllabus'),
  'src/lib/syllabusContent.ts',
  'src/lib/seriesContent.ts',
];
const THINKING_CYCLE_SOURCES = [
  component('ThinkingCycleExperience'),
  content('thinkingCycle'),
  'src/lib/thinkingCycleContent.ts',
];
const LEGAL_SOURCES = [component('LegalPage'), content('legal'), 'src/lib/legalContent.ts'];
const YOUNG_LEARNERS_SOURCES = [
  'young-learners-speaking/index.html',
  'public/young-learners-speaking',
  'src/yl',
];

/** English (canonical) pathname → the files that make up that page's content. */
const STATIC_ROUTE_SOURCES = {
  '/challenges/one-change': ['public/challenges/one-change'],
  '/': [
    component('Hero'),
    component('AudienceFork'),
    component('HeroTeacherPanel'),
    component('AiSpeakingLaunch'),
    component('CredibilityLogoMarquee'),
    component('ProofStrip'),
    component('TestimonialsSection'),
    component('PreferredSourceButton'),
    content('home'),
  ],
  '/tools/ielts-band-score-calculator': [component('IeltsToolsPage'), 'src/lib/ieltsBand.ts'],
  '/vi/cong-cu/tinh-diem-ielts': [component('IeltsToolsPage'), 'src/lib/ieltsBand.ts'],
  '/tools/ielts-speaking-part-2-timer': [component('IeltsToolsPage')],
  '/vi/cong-cu/dong-ho-ielts-speaking-part-2': [component('IeltsToolsPage')],
  '/framework': [component('FrameworkExperience'), content('framework'), 'src/lib/frameworkContent.ts'],
  '/knowledge': [component('KnowledgeHubPage'), content('knowledge')],
  '/insights': ['src/components/SearchInsightsPage.tsx', 'src/lib/insightsContent.ts'],
  '/about/nathaniel-jay-adams': ['src/components/SearchInsightsPage.tsx', 'src/lib/insightsContent.ts'],
  '/vi/ve-thay-jay-adams': ['src/components/SearchInsightsPage.tsx', 'src/content/seoPages.json'],
  '/vi/insights': ['src/components/SearchInsightsPage.tsx', 'src/content/seoPages.json'],
  '/get-started': [component('GetStartedPortal'), content('getStarted')],
  '/worldwise': [component('WorldWisePage'), content('worldwise')],
  '/audit-sprint': [component('AuditSprintPage'), content('auditSprint')],
  '/companies': [component('CompaniesPage'), content('companies')],
  '/pilot-programme': [component('PilotProgrammePage'), content('pilotProgramme')],
  '/discovery': [component('DiscoveryPage'), content('discovery')],
  '/methodology': [component('MethodologyPage'), content('methodology')],
  '/cefr-alignment': [component('CefrAlignmentPage'), content('cefrAlignment')],
  '/teacher-standards': [component('TeacherStandardsPage'), content('teacherStandards')],
  '/story-club': [component('StoryClubPage'), content('storyClub')],
  '/official-announcement': [component('OfficialAnnouncementPage')],
  '/live-speaking-check': [component('LiveSpeakingCheckPage'), 'src/config/payment.ts'],
  '/story-club/reserve': [component('StoryClubReservePage'), 'src/lib/storyClubReserve.ts', 'src/config/storyClubReserve.ts'],
  '/en/story-club/reserve': [component('StoryClubReservePage'), 'src/lib/storyClubReserve.ts', 'src/config/storyClubReserve.ts'],
  '/products': [
    component('ProductsPage'),
    component('catalogue/ShopCard'),
    component('catalogue/ShopFinder'),
    'src/components/catalogue/shopCopy.ts',
    'src/lib/shopCatalogue.ts',
    content('products'),
  ],
  '/business-english/checkout': [component('BusinessCheckout'), 'src/config/businessEnglish.ts', 'src/styles/business-english.css'],
  '/business-english': [component('BusinessEnglish'), 'src/styles/business-english.css', 'src/data/catalogue.json'],
  '/private-lessons': [component('PrivateLessonsPage'), component('FamilyOptions'), 'src/config/privateLessons.ts', 'src/data/catalogue.json'],
  '/pricing': [component('PricingPage'), 'src/data/catalogue.json', 'src/lib/catalogue.ts'],
  '/series/compare': [component('SeriesComparisonExperience'), content('series'), 'src/lib/seriesContent.ts'],
  '/thinking-cycle/compare': [
    component('ThinkingCycleComparisonExperience'),
    content('thinkingCycle'),
    'src/lib/thinkingCycleContent.ts',
  ],
  // Static pages outside the SPA (listed in generate-sitemap.mjs STATIC_EXTRA_URLS).
  '/young-learners-speaking/': YOUNG_LEARNERS_SOURCES,
  '/vi/luyen-noi-ielts/': [...YOUNG_LEARNERS_SOURCES, 'scripts/prerender-yl-vi.mjs'],
};

// One page per product (/products/<id>, /vi/products/<id>): the page, the hub's shared pieces and both content files.
const PRODUCT_PAGE_SOURCES = [component('ProductPage'), component('ProductsPage'), content('products'), content('productSeo')];

/**
 * URLs that are public and in the sitemap but deliberately have no lastmod:
 * they are served by other Vercel projects through vercel.json rewrites, so
 * this checkout's history does not describe what is deployed there.
 */
const UNMAPPED_URL_PATTERNS = [
  /^\/(student-academy|school-framework|interactive-demo|evidence|book-diagnostic)(\/|$)/,
  /^\/ai-speaking(\/|$)/,
];

function toCanonicalPath(pathname) {
  if (pathname === '/vi' || pathname === '/vi/') return '/';
  if (pathname.startsWith('/vi/') && !STATIC_ROUTE_SOURCES[pathname]) return pathname.slice(3);
  return pathname;
}

/** Source files for a sitemap pathname, or null when it has no honest mapping. */
function getBaseRouteSourceFiles(pathname) {
  if (UNMAPPED_URL_PATTERNS.some((pattern) => pattern.test(pathname))) return null;

  const canonical = toCanonicalPath(pathname);
  if (/^\/(?:es\/|pt\/|id\/|ms\/|th\/|ar\/|ur\/|bn\/)?ielts-speaking-online(?:\/[^/]+)?$/.test(pathname)) return ['src/content/seoPages.json'];
  if (pathname === '/vi/ve-thay-jay-adams' || pathname.startsWith('/vi/insights/') || ['/about/nathaniel-jay-adams','/insights/ielts-speaking-6-to-7','/insights/ielts-speaking-forecast-september-december-2026','/insights/ielts-online-test','/insights/ai-ielts-speaking-scoring'].includes(pathname)) return ['src/components/SearchInsightsPage.tsx', 'src/content/seoPages.json'];
  if (/^\/insights\/[^/]+$/.test(canonical)) return ['src/components/SearchInsightsPage.tsx', 'src/lib/insightsContent.ts'];
  if (/^\/products\/[^/]+$/.test(canonical)) return [...PRODUCT_PAGE_SOURCES];
  if (STATIC_ROUTE_SOURCES[canonical]) return [...STATIC_ROUTE_SOURCES[canonical]];
  if (/^\/series\/level-[^/]+\/syllabus$/.test(canonical)) return [...SYLLABUS_SOURCES];
  if (/^\/series\/level-[^/]+$/.test(canonical)) return [...SERIES_SOURCES];
  if (/^\/thinking-cycle\/[^/]+$/.test(canonical)) return [...THINKING_CYCLE_SOURCES];
  if (/^\/legal\/[^/]+$/.test(canonical)) return [...LEGAL_SOURCES];
  return null;
}

/** Include contextual content only for pages that actually render the asset card. */
export function getRouteSourceFiles(pathname) {
  const files = getBaseRouteSourceFiles(pathname);
  return files && ASSET_LINK_PATHS.has(pathname) ? [...files, ...ASSET_LINK_SOURCES] : files;
}

/** Every file path the map references (for the existence test). */
export function getAllMappedSourceFiles() {
  return [
    ...new Set([
      ...Object.values(STATIC_ROUTE_SOURCES).flat(),
      ...ASSET_LINK_SOURCES,
      ...SERIES_SOURCES,
      ...SYLLABUS_SOURCES,
      ...THINKING_CYCLE_SOURCES,
      ...LEGAL_SOURCES,
      ...PRODUCT_PAGE_SOURCES,
    ]),
  ];
}

/** Shared-card files: they may sit in a page's source list but never date it. */
const SHARED_CARD_SOURCES = new Set(ASSET_LINK_SOURCES);

/**
 * Page families whose content lives in one shared pool (one file, many pages).
 * Their pages carry no lastmod rather than the pool's last-edit date.
 */
const SHARED_POOL_ROUTE_PATTERNS = [
  /^\/(?:vi\/)?products\/[^/]+$/,
  /^\/(?:es\/|pt\/|id\/|ms\/|th\/|ar\/|ur\/|bn\/)?ielts-speaking-online(?:\/[^/]+)?$/,
  /^\/(?:vi\/)?insights(?:\/[^/]+)?$/,
  /^\/about\/nathaniel-jay-adams$/,
  /^\/vi\/ve-thay-jay-adams$/,
];

/** True when the page's content sits in a pool shared with many sibling pages. */
export function isSharedPoolRoute(pathname) {
  return SHARED_POOL_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname));
}

/** A commit touching this many mapped page files at once is a sweep, not a page edit. */
export const SWEEP_MIN_MAPPED_FILES = 10;
/** How many recent commits per page to look through for a non-sweep edit. */
const HISTORY_WINDOW = 25;

const touchesMapped = (changed, mapped) => mapped.some((entry) => changed === entry || changed.startsWith(`${entry}/`));

function defaultRunGit(args, cwd) {
  return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
}

/**
 * Returns { status, reason, lastmodFor(pathname) }. `status` is 'ok' when
 * per-file history is trustworthy, otherwise 'disabled' and lastmodFor()
 * always returns null.
 */
export function createLastmodResolver({ cwd = process.cwd(), runGit = defaultRunGit } = {}) {
  let shallow;
  try {
    shallow = runGit(['rev-parse', '--is-shallow-repository'], cwd);
  } catch {
    return { status: 'disabled', reason: 'git history unavailable', lastmodFor: () => null };
  }

  if (shallow === 'true') {
    return {
      status: 'disabled',
      reason: 'shallow git clone — per-file dates would be wrong (on Vercel set VERCEL_DEEP_CLONE=true)',
      lastmodFor: () => null,
    };
  }
  if (shallow !== 'false') {
    return { status: 'disabled', reason: `unexpected git response "${shallow}"`, lastmodFor: () => null };
  }

  const cache = new Map();
  const breadthCache = new Map();
  const mapped = getAllMappedSourceFiles();

  /** Number of changed files in a commit that are mapped page sources. */
  const breadthOf = (hash) => {
    if (breadthCache.has(hash)) return breadthCache.get(hash);
    let count = 0;
    try {
      const out = runGit(['diff-tree', '--no-commit-id', '--name-only', '-r', hash], cwd);
      count = out.split('\n').filter((file) => file && touchesMapped(file, mapped)).length;
    } catch {
      count = 0;
    }
    breadthCache.set(hash, count);
    return count;
  };

  const lastmodFor = (pathname) => {
    if (isSharedPoolRoute(pathname)) return null;
    const files = getRouteSourceFiles(pathname)?.filter((file) => !SHARED_CARD_SOURCES.has(file));
    if (!files || files.length === 0) return null;

    const key = files.join('\0');
    if (cache.has(key)) return cache.get(key);

    let date = null;
    try {
      const out = runGit(['log', `-n${HISTORY_WINDOW}`, '--format=%H %cs', '--', ...files], cwd);
      for (const line of out.split('\n')) {
        const [hash, day] = line.trim().split(' ');
        if (!hash || !/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) continue;
        if (breadthOf(hash) >= SWEEP_MIN_MAPPED_FILES) continue; // sitewide sweep: not this page's edit
        date = day;
        break;
      }
    } catch {
      date = null;
    }
    cache.set(key, date);
    return date;
  };

  return { status: 'ok', reason: null, lastmodFor };
}

/** True when every mapped file exists relative to `root`. */
export function findMissingSourceFiles(root) {
  return getAllMappedSourceFiles().filter((file) => !fs.existsSync(path.join(root, file)));
}
