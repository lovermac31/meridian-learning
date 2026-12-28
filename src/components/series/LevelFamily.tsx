import { ArrowRight } from 'lucide-react';
import type { SeriesLevelDetail } from '../../lib/seriesContent';
import { getLocalizedHref } from '../../i18n/localizedHref';
import type { Locale } from '../../i18n/locales';
import { STORIES_HREF } from '../../i18n/content/homeAtlas';
import { LEVEL_FAMILY, LEVEL_STARTER_PRICE, LEVEL_WORKBOOK_PRICE, freeStoryHref, levelFamily } from '../../i18n/content/levelFamily';
import { shownAgeBand } from '../../i18n/content/series';
import { shownPrice } from '../../lib/shownPrice';
import { AtlasImage } from '../AtlasImage';
import { RouteLink } from '../RouteLink';
import { BookSet } from '../catalogue/BookCover';

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber focus-visible:ring-offset-2';
const MAIN = 'atlas-button';
const SECOND = 'atlas-button-outline';
const LINK = `inline-flex min-h-11 items-center rounded font-bold text-sb-forest underline decoration-sb-amber underline-offset-4 hover:text-sb-amber-deep ${FOCUS}`;
const PICTURE = 'h-28 w-28 flex-none rounded-xl object-cover sm:aspect-[8/5] sm:h-auto sm:w-full sm:rounded-none';

type Props = { level: SeriesLevelDetail; levels: SeriesLevelDetail[]; locale: Locale; onSelectLevel: (path: string) => void };

