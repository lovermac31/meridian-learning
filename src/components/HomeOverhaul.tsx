import { buyCta, paymentHref } from '../config/payment';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { CONTACT_EMAIL, getOverhaulContent, HOME_PRIMARY_OPTION, IMG, PRODUCTS_NEW_HIGHLIGHT } from '../i18n/content/overhaul';

// The "New" chip on the Phonics home tiles (15 Nov 2026), the header badge's style.
const NEW_CHIP = 'ml-1 inline-block rounded-full bg-sb-amber-deep px-1.5 align-[1px] text-[11px] font-bold leading-4 text-white';
import { recordClientEvent } from '../lib/tracker';
import { getLocalizedHref } from '../i18n/localizedHref';
import { getCurrentLocale } from '../i18n/routing';
import { trackCtaClick } from '../lib/analytics';
import { BASELINE_PATH, baselineHref } from '../lib/baselineLink';
import { PARENT_PATH, catalogueLang, catalogueOffer, offerData } from '../lib/catalogue';
import { FounderFilmLink } from './FounderFilmLink';
import { SamplePackForm } from './SamplePackForm';

/**
 * Homepage (human-centered overhaul, revised spec §3 Page A): six sections —
 * promise, three need-first paths, one illustrative lesson demonstration,
 * Meet Mr. Jay (real photo), starting options with full commitment totals,
 * and a short FAQ. The global Footer follows.
 *
 * Contrast: white text sits only on forest #1E4D3B (9.4:1) or amber-deep
 * #B45309 (5.0:1); #D97706 is decorative only.
 */

type Link = { label: string; href: string; kind: string };

export const PRIMARY_BTN =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-sb-amber-deep px-5 py-2.5 text-center text-sm font-extrabold text-white shadow-warm transition hover:bg-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream';
export const SECONDARY_BTN =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-sb-forest/30 bg-white px-5 py-2.5 text-center text-sm font-bold text-sb-forest transition hover:border-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2 focus-visible:ring-offset-sb-cream';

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
      {link.label}
      {external ? <ArrowUpRight aria-hidden="true" className="h-4 w-4 flex-none" /> : anchor ? <ArrowDown aria-hidden="true" className="h-4 w-4 flex-none" /> : <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />}
    </a>
  );
}

const HERO_SRCSET = `${IMG}/w/hero-story-expedition-480.webp 480w, ${IMG}/w/hero-story-expedition-672.webp 672w, ${IMG}/w/hero-story-expedition-800.webp 800w, ${IMG}/w/hero-story-expedition-1200.webp 1200w, ${IMG}/hero-story-expedition.webp 1400w`;
const HERO_SIZES = '(min-width: 1280px) 592px, (min-width: 1024px) calc(50vw - 48px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)';
const HERO_IMG_CLASS = 'aspect-[16/9] w-full rounded-[1.75rem] border border-sb-border object-cover shadow-warm';

const STEP_STYLES = ['bg-sb-sage text-sb-sage-ink', 'bg-amber-100 text-sb-amber-deep', 'bg-teal-50 text-sb-teal'];

