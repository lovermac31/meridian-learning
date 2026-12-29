import type { ReactNode } from "react";
import { AtlasArt, type AtlasArtName } from "@/components/AtlasArt";
import { FRAMED, PictureFrame } from "@/components/PictureFrame";

const HERO_PICTURE_SIZES = "(min-width: 1280px) 422px, (min-width: 1024px) 334px, calc(100vw - 66px)";

/**
 * The opening of a page: the words, and one framed picture in the right half from 1024 px. On a narrower screen the words
 * and the buttons come first and the picture follows across the full width, so the main button stays on the first screen.
 * The twin of the main site's src/components/HeroPicture.tsx: same columns, same frame.
 */
export function HeroColumns({ children, picture }: { children: ReactNode; picture: ReactNode }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_27.5rem] xl:gap-16">
      <div className="min-w-0 text-pretty">{children}</div>
      {picture}
    </div>
  );
}

/** One picture from the atlas set in the brass frame. A tablet gets a wide cut of it, so it does not fill the whole screen. */
export function HeroPicture({ name, alt }: { name: AtlasArtName; alt: string }) {
  return (
    <PictureFrame>
      <AtlasArt name={name} alt={alt} sizes={HERO_PICTURE_SIZES} className={`${FRAMED} h-auto sm:max-lg:aspect-[16/9]`} />
    </PictureFrame>
  );
}

// Pages that the shop already shows to everyone, marked SAMPLE, cut to size for an opening. The files are the main site's
// (/images/real-pages); a copy sits in this app's public folder.
const REAL_PAGES = {
  /** Thinking Expeditions Level 1, page 11: the whole page (its upper part on a tablet). */
  "odd-one-out": { widths: [480, 720], width: 720, height: 1019, paper: "px-[9.25%] py-[4.75%] sm:max-lg:px-[20%] sm:max-lg:pb-0", page: "rounded-[4px]" },
  /** Level 2 Student Workbook, page 10: the upper part, large enough to read; the page runs on below the frame. */
  "claim-evidence": { widths: [480, 760], width: 760, height: 804, paper: "px-[5.2%] pt-[5.2%]", page: "rounded-t-[4px]" },
} as const;

/** One real page in the same frame, lying on the shop's paper, with the book it comes from below it. A tablet gets the same wide cut. */
export function HeroPage({ name, alt, book }: { name: keyof typeof REAL_PAGES; alt: string; book: ReactNode }) {
  const { widths, width, height, paper, page } = REAL_PAGES[name];
  const src = (w: number) => `/images/real-pages/${name}-${w}.webp`;
  return (
    <figure>
      <PictureFrame>
        <div className={`overflow-hidden rounded-[15px] bg-[#F4ECD9] sm:max-lg:aspect-[16/9] ${paper}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src(width)}
            srcSet={widths.map((w) => `${src(w)} ${w}w`).join(", ")}
            sizes="(min-width: 1280px) 378px, (min-width: 1024px) 300px, calc(90vw - 60px)"
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className={`block h-auto w-full shadow-[0_1px_2px_rgb(20_36_58/0.2),0_10px_22px_rgb(20_36_58/0.2)] ${page}`}
          />
        </div>
      </PictureFrame>
      <figcaption className="mt-4 text-sm text-primary-foreground/80">{book}</figcaption>
    </figure>
  );
}
