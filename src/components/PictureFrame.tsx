import type { ReactNode } from 'react';

/** For a picture inside the frame: its corners run parallel to the brass line (24 px less the line and the gap). */
export const FRAMED = 'block w-full rounded-[15px] object-cover';

/**
 * The frame round a picture on a forest band: a brass line set a little way off the picture, like the gilt line on a
 * cloth-bound book. The gap shows the ground behind it, so the same frame also works on paper.
 * The academy app keeps a copy (its src/components/PictureFrame.tsx); tests/school-proof.test.ts fails if the two differ.
 */
export function PictureFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[24px] border-[3px] border-sb-amber p-1.5 shadow-[0_28px_50px_-28px_rgb(0_0_0/0.6)] ${className}`}>{children}</div>;
}
