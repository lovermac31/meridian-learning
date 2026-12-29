import type { Locale } from '../i18n/locales';
import { glue } from '../i18n/glue';
import { orderSummary } from '../lib/orderSummary';
import { checkoutZaloHref } from '../lib/productsSource';
import { useFirstTouch, withFirstTouch } from '../lib/utmFirstTouch';

// Shown on every product checkout before the payment code button. One-to-one lessons also ask the buyer to agree a time first.
export function OrderSummary({ productId, locale, accepted, delivered = false }: { productId: string; locale: Locale; accepted: boolean; delivered?: boolean }) {
  const firstTouch = useFirstTouch();
  const summary = orderSummary(productId, locale);
  if (!summary) return null;
  const { t, rows, needsTime, termsHref } = summary;
  return (
    <section className="ielts-tool-card" aria-labelledby="order-summary-heading" data-order-summary={productId}>
      <h2 id="order-summary-heading">{glue(t.heading)}</h2>
      {accepted ? null : <p className="mt-1">{t.intro}</p>}
      {needsTime ? (
        <div className="mt-3 px-4 py-3" data-agree-time-first>
          <h3>{t.timeHeading}</h3>
          <p className="mt-1">{t.time}</p>
          <p><a rel="nofollow" className="inline-flex min-h-11 items-center font-semibold underline" href={withFirstTouch(checkoutZaloHref(productId, 'checkout', 'agree-time'), firstTouch)}>{t.timeCta}</a></p>
        </div>
      ) : null}
      <dl>
        {/* Once the files are on the page, "within 24 hours" is no longer true for this order. */}
        {rows.filter((row) => !(delivered && row.key === 'delivery')).map((row) => (
          <div key={row.key} data-order-summary-row={row.key}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <p><a className="inline-flex min-h-11 items-center underline" href={termsHref} target="_blank" rel="noopener">{glue(t.terms)}</a></p>
      {accepted ? null : <p className="font-semibold" data-order-summary-accept>{t.accept}</p>}
    </section>
  );
}