/** What a parent needs from a level page: the story world, one sentence, a free story to open, and the books with prices. */
export function LevelFamily({ level, levels, locale, onSelectLevel }: Props) {
  const c = levelFamily[locale];
  const family = LEVEL_FAMILY[level.order];
  const n = String(level.order);
  const product = (id: string) => `${getLocalizedHref(`/products/${id}`, locale)}?utm_source=series`;
  const set = `story-workbooks-l${n}`;
  const setTitle = c.set.title.replace('{n}', n);
  const starter = family.starter ? c.starter[family.starter] : null;
  const books = [
    ...(family.starter && starter ? [{ id: family.starter, title: starter.title, lang: 'en', body: starter.body, price: LEVEL_STARTER_PRICE }] : []),
    { id: set, title: setTitle, lang: undefined, body: c.set.body.replace('{count}', String(family.workbooks)), price: LEVEL_WORKBOOK_PRICE },
  ];
  const card = 'atlas-card atlas-card-link relative flex gap-4 overflow-hidden p-4 sm:flex-col sm:gap-0 sm:p-0';
  const words = 'min-w-0 sm:flex sm:flex-1 sm:flex-col sm:p-5';
  return (
    <>
      <section className="atlas-paper px-4 pb-6 pt-6 sm:px-6 lg:pt-12" aria-labelledby="level-title">
        <div className="mx-auto grid max-w-[1240px] items-center gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:gap-12">
          <div>
            <p className="atlas-eyebrow">{shownAgeBand(level.ageBand, locale)}{family.world ? ` · ${c.world}: ${family.world}` : ''}</p>
            <h1 id="level-title" className="mt-3 text-balance font-display text-[2rem] font-semibold leading-[1.12] tracking-tight text-sb-forest sm:text-[2.8rem] lg:text-[3.1rem]">{level.title}</h1>
            <p className="mt-3 text-lg font-bold text-sb-ink sm:text-xl">{level.tagline}</p>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-sb-slate">{c.sentence[level.order]}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={freeStoryHref(family.story.id, locale)} className={MAIN} data-level-story="">{c.story}<ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
              <a href={product(set)} className={SECOND} data-level-workbooks="">
                {/* One child of the flex button, so the price drops to its own line on a phone instead of widening the page. */}
                <span>
                  <span className="whitespace-nowrap">{setTitle}<span className="max-sm:hidden"> ·</span></span>{' '}
                  <span className="whitespace-nowrap" data-money-for={set}>{shownPrice(LEVEL_WORKBOOK_PRICE, locale)}</span>
                </span>
              </a>
            </div>
          </div>
          <AtlasImage slug={family.art} eager sizes="(min-width: 1280px) 640px, (min-width: 1024px) 52vw, calc(100vw - 32px)" className="aspect-[16/10] w-full rounded-3xl object-cover shadow-warm ring-1 ring-sb-amber" />
        </div>
        <nav aria-label={c.levels} className="mx-auto mt-8 max-w-[1240px] border-t border-sb-border pt-2">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {levels.map((item) => (
              <li key={item.slug}>
                <RouteLink to={item.path} onNavigate={onSelectLevel} aria-current={item.order === level.order ? 'page' : undefined} className={`inline-flex min-h-11 items-center border-b-2 font-bold ${item.order === level.order ? 'border-sb-amber-deep text-sb-amber-deep' : 'border-transparent text-sb-forest hover:border-sb-forest'} ${FOCUS}`}>
                  {item.order}. {item.levelName}
                </RouteLink>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section className="border-y border-sb-border bg-sb-card px-4 py-10 sm:px-6 lg:py-12" aria-labelledby="level-read">
        <div className="mx-auto max-w-[1240px]">
          <h2 id="level-read" className="text-3xl font-semibold leading-tight text-sb-forest sm:text-4xl">{c.heading}</h2>
          <div className={`mt-6 grid gap-8 ${books.length === 1 ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : ''}`}>
            <ul className={`grid gap-4 sm:gap-5 ${books.length === 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
              <li className={card} data-level-free-story={family.story.id}>
                <img src={`/images/stories/${family.story.id}-400.webp`} srcSet={`/images/stories/${family.story.id}-400.webp 400w, /images/stories/${family.story.id}-640.webp 640w`} sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 112px" alt="" width={400} height={267} loading="lazy" decoding="async" className={PICTURE} />
                <div className={words}>
                  <h3 className="text-xl font-semibold leading-snug text-sb-forest"><a href={freeStoryHref(family.story.id, locale)} lang="en" className={`rounded after:absolute after:inset-0 ${FOCUS}`}>{family.story.title}</a></h3>
                  <p className="mt-2 leading-relaxed text-sb-slate">{c.storyCard.body}</p>
                  <p className="mt-2 text-xl font-extrabold text-sb-forest sm:mt-auto sm:pt-3">{c.storyCard.tag}</p>
                  <p className="font-bold text-sb-amber-deep" aria-hidden="true">{c.storyCard.cta}</p>
                </div>
              </li>
              {books.map((book) => (
                <li key={book.id} className={card} data-level-book={book.id}>
                  {/* Books are shown as in the shop: whole, upright, on a shelf. A single book with its printed cover, the set as a row of books. */}
                  {book.id === set ? <BookSet level={n} count={family.workbooks} front={family.front} /> : (
                    <div className="book-stand is-card">
                      <img src={`/images/products/covers/${book.id}-300.webp`} srcSet={`/images/products/covers/${book.id}-300.webp 300w, /images/products/covers/${book.id}.webp 600w`} sizes="(min-width: 640px) 150px, 90px" alt="" width={600} height={849} loading="lazy" decoding="async" className="book-bound" data-level={n} />
                    </div>
                  )}
                  <div className={words}>
                    <h3 className="text-xl font-semibold leading-snug text-sb-forest"><a href={product(book.id)} lang={book.lang} className={`rounded after:absolute after:inset-0 ${FOCUS}`}>{book.title}</a></h3>
                    <p className="mt-2 leading-relaxed text-sb-slate">{book.body}</p>
                    <p className="mt-2 text-xl font-extrabold text-sb-forest sm:mt-auto sm:pt-3" data-money-for={book.id}>{shownPrice(book.price, locale)}</p>
                    <p className="font-bold text-sb-amber-deep" aria-hidden="true">{c.see}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className={books.length === 1 ? 'self-center' : 'grid gap-x-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-center'}>
              <div className="max-w-[75ch] space-y-3 text-lg leading-relaxed text-sb-ink">
                {level.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <p className="mt-3 flex flex-col text-base text-sb-slate">
                <a href={`${STORIES_HREF[locale]}#level-${n}`} className={`${LINK} self-start`}>{c.allStories.replace('{n}', n)}</a>
                <a href={`${getLocalizedHref('/', locale)}#find-story`} className={`${LINK} self-start`}>{c.unsure} {c.finder}</a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
