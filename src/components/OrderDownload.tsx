import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { checkCode, fetchOrder, fileAddress, openFiles, readGrant, saveGrant, sendCode, type OpenFiles, type OrderProof, type OrderResult } from '../lib/orderDownload';

const RETRIES_MS = [3_000, 6_000, 12_000, 20_000];
const until = (iso: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));
const HELP = 'or email info@jurassiclearning.com and quote your order code.';
const TOO_MANY = 'Too many codes or tries. Please wait an hour and try again,';

/**
 * One-time code, then the files. The code goes to the purchase email only. With an email proof (typed by the visitor) the page
 * never says whether the order exists. English only until a native reader has approved Vietnamese wording.
 */
export function DownloadAccess({ proof, ended = false }: { proof: OrderProof; ended?: boolean }) {
  const typed = 'email' in proof;
  const identity = JSON.stringify(proof);
  const [grant, setGrant] = useState<string | null>(null);
  const [open, setOpen] = useState<OpenFiles | null>(null);
  const [stage, setStage] = useState<'checking' | 'ask' | 'enter'>('checking');
  const [over, setOver] = useState(ended);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const show = useCallback(async (pass: string) => {
    const files = await openFiles(pass);
    if (typeof files === 'object') { setGrant(pass); setOpen(files); setMessage(''); return true; }
    setOpen(null); setStage('ask');
    if (files === 'ended') setOver(true); else setMessage(`We could not load your files just now. Please try again, ${HELP}`);
    return false;
  }, []);

  useEffect(() => {
    const saved = typed ? null : readGrant(window.sessionStorage, identity);
    if (saved) void show(saved); else setStage(typed ? 'enter' : 'ask');
  }, [identity, typed, show]);
  useEffect(() => { if (stage === 'enter' && !open) input.current?.focus(); }, [stage, open]);

  const send = async () => {
    setBusy(true); setMessage('');
    const sent = await sendCode(proof);
    setBusy(false);
    if (sent === 'sent') { setStage('enter'); if (stage === 'enter') setMessage('We have sent a new code. Use the newest one.'); }
    else setMessage(sent === 'limited' ? 'Please wait a minute before you ask for another code. After several codes, wait an hour.' : `We could not send the code just now. Please try again, ${HELP}`);
  };
  const enter = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const otp = (input.current?.value ?? '').replace(/\D/g, '');
    if (otp.length !== 6) { setMessage('Enter the six numbers from the email.'); return; }
    setBusy(true); setMessage('');
    const checked = await checkCode(proof, otp);
    if (typeof checked === 'object') {
      if (!typed) saveGrant(window.sessionStorage, identity, checked.grant);
      setOver(false);
      await show(checked.grant);
    } else {
      setMessage(checked === 'wrong' ? 'That code did not work. Check the newest email, or ask for a new code.'
        : checked === 'expired' ? 'That code has ended. Ask for a new one.'
        : checked === 'locked' ? 'Too many wrong tries with this code. Ask for a new one.'
        : checked === 'limited' ? `${TOO_MANY} ${HELP}` : `We could not check the code just now. Please try again, ${HELP}`);
    }
    setBusy(false);
  };
  const download = async (index: number) => {
    if (!grant) return;
    setBusy(true); setMessage('');
    const address = await fileAddress(grant, index);
    setBusy(false);
    if (typeof address === 'object') { window.location.assign(address.url); setMessage('Your download is starting. It can take a few seconds.'); return; }
    if (address === 'ended') { setOpen(null); setOver(true); setStage('ask'); return; }
    setMessage(address === 'limited' ? `Too many downloads today. Please try again tomorrow, ${HELP}` : `We could not open that file. Please try again, ${HELP}`);
  };

  const note = <p role="status" className="mt-3 min-h-6 font-semibold" data-order-message>{message}</p>;
  if (open) return (
    <div className="mt-4" data-order-files>
      <p>{open.order.title}. Order <strong className="whitespace-nowrap">{open.order.code}</strong></p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {open.files.map((label, index) => (
          <li key={label} className="flex"><button type="button" className="insights-button-primary w-full text-center" disabled={busy} onClick={() => void download(index)} data-order-file>Download: {label}</button></li>
        ))}
      </ul>
      {note}
      <p className="mt-2 text-sm" data-order-until>Open until {until(open.until)} (Vietnam time). Save the files to your device. After that, you can ask for access again on this page.</p>
      <p className="mt-2 text-sm">Your email address and order code are printed on every page. Please do not share or resell your copy.</p>
    </div>
  );
  if (stage === 'checking') return <p role="status" className="mt-4 font-semibold">Getting your files ready…</p>;
  return (
    <div className="mt-4" data-order-code-step={stage}>
      {over ? <p className="font-semibold" data-order-ended>Your 24 hours have ended. Ask for a new code to open your files for another 24 hours.</p> : null}
      {stage === 'ask' ? <>
        <p className={over ? 'mt-2' : ''}>To protect your order, we send a six-number code to the email address you gave with it.</p>
        <button type="button" className="insights-button-primary mt-4" disabled={busy} aria-busy={busy} onClick={() => void send()} data-order-send-code>{busy ? 'Sending…' : 'Send my code'}</button>
      </> : <form onSubmit={event => void enter(event)} noValidate>
        <p>{typed ? 'If the order code and email address match a paid order, a six-number code is on its way to that address.' : 'We have sent a six-number code to your purchase email.'} It works for 10 minutes. If you cannot see it, check your spam folder.</p>
        <label htmlFor="order-otp" className="mt-4 block font-semibold">Your code</label>
        <input ref={input} id="order-otp" name="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={9} className="mt-1 w-44 rounded-xl border border-sb-border bg-white px-4 py-3 text-2xl tracking-widest" data-order-otp />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="submit" className="insights-button-primary" disabled={busy} aria-busy={busy} data-order-check-code>Open my files</button>
          <button type="button" className="insights-button-secondary" disabled={busy} onClick={() => void send()} data-order-resend>Send a new code</button>
        </div>
      </form>}
      {note}
    </div>
  );
}

