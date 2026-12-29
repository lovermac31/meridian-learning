import { GscEditorial } from './GscEditorial';
import { isLegalPath, type ContentBlock } from '../lib/legalContent';
import { glue } from '../i18n/glue';
import { resolveLocalizedRoute, getCurrentLocale } from '../i18n/routing';
import { getLegalPageChrome, getLocalizedLegalDocument } from '../i18n/content/legal';
import { LinkifyWorldWise } from './WorldWiseLink';
import { getCurrentPathname } from '../lib/ssrLocation';

export { isLegalPath };

const BlockRenderer = ({ block, label }: { block: ContentBlock; label: string }) => {
  switch (block.type) {
    case 'paragraph':
      return (
        <p className="max-w-[68ch] text-base leading-[1.75] text-sb-slate mb-4 last:mb-0">
          {block.text}
        </p>
      );

    case 'list':
      return (
        <ul className="mb-4 last:mb-0 space-y-2 pl-5">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="max-w-[66ch] text-base leading-[1.7] text-sb-slate list-disc marker:text-jurassic-accent/60"
            >
              {item}
            </li>
          ))}
        </ul>
      );

    case 'table':
      return (
        // Focusable, labelled scroll region so keyboard users can scroll the
        // wide table on narrow screens (axe scrollable-region-focusable).
        <div
          role="region"
          aria-label={label}
          tabIndex={0}
          className="mb-4 last:mb-0 rounded-lg overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-jurassic-soft/50">
          {/* Two columns fit a phone; only wider tables need the sideways scroll. */}
          <table className={`text-sm border-collapse w-full ${block.headers.length > 2 ? 'min-w-[700px]' : 'wrap-break-word'}`}>
            <thead>
              <tr className="bg-jurassic-dark text-white">
                {block.headers.map((h, i) => (
                  <th
                    key={i}
                    className="px-4 py-3 text-left text-sm font-bold"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr
                  key={ri}
                  className={
                    ri % 2 === 0
                      ? 'bg-jurassic-soft/15'
                      : 'bg-white'
                  }
                >
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-4 py-3 text-sb-slate border-b border-jurassic-soft/30 ${ci === 0 ? 'font-semibold text-jurassic-dark' : ''}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'subsection':
      return (
        <div className="mb-5 last:mb-0">
          <h4 className="text-base font-bold text-jurassic-dark mb-3">
            {glue(block.heading)}
          </h4>
          {block.blocks.map((b, i) => (
            <BlockRenderer key={i} block={b} label={block.heading} />
          ))}
        </div>
      );

    default:
      return null;
  }
};

export const LegalPage = () => {
  const locale = getCurrentLocale();
  const currentPathname = getCurrentPathname();
  const localizedRoute = resolveLocalizedRoute(currentPathname);
  const pathname = localizedRoute.isLocalizable ? localizedRoute.pathname : currentPathname;
  const doc = getLocalizedLegalDocument(pathname, locale);
  const chrome = getLegalPageChrome(locale);

  if (!doc) return null;

  return (
    <div className="min-h-screen bg-sb-cream pt-28 pb-20">
      <main className="max-w-3xl mx-auto px-6">
        {/* Header */}
        <span className="atlas-eyebrow mb-4">{chrome.eyebrow}</span>
        <h1 className="text-3xl md:text-4xl font-bold text-sb-forest tracking-tight mb-3">
          {glue(doc.title)}
        </h1>
        <p className="text-sm text-sb-slate mb-8">
          {chrome.effectiveDate}: {doc.effectiveDate} · {chrome.lastUpdated}: {doc.lastUpdated}
        </p>

        {/* Callout */}
        <div className="rounded-2xl border border-jurassic-soft/60 bg-jurassic-soft/10 p-6 md:p-8 mb-10">
          <p className="text-sm font-bold text-sb-amber-deep mb-3">
            {doc.callout.label}
          </p>
          <p className="max-w-[68ch] text-base text-sb-slate leading-relaxed">
            {doc.callout.body}
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-8">
          {doc.sections.map((section) => (
            <section key={section.number}>
              <h2 className="text-lg md:text-xl font-bold text-sb-forest mb-4 pb-2 border-b border-jurassic-soft/40">
                {section.number}. {glue(section.heading)}
              </h2>
              <div>
                {section.blocks.map((block, i) => (
                  <BlockRenderer key={i} block={block} label={section.heading} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {pathname === '/legal/privacy' && (
          <p className="mt-8 text-sm">
            <a className="font-semibold text-sb-forest underline underline-offset-4" href={`mailto:info@jurassiclearning.com?subject=${encodeURIComponent(locale === 'vi' ? 'Yêu cầu xóa dữ liệu cá nhân' : 'Personal data deletion request')}`}>
              {locale === 'vi' ? 'Yêu cầu xóa dữ liệu của tôi qua email' : 'Request deletion of my personal data by email'}
            </a>
          </p>
        )}

        <GscEditorial className="mt-12 border-t border-sb-border pt-10 [&_h2]:text-xl" />

        {/* Contact block */}
        {doc.contact.length > 0 && (
          <div className="mt-10 rounded-xl bg-jurassic-dark p-6 md:p-8">
            <div className="space-y-2">
              {doc.contact.map((item, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="text-sm font-bold text-white/80 sm:w-40 shrink-0">
                    {glue(item.label)}
                  </span>
                  <span className="text-sm text-white/85">
                    {item.value.includes('@') ? (
                      <a
                        href={`mailto:${item.value}`}
                        className="text-jurassic-accent hover:underline"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <LinkifyWorldWise text={item.value} />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer copyright */}
        <p className="mt-8 text-sm text-sb-slate">
          <LinkifyWorldWise text={chrome.copyright} />
        </p>
    </main>
    </div>
  );
};
