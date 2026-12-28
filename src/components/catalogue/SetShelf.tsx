import type { Locale } from '../../i18n/locales';
import { BookCover } from './BookCover';

const COUNT_WORDS: Record<number, string> = { 9: 'nine', 10: 'ten', 11: 'eleven' };

const COPY: Record<Locale, { heading: (count: number) => string; each: string }> = {
  en: {
    heading: (count) => `The ${COUNT_WORDS[count] ?? count} books in this set`,
    each: 'Each book is a PDF to print, 30 A4 pages: the story in chapters, activities and an answer key.',
  },
  vi: {
    heading: (count) => `${count} cuốn sách trong bộ này`,
    each: 'Mỗi cuốn là một tệp PDF để in, 30 trang khổ A4: truyện chia thành từng chương, có bài tập và đáp án.',
  },
};

/**
 * What a set holds, shown as books on a shelf (design review, 28 Dec 2026, AR-4): every title of the set, in the
 * catalogue's order. The rows for nine, ten and eleven books are in book-cover.css, so that every plank is full.
 * The covers are not links: the set is sold as one, and its button is on the first screen.
 */
export function SetShelf({ id, books, level, locale }: { id: string; books: string[]; level: number | string; locale: Locale }) {
  const c = COPY[locale];
  return (
    <section className="set-shelf" aria-labelledby="set-shelf-h" data-workbook-books={id}>
      <h2 id="set-shelf-h">{c.heading(books.length)}</h2>
      <p>{c.each}</p>
      <ol className="book-shelf" role="list" data-books={books.length}>
        {books.map((title, index) => <li key={title}><BookCover title={title} level={level} number={index + 1} /></li>)}
      </ol>
    </section>
  );
}
