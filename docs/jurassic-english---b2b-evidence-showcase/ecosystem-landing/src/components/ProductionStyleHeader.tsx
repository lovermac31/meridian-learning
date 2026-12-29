import { Menu } from "lucide-react";
import { ContactChannelLinks } from "./ContactChannelLinks";
import { HeaderMenuDismiss } from "./HeaderMenuDismiss";
import { HeaderCta, HeaderLanguage } from "./HeaderPathParts";
import { getHeaderProducts, type HeaderLang } from "./headerProducts";
import { getHeaderLinks, HEADER_BUSINESS, HEADER_PRICING } from "./headerLinks";

// The same header as the main site (src/components/Navbar.tsx), so a visitor who moves between the two apps sees one
// bar: logo, five doors, EN | VI, Pricing and the page's own next step. Every link is a plain document navigation because
// each door is served by a different app behind one domain. Links, labels and the button's rule live in ./headerLinks;
// tests/academy-header.test.ts in the main site compares them with the main header.
const NAV_LINK =
  "whitespace-nowrap rounded-xl px-0.5 py-1.5 text-[0.95rem] font-semibold xl:max-[1439px]:text-[0.9rem] text-sb-forest transition hover:text-sb-amber-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream";
const MENU_ROW =
  "rounded-xl border border-sb-border bg-sb-card px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep";

export function ProductionStyleHeader({ lang = "en" }: { lang?: HeaderLang }) {
  const products = getHeaderProducts(lang);
  const links = getHeaderLinks(lang);
  const pricing = HEADER_PRICING[lang];
  const business = HEADER_BUSINESS[lang];
  const teachers = links.find((item) => item.key === "teachers");
  return (
    <header className="sticky top-0 z-50 border-b border-sb-border bg-sb-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1600px] flex-nowrap items-center justify-between gap-1.5 px-3 min-[360px]:px-4 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 flex-nowrap items-center gap-4 xl:max-[1439px]:gap-3">
          {/* Below 480 px, and from 640 to 767 px where the button is in the bar too, the wordmark takes two lines. */}
          {/* "/" on jurassiclearning.com is the main SPA, not this app's own index, so a document navigation is intended. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href={lang === "vi" ? "/vi" : "/"}
            aria-label={lang === "vi" ? "Trang chủ Jurassic Learning™" : "Jurassic Learning™ home"}
            className="shrink-0 whitespace-nowrap max-[479px]:w-min max-[479px]:whitespace-normal sm:max-md:w-min sm:max-md:whitespace-normal inline-flex min-h-11 items-center rounded-md px-1 py-0.5 text-left leading-tight font-wordmark text-[0.875rem] min-[360px]:text-[1.05rem] text-sb-forest transition hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep focus-visible:ring-offset-2 sm:text-[1.2rem]"
          >
            <span>Jurassic Learning<sup className="text-sb-amber-deep">™</sup></span>
          </a>
          {/* The full link row shows from 1280 px, where the logo, the links, the language switch and the button fit. */}
          <nav aria-label={lang === "vi" ? "Điều hướng chính" : "Main"} className="hidden flex-nowrap items-center gap-3 xl:flex min-[1440px]:gap-5">
            {links.map((item) => {
              const name = [item.label, item.desc].filter(Boolean).join(" · ");
              return (
                <a key={item.key} href={item.href} aria-label={name} title={name} className={NAV_LINK}>
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
        <div className="flex shrink-0 flex-nowrap items-center gap-1 sm:gap-2 lg:gap-3 xl:max-[1439px]:gap-1.5">
          <HeaderLanguage lang={lang} />
          {/* From 1024 to 1279 px the row of links is in the menu; the door for teachers keeps its place in the bar, as on the main site. */}
          {teachers ? (
            <a href={teachers.href} data-testid="header-teachers-link" className={`${NAV_LINK} hidden min-h-11 items-center px-1 lg:inline-flex xl:hidden`}>
              {teachers.label}
            </a>
          ) : null}
          {/* In the main header "Pricing" carries the arrow of its list. Here it is a plain link: the arrow's room (20 px) stays
              free, so EN | VI stands at the same place in both apps. */}
          <a href={pricing.href} className={`${NAV_LINK} mr-5 hidden min-h-11 items-center px-2 text-[0.95rem]! lg:inline-flex`}>
            {pricing.label}
          </a>
          <a
            href={products.href}
            data-testid="header-products-link"
            className={`${NAV_LINK} inline-flex min-h-11 min-w-11 items-center justify-center max-[639px]:text-sm sm:px-2 xl:hidden`}
          >
            {/* Below 768 px the short label (Jay, 15 Nov 2026), so it clears the logo at 360 px. */}
            <span className="md:hidden">{products.short}</span>
            <span className="max-md:hidden">{products.label}</span>
          </a>
          <HeaderCta lang={lang} />
          <details data-site-menu="" className="relative xl:hidden">
            <summary
              aria-label={lang === "vi" ? "Mở menu" : "Open menu"}
              className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-sb-border bg-sb-card text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </summary>
            <div className="absolute right-0 top-14 flex max-h-[calc(100dvh-5.5rem)] w-[min(20rem,calc(100vw-1.5rem))] flex-col gap-2 overflow-y-auto overscroll-contain rounded-2xl border border-sb-border bg-sb-cream p-4 shadow-lg">
              <HeaderCta lang={lang} inMenu />
              <a href={pricing.href} className={MENU_ROW}>
                <span className="block text-base font-bold text-sb-forest">{pricing.label}</span>
              </a>
              <a href={business.href} className={MENU_ROW}>
                <span className="block text-base font-bold text-sb-forest">{business.label}</span>
              </a>
              {links.map((item) =>
                item.key === "products" ? (
                  <a key={item.key} href={products.href} className={MENU_ROW}>
                    <span className="block text-base font-bold text-sb-forest">{products.full}</span>
                  </a>
                ) : (
                  <a key={item.key} href={item.href} className={MENU_ROW}>
                    <span className="block text-base font-bold text-sb-forest">{item.label}</span>
                    <span className="block text-sm text-balance text-sb-ink">{item.desc}</span>
                  </a>
                ),
              )}
              <ContactChannelLinks lang={lang} />
              <div className="border-t border-sb-border pt-3">
                <HeaderLanguage lang={lang} inMenu />
              </div>
            </div>
          </details>
          <HeaderMenuDismiss />
        </div>
      </div>
    </header>
  );
}

export default ProductionStyleHeader;
