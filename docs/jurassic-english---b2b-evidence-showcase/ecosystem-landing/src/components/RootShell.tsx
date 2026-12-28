import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { LayoutChrome } from "@/components/LayoutChrome";
import { ProductionStyleHeader } from "@/components/ProductionStyleHeader";
import { JsonLd } from "@/components/JsonLd";
import { GlobalContactPanel } from "@/components/GlobalContactPanel";
import { MobilePriceBar } from "@/components/MobilePriceBar";
import { familyRewardsMode } from "@/lib/familyRewards/flag";

// Sprint 3A — site-wide structured data.
//
// Organization + WebSite schemas live in the layout so they appear once on
// every ecosystem-rewritten page without duplication. Conservative field
// set per spec: no offers, ratings, reviews, accreditation claims, or
// guarantee fields. Only public facts already visible on the rendered
// site are included.
const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": "https://jurassiclearning.com/#organization",
  name: "Jurassic Learning™",
  url: "https://jurassiclearning.com",
  description:
    "Jurassic Learning™ is a literature-based critical thinking curriculum for schools, providing teacher training, school licensing, curriculum review, and academic consulting.",
  parentOrganization: {
    "@type": "Organization",
    name: "World Wise Learning",
    url: "https://www.worldwiselearning.app",
  },
  brand: {
    "@type": "Brand",
    name: "Jurassic Learning™",
  },
  logo: "https://jurassiclearning.com/icon-512.png",
};

const WEBSITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://jurassiclearning.com/#website",
  url: "https://jurassiclearning.com",
  name: "Jurassic Learning™",
  publisher: { "@id": "https://jurassiclearning.com/#organization" },
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Sprint 3C — Geist Mono removed. It was bundled but never visibly used
// across the ecosystem-landing pages, costing ~28KB per page in font
// payload (Sprint 3B audit). globals.css `--font-mono: var(--font-geist-mono)`
// now resolves to undefined; any future code that needs a monospace
// stack should fall back to the system mono via CSS.

export const rootMetadata: Metadata = {
  // Canonical apex domain. www.jurassiclearning.com 308-redirects here.
  // All page-level relative metadata URLs (canonical, OG, Twitter images)
  // resolve against this base.
  metadataBase: new URL("https://jurassiclearning.com"),
  title: "Jurassic Learning™ Ecosystem",
  description: "From English fluency to academic thought.",
  openGraph: {
    title: "Jurassic Learning™ Ecosystem",
    description: "From English fluency to academic thought.",
    type: "website",
    url: "/",
    siteName: "Jurassic Learning™",
    images: [
      {
        url: "/images/student-academy-page/student-academy-hero.webp",
        width: 1200,
        height: 630,
        alt: "Jurassic Learning™",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jurassic Learning™ Ecosystem",
    description: "From English fluency to academic thought.",
    images: ["/images/student-academy-page/student-academy-hero.webp"],
  },
};

/**
 * The shared root shell. Two root layouts render it, (en)/layout.tsx with lang="en" and (vi)/layout.tsx with lang="vi",
 * so every page declares its own language (QA, 27 Oct 2026: /vi/student-academy/stories declared lang="en").
 */
export function RootShell({
  lang,
  children,
}: Readonly<{
  lang: "en" | "vi";
  children: React.ReactNode;
}>) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        {/* The Neuland-Inline wordmark font is self-hosted: globals.css
            declares its @font-face from src/fonts, which Next emits under
            /_next/static/media (already proxied by jurassiclearning.com).
            The former db.onlinewebfonts.com stylesheet was blocked by the
            production CSP (connect-src) and logged a console error. */}
      </head>
      <body
        className={`${geistSans.variable} min-h-screen flex flex-col bg-background text-foreground`}
        suppressHydrationWarning
      >
        {/*
          Skip-to-main-content link (WCAG 2.4.1 Bypass Blocks).
          Must be the FIRST focusable element in <body> so that a keyboard
          user pressing Tab once on any ecosystem-rewritten page
          (/student-academy, /interactive-demo, /book-diagnostic,
          /evidence, /school-framework) can jump
          straight to <main id="main-content"> and skip the production-style
          header navigation. Visually hidden via `sr-only` until focused;
          on focus it lifts to a fixed-position high-contrast pill in the
          top-left corner.
        */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          {lang === "vi" ? "Chuyển đến nội dung chính" : "Skip to main content"}
        </a>
        <JsonLd data={ORGANIZATION_LD} id="ld-organization" />
        <JsonLd data={WEBSITE_LD} id="ld-website" />

        {/*
          Production-style header — visually + behaviorally mirrors the
          jurassiclearning.com homepage navbar so a user reading
          /student-academy etc. (served via Vercel rewrite from
          ecosystem-landing) feels they are still on the same site.
          Replaces the previous parchment chrome + utility-strip pattern.
          See: src/components/ProductionStyleHeader.tsx
        */}
        <ProductionStyleHeader lang={lang} />
        {/*
          Phase 8 — `tabIndex={-1}` allows the skip-link
          (`<a href="#main-content">`) to programmatically move keyboard focus
          into <main> when activated. Without it, the URL hash changes but
          focus stays on <body>, so screen-reader / keyboard users get the
          scroll jump only — not the focus jump that WCAG 2.4.1 requires.
          `-1` keeps <main> out of the natural Tab sequence so it isn't
          focusable on its own — it only becomes focusable via the
          programmatic .focus() that the browser performs on hash-change for
          a tabindex'd target.
        */}
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <LayoutChrome familyRewards={familyRewardsMode() !== "off"} />

        {/*
          Sprint 3C — Vercel Web Analytics + Speed Insights.
          Both are edge-only beacons; they consume zero serverless
          functions (the 12/12 Hobby cap is preserved). Web Analytics
          captures pageviews + custom track() events. Speed Insights
          captures real-user Core Web Vitals (LCP, CLS, INP, FCP, TTFB).
          Cookieless. No PII. No third-party script.
        */}
        {/* Contact: one bar at the bottom on phones, a round button (Zalo, WhatsApp, WeChat, Facebook, Email) from 768 px, as on jurassiclearning.com. */}
        <MobilePriceBar lang={lang} />
        <GlobalContactPanel />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
