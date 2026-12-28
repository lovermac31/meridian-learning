import { atlasArt } from '../lib/atlasArt';
import { getCurrentLocale } from '../i18n/routing';

/**
 * One picture from the atlas artwork set, with its sizes, dimensions (no layout shift) and EN/VI alt text.
 * `decorative` empties the alt text where the words beside the picture already say what it shows.
 */
export function AtlasImage({ slug, sizes, className = '', plate = false, eager = false, decorative = false }: { slug: string; sizes: string; className?: string; plate?: boolean; eager?: boolean; decorative?: boolean }) {
  const art = atlasArt(slug, getCurrentLocale());
  if (!art) return null;
  const image = (
    <img
      src={art.src}
      srcSet={art.srcSet}
      sizes={sizes}
      alt={decorative ? '' : art.alt}
      width={art.width}
      height={art.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      {...(eager ? { fetchPriority: 'high' as const } : {})}
      className={plate ? undefined : className}
    />
  );
  return plate ? <div className={`atlas-plate ${className}`}>{image}</div> : image;
}
