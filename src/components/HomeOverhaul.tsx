import { useState, type ReactNode } from 'react';
import { shownPrice } from '../lib/shownPrice';
import { PHONICS_SHOWN } from '../config/phonicsHold';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Mail, MessageCircle } from 'lucide-react';
import { CONTACT_EMAIL, getOverhaulContent, HOME_PRIMARY_OPTION, IMG, PRODUCTS_NEW_HIGHLIGHT } from '../i18n/content/overhaul';

// The "New" chip on the Phonics home tiles (15 Nov 2026), the header badge's style.
const NEW_CHIP = 'ml-1 inline-block rounded-full bg-sb-amber-deep px-1.5 align-[1px] text-xs font-bold leading-4 text-white';
import { recordClientEvent } from '../lib/tracker';
import { getLocalizedHref } from '../i18n/localizedHref';
import type { Locale } from '../i18n/locales';
import { glue } from '../i18n/glue';
import { getCurrentLocale } from '../i18n/routing';
import { trackCtaClick } from '../lib/analytics';
import { BASELINE_PATH, baselineHref } from '../lib/baselineLink';
import { PARENT_PATH, catalogueLang, catalogueOffer, offerData, pricingHref } from '../lib/catalogue';
import { FounderFilmLink } from './FounderFilmLink';
import { homeAtlas } from '../i18n/content/homeAtlas';
import { AfterYouBuy, AgeFinder, BookShelf, SafetyNote, STORIES_HREF, TEXT_LINK, WaysToLearn } from './home/HomeSections';
import { LibraryBanner } from './home/LibraryBanner';
import { SamplePackForm } from './SamplePackForm';
import { AtlasImage } from './AtlasImage';
import { atlasArt } from '../lib/atlasArt';

/**
 * Homepage, Living Story Atlas (27 Dec 2026): promise, age finder, three ways to learn, Read-Think-Explain, Meet Mr. Jay,
 * real book covers with the free sample pack, then after-you-buy, one price line and questions. The global Footer follows.
 *
 * Contrast: white text sits only on forest #1E4D3B (9.4:1) or amber-deep #A54508 (6.2:1); brass #C6A15B is decorative only.
 */

type Link = { label: string; href: string; kind: string };


export const PRIMARY_BTN = 'atlas-button';
export const SECONDARY_BTN = 'atlas-button-outline';

function CtaLink({ link, className, onNavigate, track }: { link: Link; className: string; onNavigate: (path: string) => void; track: string }) {
  const locale = getCurrentLocale();
  const external = link.kind === 'external';
  const anchor = link.kind === 'anchor';
  // REVENUE-P1-20261222: every Baseline (690.000₫) button goes straight to the booking section (catalogue), and the
  // Young Learners link is the explicit parent path (catalogue PARENT_PATH, EN or VI).
  const lang = catalogueLang(locale);
  const isBaseline = link.href === BASELINE_PATH || link.href === '/products/baseline?checkout=1' || /\/products\/baseline\?checkout=1$/.test(link.href);
  const isParentPath = link.href === '/young-learners-speaking/';
  const href = isBaseline ? baselineHref(locale) : isParentPath ? PARENT_PATH[lang] : external || anchor ? link.href : getLocalizedHref(link.href, locale);
  const data = isBaseline ? offerData(catalogueOffer('baseline-family'), lang) : isParentPath ? { 'data-parent-path': '', 'data-lang': lang } : {};
  return (
    <a
      href={href}
      {...data}
      {...(external ? { target: '_blank', rel: link.href.startsWith('/go/') ? 'noopener noreferrer nofollow' : 'noopener noreferrer' } : link.href.startsWith('/go/') ? { rel: 'nofollow' } : {})}
      onClick={(event) => {
        try {
          trackCtaClick({ label: track, type: 'primary', segment: 'parent_student' });
        } catch {
          /* Measurement must not block navigation. */
        }
        if (link.kind === 'route') {
          event.preventDefault();
          onNavigate(link.href);
        }
      }}
      className={className}
    >
      {glue(link.label)}
      {external ? <ArrowUpRight aria-hidden="true" className="h-4 w-4 flex-none" /> : anchor ? <ArrowDown aria-hidden="true" className="h-4 w-4 flex-none" /> : <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />}
    </a>
  );
}