export function HomeOverhaul({ onNavigate }: { onNavigate: (path: string) => void }) {
  const locale = getCurrentLocale();
  const { home, nav } = getOverhaulContent(locale);
  const { hero, find, paths, lesson, jay, pricing, faq } = home;
  const heroPrimary = hero.primaryOptions[HOME_PRIMARY_OPTION];

  return (
    <div className="bg-sb-cream text-sb-ink">
      <div className="pt-20 sm:pt-[4.5rem]" aria-hidden="true" />
      {/* 0b · Products in one tap on phones (4 Nov 2026, owner: "click, click, sales"): the four existing "Find what you
          need" tiles as a compact row plus See all products, above the fold and clear of the cookie banner.
          Phones only; from 768px the header Products link and the strip below do this job. */}
      <div role="region" className="px-4 pt-4 md:hidden" aria-labelledby="top-products-heading" data-home-top-products>
        <div className="flex items-center justify-between gap-3">
          <h2 id="top-products-heading" className="min-w-0 text-sm font-extrabold leading-tight text-sb-forest">{find.heading}</h2>
          <a
            href={`${getLocalizedHref('/products', locale)}?utm_source=home-top`}
            onClick={() => {
              try {
                trackCtaClick({ label: 'home_top_all_products', type: 'primary', segment: 'parent_student' });
              } catch {
                /* Measurement must not block navigation. */
              }
            }}
            className="inline-flex min-h-11 flex-none items-center gap-1 whitespace-nowrap rounded-full px-2 text-[13px] font-extrabold text-sb-amber-deep underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
            data-home-top-all-products
          >
            {hero.secondary}
            <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
          </a>
        </div>
        <ul className="mt-1 grid grid-cols-2 gap-2">
          {find.tiles.map((tile) => (
            <li key={tile.anchor}>
              <a
                href={`${getLocalizedHref('/products', locale)}?utm_source=home-top#${tile.anchor}`}
                onClick={() => {
                  try {
                    trackCtaClick({ label: `home_top_tile_${tile.anchor}`, type: 'primary', segment: 'parent_student' });
                  } catch {
                    /* Measurement must not block navigation. */
                  }
                }}
                className="flex min-h-11 h-full items-center justify-between gap-1.5 rounded-xl border border-sb-forest/30 bg-white px-3 py-2 text-sm font-bold leading-tight text-sb-forest transition hover:border-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
                data-home-top-tile={tile.anchor}
              >
                <span className="min-w-0">{tile.title}{'isNew' in tile && tile.isNew && PRODUCTS_NEW_HIGHLIGHT ? <>{' '}<span className={NEW_CHIP} data-home-new={tile.anchor}>{nav.newBadge}</span></> : null}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      {/* 1 · Promise + illustration. */}
      <section className="px-4 pb-14 pt-6 sm:px-6 sm:pt-10">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-sb-forest">{hero.eyebrow}</p>
            <h1 className="mt-4 font-display text-[2.1rem] leading-[1.06] tracking-tight text-sb-forest sm:text-[2.8rem] lg:text-[3.2rem]">{hero.title}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-sb-slate sm:text-lg">{hero.body}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <CtaLink link={{ label: heroPrimary.label, href: heroPrimary.href, kind: heroPrimary.href.startsWith('#') ? 'anchor' : 'native' }} className={PRIMARY_BTN} onNavigate={onNavigate} track={heroPrimary.track} />
              {/* With the sample pack as the main button (option C), Try Mango takes the second place; "See all products" stays one tap
                  away in the row above the hero. With A or B the second button is "See all products", as before. */}
              {HOME_PRIMARY_OPTION === 'C'
                ? <CtaLink link={{ label: hero.primaryOptions.A.label, href: hero.primaryOptions.A.href, kind: 'native' }} className={SECONDARY_BTN} onNavigate={onNavigate} track={hero.primaryOptions.A.track} />
                : <CtaLink link={{ label: hero.secondary, href: '/products?utm_source=home-hero', kind: 'page' }} className={SECONDARY_BTN} onNavigate={onNavigate} track="home_hero_products" />}
            </div>
          </div>
          <figure className="relative">
            {/* Two-column layout (lg, 1024px+): the hero image is above the fold and is the LCP element, so it stays eager with
                fetchPriority high. Below lg it sits under the text (and, on phones, under the product row), so a lazy copy is used.
                Each copy is display:none at the other width; the tiny <source> keeps the eager copy from downloading on phones
                (a display:none eager <img> still fetches), and a display:none lazy <img> never fetches on desktop. */}
            <picture className="hidden lg:block">
              <source media="(max-width: 1023.98px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
              <img
                src={`${IMG}/hero-story-expedition.webp`}
                srcSet={HERO_SRCSET}
                sizes={HERO_SIZES}
                alt={hero.imageAlt}
                width={1400}
                height={788}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                className={HERO_IMG_CLASS}
              />
            </picture>
            <img
              src={`${IMG}/hero-story-expedition.webp`}
              srcSet={HERO_SRCSET}
              sizes={HERO_SIZES}
              alt={hero.imageAlt}
              width={1400}
              height={788}
              loading="lazy"
              decoding="async"
              className={`${HERO_IMG_CLASS} lg:hidden`}
            />
            <figcaption className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-sb-forest">{hero.artLabel}</figcaption>
            {/* Professor Rex medallion (owner, Oct 2026): an illustration, low priority so the hero image stays the LCP. */}
            <img
              src={`${IMG}/w/professor-rex-mascot-160.webp`}
              srcSet={`${IMG}/w/professor-rex-mascot-160.webp 160w, ${IMG}/w/professor-rex-mascot-320.webp 320w`}
              sizes="(min-width: 640px) 96px, 72px"
              alt={hero.rexAlt}
              width={160}
              height={160}
              fetchPriority="low"
              loading="lazy"
              decoding="async"
              className="absolute bottom-3 right-3 h-[72px] w-[72px] rounded-full border-4 border-white bg-sb-cream object-cover shadow-warm sm:h-24 sm:w-24"
            />
          </figure>
        </div>
      </section>

      <section aria-label="JurassicIELTS" className="border-y border-sb-border bg-sb-forest px-4 py-5 text-white sm:px-6" data-ielts-handoff>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-bold">{locale === 'vi' ? 'Luyện IELTS tại JurassicIELTS' : 'IELTS practice at JurassicIELTS'}</p>
            <p className="text-sm">JurassicIELTS is a brand of World Wise Learning</p>
          </div>
          <nav aria-label="JurassicIELTS languages" className="flex flex-wrap gap-4 text-sm font-bold">
            <a className="underline underline-offset-4 focus-visible:outline-2" href="https://jurassicielts.com/">English</a>
            <a className="underline underline-offset-4 focus-visible:outline-2" href="https://jurassicielts.com/vi/">Tiếng Việt</a>
          </nav>
        </div>
      </section>

      {/* 1b · Find what you need (master, 27 Oct 2026): one compact strip, a tile per /products section (2 clicks from
          home to any product: tile → section → the card's order button). Plain links, so #anchor lands on the heading. */}
      <section className="border-t border-sb-border bg-white px-4 py-8 sm:px-6" aria-labelledby="find-heading">
        <div className="mx-auto max-w-7xl">
          <h2 id="find-heading" className="text-xl font-extrabold text-sb-forest">{find.heading}</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {find.tiles.map((tile) => (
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
                  className="flex h-full items-center gap-3 rounded-2xl border border-sb-border bg-sb-cream p-3 transition hover:border-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber"
                  data-home-tile={tile.anchor}
                >
                  <img src={`/images/products/${tile.image}.webp`} alt={locale === 'vi' ? `${tile.title}, bìa sản phẩm` : `${tile.title}, product cover`} width={480} height={480} loading="lazy" decoding="async" className="h-16 w-16 flex-none rounded-xl object-cover" />
                  <span className="min-w-0">
                    <span className="block font-extrabold text-sb-forest">{tile.title}{'isNew' in tile && tile.isNew && PRODUCTS_NEW_HIGHLIGHT ? <>{' '}<span className={NEW_CHIP} data-home-new={tile.anchor}>{nav.newBadge}</span></> : null}</span>
                    <span className="block text-sm text-sb-slate">{tile.promise}</span>
                    <span className="mt-0.5 block text-sm font-bold text-sb-amber-deep">{tile.from}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="ml-auto h-4 w-4 flex-none text-sb-forest" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2 · Three need-first paths */}
      <section id="learning-paths" className="scroll-mt-24 border-y border-sb-border bg-white px-4 py-16 sm:px-6" aria-labelledby="paths-heading">
        <div className="mx-auto max-w-7xl">
          <h2 id="paths-heading" className="text-3xl font-extrabold leading-tight text-sb-forest sm:text-4xl">{paths.heading}</h2>
          <p className="mt-4 max-w-4xl rounded-2xl border border-sb-border bg-sb-cream p-4 text-sm leading-relaxed text-sb-ink">{paths.helper}</p>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {paths.cards.map((card) => (
              <article key={card.key} className="flex flex-col rounded-[1.5rem] border border-sb-border bg-sb-cream p-5 shadow-warm">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-sb-amber-deep">{card.label}</p>
                <h3 className="mt-1 text-xl font-extrabold text-sb-forest">{card.title}</h3>
                <dl className="mt-3 space-y-2 text-sm">
                  <div>
                    <dt className="font-bold text-sb-forest">{paths.bestFor}</dt>
                    <dd className="text-sb-slate">{card.bestFor}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-sb-forest">{paths.purpose}</dt>
                    <dd className="text-sb-slate">{card.purpose}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex-1 rounded-xl border border-sb-border bg-white p-3 text-sm">
                  <p className="flex items-center gap-2 font-bold text-sb-forest">
                    {card.key === 'reading' ? (
                      <img src={`${IMG}/w/professor-rex-mascot-160.webp`} alt="" width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <ShieldCheck aria-hidden="true" className="h-4 w-4 flex-none text-sb-sage-ink" />
                    )}
                    {card.noteTitle}
                  </p>
                  <p className="mt-1 leading-relaxed text-sb-slate">{card.note}</p>
                  {card.worlds.length ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {card.worlds.map((world) => (
                        <li key={world} className="rounded-full bg-sb-sage px-2.5 py-0.5 text-xs font-bold text-sb-sage-ink">{world}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <CtaLink link={card.primary} className={PRIMARY_BTN} onNavigate={onNavigate} track={`home_path_${card.key}_primary`} />
                  <CtaLink link={card.secondary} className={SECONDARY_BTN} onNavigate={onNavigate} track={`home_path_${card.key}_secondary`} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The one lead capture: the free sample pack, right after the paths (website assessment, 27 Oct 2026). */}
      <SamplePackForm placement="home" />

      {/* 3 · Illustrative lesson demonstration (HTML/CSS, badged) */}
      <section className="px-4 py-16 sm:px-6" aria-labelledby="lesson-heading">
        <div className="mx-auto max-w-5xl">
          <p className="inline-flex rounded-full border border-sb-amber bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-[0.1em] text-sb-amber-deep">{lesson.badge}</p>
          <h2 id="lesson-heading" className="mt-4 text-3xl font-extrabold leading-tight text-sb-forest sm:text-4xl">{lesson.heading}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <blockquote className="rounded-2xl border-l-4 border-sb-forest bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-sb-slate">{lesson.excerptLabel}</p>
              <p className="mt-2 italic leading-relaxed">{lesson.excerpt}</p>
            </blockquote>
            <div className="rounded-2xl border-l-4 border-sb-amber bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-sb-slate">{lesson.questionLabel}</p>
              <p className="mt-2 italic leading-relaxed">{lesson.question}</p>
            </div>
          </div>
          <div className="mt-5 grid overflow-hidden rounded-[1.25rem] border border-sb-border bg-white md:grid-cols-2">
            <div className="p-5">
              <p className="font-extrabold text-sb-forest">{lesson.colBefore}</p>
              <p className="mt-2 italic text-sb-slate">{lesson.before}</p>
              <p className="mt-4 text-sm font-bold text-sb-forest">{lesson.stallTitle}</p>
              <p className="text-sm text-sb-slate">{lesson.stall}</p>
            </div>
            <div className="border-t border-sb-border p-5 md:border-l md:border-t-0">
              <p className="font-extrabold text-sb-forest">{lesson.colAfter}</p>
              <ol className="mt-2 space-y-2">
                {lesson.steps.map((step, i) => (
                  <li key={step.tag}>
                    <span className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-extrabold ${STEP_STYLES[i]}`}>{step.tag}</span>
                    <span className="text-xs font-semibold text-sb-slate">{step.hint}</span>
                    <p className="italic">{step.text}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-sm font-bold text-sb-forest">{lesson.progressTitle}</p>
              <p className="text-sm text-sb-slate">{lesson.progress}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 · Meet Mr. Jay (real portrait photo) */}
      <section id="meet-mr-jay" className="scroll-mt-24 border-y border-sb-border bg-white px-4 py-16 sm:px-6" aria-labelledby="jay-heading">
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
          <img
            src="/images/mr-jay-portrait.webp"
            alt={jay.portraitAlt}
            width={960}
            height={960}
            loading="lazy"
            decoding="async"
            className="h-40 w-40 rounded-[1.5rem] object-cover ring-2 ring-sb-border"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-sb-amber-deep">{jay.eyebrow}</p>
            <h2 id="jay-heading" className="mt-2 text-3xl font-extrabold leading-tight text-sb-forest">{jay.title}</h2>
            <p className="mt-1 text-sm text-sb-slate">{jay.credentials}</p>
            <p className="mt-4 leading-relaxed">{jay.intro}</p>
            <FounderFilmLink locale={locale} variant="inline" />
            <p className="mt-4 font-bold text-sb-forest">{jay.expectTitle}</p>
            <ul className="mt-2 space-y-2">
              {jay.expect.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 flex-none text-sb-sage-ink" />
                  <span>
                    <strong className="text-sb-forest">{item.title}</strong> <span className="text-sb-slate">{item.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5 · Starting options & full commitment pricing */}
      <section id="pricing-options" className="scroll-mt-24 px-4 py-16 sm:px-6" aria-labelledby="pricing-heading">
        <div className="mx-auto max-w-7xl">
          <h2 id="pricing-heading" className="text-3xl font-extrabold leading-tight text-sb-forest sm:text-4xl">{pricing.heading}</h2>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-sb-slate">{pricing.disclosure}</p>
          <div className={`mt-8 grid gap-5 ${pricing.rows.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
            {pricing.rows.map((row) => (
              <article key={row.key} className="flex flex-col rounded-[1.5rem] border border-sb-border bg-white p-5 shadow-warm">
                <h3 className="text-lg font-extrabold text-sb-forest">{row.title}</h3>
                <p className="text-sm font-semibold text-sb-slate">{row.ages}</p>
                <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-sb-amber-deep">{pricing.entryLabel}</p>
                <ul className="mt-1 divide-y divide-sb-border">
                  {row.entry.map((item) => (
                    <li key={item.name} className="py-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                        <span className="font-bold">{item.name}</span>
                        {item.price ? <span className="font-extrabold text-sb-forest">{item.price}</span> : null}
                      </div>
                      {item.note ? <p className="mt-0.5 text-sm text-sb-slate">{item.note}</p> : null}
                    </li>
                  ))}
                </ul>
                {/* Re-assessment 26 Oct 2026: the first view shows one starting price per path; the full list of ongoing
                    options and totals is one tap away, still in the page for search engines and the price-drift tests. */}
                <details className="group mt-4 flex-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded text-xs font-extrabold uppercase tracking-wider text-sb-amber-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber [&::-webkit-details-marker]:hidden">
                    <span>{pricing.ongoingLabel} ({row.ongoing.length})</span>
                    <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="mt-1 divide-y divide-sb-border">
                    {row.ongoing.map((item) => (
                      <li key={item.name} className="py-2 text-sm">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                          <span>{item.name}</span>
                          {item.price ? <span className="font-extrabold text-sb-forest">{item.price}</span> : null}
                        </div>
                        {item.note ? <p className="mt-0.5 text-sb-slate">{item.note}</p> : null}
                      </li>
                    ))}
                  </ul>
                </details>
                <div className="mt-4 flex flex-col gap-2">
                  <CtaLink link={row.key === 'speaking' ? { label: buyCta('baseline', locale), href: paymentHref('baseline', locale), kind: 'native' } : row.key === 'reading' ? { label: row.cta.label, href: '/go/zalo?utm_source=home&utm_content=reading-consultation', kind: 'native' } : { ...row.cta, kind: 'native' }} className={PRIMARY_BTN} onNavigate={onNavigate} track={`home_pricing_${row.key}`} />
                  {row.key === 'reading' ? (
                    <div className="flex gap-2">
                      <a href={`mailto:${CONTACT_EMAIL}?subject=Reading%20placement%20consultation`} className={`${SECONDARY_BTN} flex-1`}>
                        <Mail aria-hidden="true" className="h-4 w-4" /> Email
                      </a>
                      <a
                        href="/go/zalo?utm_source=home&utm_content=reading-zalo"
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className={`${SECONDARY_BTN} flex-1`}
                        onClick={() => recordClientEvent({ event: 'checkout_start' })}
                      >
                        <MessageCircle aria-hidden="true" className="h-4 w-4" /> Zalo
                      </a>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6 · Short FAQ (the global Footer follows) */}
      <section className="border-t border-sb-border bg-white px-4 py-16 sm:px-6" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-4xl">
          <h2 id="faq-heading" className="text-3xl font-extrabold text-sb-forest">{faq.heading}</h2>
          <div className="mt-6 divide-y divide-sb-border rounded-[1.25rem] border border-sb-border">
            {faq.items.map((item, index) => (
              <details key={item.q} className="group p-5" open={index === 0}>
                <summary className="cursor-pointer list-none font-bold text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber [&::-webkit-details-marker]:hidden">
                  {item.q}
                </summary>
                <p className="mt-2 leading-relaxed text-sb-slate">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
