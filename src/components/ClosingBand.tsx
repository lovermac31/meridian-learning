import type { ReactNode } from 'react';
import { glue } from '../i18n/glue';
import { atlasArt, type AtlasSlug } from '../lib/atlasArt';

type ClosingBandProps = {
  /** The small watercolour. Choose one that no other part of the page shows. */
  art: AtlasSlug;
  eyebrow?: string;
  /** The address the "On this page" list jumps to. */
  eyebrowId?: string;
  title: ReactNode;
  body?: ReactNode;
  /** The one amber button (`atlas-button`), with the page's own address or click. */
  action: ReactNode;
  /** Every other way on, as quiet links (`atlas-closing-link`). */
  links?: ReactNode;
  /** Small print. It stands above the button, so that no text follows the last button of a page. */
  note?: ReactNode;
  /** Attributes the page needs on the band itself, for example `data-*`, `lang` or `dir`. */
  attributes?: Record<`data-${string}`, string> & { lang?: string; dir?: 'ltr' | 'rtl' };
};

/**
 * The closing of a page: the last spread before the footer. One small watercolour, one sentence, one amber button.
 * The page passes its own buttons and links, so their addresses, events and data attributes stay with the page.
 * The look is `.atlas-closing` in src/styles/atlas-shared.css; the academy app has a twin of this component.
 */
export function ClosingBand({ art, eyebrow, eyebrowId, title, body, action, links, note, attributes }: ClosingBandProps) {
  const picture = atlasArt(art, 'en');
  return (
    <section className="atlas-closing" {...attributes}>
      <div className="atlas-closing-inner">
        {/* Shown small on every screen, so the lightest file is enough (40 KB at most). */}
        {picture && (
          <div className="atlas-closing-picture">
            <img src={`/images/atlas/${art}-480.webp`} width={480} height={Math.round((480 * picture.height) / picture.width)} alt="" loading="lazy" decoding="async" />
          </div>
        )}
        <div className="min-w-0">
          {eyebrow && <p id={eyebrowId} className="atlas-eyebrow">{eyebrow}</p>}
          <h2>{typeof title === 'string' ? glue(title) : title}</h2>
          {body && <p className="atlas-closing-body">{body}</p>}
          {note && <p className="atlas-closing-note">{note}</p>}
          <div className="atlas-closing-actions">{action}{links}</div>
        </div>
      </div>
    </section>
  );
}
