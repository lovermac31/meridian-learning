import type { Locale } from '../i18n/locales';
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
    <section className="ielts-tool-card rounded-2xl bg-white p-6 shadow-sm" aria-labelledby="order-summary-heading" data-order-summary={productId}>
      <h2 id="order-summary-heading" className="text-2xl font-bold">{t.heading}</h2>
      {accepted ? null : <p className="mt-2">{t.intro}</p>}
      {needsTime ? (
        <div className="mt-4 rounded-lg border-2 border-[#13294B] bg-[#FBF6EA] px-4 py-3 text-[#13294B]" data-agree-time-first>
          <h3 className="text-lg font-bold">{t.timeHeading}</h3>
          <p className="mt-1">{t.time}</p>
          <p className="mt-2"><a rel="nofollow" className="inline-flex min-h-11 items-center font-semibold underline" href={withFirstTouch(checkoutZaloHref(productId, 'checkout', 'agree-time'), firstTouch)}>{t.timeCta}</a></p>
        </div>
      ) : null}
      <dl className="mt-4 space-y-3">
        {/* Once the files are on the page, "within 24 hours" is no longer true for this order. */}
        {rows.filter((row) => !(delivered && row.key === 'delivery')).map((row) => (
          <div key={row.key} data-order-summary-row={row.key}>
            <dt className="font-semibold">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3"><a className="inline-flex min-h-11 items-center underline" href={termsHref} target="_blank" rel="noopener">{t.terms}</a></p>
      {accepted ? null : <p className="mt-2 font-semibold" data-order-summary-accept>{t.accept}</p>}
    </section>
  );
}
