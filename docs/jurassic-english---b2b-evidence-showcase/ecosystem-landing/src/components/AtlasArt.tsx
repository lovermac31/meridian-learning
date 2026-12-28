// Living Story Atlas pictures. The files are the main site's (/images/atlas); a copy sits in this app's public folder so its
// own preview shows them too. Provenance: docs/atlas/ART-REGISTER.csv in the repository root.
export const ATLAS_ART = {
  "world-mistwood": { widths: [480, 720, 960], width: 960, height: 640 },
  "world-whispering": { widths: [480, 640, 760], width: 760, height: 507 },
  "world-archive": { widths: [480, 720, 960], width: 960, height: 640 },
  "world-cloudpeak": { widths: [480, 720, 960], width: 960, height: 640 },
  "teen-explorer": { widths: [480, 720, 960], width: 960, height: 720 },
  "rex-expedition": { widths: [480, 720, 960, 1280], width: 1280, height: 853 },
  "story-club-online": { widths: [480], width: 480, height: 360 },
  "private-lesson-online": { widths: [480], width: 480, height: 360 },
  "teacher-guided-dialogue": { widths: [480, 720, 960], width: 960, height: 720 },
  "family-read-together": { widths: [480], width: 480, height: 360 },
  "small-reading-circle": { widths: [480, 720, 900], width: 900, height: 675 },
  "teacher-resource-desk": { widths: [480], width: 480, height: 360 },
} as const;

export type AtlasArtName = keyof typeof ATLAS_ART;

/** `eager` is only for a picture on the first screen; every other picture waits until the visitor scrolls near it. */
export function AtlasArt({ name, alt, sizes, className, eager = false }: { name: AtlasArtName; alt: string; sizes: string; className?: string; eager?: boolean }) {
  const { widths, width, height } = ATLAS_ART[name];
  const src = (w: number) => `/images/atlas/${name}-${w}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src(width)}
      srcSet={widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
