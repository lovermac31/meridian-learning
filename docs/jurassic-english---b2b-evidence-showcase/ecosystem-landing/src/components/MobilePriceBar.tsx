"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import { countPricedClick, countZaloClick } from "@/lib/siteEvents";
import { getHeaderCta, HEADER_PRICING, isSchoolPage } from "./headerLinks";
import type { HeaderLang } from "./headerProducts";
import { ZaloMark } from "./ZaloMark";

// The main site's phone bar (src/components/MobilePriceBar.tsx there) for this app: the same look, words, links and click
// events. Below 768 px one calm bar holds the prices, the page's next step and Zalo, so no round button floats over the page.
// It never covers a button: it glides away while one of the page's own lies under it (design review DR-4, 28 Dec 2026).
// The other ways to write to us are in the menu, and the assistant opens from the page (AskGuideButton).
// The footer keeps the room for it (AcademyFooter), so it never covers the last lines of a page.
const ZALO_LINK = "/go/zalo?utm_source=float&utm_content=zalo-float";
const ZALO_LABEL = { en: "Chat on Zalo with Mr. Jay", vi: "Nhắn Zalo cho thầy Jay" } as const;
const PRIVATE_LESSON = "lesson-single-family";

/** The page's main buttons and its form buttons. The bar would only repeat them: it leaves as soon as one comes into sight. */
const MAIN_ACTIONS = "main :is(.atlas-button, a.bg-sb-amber-deep, button[type=submit])";
/** The other buttons and the rows of links. The bar leaves while one of them lies where it stands. */
const OTHER_ACTIONS = "main :is(.atlas-button-outline, [data-link])";

/** True while the bar would stand in the way: over a button or a row of links, next to the page's own main button, or while someone fills in a form. */
function useBarAway() {
  const [away, setAway] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const seen = new WeakSet<Element>();
    const inTheWay = new Set<Element>();
    let typing = false;
    const update = () => {
      for (const element of inTheWay) if (!element.isConnected) inTheWay.delete(element);
      setAway(typing || inTheWay.size > 0);
    };
    const note = (entries: IntersectionObserverEntry[]) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) inTheWay.add(target);
        else inTheWay.delete(target);
      }
      update();
    };
    // The whole screen below the header, and the lowest eighth of it: the bar (56 to 65 px high) with a little room above.
    const onScreen = new IntersectionObserver(note, { rootMargin: "-64px 0px 0px 0px" });
    const underBar = new IntersectionObserver(note, { rootMargin: "-88% 0px 0px 0px" });
    const watch = () => {
      for (const [observer, selector] of [[onScreen, MAIN_ACTIONS], [underBar, OTHER_ACTIONS]] as const) {
        for (const element of document.querySelectorAll(selector)) {
          if (seen.has(element)) continue;
          seen.add(element);
          observer.observe(element);
        }
      }
    };
    watch();
    const onFocus = (event: FocusEvent) => {
      typing = event.type === "focusin" && event.target instanceof Element && event.target.matches("input, select, textarea");
      update();
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onFocus);
    let timer = 0;
    const changes = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { watch(); update(); }, 250);
    });
    changes.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      onScreen.disconnect();
      underBar.disconnect();
      changes.disconnect();
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onFocus);
    };
  }, []);
  return away;
}

/** The page's next step: the header's button, or on the demo page its own, with the event that page always had. */
function nextStep(pathname: string, lang: HeaderLang) {
  if (/^\/interactive-demo(?:\/|$)/.test(pathname)) {
    return { label: "Book Diagnostic", href: "/book-diagnostic", onClick: () => track("interactive_demo_mobile_sticky_clicked") };
  }
  const { label, href } = getHeaderCta(pathname, lang);
  if (isSchoolPage(pathname)) return { label, href, onClick: href.startsWith("/go/zalo") ? () => countZaloClick("book-call") : undefined };
  return { label, href, offerId: PRIVATE_LESSON, onClick: () => countPricedClick(PRIVATE_LESSON, lang) };
}

export function MobilePriceBar({ lang }: { lang: HeaderLang }) {
  const pathname = usePathname() ?? "/";
  const away = useBarAway();
  // A family's private account page sells nothing.
  if (pathname.startsWith("/student-academy/referrals/account")) return null;
  const pricing = HEADER_PRICING[lang];
  const step: { label: string; href: string; offerId?: string; onClick?: () => void } = nextStep(pathname, lang);
  return (
    <div
      data-mobile-price-bar=""
      className={`fixed inset-x-0 bottom-0 z-[90] flex min-h-[calc(3.5rem+env(safe-area-inset-bottom))] items-end gap-2 border-t border-sb-border bg-sb-cream/95 px-3 pb-[calc(0.3125rem+env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md transition-[translate,visibility] duration-200 motion-reduce:transition-none md:hidden [html:has(#sa-botui-panel)_&]:hidden [html:has([data-site-menu][open])_&]:hidden ${away ? "invisible translate-y-[110%]" : ""}`}
    >
      <a
        href={pricing.href}
        data-lang={lang}
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-sb-border bg-white px-4 text-sm font-bold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep max-[360px]:px-3"
      >
        {pricing.label}
      </a>
      <a
        href={step.href}
        data-offer-id={step.offerId}
        data-lang={lang}
        onClick={step.onClick}
        className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-full bg-sb-amber-deep px-3 text-center text-sm font-bold leading-tight text-balance text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest max-[360px]:px-2 max-[360px]:text-[0.8125rem]"
      >
        {step.label}
      </a>
      <a
        href={`${ZALO_LINK}&locale=${lang}`}
        target="_blank"
        rel="noopener noreferrer nofollow"
        aria-label={ZALO_LABEL[lang]}
        data-zalo-float-launcher=""
        onClick={() => countZaloClick("zalo-float")}
        className="ml-1 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sb-border bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep"
      >
        <ZaloMark />
      </a>
    </div>
  );
}
