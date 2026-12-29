import type { ReactNode } from 'react';

/**
 * The real photo of Mr. Jay Adams, beside the page's own approved words.
 * It adds no name, title or promise of its own: the private lessons page may name him only inside Jay's exact sentence.
 */
export function TeacherPortrait({ alt, children }: { alt: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-sb-border bg-sb-card p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6" data-teacher-portrait="">
      <img
        src="/images/mr-jay-portrait-360.webp"
        srcSet="/images/mr-jay-portrait-360.webp 360w, /images/mr-jay-portrait.webp 960w"
        sizes="(min-width: 640px) 160px, 112px"
        alt={alt}
        width={360}
        height={360}
        decoding="async"
        className="h-28 w-28 shrink-0 rounded-2xl object-cover ring-1 ring-sb-amber sm:h-40 sm:w-40"
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
