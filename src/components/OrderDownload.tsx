import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { fetchOrder, LINKS_FRESH_MS, type OrderProof, type OrderResult } from '../lib/orderDownload';

const RETRIES_MS = [3_000, 6_000, 12_000, 20_000];

/**
 * The paid buyer's files and receipt. English only until a native reader has approved Vietnamese wording, so it carries its own
 * lang. `quiet`: on the checkout, show nothing when delivery is unavailable, because the page's own next step covers that case.
 */
export function OrderDownload({ proof, refresh, quiet = false, onReady }: { proof: OrderProof; refresh?: unknown; quiet?: boolean; onReady?: () => void }) {
  const [result, setResult] = useState<OrderResult | null>(null);
  const [failed, setFailed] = useState(false);
  const loadedAt = useRef(0);
  const ready = useRef(onReady);
  ready.current = onReady;
  const identity = JSON.stringify(proof);

  const load = useCallback(async () => {
    const next = await fetchOrder(JSON.parse(identity) as OrderProof);
    if (next.status === 'ready') loadedAt.current = Date.now();
    return next;
  }, [identity]);

  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const attempt = async (n: number) => {
      const next = await load();
      if (!live) return;
      const again = (next.status === 'waiting' || next.status === 'unavailable') && n < RETRIES_MS.length;
      // A failed refresh never takes away files that are already on the page.
      setResult(current => current?.status === 'ready' && next.status !== 'ready' ? current : again && next.status === 'unavailable' ? current : next);
      if (next.status === 'ready') ready.current?.();
      if (again) timer = setTimeout(() => void attempt(n + 1), RETRIES_MS[n]);
    };
    void attempt(0);
    return () => { live = false; clearTimeout(timer); };
  }, [load, refresh]);

  const openFile = async (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    setFailed(false);
    if (Date.now() - loadedAt.current < LINKS_FRESH_MS) return;
    event.preventDefault();
    const next = await load();
    if (next.status !== 'ready') { setFailed(true); return; }
    setResult(next);
    window.location.assign(next.files[index]!.url);
  };
  const saveReceipt = () => {
    if (result?.status !== 'ready') return;
    const url = URL.createObjectURL(new Blob([result.receipt], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `Jurassic-English-receipt-${result.order.code}.html`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  if (result?.status !== 'ready') {
    if (quiet && result && result.status !== 'waiting') return null;
    const message = !result ? 'Getting your files ready…'
      : result.status === 'waiting' ? 'We are waiting for the bank to confirm your payment. This page updates by itself for a short time; you can also reload it.'
      : result.status === 'not_found' ? 'This link is not valid any more. Open the newest link in your receipt email, or contact us and quote your order code.'
      : 'We could not load your files just now. Please reload the page, or contact us and quote your order code.';
    return <p lang="en" role="status" className="mt-5 font-semibold" data-order-status={result?.status ?? 'loading'}>{message}</p>;
  }
  return (
    <section lang="en" className="mt-6 rounded-2xl border-2 border-sb-forest bg-sb-cream p-5 sm:p-6" aria-labelledby="order-download-heading" data-order-download>
      <h3 id="order-download-heading" className="text-2xl font-bold text-sb-forest">Your files are ready</h3>
      <p className="mt-1 text-sb-ink">{result.order.title}. Order code <strong className="whitespace-nowrap">{result.order.code}</strong></p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {result.files.map((file, index) => (
          <li key={file.label} className="flex"><a className="insights-button-primary w-full text-center" href={file.url} rel="noreferrer" onClick={event => void openFile(event, index)} data-order-file>Download: {file.label}</a></li>
        ))}
      </ul>
      {failed ? <p role="alert" className="mt-3 font-semibold text-red-700">We could not open that file. Please try again.</p> : null}
      <p className="mt-4"><button type="button" className="insights-button-secondary" onClick={saveReceipt} data-order-receipt>Download receipt</button></p>
      <p className="mt-4 text-sm" role="status" data-order-email={result.email}>
        {result.email === 'sent' ? 'We have also emailed your receipt and a private download link. If you cannot see it, check your spam folder.'
          : result.email === 'pending' ? 'Your receipt email is on its way. Save your files now, so you have them in any case.'
          : quiet ? 'Save your files now. To get your receipt and a private download link by email, fill in your details below.'
          : 'Save your files now, so you have them in any case.'}
      </p>
    </section>
  );
}
