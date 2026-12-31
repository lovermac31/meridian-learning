import { getOverhaulContent } from '../i18n/content/overhaul';
import { isMovedToJurassicielts, movedHref } from '../config/movedToJurassicielts';
import { glue } from '../i18n/glue';
import { getLocalizedHref } from '../i18n/localizedHref';
import { getCurrentLocale } from '../i18n/routing';
import { LEMONSQUEEZY_COPY, anyLemonSqueezy } from '../config/lemonSqueezy';
import { SOCIAL_LINKS } from '../config/socialLinks';
import { getUiString } from '../i18n/ui';
import { handleRouteClick, routeHref } from './RouteLink';
import { LinkifyWorldWise, WorldWiseLink } from './WorldWiseLink';

type FooterProps = {
  onNavigate?: (path: string) => void;
  // Kept for call-site compatibility; the clean footer no longer opens modals.
  onPricingClick?: () => void;
  onEducationAffiliateClick?: () => void;
};

// SPA routes navigate in place; everything else (static YL page, the AI
// Speaking app, the Student Academy rewrite) is a real document navigation.
// Contact and the legal pages close the footer in their own row, where people look for them.
const UTILITY_LINKS = ['/get-started', '/legal/privacy', '/legal/terms'];

const SPA_PREFIXES = ['/framework', '/legal/', '/get-started', '/story-club', '/en/story-club'];

// The padding keeps a label of two or three lines (Vietnamese) as far from the next link as a label of one line.
const LINK =
  'inline-flex min-h-11 min-w-11 items-center rounded py-2.5 lg:py-2 text-sm font-semibold leading-snug text-[#fffdf8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ead7a8] lg:min-h-9';
const INLINE_LINK =
  'inline-flex min-h-11 items-center lg:inline lg:min-h-0 rounded font-semibold text-[#fffdf8] underline underline-offset-4 hover:!text-[#ead7a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ead7a8]';

/**
 * Site footer (Living Story Atlas, 27 Dec 2026): the closing forest chapter of every page. The links, labels and notices are
 * those of the 10/10 overhaul (spec §4 Page A): the family links, the school links, one IELTS door, the pointer to WorldWise
 * Learning and the independence notice. Only the layout changed: labelled columns with full-size tap targets.
 */
