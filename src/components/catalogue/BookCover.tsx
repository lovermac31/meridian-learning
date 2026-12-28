import { STORY_PICTURES, STORY_PICTURE_WIDTH } from '../../lib/storyPictures';

/** A small brass compass star: the ornament of a cover that has no number or no printed title. */
function Star() {
  return (
    <svg className="book-cover-star" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1l1.11 8.32 2.85-1.28-1.28 2.85L23 12l-8.32 1.11 1.28 2.85-2.85-1.28L12 23l-1.11-8.32-2.85 1.28 1.28-2.85L1 12l8.32-1.11-1.28-2.85 2.85 1.28z" />
    </svg>
  );
}

/**
 * One book, drawn: a cloth cover in the colour of its level, with a brass-lined arch. The arch shows the story's picture
 * where one is public (src/lib/storyPictures.ts), and the book's number (or a star) where none is. The title is real text.
 * `untitled` leaves the title out, for a place where it stands as a heading beside the book: a title is said once.
 * Styles: src/styles/book-cover.css. The cover fills the width it is given and is always 3:4.
 */
export function BookCover({ title, level, number, untitled = false }: { title: string; level: number | string; number?: number; untitled?: boolean }) {
  const picture = STORY_PICTURES[title];
  return (
    <span className={untitled ? 'book-cover is-untitled' : 'book-cover'} data-level={level}>
      {picture ? (
        <span className="book-cover-arch">
          <img src={`/images/stories/${picture.id}-${STORY_PICTURE_WIDTH}.webp`} alt="" width={STORY_PICTURE_WIDTH} height={picture.height} loading="lazy" decoding="async" style={picture.focus ? { objectPosition: picture.focus } : undefined} />
        </span>
      ) : <span className="book-cover-arch is-plain" aria-hidden="true">{number ?? <Star />}</span>}
      {picture && number ? <span className="book-cover-number" aria-hidden="true">{number}</span> : null}
      {untitled ? <span className="book-cover-foot"><Star /></span> : <span className="book-cover-title" lang="en">{title}</span>}
    </span>
  );
}

/**
 * A set of books on its piece of shelf, drawn: one book faces you, the others stand beside it with their spines out, one
 * numbered spine for every other book of the set. So the picture counts what the words beside it count. It is the picture
 * of a card whose heading and text say the rest, so a screen reader passes over it. Styles: src/styles/book-cover.css.
 */
export function BookSet({ level, count, front }: { level: number | string; count: number; front: { title: string; number: number } }) {
  const others = Array.from({ length: count }, (_, index) => index + 1).filter((number) => number !== front.number);
  return (
    <div className="book-stand is-card book-set" aria-hidden="true">
      <BookCover title={front.title} level={level} number={front.number} />
      {others.map((number) => <span key={number} className="book-spine" data-level={level}>{number}</span>)}
    </div>
  );
}
