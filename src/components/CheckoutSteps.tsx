import type { Locale } from '../i18n/locales';

/** The three things a buyer does at a VietQR checkout, in page order. Step 3 quotes the real button label, so the two cannot drift. */
export function CheckoutSteps({ locale, current, paidLabel }: { locale: Locale; current: 1 | 2 | 3; paidLabel: string }) {
  const steps = locale === 'vi'
    ? ['Lấy mã thanh toán', 'Quét mã QR bằng ứng dụng ngân hàng', `Bấm “${paidLabel}”`]
    : ['Get your payment code', 'Scan the QR in your banking app', `Press “${paidLabel}”`];
  return (
    <ol className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-3" aria-label={locale === 'vi' ? 'Ba bước thanh toán' : 'Three steps to pay'} data-checkout-steps={current}>
      {steps.map((label, index) => {
        const active = index + 1 === current;
        return (
          <li key={label} aria-current={active ? 'step' : undefined} className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-sm text-[#13294B] ${active ? 'border-[#13294B] bg-[#FBF6EA] font-bold' : 'border-[#13294B]/25'}`}>
            <span className="shrink-0 font-extrabold">{index + 1}.</span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