export const Footer = ({ onNavigate }: FooterProps) => {
  const locale = getCurrentLocale();
  const vi = locale === 'vi';
  const { footer, home } = getOverhaulContent(locale);
  const footerLink = (link: { label: string; href: string }) => {
    const isSpa = SPA_PREFIXES.some((prefix) => link.href.startsWith(prefix));
    return (
      <a
        href={movedHref(getLocalizedHref(link.href, locale))}
        onClick={(event) => {
          if (!isSpa || !onNavigate || isMovedToJurassicielts(link.href)) return;
          event.preventDefault();
          onNavigate(link.href);
        }}
        className={LINK}
      >
        {glue(link.label)}
      </a>
    );
  };

  return (
    <footer className="atlas-forest pb-24 min-[1440px]:pb-0">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.7fr)] lg:gap-12">
          <div>
            <span className="font-wordmark text-[1.5rem] leading-tight text-[#fffdf8]" dir="ltr">
              Jurassic Learning<sup className="text-[#ead7a8]">™</sup>
            </span>
            <p className="mt-4 max-w-[40ch] leading-relaxed text-[#f3ecdc]">{home.hero.body}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-[1.25fr_1fr_1.1fr] lg:gap-x-8">
            <nav aria-label={footer.navLabel} className="col-span-2 lg:col-span-1">
              <p className="atlas-eyebrow">{vi ? 'Khám phá' : 'Explore'}</p>
              <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:grid-cols-1 lg:gap-y-0">
                {footer.links.filter((link) => !UTILITY_LINKS.includes(link.href)).map((link) => <li key={link.href}>{footerLink(link)}</li>)}
              </ul>
            </nav>

            {/* "For schools" — crawlable links into the school & curriculum pages.
                SPA routes navigate in place; /school-framework is
                rewrite-served, so handleRouteClick leaves it as a native
                document navigation. */}
            <nav aria-label={footer.schools.label}>
              <p className="atlas-eyebrow">{footer.schools.label}</p>
              <ul className="mt-2 grid gap-y-2 lg:gap-y-0">
                {footer.schools.links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={routeHref(link.href)}
                      onClick={(event) => {
                        if (onNavigate) handleRouteClick(event, link.href, onNavigate);
                      }}
                      className={LINK}
                    >
                      {glue(link.label)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <nav aria-label={vi ? 'Luyện tập và bài học' : 'Practice and lessons'}>
                <p className="atlas-eyebrow">{vi ? 'Luyện tập và bài học' : 'Practice and lessons'}</p>
                <ul className="mt-2 grid gap-y-2 lg:gap-y-0">
                  <li><a className={LINK} href={vi ? '/vi/student-academy/stories' : '/student-academy/stories'}>{glue(vi ? 'Truyện theo cấp độ' : 'Level stories')}</a></li>
                  <li><a className={LINK} href={footer.ielts.href} data-ielts-line="">{glue(footer.ielts.label)}</a></li>
                </ul>
              </nav>
              <details className="text-sm">
                <summary className="min-h-11 cursor-pointer rounded py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ead7a8] lg:min-h-9 lg:py-2">{glue(vi ? 'Thêm tài liệu học tập' : 'More learning resources')}</summary>
                <nav aria-label={vi ? 'Tài liệu bổ sung' : 'Further resources'}>
                  <ul className="grid gap-y-2 lg:gap-y-0">
                    {[
                      ['/cefr-alignment', 'CEFR alignment', 'Đối chiếu CEFR'],
                      ['/teacher-standards', 'Teacher standards', 'Tiêu chuẩn giáo viên'],
                      ['/worldwise', 'WorldWise Learning', 'WorldWise Learning'],
                      ['/about/nathaniel-jay-adams', 'About Mr. Jay Adams', 'Về thầy Jay Adams'],
                    ].map(([href, en, viLabel]) => <li key={href}><a href={getLocalizedHref(href, locale)} className={LINK}>{glue(vi ? viLabel : en)}</a></li>)}
                  </ul>
                </nav>
              </details>
            </div>
          </div>
        </div>

        {/* The same two columns as the legal lines below, so both rows share one left edge. */}
        <div className="mt-10 grid gap-x-16 gap-y-2 border-t border-[#fffdf8]/25 pt-4 lg:grid-cols-2 lg:items-baseline">
          <nav aria-label={vi ? 'Liên hệ và pháp lý' : 'Contact and legal'}>
            <ul className="flex flex-wrap gap-x-7 gap-y-2 lg:gap-y-0">
              {UTILITY_LINKS.map((href) => footer.links.find((link) => link.href === href)).filter((link) => !!link).map((link) => <li key={link.href}>{footerLink(link)}</li>)}
              <li><a className={LINK} href={vi ? '/vi/so-do-trang' : '/site-map'}>{glue(vi ? 'Sơ đồ trang' : 'Site map')}</a></li>
              <li><a className={LINK} href={vi ? '/vi/doc-tieng-anh-tai-nha/' : '/reading-at-home/'}>{vi ? 'Đọc cùng con' : 'Reading at home'}</a></li>
              <li><a className={LINK} href="/zh/english-reading/" lang="zh-Hans">中文阅读指南</a></li>
              <li><a className={LINK} href="https://www.worldwiselearning.app">WorldWise Learning</a></li>
            </ul>
            <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-2 lg:mt-0 lg:gap-y-0" aria-label={vi ? 'Mạng xã hội' : 'Social pages'}>
              {SOCIAL_LINKS.map((link) => <li key={link.href}><a className={LINK} href={link.href} rel="me noopener">{link.label}</a></li>)}
            </ul>
          </nav>
          <p className="max-w-[68ch] py-2 leading-relaxed text-[#f3ecdc]">
            {footer.institutionalLead}{' '}
            <WorldWiseLink className={INLINE_LINK}>
              {footer.institutionalName}
            </WorldWiseLink>
            .
          </p>
        </div>
        <div className="mt-4 grid gap-x-16 gap-y-3 border-t border-[#fffdf8]/25 pt-6 text-sm leading-relaxed text-[#f3ecdc] lg:grid-cols-2">
          <p className="max-w-[68ch]">{footer.notice}</p>
          <div className="max-w-[68ch] space-y-3">
            {anyLemonSqueezy() ? <p className="text-xs" data-lemonsqueezy-footer="">{LEMONSQUEEZY_COPY[vi ? 'vi' : 'en'].footer}</p> : null}
            <p>
              {footer.legalLabel}{' '}
              <a href="mailto:info@jurassiclearning.com" className={INLINE_LINK}>
                info@jurassiclearning.com
              </a>
            </p>
            <p>
              <LinkifyWorldWise className="inline-flex min-h-11 items-center lg:inline lg:min-h-0 hover:!text-[#ead7a8]" text={getUiString(locale, 'footer.copyright')} />{' '}
              <LinkifyWorldWise className="inline-flex min-h-11 items-center lg:inline lg:min-h-0 hover:!text-[#ead7a8]" text={getUiString(locale, 'footer.trademark')} />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
