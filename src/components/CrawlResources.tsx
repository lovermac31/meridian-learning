import { getCurrentLocale } from '../i18n/routing';
import groups from '../content/crawlResources.json';
import { isMovedToJurassicielts, movedHref } from '../config/movedToJurassicielts';

/** Older moved pages (Stage 2 articles) leave the list; AI Speaking pages (P7) stay and link straight to jurassicielts.com. */
export function crawlResourceLinks<T extends { href: string }>(links: T[]): T[] {
  return links
    .filter(({ href }) => href.startsWith('/ai-speaking') || !isMovedToJurassicielts(href))
    .map((link) => ({ ...link, href: movedHref(link.href) }));
}
function ResourceLinks({ links, source = '' }: { links: { href: string; label: string }[]; source?: string }) {
  return <ul className="grid gap-x-6 px-1 pb-5 md:grid-cols-2">{crawlResourceLinks(links).map(({ href, label }) => <li key={href}><a className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${href}${source}`}>{label}</a></li>)}</ul>;
}
export function CrawlResources({ context }: { context: 'home' | 'products' | 'framework' }) {
  if (getCurrentLocale() === 'vi') return null;
  // The home page ends with its questions, so there the links stand in one closed row below them, without a title of their
  // own (reviews DR-9 and PH-11). The three links stay in the page for search engines: scripts/seo/crawl-check.mjs counts them.
  if (context === 'home') {
    const title = 'Guides, tools and teaching approach';
    return <section data-crawl-resources="home" className="bg-sb-cream px-4 pb-10 text-sb-forest sm:px-6 sm:pb-12">
      <div className="atlas-questions mx-auto max-w-[1240px]">
        <details>
          <summary>{title}</summary>
          <ResourceLinks links={groups[title]} />
        </details>
      </div>
    </section>;
  }
  const intros = {
    products: 'Compare the learning routes with the resources behind them. Speaking samples show the practice format; writing examples and guides help you decide what to work on next.',
    framework: 'See how the teaching approach connects with practice. Use the guides to examine feedback, the tools to rehearse an answer, and the samples to explore the learning format.',
  };
  return <section data-crawl-resources={context} className="border-t border-sb-border bg-sb-cream px-4 py-10 text-sb-forest sm:px-6">
    <div className="mx-auto max-w-[1240px] lg:grid lg:grid-cols-2 lg:gap-x-10">
    <div>
    <h2 className="text-3xl font-semibold">Explore lessons and learning resources</h2>
    <p className="mb-6 mt-3 max-w-[68ch] leading-relaxed text-sb-slate">{intros[context]}</p>
    </div>
    <div className="atlas-questions self-start">
    {Object.entries(groups).map(([title, links]) => <details key={title}>
      <summary>{title}</summary>
      <ResourceLinks links={links} source={context === 'products' ? '?utm_source=products' : ''} />
    </details>)}
    </div>
    </div>
  </section>;
}
