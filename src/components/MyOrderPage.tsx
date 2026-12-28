import { useEffect, useState, type FormEvent } from 'react';
import { readOrderToken, sendCode, type OrderProof } from '../lib/orderDownload';
import { DownloadAccess, OrderDownload } from './OrderDownload';

const FIELD = 'mt-1 w-full rounded-xl border border-sb-field bg-white px-4 py-3 font-normal';

/** For a buyer who has lost the email: order code plus purchase email. The code still goes to the purchase email only. */
function FindOrder() {
  const [proof, setProof] = useState<OrderProof | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = { code: String(form.get('code') ?? '').trim().toUpperCase(), email: String(form.get('email') ?? '').trim() };
    if (!/^[A-Z0-9]{2,6}-[A-Z0-9]{6}$/.test(next.code)) { setMessage('Check the order code. It looks like PR1B-ABC123.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) { setMessage('Check the email address.'); return; }
    setBusy(true); setMessage('');
    const sent = await sendCode(next);
    setBusy(false);
    if (sent === 'sent') setProof(next);
    else setMessage(sent === 'limited' ? 'Too many tries. Please wait ten minutes and try again.' : 'We could not send the code just now. Please try again in a minute.');
  };
  if (proof) return <DownloadAccess proof={proof} />;
  return (
    <form className="mt-4 max-w-md space-y-4" onSubmit={event => void submit(event)} noValidate data-find-order>
      <label htmlFor="order-code" className="block font-semibold">Order code<input id="order-code" name="code" autoComplete="off" autoCapitalize="characters" maxLength={13} className={FIELD} /></label>
      <label htmlFor="order-email" className="block font-semibold">Email address you gave with the order<input id="order-email" name="email" type="email" autoComplete="email" maxLength={254} className={FIELD} /></label>
      <button type="submit" className="insights-button-primary" disabled={busy} aria-busy={busy}>{busy ? 'Sending…' : 'Send my code'}</button>
      <p role="alert" className="min-h-6 font-semibold text-red-700">{message}</p>
    </form>
  );
}

// Opened from the receipt email. Unlisted, noindex, English only, no site header or footer: the files are the one thing here.
export function MyOrderPage() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  useEffect(() => setToken(readOrderToken(window)), []);
  return (
    <main id="main-content" tabIndex={-1} lang="en" className="min-h-screen bg-sb-cream px-4 py-10 text-sb-ink" data-my-order>
      <div className="mx-auto max-w-3xl rounded-2xl border border-sb-border bg-white p-5 sm:p-10">
        <a href="/" aria-label="Jurassic Learning home" className="inline-block rounded-xl bg-sb-forest p-3"><img src="/jurassic-english-logo-200.png" alt="Jurassic Learning" width={88} height={78} className="h-auto w-22" /></a>
        <h1 className="mt-6 text-3xl font-bold text-sb-forest">Your order</h1>
        {token === undefined ? null : token ? <>
          <OrderDownload proof={{ token }} />
          <details className="mt-6"><summary className="cursor-pointer font-semibold underline">Use my order code and email address instead</summary><FindOrder /></details>
        </> : <><p className="mt-4" data-order-status="no_link">Enter your order code and email address. The order code is the payment code you used to pay, for example PR1B-ABC123. It is also in your receipt email.</p><FindOrder /></>}
        <p className="mt-8 border-t border-sb-border pt-5 text-sm">Need help? Email <a className="underline" href="mailto:info@jurassiclearning.com">info@jurassiclearning.com</a> and quote your order code.</p>
      </div>
    </main>
  );
}
