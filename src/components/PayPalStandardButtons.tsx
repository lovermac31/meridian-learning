import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../i18n/locales';

const TEXT: Record<Locale, { paid: string; failed: string }> = {
  en: { paid: 'Payment received. Please fill in the contact form so we can book your time. PayPal reference:', failed: 'The payment did not finish. Check your PayPal account before trying again.' },
  vi: { paid: 'Đã nhận thanh toán. Vui lòng điền form liên hệ để chúng tôi xếp lịch. Mã PayPal:', failed: 'Thanh toán chưa hoàn tất. Vui lòng kiểm tra tài khoản PayPal trước khi thử lại.' },
};

const call = async (body: object) => {
  const r = await fetch('/api/paypal-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('paypal');
  return r.json();
};

/** PayPal's buttons when the server has keys; otherwise the existing PayPal link (children) stays. */
export function PayPalStandardButtons({ locale, children }: { locale: Locale; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => {
    let live = true;
    (async () => {
      const r = await fetch('/api/paypal-checkout');
      if (!r.ok) return;
      const { clientId } = await r.json();
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&components=buttons`;
      script.onload = async () => {
        if (!live || !box.current) return;
        await (window as any).paypal.Buttons({
          createOrder: async () => (await call({ action: 'create' })).id,
          onApprove: async (data: { orderID: string }) => {
            const result = await call({ action: 'capture', orderID: data.orderID });
            setNote(result.paid ? `${TEXT[locale].paid} ${result.reference}` : TEXT[locale].failed);
          },
          onError: () => setNote(TEXT[locale].failed),
        }).render(box.current);
        setReady(true);
      };
      document.body.appendChild(script);
    })().catch(() => {});
    return () => { live = false; };
  }, [locale]);
  return (
    <>
      {ready ? null : children}
      <div ref={box} className="mt-3 max-w-xs" />
      {note ? <p role="status" className="mt-2 text-sm font-semibold">{note}</p> : null}
    </>
  );
}
