import type { Locale } from '../../i18n/locales';
import { getLocalizedHref } from '../../i18n/localizedHref';

/**
 * A plain link to this same page in the other language. The header has a language switch, but that one is a button and
 * needs JavaScript; a link also works without it, and search engines can follow it from one language to the other.
 */
export function OtherLanguageLink({ path, locale, className }: { path: string; locale: Locale; className?: string }) {
  const other: Locale = locale === 'vi' ? 'en' : 'vi';
  return (
    <a className={className} href={getLocalizedHref(path, other)} lang={other} hrefLang={other} data-other-language="">
      {other === 'vi' ? 'Xem trang này bằng tiếng Việt' : 'View this page in English'}
    </a>
  );
}
