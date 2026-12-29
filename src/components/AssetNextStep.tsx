import links from '../content/assetLinks.json';
import { movedHref } from '../config/movedToJurassicielts';
import type { AtlasSlug } from '../lib/atlasArt';
import { ClosingBand } from './ClosingBand';

const nextSteps = (pathname: string) => links.find((entry) => entry.path === pathname);
const direction = (locale: string) => (['ar', 'ur'].includes(locale) ? 'rtl' : undefined);

/** The two next steps src/content/assetLinks.json names for an address, as quiet links inside the page's own ClosingBand.
 *  scripts/check-seo-asset-links.mjs reads the `aside` and its two addresses on the built page. */
export function AssetLinks({ pathname }: { pathname: string }) {
  const card = nextSteps(pathname);
  if (!card) return null;
  return (
    <aside data-seo-asset-links={pathname} lang={card.locale} dir={direction(card.locale)} className="contents">
      {card.links.map((link) => <a key={link.href} className="atlas-closing-link" href={movedHref(link.href)}>{link.text}</a>)}
    </aside>
  );
}

/** The same two steps as a whole closing, for a page without an invitation of its own; SSR and hydration share it. */
export function AssetNextStep({ pathname, art = 'teen-explorer' }: { pathname: string; art?: AtlasSlug }) {
  const card = nextSteps(pathname);
  if (!card) return null;
  const [first, second] = card.links;
  return (
    <aside data-seo-asset-links={pathname} lang={card.locale} dir={direction(card.locale)}>
      <ClosingBand
        art={art}
        title={card.heading}
        action={<a className="atlas-button" href={movedHref(first.href)}>{first.text}</a>}
        links={<a className="atlas-closing-link" href={movedHref(second.href)}>{second.text}</a>}
      />
    </aside>
  );
}
