import type { ReactNode } from 'react';
import type { AtlasSlug } from '../lib/atlasArt';
import { AtlasImage } from './AtlasImage';
import { FRAMED, PictureFrame } from './PictureFrame';

/** The width of a framed picture in `HeroColumns`, for `sizes`. */
export const HERO_PICTURE_SIZES = '(min-width: 1280px) 422px, (min-width: 1024px) 334px, calc(100vw - 66px)';

/**
 * The opening of a page for schools and teachers: the words, and one framed picture in the right half from 1024 px.
 * On a narrower screen the words and the buttons come first and the picture follows across the full width, so the main
 * button stays on the first screen of a phone. `wide` gives a row of pictures more room.
 */
export function HeroColumns({ children, picture, wide = false }: { children: ReactNode; picture: ReactNode; wide?: boolean }) {
  const columns = wide
    ? 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16'
    : 'lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_27.5rem] xl:gap-16';
  return (
    <div className={`grid items-center gap-10 ${columns}`}>
      <div className="min-w-0 text-pretty">{children}</div>
      {picture}
    </div>
  );
}

/** One picture from the atlas set in the brass frame. A tablet gets a wide cut of it, so it does not fill the whole screen. */
export function HeroPicture({ slug }: { slug: AtlasSlug }) {
  return (
    <PictureFrame>
      <AtlasImage slug={slug} sizes={HERO_PICTURE_SIZES} className={`${FRAMED} h-auto sm:max-lg:aspect-[16/9]`} />
    </PictureFrame>
  );
}

/** The real photo of Mr. Jay Adams in the same frame, whole and unchanged, with his name below it (beside it on a tablet). */
export function HeroPortrait({ alt, name, role }: { alt: string; name: string; role: string }) {
  return (
    <figure className="sm:max-lg:grid sm:max-lg:grid-cols-[18rem_minmax(0,1fr)] sm:max-lg:items-center sm:max-lg:gap-8">
      <PictureFrame>
        <img
          src="/images/mr-jay-portrait-360.webp"
          srcSet="/images/mr-jay-portrait-360.webp 360w, /images/mr-jay-portrait.webp 960w"
          sizes={HERO_PICTURE_SIZES}
          alt={alt}
          width={960}
          height={960}
          loading="lazy"
          decoding="async"
          className={`${FRAMED} h-auto`}
        />
      </PictureFrame>
      <figcaption className="mt-4 sm:max-lg:mt-0">
        <span className="block font-display text-xl font-semibold text-white">{name}</span>
        <span className="text-white/80">{role}</span>
      </figcaption>
    </figure>
  );
}
