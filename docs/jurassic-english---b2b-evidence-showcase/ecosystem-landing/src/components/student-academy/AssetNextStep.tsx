import links from '@/lib/assetLinks.json';

/** Small contextual card inside existing page content; SSR and hydration share it. */
export function AssetNextStep({ pathname }: { pathname: string }) {
  const card = links.find((entry) => entry.path === pathname);
  if (!card) return null;
  return <aside data-seo-asset-links={pathname} lang={card.locale} className="asset-next-step" dir={['ar', 'ur'].includes(card.locale) ? 'rtl' : undefined}>
    <h2>{card.heading}</h2>
    <p className="asset-next-step-actions"><a className="atlas-button" href={card.links[0].href}>{card.links[0].text}</a>
      <a className="asset-next-step-link" href={card.links[1].href}>{card.links[1].text}</a></p>
  </aside>;
}
