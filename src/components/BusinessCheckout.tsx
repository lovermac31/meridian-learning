import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../i18n/locales';
import { catalogueLang, formatVnd } from '../lib/catalogue';
import type { BusinessFormat } from '../config/businessEnglish';
import { CheckoutSteps } from './CheckoutSteps';
import { PayStep } from './PayStep';

type Confirmation = { memo: string; amount: number };

const ZALO = 'https://zalo.me/84396085076';

/** The learner agrees the time first, then gets a one-off payment code issued by the server. */
export default function BusinessCheckout({ locale, format, count }: { locale: Locale; format: BusinessFormat; count: number }) {
  const l = catalogueLang(locale);
  const t = (en: string, vi: string) => (l === 'vi' ? vi : en);
  const [agreed, setAgreed] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [startedAt] = useState(() => new Date().toISOString());
  const submissionKey = useRef<string | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  const price = formatVnd(format.amountVnd, l);
  const paidLabel = t('Lesson confirmed', 'Xác nhận buổi học');

  async function getCode() {
    if (preparing || confirmation || !agreed) return;
    setPreparing(true);
    setError('');
    const key = (submissionKey.current ??= window.crypto.randomUUID());
    const controller = new AbortController();
    request.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch('/api/sample-pack', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent: 'prepare_payment', product: format.id, submissionKey: key, startedAt, website: '' }),
      });
      if (!response.ok) throw new Error('prepare_failed');
      const body = (await response.json()) as { memo?: unknown; amount?: unknown };
      const memo = typeof body.memo === 'string' ? body.memo : '';
      if (!new RegExp(`^${format.prefix}-[A-Z0-9]{6}$`).test(memo)) throw new Error('bad_memo');
      const amount = typeof body.amount === 'number' && Number.isSafeInteger(body.amount) && body.amount > 0 ? body.amount : format.amountVnd;
      setConfirmation({ memo, amount });
    } catch {
      setError(t('We could not prepare the payment code. Please try again.', 'Chưa tạo được mã thanh toán. Vui lòng thử lại.'));
    } finally {
      window.clearTimeout(timer);
      setPreparing(false);
    }
  }

  return (
    <div data-business-checkout={format.id} className="mt-6 rounded-3xl border border-sb-sage bg-white p-5 text-sb-ink sm:p-7">
      <CheckoutSteps locale={locale} current={confirmation ? 2 : 1} paidLabel={paidLabel} />
      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <div><dt className="text-sm">{t('Format', 'Hình thức')}</dt><dd className="font-bold">{format.name[l]}</dd></div>
        <div><dt className="text-sm">{t('Class', 'Buổi học')}</dt><dd className="font-bold">{format.minutes} {t('minutes', 'phút')} · {count} {t(count === 1 ? 'person' : 'people', 'người')}</dd></div>
        <div><dt className="text-sm">{t('Total to pay', 'Tổng thanh toán')}</dt><dd className="text-xl font-bold text-sb-forest" data-business-total>{price}</dd></div>
      </dl>
      {confirmation ? (
        <div className="mt-5">
          <PayStep key={confirmation.memo} locale={locale} amount={confirmation.amount} memo={confirmation.memo} productId={format.id} />
        </div>
      ) : (
        <>
          <label className="mt-5 flex min-h-11 cursor-pointer items-start gap-3 leading-relaxed">
            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
            <span>{t(
              'Mr. Jay has confirmed my date, time and place, and I have read the booking terms below.',
              'Thầy Jay đã xác nhận ngày, giờ và địa điểm học của tôi, và tôi đã đọc điều khoản đặt lịch bên dưới.',
            )}</span>
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button type="button" data-get-payment-code className="insights-button-primary disabled:cursor-not-allowed disabled:opacity-60" disabled={!agreed || preparing} aria-busy={preparing} onClick={getCode}>
              {preparing ? t('Preparing your code…', 'Đang tạo mã…') : t('Get my payment code', 'Lấy mã thanh toán')}
            </button>
            <a className="inline-flex min-h-11 items-center font-bold text-sb-forest underline" href={ZALO} target="_blank" rel="noopener noreferrer">
              {t('No time agreed yet? Ask on Zalo', 'Chưa chốt lịch? Nhắn Zalo')}
            </a>
          </div>
          {error && <p role="alert" className="mt-3 font-semibold text-red-700">{error}</p>}
        </>
      )}
    </div>
  );
}
