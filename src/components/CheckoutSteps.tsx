import type { Locale } from '../i18n/locales';

/** The three things a buyer does at a VietQR checkout, in page order. Step 3 quotes the real button label, so the two cannot drift. */
export function CheckoutSteps({ locale, current, paidLabel }: { locale: Locale; current: 1 | 2 | 3; paidLabel: string }) {
  const steps = locale === 'vi'
    ? ['Lấy mã thanh toán', 'Quét mã QR bằng ứng dụng ngân hàng', `Bấm “${paidLabel}”`]
    : ['Get your payment code', 'Scan the QR in your banking app', `Press “${paidLabel}”`];
  return (
    <ol className="cp-steps" aria-label={locale === 'vi' ? 'Ba bước thanh toán' : 'Three steps to pay'} data-checkout-steps={current}>
      {steps.map((label, index) => {
        const active = index + 1 === current;
        return (
          <li key={label} aria-current={active ? 'step' : undefined}>
            <span>{index + 1}.</span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
