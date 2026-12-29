import { installConversionEvents } from './lib/conversionEvents';
import { CrawlResources } from './components/CrawlResources';
import { lazy, startTransition, Suspense, useEffect, useState } from 'react';
import { OptionalAnalytics } from './components/PrivacyControls';
import { GlobalContactPanel } from './components/GlobalContactPanel';
import { ZaloFloat } from './components/ZaloFloat';
import { PaygPopup } from './components/PaygPopup';
import { VietnameseBanner } from './components/VietnameseBanner';
import { isZaloFloatHidden } from './lib/zaloFloat';
import { captureFirstTouchFromLocation } from './lib/utmFirstTouch';
import { recordPageView } from './lib/tracker';
import { Navbar } from './components/Navbar';
import { HomeOverhaul } from './components/HomeOverhaul';
import { HomeClosing } from './components/HomeClosing';
import { AiSpeakingLaunch } from './components/AiSpeakingLaunch';
import { OffersBand } from './components/OffersBand';
import { OneChangeInvitation } from './components/OneChangeInvitation';
import { ProofStrip } from './components/ProofStrip';
import { CredibilityLogoMarquee } from './components/CredibilityLogoMarquee';
// `/knowledge` is eager (not lazy): the hash deep-link scroll needs the
// accordion DOM present on mount with a stable full-height layout. Lazy-
// loading introduced a Suspense-swap race that reset the deep-anchor scroll.
import { KnowledgeHubPage } from './components/KnowledgeHubPage';
import { InstitutionalDecisionSnapshot } from './components/InstitutionalDecisionSnapshot';
import { Services } from './components/Services';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { getSeriesLevelByPath } from './lib/seriesContent';
import { getSyllabusByRoutePath } from './lib/syllabusContent';
import { getThinkingCycleStageByPath } from './lib/thinkingCycleContent';
import { applyHeadMetadata } from './lib/headManager';
import { isRewriteServedRoute, resolveRouteMetadata } from './lib/routeMetadata';
import { isBotUIRouteAllowed } from './lib/botUiRoutes';
import { normalizeSpeedInsightsRoute } from './lib/speedInsightsRoute';
import { localizeRouteTarget, normalizePathname, resolveLocalizedRoute, switchLocaleRoute } from './i18n/routing';
import { getUiString } from './i18n/ui';
import { isPublicContentReleased } from './i18n/content';
import { getLocalizedSyllabusByRoutePath } from './i18n/content/syllabus';
import { IeltsBandCalculatorPage, IeltsSpeakingTimerPage } from './components/IeltsToolsPage';
import { StoryClubPage } from './components/StoryClubPage';
import { CentreLicencePage } from './components/CentreLicencePage';
import { FreeStoriesPage } from './components/FreeStoriesPage';
import { BusinessEnglish } from './components/BusinessEnglish';
import { BusinessCheckout } from './components/BusinessCheckout';
import { PrivateLessonsPage } from './components/PrivateLessonsPage';
import { PricingPage } from './components/PricingPage';
import { ZhPreviewPage } from './components/ZhPreviewPage';
import { getZhPreviewPage } from './i18n/content/zhPreview';
import { StoryClubReservePage } from './components/StoryClubReservePage';
import { ProductsPage } from './components/ProductsPage';
import { ProductPage } from './components/ProductPage';
import { HolidaySetPage } from './components/HolidaySetPage';
import { getHolidaySetByPath } from './config/holidaySets';
import { getProductByPath } from './i18n/content/productSeo';
import { isInternationalMarketPath } from './lib/seoPageMeta';
import { getCurrentLocation } from './lib/ssrLocation';

