import { glue } from '../i18n/glue';

/**
 * The parts of a long page, listed right under its opening, so a reader reaches any part in one tap.
 * Labels are the page's own section labels: nothing here is new copy except the title.
 */
export function PageContents({ items, locale = 'en' }: { items: ReadonlyArray<readonly [id: string, label: string]>; locale?: 'en' | 'vi' }) {
  const title = locale === 'vi' ? 'Trong trang này' : 'On this page';
  return (
    <nav aria-label={title} className="atlas-contents" data-page-contents>
      <div className="mx-auto max-w-7xl px-6">
        <p>{title}</p>
        <ol>
          {items.map(([id, label]) => (
            <li key={id}><a href={`#${id}`}>{glue(label)}</a></li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
