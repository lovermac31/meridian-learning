import { useState, useEffect, useRef, type ReactNode } from 'react';
import { motion, AnimatePresence, useIsPresent } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { getOverhaulContent, PRODUCTS_NEW_HIGHLIGHT, PRODUCTS_NEW_HREF } from '../i18n/content/overhaul';
import { getLocalizedHref } from '../i18n/localizedHref';
import { getCurrentLocale } from '../i18n/routing';
import { headerCta, isProductPath } from '../lib/headerCta';
import { getCurrentPathname } from '../lib/ssrLocation';
import { getUiString } from '../i18n/ui';
import { trackCtaClick } from '../lib/analytics';
import { catalogueLang, catalogueOffer, offerData, pricingHref, PRICING_LABEL } from '../lib/catalogue';
import { PricingMenu } from './PricingMenu';
import { ContactChannelLinks } from './ContactChannelLinks';
import { contactCopy } from './GlobalContactPanel';
import { MobilePriceBar } from './MobilePriceBar';

const ROOT_MOBILE_NAV_ID = 'root-mobile-nav';
const MENU_NAME = { en: 'Site navigation', vi: 'Menu điều hướng' } as const;
// A header door. Option A (15 Nov 2026): `aria` overrides the accessible name (IELTS · JurassicIELTS.com).
type NavLink = { key: string; label: string; desc: string; href: string; kind: 'route' | 'native'; short?: string; aria?: string };

// Light storybook header (10/10 overhaul). Two-line door links: age + what it is.
const NAV_LINK =
  'whitespace-nowrap rounded-xl px-0.5 py-1.5 text-[0.95rem] font-semibold xl:max-[1439px]:text-[0.9rem] text-sb-forest transition hover:text-sb-amber-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream';
// White text only on #B45309 (5.0:1) or forest #1E4D3B (9.4:1), never on #D97706.
const NAV_CTA =
  'inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-sb-amber-deep px-4 py-2 text-[13px] font-bold text-white shadow-warm transition hover:bg-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream';

// On one product's page the only filled button is that product's own: the header button keeps its words, as an outline.
const NAV_CTA_QUIET = NAV_CTA
  .replace('bg-sb-amber-deep', 'border-2 border-sb-forest bg-transparent')
  .replace('text-white shadow-warm', 'text-sb-forest hover:text-white');

// The round menu button, and the Close button inside the open menu that takes its place.
const MENU_BUTTON =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-sb-border bg-white text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream';

// First inside the menu window, so a screen reader finds a way out there. It lies exactly on the header's menu button and
// covers it (same row, same side gap), and it leaves at once while the menu fades out. The covered button stays visible to
// the browser, because the focus goes back to it on closing: with reduced motion a hidden one would refuse the focus.
function MenuClose({ label, onClose }: { label: string; onClose: () => void }) {
  return useIsPresent() ? (
    <button type="button" onClick={onClose} aria-label={label} className={`${MENU_BUTTON} absolute -top-[58px] right-3 min-[360px]:right-4 sm:right-6`} data-testid="drawer-close">
      <X aria-hidden="true" />
    </button>
  ) : null;
}

// The desktop row drops a bracketed suffix (e.g. "Products & prices" shows "Products"): the header
// is width-capped, and the full label pushes Pricing under the language switch at every width
// (measured 1280 and 1440, EN and VI). The mobile menu, aria-label and title keep the full label.
function DesktopNavLabel({ label, short }: { label: string; short?: string }) {
  // "Products & prices" shows "Products" in the desktop row (website assessment, 27 Oct 2026: six links must fit).
  if (short && label.startsWith(short)) return <>{short}<span className="sr-only">{label.slice(short.length)}</span></>;
  const match = label.match(/^(.*?)\s(\(.+\))$/);
  if (!match) return <>{label}</>;
  return (
    <>
      {match[1]}
      <span className="sr-only"> {match[2]}</span>
    </>
  );
}

type NavbarProps = {
  onGetStarted: () => void;
  onNavigateHome: () => void;
  onNavigate: (path: string) => void;
  onPricingClick: () => void;
  onEducationAffiliateClick: () => void;
  isPortalView?: boolean;
  forceSolidBackground?: boolean;
  languageSwitcher?: ReactNode;
};

