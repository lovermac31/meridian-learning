import { type Locale } from '../i18n/locales';
import { isPublicContentReleased } from '../i18n/content';
import { resolveLocalizedRoute, switchLocaleRoute } from '../i18n/routing';
import { getUiString } from '../i18n/ui';

/**
 * Eight school pages have no released Vietnamese copy. There the switch opens the school packs, which do speak
 * Vietnamese, and not an "Available soon" page (independent review, 28 Dec 2026). The release rules do not change.
 */
export const VI_SCHOOLS = '/vi/products?for=schools';
/**
 * English pages outside the two-language list whose subject does have a Vietnamese page: the switch is shown there too,
 * and VI opens that page (design review, 28 Dec 2026, SC-1).
 */
const VI_SAME_SUBJECT: Record<string, string> = { '/companies': '/vi/business-english' };
// The free stories page shows in both languages without being in the release list.
const speaks = (pathname: string, locale: Locale) => pathname === '/free-stories' || isPublicContentReleased(pathname, locale);

type LanguageSwitcherProps = {
  currentRoute: string;
  onNavigate: (path: string) => void;
};

export function LanguageSwitcher({ currentRoute, onNavigate }: LanguageSwitcherProps) {
  // Resolve visibility/locale from the pathname only. `currentRoute` may carry
  // a query string or hash (UTM links, deep links); the build-time prerender
  // cannot know those, so including them here made the server and client
  // render different markup (and hid the switcher on any ?query/#hash URL).
  // switchLocaleRoute below still receives the full route so a language switch
  // preserves the query and hash.
  const route = resolveLocalizedRoute(new URL(currentRoute, 'https://jurassiclearning.com').pathname);

  const viPage = route.locale === 'en' ? VI_SAME_SUBJECT[route.pathname] : undefined;

  if (!viPage && (!route.isLocalizable || route.isPrivateOrNonLocalized)) {
    return null;
  }

  const currentLocale = route.locale;
  const isCurrentRouteReleased = speaks(route.pathname, currentLocale);

  return (
    <div className="flex w-full flex-col items-start gap-2 group-data-[compact]/lang:w-auto">
      <div
        className="inline-flex w-full rounded-full border border-sb-border bg-white p-1 group-data-[compact]/lang:w-auto group-data-[compact]/lang:p-0.5 max-md:group-data-[compact]/lang:border-transparent max-md:group-data-[compact]/lang:bg-transparent max-md:group-data-[compact]/lang:p-0"
        role="group"
        aria-label={getUiString(currentLocale, 'languageSwitcher.ariaLabel')}
      >
        {(['en', 'vi'] as Locale[]).map((locale) => {
          const isActive = locale === currentLocale;
          const nextRoute = locale === 'en' || speaks(route.pathname, 'vi') ? switchLocaleRoute(currentRoute, locale) : viPage ?? VI_SCHOOLS;

          return (
            <button
              key={locale}
              type="button"
              onClick={() => onNavigate(nextRoute)}
              disabled={isActive}
              aria-pressed={isActive}
              aria-label={getUiString(currentLocale, `languageSwitcher.optionAriaLabels.${locale}`)}
              className={`min-h-11 flex-1 rounded-full px-4 py-2 text-base font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber group-data-[compact]/lang:min-h-10 group-data-[compact]/lang:min-w-8 max-md:group-data-[compact]/lang:min-h-11 max-md:group-data-[compact]/lang:min-w-11 group-data-[compact]/lang:flex-none group-data-[compact]/lang:px-1 group-data-[compact]/lang:py-1 group-data-[compact]/lang:text-sm ${
                isActive
                  ? 'bg-sb-forest text-white max-md:group-data-[compact]/lang:hidden'
                  : 'text-sb-slate hover:text-sb-forest max-md:group-data-[compact]/lang:text-sb-forest max-md:group-data-[compact]/lang:underline max-md:group-data-[compact]/lang:underline-offset-4'
              }`}
            >
              {/* Full names in the menu; "EN | VI" in the header bar (Navbar marks that copy data-compact). */}
              <span className="group-data-[compact]/lang:hidden">{getUiString(currentLocale, `languageSwitcher.options.${locale}`)}</span>
              <span className="hidden group-data-[compact]/lang:inline">{locale.toUpperCase()}</span>
            </button>
          );
        })}
      </div>
      {!isCurrentRouteReleased ? (
        <p className="max-w-full text-sm leading-relaxed text-sb-slate group-data-[compact]/lang:hidden">
          {getUiString(currentLocale, 'languageSwitcher.scaffoldNotice')}
        </p>
      ) : null}
    </div>
  );
}
