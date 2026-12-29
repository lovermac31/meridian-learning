import { ArrowRight } from 'lucide-react';
import { glue } from '../../i18n/glue';
import { homeAtlas, LIBRARY_HREF } from '../../i18n/content/homeAtlas';
import type { Locale } from '../../i18n/locales';
import { trackCtaClick } from '../../lib/analytics';

/**
 * The oval that hangs under the header row on the home page and opens the Interactive Library (owner, 29 Dec 2026).
 * One plain link. Its picture is cut from the library's own background and says nothing the words do not.
 * No price and no access terms here: the library itself shows them.
 */
export function LibraryBanner({ locale }: { locale: Locale }) {
  const { title, open } = homeAtlas[locale].library;
  return (
    <div className="library-band px-(--page-side)">
      <a
        href={LIBRARY_HREF[locale]}
        className="library-oval"
        data-library-banner=""
        onClick={() => {
          try {
            trackCtaClick({ label: 'home_header_library', type: 'primary', segment: 'parent_student' });
          } catch {
            /* Measurement must not block navigation. */
          }
        }}
      >
        <span className="library-oval-title">{glue(title)}</span>{' '}
        <span className="library-oval-open">
          <span className="library-oval-words">{glue(open)}</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
        </span>
      </a>
    </div>
  );
}