export const Navbar = ({
  onGetStarted,
  onNavigateHome,
  onNavigate,
  onPricingClick,
  onEducationAffiliateClick,
  isPortalView = false,
  forceSolidBackground = false,
  languageSwitcher,
}: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const locale = getCurrentLocale();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Phase 9 — drawer body-scroll lock + Escape close + click-outside +
  // initial focus into drawer + Tab focus-trap + restore focus on close.
  // Mirrors the working pattern in ecosystem-landing/src/components/MobileNav.tsx
  // shipped in Phase 8.
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Hides the floating Zalo button and the bottom price bar (zalo-float.css, index.css), which covered the language button on small phones.
    document.documentElement.toggleAttribute('data-je-menu-open', true);
    const triggerAtOpen = triggerRef.current;

    const getFocusables = () =>
      Array.from(
        drawerRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ) || [],
      );

    // Move focus into the drawer on next frame so the rendered DOM is
    // ready and the focus ring becomes visible to the user.
    const rafId = window.requestAnimationFrame(() => {
      getFocusables()[0]?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        return;
      }
      if (e.key === 'Tab') {
        // The menu moves the focus itself, round and round: Safari's Tab key passes over links and buttons, and would put
        // the focus on a box of the page behind the menu.
        const focusables = getFocusables();
        if (focusables.length === 0) return;
        e.preventDefault();
        const step = e.shiftKey ? focusables.length - 1 : 1;
        let at = focusables.indexOf(document.activeElement as HTMLElement);
        if (at < 0 && e.shiftKey) at = 0;
        for (let tried = 0; tried < focusables.length; tried += 1) {
          at = (at + step) % focusables.length;
          focusables[at].focus();
          if (document.activeElement === focusables[at]) break; // a hidden one refuses the focus
        }
      }
    };

    const onClickOutside = (e: MouseEvent) => {
      const t = e.target as Node | null;
      if (!t) return;
      if (drawerRef.current?.contains(t)) return;
      if (triggerRef.current?.contains(t)) return;
      setIsMobileMenuOpen(false);
    };

    // Defer the mousedown listener to the next macrotask so the same
    // click that opened the drawer is not interpreted as a click outside.
    const mousedownTimerId = window.setTimeout(
      () => document.addEventListener('mousedown', onClickOutside),
      0,
    );
    document.addEventListener('keydown', onKey);

    // From 1280 px the menu is not drawn (`xl:hidden`). A tablet turned on its side, or a page zoomed out, would keep the
    // page from scrolling with nothing in sight to close, so the menu closes there.
    const wide = window.matchMedia('(min-width: 80rem)');
    const onWide = () => { if (wide.matches) setIsMobileMenuOpen(false); };
    wide.addEventListener('change', onWide);

    return () => {
      wide.removeEventListener('change', onWide);
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(mousedownTimerId);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
      document.body.style.overflow = previousOverflow;
      document.documentElement.removeAttribute('data-je-menu-open');
      // Restore focus to the hamburger trigger after drawer close.
      triggerAtOpen?.focus();
    };
  }, [isMobileMenuOpen]);

  // Header IA (10/10 overhaul, Oct 2026): four age-based doors, then one
  // primary "Book a Speaking Baseline" CTA that stays visible (sticky header).
  // `route` items go through onNavigate (App.navigateTo); `native` items are
  // pages served outside the SPA (static YL page, AI Speaking app rewrite) or
  // homepage anchors, so they must be real document navigations.
  const overhaul = getOverhaulContent(locale);
  // Phonics launch (Jay, 15 Nov 2026, D3/D4): for four weeks Products carries the "New" badge and links straight to the
  // Phonics tile, as a full page load so the #phonics anchor opens the tile. PRODUCTS_NEW_HIGHLIGHT = false undoes it all.
  const navItems: NavLink[] = (overhaul.nav.items as readonly NavLink[]).map((item) =>
    PRODUCTS_NEW_HIGHLIGHT && item.key === 'products' ? { ...item, href: PRODUCTS_NEW_HREF, kind: 'native' as const } : item);
  const productsItem = navItems.find((item) => item.key === 'products');
  const teachersItem = navItems.find((item) => item.key === 'teachers');
  // The header button is the page's own next step (website assessment, 27 Oct 2026): the free sample pack on parent
  // pages, the Live Speaking Baseline booking page on IELTS pages (US$ on country pages). See lib/headerCta.
  const cta = headerCta(getCurrentPathname(), locale, overhaul.nav);
  // Phonics Book 1 pages (12 Dec 2026): below 2xl the sample-pack link stays in the menu only, so the page's own actions lead.
  const menuOnlySample = cta.kind === 'sample' && /^(\/vi)?\/products\/phonics-b1\/?$/.test(getCurrentPathname());
  const bookHref = cta.href;
  // Phones: the bottom bar carries this button, and leaves while the page shows its own, so the header does not repeat it.
  const ctaOnPhones = cta.kind === 'business';
  // REVENUE-P1-20261222: priced header links carry data-offer-id and data-lang (catalogue.ts).
  const lang = catalogueLang(locale);
  const ctaData = cta.offerId ? offerData(catalogueOffer(cta.offerId), lang) : { 'data-lang': lang };
  const bookLabel = cta.label;
  // "New" / "Mới" badge: on Books & Prices during the Phonics launch, otherwise nowhere (one badge at a time,
  // never on a removed door). The accessible name starts with the visible text (WCAG 2.5.3).
  const badgeFor = (key: string) => (PRODUCTS_NEW_HIGHLIGHT && key === 'products' ? overhaul.nav.newBadge : null);
  const newInProducts = `${overhaul.nav.newBadge}: ${productsItem?.label ?? ''}`;
  const trackProductsNew = () => {
    if (!PRODUCTS_NEW_HIGHLIGHT) return;
    try {
      trackCtaClick({ label: 'header_products_new_click', type: 'secondary', segment: 'parent_student' });
    } catch {
      /* Measurement must not block navigation. */
    }
  };
  const NEW_BADGE = 'ml-1.5 inline-block rounded-full bg-sb-amber-deep px-1.5 align-[1px] text-xs font-bold leading-4 text-white';

  const handleNavItemClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    item: NavLink,
  ) => {
    setIsMobileMenuOpen(false);
    if (item.key === 'products') trackProductsNew();
    if (item.kind === 'native') return;
    event.preventDefault();
    onNavigate(item.href);
  };

  const handleBookClick = (placement: 'desktop' | 'mobile') => {
    setIsMobileMenuOpen(false);
    if (cta.kind === 'business') return;
    try {
      trackCtaClick({
        label: `header_${cta.kind === 'sample' ? 'sample_pack' : cta.kind === 'lesson' ? 'book_private_lesson' : cta.kind === 'teacher' ? 'teacher_packs' : cta.kind === 'school' ? 'discovery_call' : 'book_baseline'}${placement === 'desktop' ? '' : '_mobile'}_click`,
        type: 'primary',
        segment: cta.kind === 'teacher' || cta.kind === 'school' ? 'institutional' : 'parent_student',
      });
    } catch {
      /* Measurement must not block navigation. */
    }
  };

  const isSolidNav = forceSolidBackground || isScrolled;

  return (
    <>
    <nav className={`fixed top-0 w-full z-50 border-b transition-shadow duration-300 bg-sb-cream/95 backdrop-blur-md ${isSolidNav ? 'border-sb-border shadow-warm' : 'border-transparent'}`}>
      {/* Two balanced clusters on one 72px row: [logo + doors] … [language + CTA]. */}
      <div className="max-w-[1600px] mx-auto h-[72px] px-3 min-[360px]:px-4 sm:px-6 flex flex-nowrap justify-between items-center gap-1.5 sm:gap-3">
        <div className="flex min-w-0 flex-nowrap items-center gap-4 xl:max-[1439px]:gap-3">
        {/* Below 480px the wordmark wraps to two lines (min-content width) so the Products link and Baseline CTA never cover it; the row stays one 72px line.
            At 430px the one-line wordmark touched Products (EN) and overlapped it (VI, wider CTA), so the wrap runs to 479px. From 640 to 767px the
            language switch and the CTA join the row and covered it (EN and VI, 28 Dec 2026), so it wraps there too. */}
        <a
          href={getLocalizedHref('/', locale)}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            setIsMobileMenuOpen(false);
            onNavigateHome();
          }}
          className="shrink-0 whitespace-nowrap max-[479px]:w-min max-[479px]:whitespace-normal sm:max-md:w-min sm:max-md:whitespace-normal inline-block min-h-11 content-center rounded-md px-1 py-0.5 text-left leading-tight font-wordmark text-[0.875rem] min-[360px]:text-[1.05rem] sm:text-[1.2rem] text-sb-forest transition hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream"
          dir="ltr"
          aria-label={getUiString(locale, 'navbar.brandAriaLabel')}
        >
          Jurassic Learning<sup className="text-sb-amber-deep">™</sup>
        </a>

        {/* Show the full link row only when the logo, links, language control and CTA fit. */}
        <div className="hidden flex-nowrap items-center gap-3 xl:flex min-[1440px]:gap-5">
          {navItems.map((item) => (
            <a
              key={item.key}
              href={getLocalizedHref(item.href, locale)}
              onClick={(event) => handleNavItemClick(event, item)}
              className={NAV_LINK}
              aria-label={item.aria
                ? (badgeFor(item.key) ? item.aria.replace(item.label, `${item.label} ${badgeFor(item.key)}`) : item.aria)
                : [badgeFor(item.key) ? `${item.label} ${badgeFor(item.key)}` : item.label, item.desc].filter(Boolean).join(' · ')}
              title={item.aria ?? [item.label, item.desc].filter(Boolean).join(' · ')}
            >
              <DesktopNavLabel label={item.label} short={item.short} />
              {badgeFor(item.key) ? <>{' '}<span className={NEW_BADGE}>{badgeFor(item.key)}</span></> : null}
            </a>
          ))}
        </div>
        </div>
        <div className="flex shrink-0 flex-nowrap items-center gap-1 sm:gap-2 lg:gap-3 xl:max-[1439px]:gap-1.5">
          {/* EN | VI is in the bar at every width (blueprint, 27 Dec 2026). A page whose own action must stay in the phone
              header (Business English, no bottom bar) keeps the switch in the menu there. */}
          <div className={`group/lang shrink-0${ctaOnPhones ? ' max-sm:hidden' : ''}`} data-compact="">{languageSwitcher}</div>
          {teachersItem ? (
            <a href={getLocalizedHref(teachersItem.href, locale)} className={`${NAV_LINK} hidden min-h-11 items-center px-1 lg:inline-flex xl:hidden`} data-testid="header-teachers-link">
              {teachersItem.label}
            </a>
          ) : null}
          {/* REVENUE-P1-20261222: Pricing dropdown; narrower screens get Pricing in the menu, and phones in the bottom bar too. */}
          <PricingMenu lang={lang} className="hidden lg:block" />
          {productsItem ? (
            // Products stays one tap away at every width (4 Nov 2026, owner: "click, click, sales"): beside the
            // CTA on phones and tablets; the full link row takes over from 1280 px.
            <a
              href={getLocalizedHref(productsItem.href, locale)}
              onClick={(event) => handleNavItemClick(event, productsItem)}
              className={`${NAV_LINK} inline-flex min-h-11 min-w-11 items-center justify-center px-0 max-[639px]:text-sm max-[374px]:w-min max-[374px]:whitespace-normal max-[374px]:text-center max-[374px]:leading-[1.15] sm:px-2 xl:hidden`}
              data-testid="header-products-link"
            >
              {/* Below 768 px the short label (Jay, 15 Nov 2026: "Short label: Products"), so it clears the logo at 360 px.
                  Only one span is displayed at a time, so the accessible name is always the visible text. */}
              {productsItem.short ? <span className="md:hidden">{productsItem.short}</span> : null}
              <span className={productsItem.short ? 'max-md:hidden' : undefined}>{productsItem.label}</span>
            </a>
          ) : null}
          <a
            href={bookHref}
            onClick={() => handleBookClick('desktop')}
            {...ctaData}
            className={`${isProductPath(getCurrentPathname()) ? NAV_CTA_QUIET : NAV_CTA} px-2 min-[375px]:px-3 sm:px-5 max-[639px]:max-w-[7.25rem] max-[374px]:max-w-[6.5rem] max-[339px]:max-w-[5.5rem] max-[639px]:whitespace-normal max-[639px]:text-center max-[639px]:text-xs max-[639px]:leading-[1.15]${menuOnlySample ? ' max-2xl:hidden' : ctaOnPhones ? '' : ' max-sm:hidden'}`}
          >
            {/* Below 640px the label may wrap to two lines so the Products link keeps its place in the bar. */}
            {/* The full price-specific label from 1440 px; the short one (still with its price) below, so Pricing fits. */}
            <span className="hidden min-[1440px]:inline">{bookLabel}</span>
            <span className="min-[1440px]:hidden">{cta.mobileLabel}</span>
            <ArrowRight aria-hidden="true" className="hidden h-4 w-4 sm:block" />
          </a>
          <button
            ref={triggerRef}
            type="button"
            className={`${MENU_BUTTON} relative shrink-0 xl:hidden`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={
              PRODUCTS_NEW_HIGHLIGHT
                ? `${getUiString(locale, 'navbar.openMenu')} · ${newInProducts}`
                : getUiString(locale, 'navbar.openMenu')
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls={ROOT_MOBILE_NAV_ID}
          >
            <Menu aria-hidden="true" />
            {/* Below 1280 px the link row is hidden, so an 8 px amber dot says there is something new inside (Phonics launch). */}
            {PRODUCTS_NEW_HIGHLIGHT && !isMobileMenuOpen ? <span className="pointer-events-none absolute right-1 top-1 h-2 w-2 rounded-full bg-sb-amber-deep ring-2 ring-white" aria-hidden="true" data-testid="menu-new-dot" /> : null}
          </button>
        </div>
      </div>

      {/* Mobile drawer: id, role="dialog", aria-modal; the effect above wires
          Escape, click-outside, scroll lock, focus trap and focus restore.
          The window itself does not scroll, only its list, so the Close button can stand up in the header row. */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div
            ref={drawerRef}
            id={ROOT_MOBILE_NAV_ID}
            role="dialog"
            aria-modal="true"
            aria-label={MENU_NAME[lang]}
            className="absolute top-full left-0 w-full xl:hidden"
          >
          <MenuClose label={getUiString(locale, 'navbar.closeMenu')} onClose={() => setIsMobileMenuOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="max-h-[calc(100vh-4.5rem)] overflow-y-auto overscroll-contain bg-sb-cream border-b border-sb-border py-5 px-5 flex flex-col gap-3 shadow-warm"
          >
            <a
              href={bookHref}
              onClick={() => handleBookClick('mobile')}
              {...ctaData}
              className={`${NAV_CTA} w-full justify-center py-3 text-base`}
            >
              {bookLabel}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={pricingHref(lang)}
              onClick={() => setIsMobileMenuOpen(false)}
              data-lang={lang}
              data-testid="drawer-pricing-link"
              className="rounded-xl border border-sb-border bg-white px-4 py-3 text-base font-bold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
            >
              {PRICING_LABEL[lang]}
            </a>
            <a
              href={lang === 'vi' ? '/vi/business-english' : '/business-english'}
              onClick={() => setIsMobileMenuOpen(false)}
              data-testid="drawer-business-english-link"
              className="rounded-xl border border-sb-border bg-white px-4 py-3 text-base font-bold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
            >
              {lang === 'vi' ? 'Tiếng Anh cho người đi làm' : 'Business English for adults'}
            </a>
            {navItems.map((item) => (
              <a
                key={item.key}
                href={getLocalizedHref(item.href, locale)}
                onClick={(event) => handleNavItemClick(event, item)}
                className="rounded-xl border border-sb-border bg-white px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
              >
                <span className="block text-base font-bold text-sb-forest">
                  {item.label}
                  {badgeFor(item.key) ? <>{' '}<span className={NEW_BADGE}>{badgeFor(item.key)}</span></> : null}
                </span>
                {item.desc ? <span className="block text-sm text-balance text-sb-ink">{item.desc}</span> : null}
              </a>
            ))}
            {/* On phones the round launchers stay out of the way of the buttons, so every contact channel is one tap away here. */}
            <nav aria-label={contactCopy[lang].nav} className="border-t border-sb-border pt-4" data-testid="drawer-contact">
              <p className="text-base font-bold text-sb-forest">{contactCopy[lang].launcher}</p>
              <ContactChannelLinks lang={lang} />
            </nav>
            {languageSwitcher ? (
              <div className="border-t border-sb-border pt-4">
                {languageSwitcher}
              </div>
            ) : null}
          </motion.div>
          </div>
        )}
      </AnimatePresence>
    </nav>
    {/* Outside <nav>: its backdrop-filter would make the nav the containing block of a fixed child. */}
    <MobilePriceBar lang={lang} cta={cta} pathname={getCurrentPathname()} />
    </>
  );
};