/**
 * The paid buyer's order: waits for the payment, then the code step, the files and the receipt. `quiet`: on the checkout, show
 * nothing when delivery is unavailable, because the page's own next step covers that case.
 */
export function OrderDownload({ proof, refresh, quiet = false, onReady }: { proof: OrderProof; refresh?: unknown; quiet?: boolean; onReady?: () => void }) {
  const [result, setResult] = useState<OrderResult | null>(null);
  const ready = useRef(onReady);
  ready.current = onReady;
  const identity = JSON.stringify(proof);

  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const attempt = async (n: number) => {
      const next = await fetchOrder(JSON.parse(identity) as OrderProof);
      if (!live) return;
      const again = (next.status === 'waiting' || next.status === 'unavailable') && n < RETRIES_MS.length;
      // A failed refresh never takes away what is already on the page.
      setResult(current => current?.status === 'ready' && next.status !== 'ready' ? current : again && next.status === 'unavailable' ? current : next);
      if (next.status === 'ready') ready.current?.();
      if (again) timer = setTimeout(() => void attempt(n + 1), RETRIES_MS[n]);
    };
    void attempt(0);
    return () => { live = false; clearTimeout(timer); };
  }, [identity, refresh]);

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
    const message = !result ? 'Getting your order ready…'
      : result.status === 'waiting' ? 'We are waiting for the bank to confirm your payment. This page updates by itself for a short time; you can also reload it.'
      : result.status === 'not_found' ? 'This link is not valid. You can open your order with your order code and email address below.'
      : `We could not load your order just now. Please reload the page, ${HELP}`;
    return <p lang="en" role="status" className="mt-5 font-semibold" data-order-status={result?.status ?? 'loading'}>{message}</p>;
  }
  return (
    <section lang="en" className="mt-6 rounded-2xl border-2 border-sb-forest bg-sb-cream p-5 sm:p-6" aria-labelledby="order-download-heading" data-order-download data-order-email={result.email}>
      <h2 id="order-download-heading" className="text-2xl font-bold text-sb-forest">Payment received</h2>
      {result.email === 'needed'
        ? <p className="mt-2">{quiet ? 'Fill in your details below. Your files open with a code we send to that email address.' : `We still need your email address to send your files. Open the page where you paid, ${HELP}`}</p>
        : <DownloadAccess key={identity} proof={proof} ended={result.accessEnded} />}
      <p className="mt-4"><button type="button" className="insights-button-secondary" onClick={saveReceipt} data-order-receipt>Save receipt</button></p>
      {result.email === 'needed' ? null : <p className="mt-3 text-sm">{result.email === 'sent' ? 'We have also emailed your receipt and a link to this page.' : 'Your receipt email is on its way.'}</p>}
    </section>
  );
}