/* ── Lazy-loaded subpages (code-split) ──────────────────────────── */
const GetStartedPortal = lazy(() =>
  import('./components/GetStartedPortal').then(m => ({ default: m.GetStartedPortal }))
);
const WorldWisePage = lazy(() =>
  import('./components/WorldWisePage').then(m => ({ default: m.WorldWisePage }))
);
const AuditSprintPage = lazy(() =>
  import('./components/AuditSprintPage').then(m => ({ default: m.AuditSprintPage }))
);
const CompaniesPage = lazy(() =>
  import('./components/CompaniesPage').then(m => ({ default: m.CompaniesPage }))
);
const PilotProgrammePage = lazy(() =>
  import('./components/PilotProgrammePage').then(m => ({ default: m.PilotProgrammePage }))
);
const DiscoveryPage = lazy(() =>
  import('./components/DiscoveryPage').then(m => ({ default: m.DiscoveryPage }))
);
const MethodologyPage = lazy(() =>
  import('./components/MethodologyPage').then(m => ({ default: m.MethodologyPage }))
);
const CefrAlignmentPage = lazy(() =>
  import('./components/CefrAlignmentPage').then(m => ({ default: m.CefrAlignmentPage }))
);
const TeacherStandardsPage = lazy(() =>
  import('./components/TeacherStandardsPage').then(m => ({ default: m.TeacherStandardsPage }))
);
const FrameworkExperience = lazy(() =>
  import('./components/FrameworkExperience').then(m => ({ default: m.FrameworkExperience }))
);
const LegalPage = lazy(() =>
  import('./components/LegalPage').then(m => ({ default: m.LegalPage }))
);
const PlansPricingAccessPage = lazy(() =>
  import('./components/PlansPricingAccessPage').then(m => ({ default: m.PlansPricingAccessPage }))
);
const MyOrderPage = lazy(() => import('./components/MyOrderPage').then(m => ({ default: m.MyOrderPage })));
const SchoolDemoRequestPage = lazy(() =>
  import('./components/SchoolDemoRequestPage').then(m => ({ default: m.SchoolDemoRequestPage }))
);
const OfficialAnnouncementPage = lazy(() =>
  import('./components/OfficialAnnouncementPage').then(m => ({ default: m.OfficialAnnouncementPage }))
);
const MockReportPassPage = lazy(() =>
  import('./components/MockReportPassPage').then(m => ({ default: m.MockReportPassPage }))
);
const LiveSpeakingCheckPage = lazy(() =>
  import('./components/LiveSpeakingCheckPage').then(m => ({ default: m.LiveSpeakingCheckPage }))
);
const ExternalPilotPortalPage = lazy(() =>
  import('./components/ExternalPilotPortalPage').then(m => ({ default: m.ExternalPilotPortalPage }))
);
const InternalDigitalOrdersPage = lazy(() => import('./components/InternalDigitalOrdersPage').then(m => ({ default: m.InternalDigitalOrdersPage })));
const InternalPilotRequestsPage = lazy(() =>
  import('./components/InternalPilotRequestsPage').then(m => ({ default: m.InternalPilotRequestsPage }))
);
// `/pilot/:id` — public-safe pending-approval holding page (NOT the
// token-authenticated portal at /external/pilot). Renders no record data.
const PilotHoldingPage = lazy(() =>
  import('./components/PilotHoldingPage').then(m => ({ default: m.PilotHoldingPage }))
);
const ThinkingCycleExperience = lazy(() =>
  import('./components/ThinkingCycleExperience').then(m => ({ default: m.ThinkingCycleExperience }))
);
const ThinkingCycleComparisonExperience = lazy(() =>
  import('./components/ThinkingCycleComparisonExperience').then(m => ({ default: m.ThinkingCycleComparisonExperience }))
);
const SeriesExperience = lazy(() =>
  import('./components/SeriesExperience').then(m => ({ default: m.SeriesExperience }))
);
const SeriesComparisonExperience = lazy(() =>
  import('./components/SeriesComparisonExperience').then(m => ({ default: m.SeriesComparisonExperience }))
);
// SEO article pages carry ~0.5 MB of HTML (src/content/seoPages.json): keep them out of the first load.
const SearchInsightsPage = lazy(() =>
  import('./components/SearchInsightsPage').then(m => ({ default: m.SearchInsightsPage }))
);
const SyllabusExperience = lazy(() =>
  import('./components/SyllabusExperience').then(m => ({ default: m.SyllabusExperience }))
);
const AvailableSoonPage = lazy(() =>
  import('./components/AvailableSoonPage').then(m => ({ default: m.AvailableSoonPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then(m => ({ default: m.NotFoundPage }))
);
const BotUIChat = lazy(() =>
  import('./components/BotUIChat').then(m => ({ default: m.BotUIChat }))
);
const PricingModal = lazy(() =>
  import('./components/PricingModal').then(m => ({ default: m.PricingModal }))
);
const ComingSoonModal = lazy(() =>
  import('./components/ComingSoonModal').then(m => ({ default: m.ComingSoonModal }))
);

/* ── Lazy-loaded homepage sections (staged after initial render) ───────── */
const SeriesSection = lazy(() =>
  import('./components/SeriesSection').then(m => ({ default: m.SeriesSection }))
);
const Contact = lazy(() =>
  import('./components/Contact').then(m => ({ default: m.Contact }))
);
const AboutSection = lazy(() =>
  import('./components/AboutSection').then(m => ({ default: m.AboutSection }))
);
const FrameworkFoundations = lazy(() =>
  import('./components/FrameworkFoundations').then(m => ({ default: m.FrameworkFoundations }))
);
const ThinkingCycle = lazy(() =>
  import('./components/ThinkingCycle').then(m => ({ default: m.ThinkingCycle }))
);
const StudentAcademyMural = lazy(() =>
  import('./components/StudentAcademyMural').then(m => ({ default: m.StudentAcademyMural }))
);
const NeuroinclusiveLayer = lazy(() =>
  import('./components/NeuroinclusiveLayer').then(m => ({ default: m.NeuroinclusiveLayer }))
);

/** Lightweight legal-path check — avoids importing legalContent.ts into the main bundle */
const isLegalPath = (pathname: string): boolean =>
  pathname.startsWith('/legal/');

// SSR-safe: during the build-time prerender there is no `window`;
// getCurrentLocation() returns the route being rendered instead.
const getCurrentRoute = () => {
  const { pathname, search, hash } = getCurrentLocation();
  return `${pathname}${search}${hash}`;
};
const normalizeNavigationTarget = (target: string) => (target.startsWith('#') ? `/${target}` : target);
const DEFERRED_HOME_STAGE_DELAY_MS = 180;

type HomeSectionStage = 0 | 1 | 2 | 3;

const DeferredHomeSectionPlaceholder = ({ className = 'min-h-40' }: { className?: string }) => (
  <div className={className} aria-hidden="true" />
);

function App() {
  const [route, setRoute] = useState(getCurrentRoute());
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false);
  const [homeSectionStage, setHomeSectionStage] = useState<HomeSectionStage>(0);
  // The prerendered HTML never has a query string, so the first client render must ignore it too
  // (otherwise /products/<id>?checkout=1 fails to hydrate: React #418). The live query applies right after.
  const [hydrated, setHydrated] = useState(false);
  // It must be a transition: an urgent update above the page's <Suspense> boundary makes React throw away
  // the prerendered page while its code is still downloading, so slow phones saw the page go blank.
  useEffect(() => startTransition(() => setHydrated(true)), []);
  // The host serves /companies and /companies/ alike, so both must resolve to the same page (not "Page not found").
  const pathname = normalizePathname(getCurrentLocation().pathname);
  const speedInsightsRoute = normalizeSpeedInsightsRoute(route);
  const localizedRoute = resolveLocalizedRoute(pathname);
  const locale = localizedRoute.locale;
  const routePathname = localizedRoute.isLocalizable ? localizedRoute.pathname : pathname;
  const isGetStartedView = routePathname === '/get-started';
  const isAvailableSoonView = routePathname === '/available-soon';
  const isWorldWiseView = routePathname === '/worldwise';
  const isAuditSprintView = routePathname === '/audit-sprint';
  const isPilotProgrammeView = routePathname === '/pilot-programme';
  const isDiscoveryView = routePathname === '/discovery';
  const isMethodologyView = routePathname === '/methodology';
  const isCefrAlignmentView = routePathname === '/cefr-alignment';
  const isTeacherStandardsView = routePathname === '/teacher-standards';
  const isCompaniesView = routePathname === '/companies';
  const isFrameworkView = routePathname === '/framework';
  const isKnowledgeView = routePathname === '/knowledge';
  const isBandToolView = routePathname === '/tools/ielts-band-score-calculator';
  const isTimerToolView = routePathname === '/tools/ielts-speaking-part-2-timer';
  const isStoryClubView = routePathname === '/story-club';
  const isCentreLicenceView = routePathname === '/centres/level-1';
  const isFreeStoriesView = routePathname === '/free-stories';
  const isPricingPageView = routePathname === '/pricing' || routePathname === '/private-lessons' || routePathname.startsWith('/business-english');
  // Unlisted Chinese preview pages (noindex): see src/i18n/content/zhPreview.ts.
  const isZhPreviewView = getZhPreviewPage(pathname) !== undefined;
  const isStoryClubReserveView = routePathname === '/story-club/reserve';
  const isProductsView = routePathname === '/products';
  // /products/<id> for a live product; any other id falls through to the 404 view.
  const productPageProduct = getProductByPath(routePathname, locale);
  const isProductPageView = productPageProduct !== null;
  // Holiday sets (28 Nov to 6 Dec 2026): /products/<set id>, noindex, dated on the page and on the server.
  const holidaySetPage = getHolidaySetByPath(routePathname);
  const isHolidaySetView = holidaySetPage !== null;
  const isInsightsView = routePathname === '/insights' || routePathname.startsWith('/insights/') || routePathname === '/about/nathaniel-jay-adams' || isInternationalMarketPath(routePathname);
  const isPlansPricingAccessView = routePathname === '/plans-pricing-access';
  const isLiveSpeakingCheckView = routePathname === '/live-speaking-check';
  const isMockReportPassView = routePathname === '/mock-report-pass';
  const isOfficialAnnouncementView = routePathname === '/official-announcement';
  const isMyOrderView = routePathname === '/my-order';
  const isSchoolDemoRequestView = routePathname === '/schools/demo-request';
  const isExternalPilotPortalView = routePathname === '/external/pilot';
  const isInternalDigitalOrdersView = routePathname === '/internal/digital-orders';
  const isInternalPilotRequestsView = routePathname === '/internal/pilot-requests';
  // `/pilot/<id>` — a single non-empty segment after /pilot/. Matches the
  // automation-email holding URLs (e.g. /pilot/pilot-2026-05-30-b9b4492c)
  // and renders a public-safe pending-approval page. Excludes bare /pilot
  // and any deeper nesting (/pilot/a/b).
  const isPilotHoldingView = /^\/pilot\/[^/]+$/.test(routePathname);
  const isSeriesComparisonView = routePathname === '/series/compare';
  const isThinkingCycleComparisonView = routePathname === '/thinking-cycle/compare';
  const isLegalView = isLegalPath(routePathname);
  const currentSeriesLevel = getSeriesLevelByPath(routePathname);
  const currentThinkingCycleStage = getThinkingCycleStageByPath(routePathname);
  const currentSyllabusData = getSyllabusByRoutePath(routePathname);
  const localizedSyllabusData = getLocalizedSyllabusByRoutePath(routePathname, locale);
  const isThinkingCycleView = currentThinkingCycleStage !== null;
  const isSeriesView = currentSeriesLevel !== null;
  const isSyllabusView = currentSyllabusData !== null;
  const syllabusLevelPath = isSyllabusView ? routePathname.replace('/syllabus', '') : null;
  const currentSyllabusLevel = syllabusLevelPath ? getSeriesLevelByPath(syllabusLevelPath) : null;
  const isUnreleasedLocalizedPublicView =
    localizedRoute.isLocalizable &&
    locale !== 'en' &&
    !localizedRoute.isPrivateOrNonLocalized &&
    !isPublicContentReleased(routePathname, locale);
  const shouldForceSolidNavbar =
    isAvailableSoonView ||
    isUnreleasedLocalizedPublicView ||
    isGetStartedView ||
    // /knowledge has a light (ivory) background from the top, so the
    // transparent navbar's white wordmark + links would be invisible.
    // Force the solid dark navbar like the other light-background pages.
    isKnowledgeView ||
    isInsightsView ||
    isBandToolView ||
    isTimerToolView ||
    isStoryClubView ||
    isFreeStoriesView ||
    isPricingPageView ||
    isStoryClubReserveView ||
    isProductsView ||
    isProductPageView ||
    isHolidaySetView;
  const isBotUIPilotVisible = isBotUIRouteAllowed(pathname) && !isPricingModalOpen && !isComingSoonOpen;
  const isSubpageView =
    isGetStartedView ||
    isAvailableSoonView ||
    isWorldWiseView ||
    isAuditSprintView ||
    isPilotProgrammeView ||
    isDiscoveryView ||
    isMethodologyView ||
    isCefrAlignmentView ||
    isTeacherStandardsView ||
    isCompaniesView ||
    isPlansPricingAccessView ||
    isLiveSpeakingCheckView ||
    isMockReportPassView ||
    isOfficialAnnouncementView ||
    isSchoolDemoRequestView ||
    isMyOrderView ||
    isExternalPilotPortalView ||
    isInternalPilotRequestsView ||
    isInternalDigitalOrdersView ||
    isPilotHoldingView ||
    isFrameworkView ||
    isKnowledgeView ||
    isInsightsView ||
    isBandToolView ||
    isTimerToolView ||
    isStoryClubView ||
    isFreeStoriesView ||
    isPricingPageView ||
    isCentreLicenceView ||
    isZhPreviewView ||
    isStoryClubReserveView ||
    isProductsView ||
    isProductPageView ||
    isHolidaySetView ||
    isSeriesView ||
    isSyllabusView ||
    isSeriesComparisonView ||
    isThinkingCycleView ||
    isThinkingCycleComparisonView ||
    isLegalView;
  // The unlisted centre-licence page (shared in Zalo) has one call to action, so it renders without the site
  // header, footer and contact launcher, like the internal operator page.
  const hideSiteChrome = isInternalPilotRequestsView || isInternalDigitalOrdersView || isCentreLicenceView || isSchoolDemoRequestView || isMyOrderView || isZhPreviewView;
  const isUnknownRouteView = !isSubpageView && routePathname !== '/';
  const isHomeView = !isSubpageView && !isUnknownRouteView;

  // Money-path analytics (reserve, Zalo, buy clicks), consent permitting.
  useEffect(() => installConversionEvents(), []);

  // Phase 0 — Redirect malformed paths containing the Unicode replacement character (U+FFFD)
  // These appear in server logs from mangled links (e.g. /%EF%BF%BDContact) and should
  // resolve to the home page rather than rendering an unmapped route silently.
  useEffect(() => {
    if (pathname.includes('\uFFFD')) {
      window.history.replaceState({}, '', '/');
      setRoute('/');
    }
  }, [pathname]);

  // First-touch utm_* for the visit (funnel audit fix 2): kept once per page load, before any link is clicked.
  useEffect(() => {
    captureFirstTouchFromLocation();
  }, []);

  // Page-view event (13 Nov 2026): one per route view, after the first touch is kept so its utm_* set is attached.
  useEffect(() => {
    recordPageView();
  }, [pathname]);

  useEffect(() => {
    const handlePopState = () => setRoute(getCurrentRoute());
    const handleHashChange = () => setRoute(getCurrentRoute());
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  useEffect(() => {
    applyHeadMetadata(resolveRouteMetadata(pathname));
  }, [pathname]);

  useEffect(() => {
    if (!localizedRoute.isPrivateOrNonLocalized) {
      return;
    }

    if (pathname === routePathname) {
      return;
    }

    const normalizedPrivateRoute = `${routePathname}${window.location.search}${window.location.hash}`;
    window.history.replaceState({}, '', normalizedPrivateRoute);
    setRoute(normalizedPrivateRoute);
  }, [
    localizedRoute.isPrivateOrNonLocalized,
    pathname,
    routePathname,
  ]);

  useEffect(() => {
    if (!isHomeView) {
      setHomeSectionStage(0);
      return;
    }

    if (routePathname === '/' && window.location.hash) {
      setHomeSectionStage(3);
      return;
    }

    setHomeSectionStage(0);

    const stageTimers = [
      window.setTimeout(() => setHomeSectionStage(1), 0),
      window.setTimeout(() => setHomeSectionStage(2), DEFERRED_HOME_STAGE_DELAY_MS),
      window.setTimeout(() => setHomeSectionStage(3), DEFERRED_HOME_STAGE_DELAY_MS * 2),
    ];

    return () => {
      stageTimers.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, [isHomeView, route, routePathname]);

  useEffect(() => {
    if (routePathname !== '/' || !window.location.hash) {
      return;
    }

    const targetId = window.location.hash.slice(1);
    let frameId = 0;
    let attempt = 0;

    const scrollToTarget = () => {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      if (attempt < 120) {
        attempt += 1;
        frameId = window.requestAnimationFrame(scrollToTarget);
      }
    };

    frameId = window.requestAnimationFrame(scrollToTarget);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [route, routePathname]);

  const pushRoute = (normalizedTarget: string) => {
    const nextUrl = new URL(normalizedTarget, window.location.origin);
    const nextRoute = `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`;

    if (route !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
      if (!nextUrl.hash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      setRoute(nextRoute);
      return;
    }

    if (nextUrl.hash) {
      const element = document.getElementById(nextUrl.hash.slice(1));
      element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (nextPath: string) => {
    const normalizedTarget = localizeRouteTarget(normalizeNavigationTarget(nextPath), locale);
    // Phase 20 — ecosystem routes (/student-academy, /interactive-demo,
    // /book-diagnostic, /evidence,
    // /school-framework) are served by Vercel rewrites to a separate
    // Next.js app, not by this Vite SPA. Use a full document navigation
    // so the rewrite fires; pushState would only update the URL and leave
    // React Router rendering the NotFoundPage fallback for the unknown
    // route. Strip query/hash before the membership check so paths like
    // `/interactive-demo#try-one-thinking-move` and
    // `/student-academy?utm=foo` still match.
    const targetPathname = normalizedTarget.split('?')[0].split('#')[0];
    if (isRewriteServedRoute(targetPathname)) {
      window.location.assign(normalizedTarget);
      return;
    }
    pushRoute(normalizedTarget);
  };

  const navigateBackOrHome = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    pushRoute(localizeRouteTarget('/', locale));
  };

  return (
    <div className="min-h-screen bg-white">
      {/*
        Phase 9 — Skip-to-main-content link (WCAG 2.4.1 Bypass Blocks).
        Must be the first focusable element in the page so a keyboard user
        pressing Tab once can jump straight to the page content. It targets
        the route wrapper #page-content, which every route renders (not all
        templates have <main id="main-content">; audit R14),
        bypassing the 11-item header. Visually hidden via `sr-only` until
        focused; on focus it lifts to a fixed-position high-contrast pill
        in the top-left corner. Mirrors the same pattern shipped in
        ecosystem-landing/src/app/layout.tsx in Phase 8.
      */}
      <a
        href="#page-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-sb-forest focus:text-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jurassic-accent focus-visible:ring-offset-2"
      >
        {getUiString(locale, 'common.skipToContent')}
      </a>
      {!hideSiteChrome ? (
        <Navbar
          onGetStarted={() => navigateTo('/get-started')}
          onNavigateHome={() => navigateTo('/')}
          onNavigate={navigateTo}
          onPricingClick={() => setIsPricingModalOpen(true)}
          onEducationAffiliateClick={() => setIsComingSoonOpen(true)}
          isPortalView={isSubpageView}
          forceSolidBackground={shouldForceSolidNavbar}
          languageSwitcher={<LanguageSwitcher currentRoute={route} onNavigate={pushRoute} />}
        />
      ) : null}
      {hideSiteChrome ? (
        // Pages without the site header still need a way home; in the page flow, so it covers nothing.
        <div className="bg-sb-cream px-4 pt-3 print:hidden">
          <a href={locale === 'vi' ? '/vi' : '/'} aria-label={getUiString(locale, 'navbar.brandAriaLabel')} className="inline-flex min-h-11 min-w-11 items-center">
            <img src="/jurassic-learning-logo-96.webp" alt="" width={45} height={40} className="h-10 w-auto" />
          </a>
        </div>
      ) : null}
      <div id="page-content" tabIndex={-1} className="focus:outline-none">
      <Suspense fallback={<div className="min-h-screen bg-sb-cream" />}>
      {isBandToolView ? (
        <IeltsBandCalculatorPage locale={locale} />
      ) : isTimerToolView ? (
        <IeltsSpeakingTimerPage locale={locale} />
      ) : isStoryClubView ? (
        <StoryClubPage locale={locale} />
      ) : isFreeStoriesView ? (
        <FreeStoriesPage locale={locale} />
      ) : routePathname === '/business-english/checkout' ? (
        <BusinessCheckout locale={locale} />
      ) : routePathname === '/business-english' ? (
        <BusinessEnglish locale={locale} />
      ) : routePathname === '/private-lessons' ? (
        <PrivateLessonsPage locale={locale} />
      ) : isPricingPageView ? (
        <PricingPage locale={locale} />
      ) : isCentreLicenceView ? (
        <CentreLicencePage locale={locale} />
      ) : isZhPreviewView ? (
        <ZhPreviewPage pathname={pathname} />
      ) : isStoryClubReserveView ? (
        <StoryClubReservePage locale={locale} />
      ) : isProductsView ? (
        <ProductsPage locale={locale} route={route} />
      ) : productPageProduct ? (
        <ProductPage product={productPageProduct} locale={locale} />
      ) : holidaySetPage ? (
        <HolidaySetPage set={holidaySetPage} locale={locale} />
      ) : isInsightsView ? (
        <SearchInsightsPage pathname={pathname} onNavigate={navigateTo} />
      ) : isUnknownRouteView ? (
        <NotFoundPage
          onBack={() => navigateTo('/')}
          onGetStarted={() => navigateTo('/get-started')}
        />
      ) : isAvailableSoonView ? (
        <AvailableSoonPage
          locale={locale}
          onBack={navigateBackOrHome}
          onGetStarted={() => navigateTo('/get-started')}
          onContactUs={() => navigateTo('/get-started')}
        />
      ) : isUnreleasedLocalizedPublicView ? (
        <AvailableSoonPage
          locale={locale}
          englishHref={routePathname}
          onBack={navigateBackOrHome}
          onGetStarted={() => navigateTo('/get-started')}
          onContactUs={() => navigateTo('/get-started')}
        />
      ) : isGetStartedView ? (
        <GetStartedPortal />
      ) : isWorldWiseView ? (
        <WorldWisePage
          locale={locale}
          onGetStarted={() => navigateTo('/get-started?interest=audit_sprint')}
          onNavigate={navigateTo}
        />
      ) : isAuditSprintView ? (
        <AuditSprintPage
          locale={locale}
          onGetStarted={() => navigateTo('/get-started?interest=audit_sprint')}
          onNavigate={navigateTo}
        />
      ) : isPilotProgrammeView ? (
        <PilotProgrammePage
          locale={locale}
          onGetStarted={() => navigateTo('/get-started?interest=curriculum_review&source=pilot-programme&access=consultation')}
          onNavigate={navigateTo}
        />
      ) : isDiscoveryView ? (
        <DiscoveryPage
          onGetStarted={() => navigateTo('/get-started?interest=discovery_call')}
          onNavigate={navigateTo}
        />
      ) : isMethodologyView ? (
        <MethodologyPage
          onGetStarted={() => navigateTo('/get-started?interest=audit_sprint')}
          onNavigate={navigateTo}
        />
      ) : isCefrAlignmentView ? (
        <CefrAlignmentPage
          locale={locale}
          onGetStarted={() => navigateTo('/get-started?interest=audit_sprint')}
          onNavigate={navigateTo}
        />
      ) : isTeacherStandardsView ? (
        <TeacherStandardsPage
          onGetStarted={() => navigateTo('/get-started?interest=discovery_call')}
          onNavigate={navigateTo}
        />
      ) : isCompaniesView ? (
        <CompaniesPage
          locale={locale}
          onGetStarted={() => navigateTo('/get-started?interest=discovery_call&source=companies')}
          onNavigate={navigateTo}
        />
      ) : isPlansPricingAccessView ? (
        <PlansPricingAccessPage />
      ) : isMyOrderView ? (
        <MyOrderPage />
      ) : isSchoolDemoRequestView ? (
        <SchoolDemoRequestPage />
      ) : isLiveSpeakingCheckView ? (
        <LiveSpeakingCheckPage />
      ) : isOfficialAnnouncementView ? (
        <OfficialAnnouncementPage />
      ) : isMockReportPassView ? (
        <MockReportPassPage />
      ) : isExternalPilotPortalView ? (
        <ExternalPilotPortalPage
          onRequestAccess={() => navigateTo('/get-started?interest=curriculum_review&source=pilot-programme&access=pilot_pack')}
        />
      ) : isInternalDigitalOrdersView ? (
        <InternalDigitalOrdersPage />
      ) : isInternalPilotRequestsView ? (
        <InternalPilotRequestsPage />
      ) : isPilotHoldingView ? (
        <PilotHoldingPage onBack={() => navigateTo('/')} />
      ) : isFrameworkView ? (
        <FrameworkExperience
          onBack={() => navigateTo('/')}
          onGetStarted={() => navigateTo('/get-started')}
        />
      ) : isKnowledgeView ? (
        <KnowledgeHubPage
          onNavigate={navigateTo}
        />
      ) : isThinkingCycleView && currentThinkingCycleStage ? (
        <ThinkingCycleExperience
          stage={currentThinkingCycleStage}
          onSelectStage={(path) => navigateTo(path)}
          onCompareStages={() => navigateTo('/thinking-cycle/compare')}
        />
      ) : isThinkingCycleComparisonView ? (
        <ThinkingCycleComparisonExperience
          onSelectStage={(path) => navigateTo(path)}
        />
      ) : isSeriesComparisonView ? (
        <SeriesComparisonExperience
          onSelectLevel={(path) => navigateTo(path)}
          onViewSyllabus={(path) => navigateTo(path)}
        />
      ) : isSyllabusView && currentSyllabusData && currentSyllabusLevel && localizedSyllabusData ? (
        <SyllabusExperience
          level={currentSyllabusLevel}
          syllabus={localizedSyllabusData}
          onBack={() => navigateTo(syllabusLevelPath ?? '/')}
          onViewLevel={() => navigateTo(syllabusLevelPath ?? '/')}
        />
      ) : isLegalView ? (
        <LegalPage />
      ) : isSeriesView && currentSeriesLevel ? (
        <SeriesExperience
          level={currentSeriesLevel}
          onBack={() => navigateTo('/')}
          onSelectLevel={(path) => navigateTo(path)}
          onCompareLevels={() => navigateTo('/series/compare')}
          onViewSyllabus={() => navigateTo(currentSeriesLevel.syllabusRoutePath)}
        />
      ) : (
        // Phase 9 — `tabIndex={-1}` lets the skip link above move focus
        // into <main> on activation. Without it the URL hash changes but
        // focus stays on <body>, leaving keyboard users with the scroll
        // jump only. -1 keeps <main> out of the natural Tab sequence.
        // P0 — condensed two-door homepage. The old ten-section staged
        // homepage (InstitutionalDecisionSnapshot, Services, SeriesSection,
        // Contact, AboutSection, FrameworkFoundations, ThinkingCycle,
        // StudentAcademyMural, NeuroinclusiveLayer) was replaced by the
        // Hero fork + ProofStrip. Those components remain in the repo,
        // unreferenced, for trivial rollback (see docs/p0-*build-plan).
        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {/* 10/10 overhaul homepage: hero + 3 age doors, Before/After, Meet Mr. Jay. */}
          <HomeOverhaul onNavigate={navigateTo} />
          <CrawlResources context="home" />
          <HomeClosing />
        </main>
      )}
      </Suspense>
      </div>
      {!hideSiteChrome ? (
        <Footer
          onNavigate={navigateTo}
          onPricingClick={() => setIsPricingModalOpen(true)}
          onEducationAffiliateClick={() => setIsComingSoonOpen(true)}
        />
      ) : null}
      {/* One launcher per page (owner decision, 11 Oct 2026): the assistant, which carries the direct channels, wherever it
          runs; the Contact button only where the assistant does not (Vietnamese pages and routes outside its allowlist). */}
      {/* Contact button on every page (owner, 14 Oct 2026); the assistant keeps its own direct-channels row too. */}
      {!hideSiteChrome && !routePathname.startsWith('/business-english') ? <GlobalContactPanel /> : null}
      {/* Floating Zalo button, bottom-right on every public page (owner, 1 Nov 2026). Off on checkout pay steps, where it
          would cover the VietQR, and on the private portals; it keeps clear of the assistant launcher and the privacy banner. */}
      <ZaloFloat locale={locale} hidden={isZaloFloatHidden(routePathname, hydrated ? getCurrentLocation().search : '')} />
      {!hideSiteChrome ? <PaygPopup locale={locale} pathname={pathname} /> : null}
      {!hideSiteChrome ? <VietnameseBanner route={route} onNavigate={pushRoute} /> : null}
      {isBotUIPilotVisible ? (
        <Suspense fallback={null}>
          <BotUIChat currentPathname={pathname} onNavigate={navigateTo} />
        </Suspense>
      ) : null}
      <Suspense fallback={null}>
        <PricingModal
          isOpen={isPricingModalOpen}
          onClose={() => setIsPricingModalOpen(false)}
        />
      </Suspense>
      <Suspense fallback={null}>
        <ComingSoonModal
          isOpen={isComingSoonOpen}
          onClose={() => setIsComingSoonOpen(false)}
          onNavigate={navigateTo}
        />
      </Suspense>
      <OptionalAnalytics route={speedInsightsRoute} />
    </div>
  );
}

export default App;
