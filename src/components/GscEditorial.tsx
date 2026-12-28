import entries from '../content/gscEditorial.json';
import { getCurrentPathname } from '../lib/ssrLocation';
import { glue } from '../i18n/glue';
/**
 * The last notes of a page, matched by its address. They stand above the closing, on the page's own left edge: the title
 * under the closing's picture column, the words above its text. A page with its own reading column passes `className`.
 */
export function GscEditorial({ className }: { className?: string }) {
  const pathname = getCurrentPathname();
  const entry = (entries as Record<string, { title: string; paragraphs: string[] }>)[pathname];
  if (!entry) return null;
  return <section data-gsc-editorial className={`${className ?? 'border-t border-sb-border'} text-sb-ink`}>
    {(/thinking-cycle\//.test(pathname)) ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Article', headline: entry.title,
      articleBody: entry.paragraphs.join('\n\n'), inLanguage: pathname.startsWith('/vi/') ? 'vi' : 'en',
      mainEntityOfPage: `https://jurassiclearning.com${pathname}`,
      author: { '@type': 'Organization', name: 'Jurassic Learning' },
    }).replace(/</g, '\\u003c') }} /> : null}
    <div className={className ? undefined : 'mx-auto grid max-w-7xl gap-x-10 px-6 py-14 md:grid-cols-[17rem_minmax(0,1fr)] md:py-20 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-x-16'}>
      <h2 className="mb-4 text-2xl font-semibold text-sb-forest">{glue(entry.title)}</h2>
      <div className="max-w-[68ch] space-y-4">
        {entry.paragraphs.map(paragraph => <p key={paragraph} className="leading-relaxed">{paragraph}</p>)}
      </div>
    </div>
  </section>;
}
