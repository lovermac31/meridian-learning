import { ROUTE as FAMILY_REWARDS_ROUTE } from "@/lib/familyRewards/terms";
import { glue } from "@/lib/glue";
import { EVIDENCE_LINK, FAMILY_REWARDS_LABEL, FOOTER, SOCIAL_LINKS, type FooterLink } from "./footerLinks";
import type { HeaderLang } from "./headerProducts";

// The padding keeps a label of two or three lines (Vietnamese) as far from the next link as a label of one line.
const LINK =
  "inline-flex min-h-11 min-w-11 items-center rounded py-2.5 lg:py-2 text-sm font-semibold leading-snug text-[#fffdf8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ead7a8] lg:min-h-9";
const INLINE_LINK =
  "inline-flex min-h-11 items-center lg:inline lg:min-h-0 rounded font-semibold text-[#fffdf8] underline underline-offset-4 hover:text-[#ead7a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ead7a8]";

function Label({ children }: { children: string }) {
  return (
    <p className="atlas-eyebrow [--atlas-label:#ead7a8]">{children}</p>
  );
}

function Links({ items, className }: { items: readonly FooterLink[]; className: string }) {
  return (
    <ul className={className}>
      {items.map((link) => (
        <li key={link.href}>
          <a href={link.href} className={LINK}>
            {glue(link.label)}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The main site's footer (src/components/Footer.tsx) for every page of this app: same columns, words and links. */
export function AcademyFooter({ lang = "en", familyRewards = false }: { lang?: HeaderLang; familyRewards?: boolean }) {
  const c = FOOTER[lang];
  // Shown only while the Family Rewards gate is open; see src/lib/familyRewards/flag.ts.
  const explore: readonly FooterLink[] = familyRewards
    ? [...c.explore, { label: FAMILY_REWARDS_LABEL, href: FAMILY_REWARDS_ROUTE }]
    : c.explore;
  return (
    <footer className="border-t border-sb-amber bg-primary pb-[calc(3.5rem+env(safe-area-inset-bottom))] text-[#f3ecdc] md:pb-24 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.7fr)] lg:gap-12">
          <div>
            <span className="font-wordmark text-[1.5rem] leading-tight text-[#fffdf8]">
              Jurassic Learning<sup className="text-[#ead7a8]">™</sup>
            </span>
            <p className="mt-4 max-w-[40ch] leading-relaxed">{c.body}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1.25fr_1fr_1.1fr] lg:gap-x-8">
            <nav aria-label={c.navLabel} className="col-span-2 lg:col-span-1">
              <Label>{c.exploreLabel}</Label>
              <Links items={explore} className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:grid-cols-1 lg:gap-y-0" />
            </nav>
            <nav aria-label={c.schoolsLabel}>
              <Label>{c.schoolsLabel}</Label>
              <Links items={c.schools} className="mt-2 grid gap-y-2 lg:gap-y-0" />
            </nav>
            <div>
              <nav aria-label={c.practiceLabel}>
                <Label>{c.practiceLabel}</Label>
                <Links items={c.practice} className="mt-2 grid gap-y-2 lg:gap-y-0" />
              </nav>
              <details className="text-sm">
                <summary className="min-h-11 cursor-pointer rounded py-3 font-semibold text-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ead7a8] lg:min-h-9 lg:py-2">
                  {glue(c.moreLabel)}
                </summary>
                <nav aria-label={c.moreNavLabel}>
                  <Links items={c.more} className="grid gap-y-2 lg:gap-y-0" />
                </nav>
              </details>
            </div>
          </div>
        </div>
        {/* The same two columns as the legal lines below, so both rows share one left edge. */}
        <div className="mt-10 grid gap-x-16 gap-y-2 border-t border-[#fffdf8]/25 pt-4 lg:grid-cols-2 lg:items-baseline">
          <nav aria-label={c.utilityLabel}>
            <Links items={[...c.utility, EVIDENCE_LINK]} className="flex flex-wrap gap-x-7 gap-y-2 lg:gap-y-0" />
            <Links items={SOCIAL_LINKS} className="mt-2 flex flex-wrap gap-x-7 gap-y-2 lg:gap-y-0 lg:mt-0" />
          </nav>
          <p className="max-w-[68ch] py-2 leading-relaxed">
            {c.institutionalLead}{" "}
            <a href="https://www.worldwiselearning.app/" target="_blank" rel="noopener noreferrer" className={INLINE_LINK}>
              WorldWise Learning
              <span className="sr-only"> {c.opensInNewTab}</span>
            </a>
            .
          </p>
        </div>
        <div className="mt-4 grid gap-x-16 gap-y-3 border-t border-[#fffdf8]/25 pt-6 text-sm leading-relaxed lg:grid-cols-2">
          <p className="max-w-[68ch]">{c.notice}</p>
          <div className="max-w-[68ch] space-y-3">
            <p>
              {c.legalLabel}{" "}
              <a href="mailto:info@jurassiclearning.com" className={INLINE_LINK}>
                info@jurassiclearning.com
              </a>
            </p>
            <p>
              {c.copyright} {c.trademark}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default AcademyFooter;
