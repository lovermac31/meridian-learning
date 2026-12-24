import { useEffect, useState } from 'react';
import { readOrderToken } from '../lib/orderDownload';
import { OrderDownload } from './OrderDownload';

// Opened from the receipt email. Unlisted, noindex, English only, no site header or footer: the files are the one thing here.
export function MyOrderPage() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  useEffect(() => setToken(readOrderToken(window)), []);
  return (
    <main id="main-content" tabIndex={-1} lang="en" className="min-h-screen bg-sb-cream px-4 py-10 text-sb-ink" data-my-order>
      <div className="mx-auto max-w-3xl rounded-2xl border border-sb-border bg-white p-6 sm:p-10">
        <a href="/" aria-label="Jurassic English home" className="inline-block rounded-xl bg-sb-forest p-3"><img src="/jurassic-english-logo-200.png" alt="Jurassic English" width={88} className="h-auto w-22" /></a>
        <h1 className="mt-6 text-3xl font-bold text-sb-forest">Your order</h1>
        {token === undefined ? null : token ? <OrderDownload proof={{ token }} />
          : <p className="mt-5 font-semibold" data-order-status="no_link">Open this page with the download button in your receipt email.</p>}
        <p className="mt-8 border-t border-sb-border pt-5 text-sm">Need help? Email <a className="underline" href="mailto:info@jurassicenglish.com">info@jurassicenglish.com</a> and quote your order code.</p>
      </div>
    </main>
  );
}
