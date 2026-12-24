import { useCallback, useEffect, useState, type FormEvent } from 'react';

const SESSION_KEY = 'je_internal_portal_operator_key';
type Event = { at: string; kind: string; file: number | null; outcome: string };
type Order = { code: string; product: string; amount: number; paid_at: string; has_email: boolean; receipt_state: string; receipt_sent_at: string | null; access_until: string | null; events: Event[] };
type Product = { id: string; title: string; files: string[] };

const time = (iso: string | null) => iso ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date(iso)) : '';
const KINDS: Record<string, string> = { receipt: 'Receipt email', code_request: 'Access request', code_email: 'Code email', code_check: 'Code check', file: 'File' };
const OUTCOMES: Record<string, string> = { completed: 'sent in full', started: 'started', wrong_email: 'wrong email address', failed: 'failed', sent: 'sent' };

/** The owner's record of paid digital orders. Order codes only: no buyer name or email reaches this page. */
export function InternalDigitalOrdersPage() {
  const [key, setKey] = useState(() => typeof window === 'undefined' ? '' : sessionStorage.getItem(SESSION_KEY) || '');
  const [data, setData] = useState<{ orders: Order[]; products: Product[] } | null>(null);
  const [message, setMessage] = useState('');
  const load = useCallback(async () => {
    if (!key) return;
    setMessage('Loading…');
    try {
      const response = await fetch('/api/internal/digital-orders', { headers: { Authorization: `Bearer ${key}` }, cache: 'no-store' });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok) throw new Error(body.error || `Request failed with status ${response.status}`);
      setData(body); setMessage('');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load the orders.'); }
  }, [key]);
  useEffect(() => { void load(); }, [load]);
  const signIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = String(new FormData(event.currentTarget).get('key') ?? '').trim();
    sessionStorage.setItem(SESSION_KEY, next);
    setKey(next);
  };
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900" data-digital-orders>
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">Digital orders</h1>
        <p className="mt-1 text-sm text-slate-600">Paid orders, newest first. Times are Vietnam time. “Sent in full” means our server sent the whole file.</p>
        {!data ? <form className="mt-5 flex flex-wrap items-end gap-3" onSubmit={signIn}>
          <label className="font-semibold">Operator key<input name="key" type="password" autoComplete="off" className="mt-1 block w-72 max-w-full rounded border border-slate-300 bg-white px-3 py-2" /></label>
          <button className="rounded bg-slate-900 px-4 py-2 font-semibold text-white">Open</button>
        </form> : <button type="button" className="mt-4 rounded border border-slate-400 px-3 py-2" onClick={() => void load()}>Refresh</button>}
        <p role="status" className="mt-3 font-semibold">{message}</p>
        {data && data.orders.length === 0 ? <p className="mt-4">No paid digital orders yet.</p> : null}
        {data?.orders.map(order => {
          const product = data.products.find(p => p.id === order.product);
          const complete = new Set(order.events.filter(e => e.kind === 'file' && e.outcome === 'completed').map(e => e.file));
          const state = order.receipt_state !== 'sent' ? 'RECEIPT NOT SENT' : complete.size === 0 ? 'NOT DOWNLOADED' : `${complete.size} of ${product?.files.length ?? '?'} files downloaded`;
          return (
            <section key={order.code} className="mt-4 rounded-xl border border-slate-300 bg-white p-4" data-digital-order={order.code}>
              <h2 className="font-bold">{order.code} <span className={`ml-2 rounded px-2 py-1 text-sm ${complete.size ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'}`} data-order-state>{state}</span></h2>
              <p className="mt-2 text-sm">{product?.title ?? order.product}, {new Intl.NumberFormat('en-US').format(order.amount)}₫. Paid {time(order.paid_at)}. {order.receipt_sent_at ? `Receipt sent ${time(order.receipt_sent_at)}.` : order.has_email ? '' : 'The buyer has given no email address yet.'} {order.access_until ? `Access until ${time(order.access_until)}.` : ''}</p>
              <details className="mt-2"><summary className="cursor-pointer text-sm font-semibold">{order.events.length} records</summary>
                <ul className="mt-2 space-y-1 text-sm">{order.events.map((e, i) => <li key={i}>{time(e.at)}: {KINDS[e.kind] ?? e.kind}{e.file === null ? '' : ` “${product?.files[e.file] ?? e.file}”`}, {OUTCOMES[e.outcome] ?? e.outcome.replace(/_/g, ' ')}</li>)}</ul>
              </details>
            </section>
          );
        })}
      </div>
    </main>
  );
}
