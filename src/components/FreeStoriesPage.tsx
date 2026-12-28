import type { Locale } from '../i18n/locales';
import { FREE_STORIES, FREE_STORIES_PATH, PENDING_PDF, freeStoriesContent, freeStoryHref, type FreeStory } from '../i18n/content/freeStories';
import { STORIES_HREF } from '../i18n/content/homeAtlas';
import { freeStoryHref as libraryBookHref } from '../i18n/content/levelFamily';
import { BookCover } from './catalogue/BookCover';
import { OtherLanguageLink } from './catalogue/OtherLanguageLink';
import { ClosingBand } from './ClosingBand';
import { ToolHero } from './IeltsToolsPage';

const SHELVES: { id: 'younger' | 'older'; stories: FreeStory[] }[] = [
  { id: 'younger', stories: FREE_STORIES.filter((story) => story.level === 1) },
  { id: 'older', stories: FREE_STORIES.filter((story) => story.level !== 1) },
];

/**
 * Free stories (draft preview): two shelves of books. The whole of a book's place on the shelf opens the story in the
 * online library; the smaller links lead to existing pages, and there are no buy buttons. Styles: free-stories.css.
 */
export function FreeStoriesPage({ locale }: { locale: Locale }) {
  const c = freeStoriesContent[locale];
  return (
    <main id="main-content" tabIndex={-1} className="insights-page ielts-tools-page free-stories-page min-h-screen" lang={locale}>
      <ToolHero locale={locale} title={c.title} lead={c.lead} eyebrow={c.eyebrow} art="family-read-together" />
      <div className="ielts-tool-content mx-auto">
        {SHELVES.map(({ id, stories }) => (
          <section key={id} className="free-stories-group" aria-labelledby={`free-stories-${id}`}>
            <h2 id={`free-stories-${id}`}>{c[id]}</h2>
            <ul className="free-stories-shelf" role="list" data-free-stories={id}>
              {stories.map((s) => (
                <li key={s.id} id={s.id} className="free-story" data-free-story={s.id}>
                  <div className="free-story-stand" aria-hidden="true"><BookCover title={s.title} level={s.level} untitled /></div>
                  <div className="free-story-head">
                    <p className="free-story-eyebrow">{c.level} {s.level} · {c.ages(s.ages)}</p>
                    <h3 lang="en">{s.title}</h3>
                  </div>
                  <div className="free-story-body">
                    <p>{s[locale].synopsis}</p>
                    {s.teenOnly ? <p className="free-story-teen" data-free-story-teen="">{c.teen}</p> : null}
                    <a className="atlas-button free-story-read" href={libraryBookHref(s.libraryId, locale)} data-free-story-read={s.id}>
                      <span>{c.read}<span className="sr-only">: <span lang="en">{s.title}</span></span></span>
                    </a>
                    {s.pdfHref === PENDING_PDF
                      ? <p className="free-story-pending" data-pending-pdf={s.id}>{c.pending}</p>
                      : <a className="free-story-link" href={s.pdfHref} data-free-story-pdf={s.id}>{c.download}</a>}
                    <a className="free-story-link" href={freeStoryHref(s.fullBookPath, locale)} data-free-story-whole={s.id}>{c.whole}: {c.wholeIn(s.level)}</a>
                    {s.storyClub ? <a className="free-story-link" href={freeStoryHref('/story-club', locale)} data-free-story-club={s.id}>{c.club}</a> : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <div className="free-stories-notes">
          <section>
            <h2>{c.noteTitle}</h2>
            <p>{c.note}</p>
          </section>
          <section>
            <h2>{c.pdfTitle}</h2>
            <p><strong>{c.freeLine}</strong></p>
            <p>{c.activities}</p>
          </section>
        </div>
      </div>
      <ClosingBand art="world-archive" title={c.more.title} body={c.more.body} action={<a className="atlas-button" href={STORIES_HREF[locale]} data-free-stories-all="">{c.more.all}</a>} links={<OtherLanguageLink path={FREE_STORIES_PATH} locale={locale} className="atlas-closing-link" />} />
    </main>
  );
}
