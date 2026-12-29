import { ArrowRight, ShieldCheck } from 'lucide-react';
import { getLocalizedHref } from '../../i18n/localizedHref';
import { glue } from '../../i18n/glue';
import type { Locale } from '../../i18n/locales';
import { HOME_AGES, HOME_SHELF, STORIES_HREF, homeAtlas } from '../../i18n/content/homeAtlas';
import { CONTACT_EMAIL, getOverhaulContent } from '../../i18n/content/overhaul';
import { trackCtaClick } from '../../lib/analytics';
import { shownPrice } from '../../lib/shownPrice';
import { AtlasImage } from '../AtlasImage';
import { FAMILY_OPTIONS, HolidayChallengeLink } from '../FamilyOptions';

const track = (label: string) => () => {
  try {
    trackCtaClick({ label, type: 'primary', segment: 'parent_student' });
  } catch {
    /* Measurement must not block navigation. */
  }
};
const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep focus-visible:ring-offset-2';
export const TEXT_LINK = `inline-flex min-h-11 min-w-11 items-center gap-2 rounded font-bold text-sb-forest underline underline-offset-4 decoration-sb-amber hover:text-sb-amber-deep ${FOCUS}`;
const H2 = 'text-balance text-3xl font-semibold leading-tight text-sb-forest sm:text-4xl';

