import type { ReactNode } from "react";
import { ATLAS_ART, type AtlasArtName } from "@/components/AtlasArt";

type ClosingBandProps = {
  /** The small watercolour. Choose one that no other part of the page shows. */
  art: AtlasArtName;
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  /** The one amber button (`atlas-button`), with the page's own address or click. */
  action: ReactNode;
  /** Every other way on, as quiet links (`atlas-closing-link`). */
  links?: ReactNode;
  /** Small print. It stands above the button, so that no text follows the last button of a page. */
  note?: ReactNode;
  /** Attributes the page needs on the band itself, for example `data-*` or `lang`. */
  attributes?: Record<`data-${string}`, string> & { lang?: string };
};

/**
 * The closing of a page: the last spread before the footer. One small watercolour, one sentence, one amber button.
 * The twin of the main site's src/components/ClosingBand.tsx; the look is `.atlas-closing` in atlas-shared.css.
 */
export function ClosingBand({ art, eyebrow, title, body, action, links, note, attributes }: ClosingBandProps) {
  const { width, height } = ATLAS_ART[art];
  return (
    <section className="atlas-closing" {...attributes}>
      <div className="atlas-closing-inner">
        {/* Shown small on every screen, so the lightest file is enough (40 KB at most). */}
        <div className="atlas-closing-picture">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/images/atlas/${art}-480.webp`} width={480} height={Math.round((480 * height) / width)} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="min-w-0">
          {eyebrow ? <p className="atlas-eyebrow">{eyebrow}</p> : null}
          <h2>{title}</h2>
          {body ? <p className="atlas-closing-body">{body}</p> : null}
          {note ? <p className="atlas-closing-note">{note}</p> : null}
          <div className="atlas-closing-actions">{action}{links}</div>
        </div>
      </div>
    </section>
  );
}
