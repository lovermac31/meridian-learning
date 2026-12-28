"use client";

import { ArrowRight } from "lucide-react";
import { usePathname } from "next/navigation";
import type { HeaderLang } from "./headerProducts";
import { getHeaderCta, getLanguageHrefs } from "./headerLinks";

const CTA =
  "items-center gap-2 whitespace-nowrap rounded-full bg-sb-amber-deep font-bold text-white shadow-[0_10px_30px_-10px_rgb(30_77_59_/_0.08)] transition hover:bg-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream";

/** The header button. Phones have it at the top of the menu instead, so the bar keeps the name, the language and Products. */
export function HeaderCta({ lang, inMenu = false }: { lang: HeaderLang; inMenu?: boolean }) {
  const cta = getHeaderCta(usePathname() ?? "/", lang);
  if (inMenu) {
    return (
      <a href={cta.href} data-lang={lang} className={`${CTA} inline-flex min-h-11 w-full justify-center px-4 py-3 text-base max-[360px]:text-[0.9375rem]`}>
        {cta.label}
        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 max-[360px]:hidden" />
      </a>
    );
  }
  return (
    <a href={cta.href} data-lang={lang} data-testid="header-cta" className={`${CTA} hidden min-h-11 px-5 py-2 text-[13px] sm:inline-flex`}>
      <span className="hidden min-[1440px]:inline">{cta.label}</span>
      <span className="min-[1440px]:hidden">{cta.short}</span>
      <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
    </a>
  );
}

const NAMES = { en: { short: "EN", full: "English" }, vi: { short: "VI", full: "Tiếng Việt" } } as const;

/** EN | VI in the bar (as wide as in the main Navbar), full names in the menu. */
export function HeaderLanguage({ lang, inMenu = false }: { lang: HeaderLang; inMenu?: boolean }) {
  const hrefs = getLanguageHrefs(usePathname() ?? "/");
  const size = inMenu ? "min-h-11 flex-1 px-4 text-base" : "min-h-10 min-w-8 px-1 text-sm max-md:min-h-11 max-md:min-w-11";
  return (
    <div
      role="group"
      aria-label={lang === "vi" ? "Bộ chuyển ngôn ngữ" : "Language switcher"}
      className={`rounded-full border border-sb-border bg-sb-card ${inMenu ? "flex w-full p-1" : "inline-flex shrink-0 p-0.5 max-md:border-transparent max-md:bg-transparent max-md:p-0"}`}
    >
      {(["en", "vi"] as const).map((code) => {
        const text = inMenu ? NAMES[code].full : NAMES[code].short;
        const label = `${NAMES[code].short} – ${NAMES[code].full}`;
        const shape = `inline-flex items-center justify-center rounded-full font-semibold ${size}`;
        return code === lang ? (
          <span key={code} aria-current="true" className={`${shape} bg-sb-forest text-white${inMenu ? "" : " max-md:hidden"}`}>
            {text}
          </span>
        ) : (
          <a key={code} href={hrefs[code]} lang={code} hrefLang={code} aria-label={label} className={`${shape} text-sb-slate transition hover:text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep${inMenu ? "" : " max-md:text-sb-forest max-md:underline max-md:underline-offset-4"}`}>
            {text}
          </a>
        );
      })}
    </div>
  );
}