/** Module 2: four ages, each with the picture of its story world, the catalogue filtered to it, and its level pages. */
export function AgeFinder({ locale }: { locale: Locale }) {
  const c = homeAtlas[locale].finder;
  return (
    <>
      <h2 id="find-heading" className={H2}>{glue(c.heading)}</h2>
      <p className="mt-3 max-w-[80ch] text-lg leading-relaxed text-sb-slate">{c.intro}</p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {HOME_AGES.map((item) => (
          <li key={item.age} className="atlas-card atlas-card-link relative flex flex-col overflow-hidden">
            <AtlasImage slug={item.art} sizes="(min-width: 1280px) 292px, (min-width: 1024px) calc(25vw - 28px), calc(50vw - 24px)" className="aspect-[4/3] w-full object-cover md:aspect-[2/1]" />
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <h3 className="-my-1.5 text-2xl font-semibold text-sb-forest">
                <a href={`${getLocalizedHref('/products', locale)}?age=${item.age}&for=home&utm_source=home-finder`} onClick={track('home_age')} className={`inline-flex min-h-11 items-center rounded after:absolute after:inset-0 ${FOCUS}`} data-home-age={item.age}>
                  {c.ages[item.age]}
                </a>
              </h3>
              <p className="mt-1 text-base text-sb-slate">{c.stage[item.age]}</p>
              <p className="mt-3 inline-flex items-center gap-1.5 font-bold text-sb-amber-deep" aria-hidden="true">{c.see}<ArrowRight className="h-4 w-4 flex-none" /></p>
              <ul className="mt-auto grid gap-y-2 pt-2">
                {item.levels.map((level) => (
                  <li key={level.n}>
                    <a href={getLocalizedHref(level.href, locale)} className={`relative z-10 inline-flex min-h-11 items-center text-base leading-snug text-sb-forest underline decoration-sb-forest/40 underline-offset-4 hover:decoration-sb-forest ${FOCUS}`}>
                      {c.level}{'\u00a0'}{level.n}{level.world ? ` · ${level.world}` : ''}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

const WAY_SIZES = '(min-width: 1280px) 400px, (min-width: 1024px) calc(33vw - 30px), (min-width: 768px) 40vw, 120px';
const WAY_PICTURE = 'absolute inset-0 h-full w-full object-cover';

/**
 * Module 3: the four family options (ADR-20261223-FAMILY-SITE) in three picture cards; prices come from that one list.
 * On phones the picture stands beside the words. Story Club has one real teacher, so its card shows no other person: the
 * reading table, and Mr. Jay's own portrait beside his name (design review DR-14).
 */
export function WaysToLearn({ locale }: { locale: Locale }) {
  const c = homeAtlas[locale].ways;
  const options = FAMILY_OPTIONS[locale === 'vi' ? 'vi' : 'en'];
  const cards: { title: string; body: string; art?: string; teacher?: string; keys: string[] }[] = [
    { ...c.home, art: 'family-read-together', keys: ['sample', 'mango'] },
    { ...c.lesson, art: 'private-lesson-online', keys: ['lesson'] },
    { ...c.club, keys: ['story-club'] },
  ];
  return (
    <ul className="mt-6 grid gap-4 sm:gap-5 lg:grid-cols-3">
      {cards.map((card) => (
        <li key={card.title} className="atlas-card grid grid-cols-[7.5rem_minmax(0,1fr)] overflow-hidden md:flex lg:flex-col">
          <div className="relative min-h-[7.5rem] md:w-2/5 md:flex-none lg:aspect-[2/1] lg:w-full">
            {card.art
              ? <AtlasImage slug={card.art} sizes={WAY_SIZES} className={WAY_PICTURE} />
              : <img src="/images/products/w/story-club-600.webp" srcSet="/images/products/w/story-club-400.webp 400w, /images/products/w/story-club-600.webp 600w" sizes={WAY_SIZES} alt={c.club.picture} width={600} height={600} loading="lazy" decoding="async" className={WAY_PICTURE} />}
          </div>
          <div className="contents md:flex md:min-w-0 md:flex-1 md:flex-col md:p-6">
            <div className="self-center p-4 md:self-auto md:p-0">
              <h3 className="text-2xl font-semibold text-sb-forest">{glue(card.title)}</h3>
              <p className="mt-1 leading-relaxed text-sb-slate">{card.body}</p>
              {card.teacher ? (
                <p className="mt-3 flex items-center gap-3 font-bold text-sb-forest">
                  <img src="/images/mr-jay-portrait-360.webp" alt={getOverhaulContent(locale).home.jay.portraitAlt} width={360} height={360} loading="lazy" decoding="async" className="h-14 w-14 flex-none rounded-full object-cover ring-1 ring-sb-amber" />
                  {glue(card.teacher)}
                </p>
              ) : null}
            </div>
            <ul className="col-span-2 divide-y divide-sb-border border-t border-sb-border px-4 md:mt-auto md:border-t-0 md:px-0 md:pt-3">
              {options.filter((option) => card.keys.includes(option.key)).map((option) => (
                <li key={option.key}>
                  <a
                    href={option.key === 'mango' ? getLocalizedHref(option.href, locale) : option.href}
                    onClick={track(`home_way_${option.key}`)}
                    data-family-option={option.key}
                    className={`group flex min-h-14 items-center justify-between gap-3 rounded py-3 text-sb-forest ${FOCUS}`}
                  >
                    <span>
                      <span className="block font-bold underline decoration-sb-amber underline-offset-4 group-hover:text-sb-amber-deep">{glue(option.label)}</span>
                      <span className="mt-1 block text-base text-sb-ink"><strong>{option.price}</strong>{option.age ? <span className="block">{option.age}</span> : null}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="h-5 w-5 flex-none text-sb-amber-deep" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Module 6: four whole covers, standing on a shelf as they do in the shop, with age, level, format and price. `note` is
 * the line about the two currencies: it stands under these prices, the only approximate ones on the page.
 */
export function BookShelf({ locale, note }: { locale: Locale; note?: string }) {
  const c = homeAtlas[locale].shelf;
  const products = getLocalizedHref('/products', locale);
  const fill = (text: string, values: Record<string, string | number>) => Object.entries(values).reduce((out, [key, value]) => out.replace(`{${key}}`, String(value)), text);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="shelf-heading" className={H2}>{glue(c.heading)}</h2>
        <a href={`${products}?utm_source=home-shelf`} onClick={track('home_shelf_all')} className={TEXT_LINK}>{glue(c.all)}<ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" /></a>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {HOME_SHELF.map((book) => {
          const title = book.title || fill(c.set, { n: book.level });
          const cover = `/images/products/covers/${book.id}`;
          return (
            <li key={book.id} className="atlas-card atlas-card-link relative flex flex-col overflow-hidden" data-home-book={book.id}>
              <div className="book-stand">
                <img src={`${cover}-300.webp`} srcSet={`${cover}-300.webp 300w, ${cover}.webp 600w`} sizes="(min-width: 1280px) 252px, (min-width: 1024px) calc(25vw - 66px), calc(50vw - 56px)" alt={fill(c.cover, { title })} width={600} height={849} loading="lazy" decoding="async" className="book-bound" data-level={book.level} />
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h3 className="text-lg font-semibold leading-snug text-sb-forest sm:text-xl">
                  <a href={`${getLocalizedHref(`/products/${book.id}`, locale)}?utm_source=home-shelf`} onClick={track(`home_book_${book.id}`)} className={`rounded after:absolute after:inset-0 ${FOCUS}`}>{glue(title)}</a>
                </h3>
                <p className="mt-2 text-base text-sb-slate max-sm:text-[0.875rem]">{glue(fill(c.meta, { ages: book.ages, n: book.level }))}</p>
                <p className="text-base text-sb-slate max-sm:text-[0.875rem]">{glue(c.format[book.format])}</p>
                <p className="mt-auto pt-3 text-xl font-extrabold text-sb-forest" data-money-for={book.id}>{shownPrice(book.price, locale)}</p>
                <p className="mt-1 text-base font-bold text-sb-amber-deep" aria-hidden="true">{c.look}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {note ? <p className="mt-4 text-sm text-sb-slate">{note}</p> : null}
      <p className={note ? 'mt-1' : 'mt-4'}><HolidayChallengeLink lang={locale === 'vi' ? 'vi' : 'en'} /></p>
    </>
  );
}

/** Module 7: delivery, help and refunds, in the words of the products page and the terms. */
export function AfterYouBuy({ locale }: { locale: Locale }) {
  const c = homeAtlas[locale].after;
  return (
    <>
      <h2 id="after-heading" className={H2}>{glue(c.heading)}</h2>
      <dl className="mt-5 grid gap-5 lg:grid-cols-3 lg:gap-x-12">
        <div>
          <dt className="font-display text-xl font-semibold text-sb-forest">{c.files.title}</dt>
          <dd className="mt-1 leading-relaxed text-sb-slate">{c.files.body}</dd>
        </div>
        <div>
          <dt className="font-display text-xl font-semibold text-sb-forest">{c.help.title}</dt>
          <dd className="mt-1 leading-relaxed text-sb-slate">
            {c.help.body}
            <span className="flex flex-wrap gap-x-5">
              <a href={`mailto:${CONTACT_EMAIL}`} className={TEXT_LINK}>Email</a>
              <a href="/go/zalo?utm_source=home&utm_content=after-you-buy" rel="nofollow" className={TEXT_LINK}>Zalo</a>
            </span>
          </dd>
        </div>
        <div>
          <dt className="font-display text-xl font-semibold text-sb-forest">{c.refunds.title}</dt>
          <dd className="mt-1 leading-relaxed text-sb-slate">
            {c.refunds.body}
            <span className="block"><a href={getLocalizedHref('/legal/terms', locale)} className={TEXT_LINK}>{c.refunds.link}</a></span>
          </dd>
        </div>
      </dl>
    </>
  );
}

export function SafetyNote({ title, text }: { title: string; text: string }) {
  return (
    <p className="mt-6 flex items-start gap-2 text-base text-sb-slate">
      <ShieldCheck aria-hidden="true" className="mt-1 h-5 w-5 flex-none text-sb-sage-ink" />
      <span><strong className="text-sb-forest">{title}:</strong> {text}</span>
    </p>
  );
}

export { STORIES_HREF };