const HERO_SIZES = '(min-width: 1645px) 1020px, (min-width: 1024px) 62vw, (min-width: 640px) calc(100vw - 64px), calc(100vw - 48px)';

const STEP_STYLES = ['bg-sb-sage text-sb-sage-ink', 'bg-[#f6e7c8] text-sb-amber-deep', 'bg-sb-forest text-white'];
const METHOD_LABEL = 'text-sm font-bold text-sb-slate';
const GLOSS = 'mt-1 text-base leading-relaxed text-sb-slate';
const H2 = 'text-balance text-3xl font-semibold leading-tight text-sb-forest sm:text-4xl';

/** One step of Read, Think, Explain: a brass rule, the step's name, then its example. */
function MethodStep({ id, title, className, children }: { id: string; title: string; className: string; children: ReactNode }) {
  return (
    <article id={id} className={`border-t border-sb-amber pt-4 ${className}`}>
      <h3 className="text-2xl font-semibold text-sb-forest">{glue(title)}</h3>
      <div className="mt-2">{children}</div>
    </article>
  );
}

/** The state of a part that is closed on phones: its words stay in the page, and without scripts it is simply open. */
const FOLDED = 'max-md:hidden noscript:block';

/** On phones a long part waits behind one row, in the look of the question rows (review DR-9). From `md` the row is gone. */
function PhoneRow({ label, hint, open, controls, onToggle, className = '' }: { label: string; hint?: string; open: boolean; controls: string; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className={`flex min-h-11 w-full items-center justify-between gap-4 border-y border-sb-border px-1 py-4 text-left text-lg font-semibold leading-snug text-sb-forest focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sb-forest md:hidden noscript:hidden ${className}`}
    >
      <span>{glue(label)}{hint ? <span className="mt-1 block text-base font-normal text-sb-slate">{glue(hint)}</span> : null}</span>
      <ChevronDown aria-hidden="true" className={`h-6 w-6 flex-none text-sb-amber-deep transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
  );
}

/** One group of the closed price row: what each thing is, what it costs, and its condition. */
function PriceGroup({ title, ages, items, locale }: { title: string; ages: string; items: { name: string; price: string; note: string }[]; locale: Locale }) {
  return (
    <>
      <h3 className="text-xl font-semibold text-sb-forest">{glue(title)}</h3>
      <p className="text-sm font-semibold text-sb-slate">{ages}</p>
      <ul className="mt-1 divide-y divide-sb-border">
        {items.map((item) => (
          <li key={item.name} className="py-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span>{item.name}</span>
              {item.price ? <strong className="text-sb-forest">{shownPrice(item.price, locale)}</strong> : null}
            </div>
            {item.note ? <p className="mt-0.5 text-sm text-sb-slate">{item.note}</p> : null}
          </li>
        ))}
      </ul>
    </>
  );
}

export function HomeOverhaul({ onNavigate }: { onNavigate: (path: string) => void }) {
  const locale = getCurrentLocale();
  const { home, nav } = getOverhaulContent(locale);
  const { hero, find, paths, lesson, jay, pricing, faq } = home;
  const findTiles = find.tiles.filter((tile) => PHONICS_SHOWN || tile.anchor !== 'phonics');
  const heroPrimary = hero.primaryOptions[HOME_PRIMARY_OPTION];
  const heroWide = atlasArt('home-hero-desktop', locale)!;
  const heroTall = atlasArt('home-hero-mobile', locale)!;
  const c = homeAtlas[locale];
  const formerName = (
    <>
      {c.formerName.text} <a href={`/new-name/${locale}/`} className="font-semibold text-sb-forest underline underline-offset-4">{c.formerName.link}</a>
    </>
  );
  const [reading, speaking] = paths.cards;
  const [readingPrices, speakingPrices] = pricing.rows;
  const gloss = c.method.gloss;
  const [exampleOpen, setExampleOpen] = useState(false);
  const [expectOpen, setExpectOpen] = useState(false);
  const step = exampleOpen ? '' : FOLDED;

  return (
    <div className="bg-sb-cream text-sb-ink">
      <LibraryBanner locale={locale} />
      {/* Rename notice (29 Dec 2026). Tablet and desktop show it here. A phone shows it under the product row, so that row
      still ends above 480px (owner's rule). The linked pages are static files in public/new-name/: a plain link. */}
      <p data-former-name="" className="border-b border-sb-border bg-sb-card px-(--page-side) py-1.5 text-center text-sm leading-snug text-sb-slate max-md:hidden">
        {formerName}
      </p>
      {/* 1 · Promise and picture. On phones the order is title, one-line benefit, buttons, the product row (4 Nov 2026, owner:
          "click, click, sales"), then the picture: the section and its wrapper are display: contents there, so the row can
          sit between them while the hero itself keeps one main and one second button. */}
      <div className="atlas-paper overflow-hidden px-(--page-side) pb-10 pt-1 max-md:grid md:py-0">
        <section className="max-md:contents md:pb-14 md:pt-10 lg:py-0" aria-labelledby="home-title">
          <div className="mx-auto max-w-[1240px] items-center gap-8 max-md:contents md:grid lg:min-h-[min(600px,70vh)] lg:py-8">
          <div className="relative z-10 min-w-0 max-md:order-1 lg:w-[46%]">
            <p className="atlas-eyebrow max-md:hidden">{hero.eyebrow}</p>
            <h1 id="home-title" className="text-balance font-display text-[2rem] font-semibold leading-[1.12] tracking-tight text-sb-forest sm:text-[2.8rem] md:mt-4 lg:text-[3.1rem]">{glue(hero.title)}</h1>
            <p className="mt-1.5 max-w-xl text-base leading-snug text-sb-slate md:hidden">{c.short}</p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-sb-slate max-md:hidden">{hero.body}</p>
            {/* From 360px a phone shows the two buttons side by side, on the two columns of the product row below, so that row
                ends above 480px on a 375px phone (owner's rule, tests/browser/navbar-layout.spec.ts). */}
            <div data-main-actions="" className="mt-2 flex flex-wrap gap-2 max-md:[&_svg]:hidden max-[359px]:[&>a]:px-3 sm:gap-3 sm:max-md:[&>a]:px-3 md:mt-7 min-[360px]:max-sm:grid min-[360px]:max-sm:grid-cols-2 min-[360px]:max-sm:[&>a]:px-1.5 min-[360px]:max-sm:[&>a]:text-[15px]">
              <CtaLink link={{ label: heroPrimary.label, href: heroPrimary.href, kind: heroPrimary.href.startsWith('#') ? 'anchor' : 'native' }} className={PRIMARY_BTN} onNavigate={onNavigate} track={heroPrimary.track} />
              {/* The second button follows the main one (see HOME_PRIMARY_OPTION). "See all products" stays one tap away in the
                  phone row, the header and the shelf. */}
              {HOME_PRIMARY_OPTION === 'E' ? <CtaLink link={{ label: c.teacher, href: '#meet-mr-jay', kind: 'anchor' }} className={SECONDARY_BTN} onNavigate={onNavigate} track="home_hero_teacher" />
                : HOME_PRIMARY_OPTION === 'D' ? <CtaLink link={{ label: hero.primaryOptions.C.label, href: hero.primaryOptions.C.href, kind: 'anchor' }} className={SECONDARY_BTN} onNavigate={onNavigate} track={hero.primaryOptions.C.track} />
                : HOME_PRIMARY_OPTION === 'C' ? <CtaLink link={{ label: hero.primaryOptions.A.label, href: hero.primaryOptions.A.href, kind: 'native' }} className={SECONDARY_BTN} onNavigate={onNavigate} track={hero.primaryOptions.A.track} />
                : <CtaLink link={{ label: hero.secondary, href: '/products?utm_source=home-hero', kind: 'page' }} className={SECONDARY_BTN} onNavigate={onNavigate} track="home_hero_products" />}
            </div>
          </div>
          <figure className="relative max-md:order-3 max-md:mt-6 lg:absolute lg:bottom-0 lg:right-0 lg:w-[62%] lg:max-w-[1020px]">
            {/* 1024px and wider: the plate is above the fold and is the LCP element, so it is eager with a high priority. Below
                that it sits under the text (and, on phones, under the product row), so a lazy copy is used: the portrait crop on
                phones, the wide one on tablets. The tiny <source> stops phones fetching the hidden desktop copy. */}
            <picture className="atlas-hero-art hidden lg:block">
              <source media="(max-width: 1023.98px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
              <img src={heroWide.src} srcSet={heroWide.srcSet} sizes={HERO_SIZES} alt={heroWide.alt} width={heroWide.width} height={heroWide.height} fetchPriority="high" loading="eager" decoding="async" />
            </picture>
            <picture className="atlas-plate block lg:hidden">
              <source media="(min-width: 640px)" srcSet={heroWide.srcSet} sizes={HERO_SIZES} width={heroWide.width} height={heroWide.height} />
              <img src={heroTall.src} srcSet={heroTall.srcSet} sizes={HERO_SIZES} alt={heroTall.alt} width={heroTall.width} height={heroTall.height} loading="lazy" decoding="async" />
            </picture>
            <figcaption className="absolute left-5 top-5 rounded-full bg-sb-card/95 px-3 py-1 text-xs font-bold text-sb-forest lg:left-auto lg:right-6 lg:top-auto lg:bottom-6">{hero.artLabel}</figcaption>
            {/* Professor Rex medallion (owner, Oct 2026): his face from the expedition plate (ART23), in the same watercolour as
                the page. Low priority, so the hero image stays the LCP. */}
            <img
              src={`${IMG}/w/professor-rex-portrait-160.webp`}
              srcSet={`${IMG}/w/professor-rex-portrait-160.webp 160w, ${IMG}/w/professor-rex-portrait-320.webp 320w`}
              sizes="(min-width: 640px) 112px, 80px"
              alt={hero.rexAlt}
              width={160}
              height={160}
              fetchPriority="low"
              loading="lazy"
              decoding="async"
              className="absolute -bottom-5 right-4 lg:bottom-16 h-20 w-20 rounded-full border-4 border-sb-card bg-sb-cream object-cover shadow-warm ring-1 ring-sb-amber sm:right-8 sm:h-28 sm:w-28"
            />
          </figure>
        </div>
        </section>
      <div role="region" className="max-md:order-2 md:hidden" aria-labelledby="top-products-heading" data-home-top-products>
        <div className="flex items-center justify-between gap-3">
          <h2 id="top-products-heading" className="min-w-0 text-sm font-extrabold leading-tight text-sb-forest">{glue(find.heading)}</h2>
          <a
            href={`${getLocalizedHref('/products', locale)}?utm_source=home-top`}
            onClick={() => {
              try {
                trackCtaClick({ label: 'home_top_all_products', type: 'primary', segment: 'parent_student' });
              } catch {
                /* Measurement must not block navigation. */
              }
            }}
            className="-me-2 inline-flex min-h-11 flex-none items-center gap-1 whitespace-nowrap rounded-full px-2 text-[13px] font-extrabold text-sb-amber-deep underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep"
            data-home-top-all-products
          >
            {glue(hero.secondary)}
            <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
          </a>
        </div>
        <ul className="grid grid-cols-2 gap-x-4">
          {findTiles.map((tile) => (
            <li key={tile.anchor} className="border-t border-sb-border">
              <a
                href={`${getLocalizedHref('/products', locale)}?utm_source=home-top#${tile.anchor}`}
                onClick={() => {
                  try {
                    trackCtaClick({ label: `home_top_tile_${tile.anchor}`, type: 'primary', segment: 'parent_student' });
                  } catch {
                    /* Measurement must not block navigation. */
                  }
                }}
                className="flex min-h-11 h-full items-center justify-between gap-1.5 rounded-lg px-0.5 py-1.5 text-sm font-bold leading-tight text-sb-forest underline decoration-sb-forest/30 underline-offset-4 transition hover:decoration-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep"
                data-home-top-tile={tile.anchor}
              >
                <span className="min-w-0">{glue(tile.title)}{'isNew' in tile && tile.isNew && PRODUCTS_NEW_HIGHLIGHT ? <>{' '}<span className={NEW_CHIP} data-home-new={tile.anchor}>{nav.newBadge}</span></> : null}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p data-former-name="" className="mt-4 text-center text-xs leading-snug text-sb-slate max-md:order-2 md:hidden">{formerName}</p>
      </div>

      {/* 2 · The finder: age first, then the four product groups. Ages are suggestions, never a placement. */}
      <section id="find-story" className="scroll-mt-20 border-y border-sb-border bg-sb-card px-4 py-10 sm:px-6 sm:py-12 lg:py-11" aria-labelledby="find-heading">
        <div className="mx-auto max-w-[1240px]">
          <AgeFinder locale={locale} />
          <div className="mt-4 flex flex-wrap items-center gap-x-6 text-base">
            <span className="font-bold text-sb-forest">{glue(c.finder.unsure)}</span>
            <a href={STORIES_HREF[locale]} className={TEXT_LINK} data-home-free-story="">{glue(c.finder.story)}</a>
          </div>
          {/* The four /products sections (master, 27 Oct 2026); phones have the same four in the row under the promise. */}
          <p className="mt-3 font-bold text-sb-forest max-md:hidden lg:sr-only">{c.finder.or}</p>
          <ul className="mt-2 grid grid-cols-2 gap-3 max-md:hidden lg:grid-cols-4">
            {findTiles.map((tile) => (
              <li key={tile.anchor}>
                <a
                  href={`${getLocalizedHref('/products', locale)}?utm_source=home-tiles#${tile.anchor}`}
                  onClick={() => {
                    try {
                      trackCtaClick({ label: `home_tile_${tile.anchor}`, type: 'primary', segment: 'parent_student' });
                    } catch {
                      /* Measurement must not block navigation. */
                    }
                  }}
                  className="flex h-full min-h-14 flex-col justify-center rounded-xl border border-sb-border bg-sb-cream px-4 py-2 transition hover:border-sb-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep"
                  data-home-tile={tile.anchor}
                >
                  <span className="font-bold text-sb-forest">{glue(tile.title)}{'isNew' in tile && tile.isNew && PRODUCTS_NEW_HIGHLIGHT ? <>{' '}<span className={NEW_CHIP} data-home-new={tile.anchor}>{nav.newBadge}</span></> : null}</span>
                  <span className="whitespace-nowrap text-base text-sb-slate" data-money-for={tile.image}>{tile.from}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3 · Three ways to learn, holding the four family options of ADR-20261223-FAMILY-SITE. */}
      <section id="learning-paths" className="scroll-mt-24 px-4 py-10 sm:px-6 sm:py-12 lg:py-11" aria-labelledby="paths-heading">
        <div className="mx-auto max-w-[1240px]">
          <h2 id="paths-heading" className={H2}>{glue(c.ways.heading)}</h2>
          <WaysToLearn locale={locale} />
          <SafetyNote title={speaking.noteTitle} text={speaking.note} />
        </div>
      </section>

      {/* 4 · Read, Think, Explain: an example, labelled as one. Two columns from lg, where the picture takes the height the
          steps leave; one column below that, with the picture under the heading (the two column boxes drop out: "contents"). On
          phones the three steps wait behind one row. */}
      <section className="border-y border-sb-border bg-sb-card px-4 py-10 sm:px-6 sm:py-12 lg:py-11" aria-labelledby="lesson-heading">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:gap-x-12">
          <div className="contents lg:flex lg:flex-col lg:gap-7">
            <div className="order-1">
              <p className="atlas-eyebrow">{glue(lesson.badge)}</p>
              <h2 id="lesson-heading" className={`mt-3 ${H2}`}>{glue(c.method.heading)}</h2>
            </div>
            <PhoneRow label={lesson.phases.join(', ')} hint={c.method.example} open={exampleOpen} controls="method-read method-think method-explain" onToggle={() => setExampleOpen(!exampleOpen)} className="order-3" />
            <MethodStep id="method-read" title={lesson.phases[0]} className={`order-3 ${step}`}>
              <p className={METHOD_LABEL}>{glue(lesson.excerptLabel)}</p>
              <blockquote lang="en" className="mt-2 border-l-4 border-sb-forest pl-4 italic leading-relaxed">{lesson.excerpt}</blockquote>
              {gloss ? <p className={GLOSS}>{gloss.excerpt}</p> : null}
            </MethodStep>
            <MethodStep id="method-think" title={lesson.phases[1]} className={`order-4 ${step}`}>
              <p className={METHOD_LABEL}>{glue(lesson.questionLabel)}</p>
              <p lang="en" className="mt-2 border-l-4 border-sb-amber pl-4 italic leading-relaxed">{lesson.question}</p>
              {gloss ? <p className={GLOSS}>{gloss.question}</p> : null}
              <p className={`${METHOD_LABEL} mt-4`}>{glue(lesson.colBefore)}</p>
              <p lang="en" className="mt-1 italic leading-relaxed text-sb-slate">{lesson.before}</p>
              {gloss ? <p className={GLOSS}>{gloss.before}</p> : null}
              <p className="mt-3 leading-relaxed text-sb-slate"><strong className="text-sb-ink">{lesson.stallTitle}:</strong> {lesson.stall}</p>
            </MethodStep>
            <CtaLink link={{ label: c.method.more, href: '/framework', kind: 'route' }} className={`order-6 self-start lg:mt-auto ${TEXT_LINK}`} onNavigate={onNavigate} track="home_method_more" />
          </div>
          <div className="contents lg:flex lg:flex-col lg:gap-7">
            <figure className="order-2 lg:flex lg:flex-1 lg:flex-col">
              <div className="relative lg:min-h-[352px] lg:flex-1">
                <AtlasImage plate slug="rex-expedition" sizes="(min-width: 1304px) 640px, (min-width: 1024px) 50vw, calc(100vw - 48px)" className="aspect-[3/2] lg:[&_img]:object-[50%_66%] lg:absolute lg:inset-0 lg:aspect-auto" />
              </div>
              <figcaption className="mt-3 text-sm italic text-sb-slate">{c.method.plate}</figcaption>
            </figure>
            <MethodStep id="method-explain" title={lesson.phases[2]} className={`order-5 ${step}`}>
              <p className={METHOD_LABEL}>{glue(lesson.colAfter)}</p>
              <ol className="mt-2 grid gap-y-3 sm:grid-cols-[max-content_minmax(0,1fr)] sm:gap-x-4">
                {lesson.steps.map((step, i) => (
                  <li key={step.tag} className="grid gap-y-1 sm:col-span-2 sm:grid-cols-subgrid">
                    <span className={`justify-self-start self-start rounded px-2 py-0.5 text-sm font-extrabold ${STEP_STYLES[i]}`}>{step.tag}</span>
                    <div>
                      <p lang="en" className="italic leading-relaxed">{step.text}</p>
                      {gloss ? <p className={GLOSS}>{gloss.steps[i]}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            </MethodStep>
          </div>
        </div>
      </section>

      {/* 5 · Meet Mr. Jay (real portrait photo) */}
      <section id="meet-mr-jay" className="scroll-mt-24 px-4 py-10 sm:px-6 sm:py-12 lg:py-11" aria-labelledby="jay-heading">
        {/* On phones the title comes first, then the portrait beside the qualifications, then his own words. */}
        <div className="mx-auto grid max-w-[1240px] gap-6 max-md:grid-cols-[8rem_minmax(0,1fr)] max-md:gap-x-5 max-md:gap-y-4 md:grid-cols-[minmax(0,272px)_minmax(0,1fr)] md:items-center lg:gap-x-12">
          <img
            src="/images/mr-jay-portrait.webp"
            alt={jay.portraitAlt}
            width={960}
            height={960}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full rounded-3xl object-cover shadow-warm ring-1 ring-sb-amber max-md:order-2"
          />
          <div className="max-md:contents">
            <div className="max-md:order-1 max-md:col-span-2">
              <p className="atlas-eyebrow">{glue(jay.eyebrow)}</p>
              <h2 id="jay-heading" className={`mt-2 ${H2}`}>{glue(jay.title)}</h2>
            </div>
            <p className="text-base text-sb-slate max-md:order-3 max-md:self-center md:mt-2">{jay.credentials}</p>
            <div className="max-md:order-4 max-md:col-span-2 md:mt-4">
              {/* The teacher's own words, with his name and his portrait beside them (28 Dec 2026). */}
              <figure className="max-w-[68ch]" data-teacher-quote="">
                <blockquote className="border-s-4 border-sb-amber ps-4 font-display text-xl leading-snug text-sb-forest sm:text-2xl">“{jay.intro}”</blockquote>
                <figcaption className="mt-2 ps-5 text-base font-bold text-sb-forest">{jay.title.replace(' — ', ', ')}</figcaption>
              </figure>
              <FounderFilmLink locale={locale} variant="inline" />
            </div>
          </div>
          <div className="col-span-2 max-md:order-5">
            <PhoneRow label={jay.expectTitle.replace(/:$/, '')} open={expectOpen} controls="jay-expect" onToggle={() => setExpectOpen(!expectOpen)} />
            <div id="jay-expect" className={expectOpen ? 'max-md:mt-4' : FOLDED}>
              <p className="font-bold text-sb-forest max-md:hidden noscript:block">{jay.expectTitle}</p>
              <ul className="grid gap-x-8 gap-y-3 md:mt-3 lg:grid-cols-3">
                {jay.expect.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <Check aria-hidden="true" className="mt-1 h-4 w-4 flex-none text-sb-sage-ink" />
                    <span>
                      <strong className="text-sb-forest">{item.title}</strong> <span className="text-sb-slate">{item.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <SafetyNote title={lesson.progressTitle} text={lesson.progress} />
            </div>
          </div>
        </div>
      </section>

      {/* 6 · Real covers, then the one lead capture: the free sample pack. */}
      <section className="border-t border-sb-border bg-sb-card px-4 pb-4 pt-10 sm:px-6 sm:pt-12" aria-labelledby="shelf-heading">
        <div className="mx-auto max-w-[1240px]"><BookShelf locale={locale} note={pricing.disclosure} /></div>
      </section>
      <div className="border-b border-sb-border bg-sb-card"><SamplePackForm placement="home" /></div>

      {/* 7 · What happens after you buy stands before the prices (reviews DR-9 and PH-11). */}
      <section className="px-4 py-10 sm:px-6 sm:pt-12 lg:pt-11" aria-labelledby="after-heading">
        <div className="mx-auto max-w-[1240px]"><AfterYouBuy locale={locale} /></div>
      </section>

      {/* 8 · One price with the way to the whole list, beside the questions. What the price page does not hold (the free
          activity, the placement consultation, the small groups, the conditions of the package) stands in one closed row. */}
      <div className="mx-auto grid max-w-[1288px] gap-10 px-4 pb-10 sm:px-6 sm:pb-12 lg:grid-cols-2 lg:gap-12">
        <section id="pricing-options" className="scroll-mt-24" aria-labelledby="pricing-heading">
          <h2 id="pricing-heading" className={H2}>{glue(pricing.heading)}</h2>
          {speakingPrices.entry.map((item) => (
            <p key={item.name} className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 leading-relaxed">
              <span>{item.name}</span>
              <strong className="text-lg text-sb-forest">{shownPrice(item.price, locale)}</strong>
            </p>
          ))}
          <a href={pricingHref(catalogueLang(locale))} className={TEXT_LINK}>{glue(pricing.allLabel)}<ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" /></a>
          <div className="atlas-questions mt-4">
            <details>
              <summary>
                <span>{glue(pricing.ongoingLabel)}<span className="mt-1 block text-base font-normal text-sb-slate">{glue(pricing.ongoingHint)}</span></span>
              </summary>
              <div className="grid gap-7 px-1 pb-6">
                <div>
                  <PriceGroup title={readingPrices.title} ages={readingPrices.ages} items={[...readingPrices.entry, ...readingPrices.ongoing]} locale={locale} />
                  <CtaLink link={{ label: readingPrices.cta.label, href: '/go/zalo?utm_source=home&utm_content=reading-consultation', kind: 'native' }} className={`mt-3 ${SECONDARY_BTN}`} onNavigate={onNavigate} track="home_pricing_reading" />
                  <p className="mt-2 flex flex-wrap gap-x-6">
                    <a href={`mailto:${CONTACT_EMAIL}?subject=Reading%20placement%20consultation`} className={TEXT_LINK}>
                      <Mail aria-hidden="true" className="h-4 w-4 flex-none" /> Email
                    </a>
                    <a
                      href="/go/zalo?utm_source=home&utm_content=reading-zalo"
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={TEXT_LINK}
                      onClick={() => recordClientEvent({ event: 'checkout_start' })}
                    >
                      <MessageCircle aria-hidden="true" className="h-4 w-4 flex-none" /> Zalo
                    </a>
                    <CtaLink link={reading.primary} className={TEXT_LINK} onNavigate={onNavigate} track="home_path_reading_primary" />
                    <CtaLink link={reading.secondary} className={TEXT_LINK} onNavigate={onNavigate} track="home_path_reading_secondary" />
                  </p>
                </div>
                <div>
                  <PriceGroup title={speakingPrices.title} ages={speakingPrices.ages} items={speakingPrices.ongoing} locale={locale} />
                  <CtaLink link={{ ...speakingPrices.cta, kind: 'native' }} className={`mt-3 ${SECONDARY_BTN}`} onNavigate={onNavigate} track="home_pricing_speaking" />
                </div>
              </div>
            </details>
          </div>
        </section>

        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className={H2}>{glue(faq.heading)}</h2>
          <div className="atlas-questions mt-6">
            {faq.items.map((item) => (
              <details key={item.q}>
                <summary>{glue(item.q)}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
