import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../i18n/locales';
import { BUSINESS_FORMATS, type BusinessFormat } from '../config/businessEnglish';
import { TERMS } from '../i18n/content/businessGuide';
import { catalogueLang, formatVnd } from '../lib/catalogue';
import { PayStep } from './PayStep';

type Issued = { key: string; memo: string; amount: number };

const ZALO = { href: 'https://zalo.me/84396085076', rel: 'nofollow noopener noreferrer', target: '_blank' } as const;
const GROUPS = [
  { en: 'Just you', vi: 'Học một mình', ids: [0, 1] },
  { en: 'With your own small group', vi: 'Học cùng nhóm nhỏ của bạn', ids: [2, 3] },
  { en: 'For your company', vi: 'Dành cho công ty', ids: [4, 5] },
];
const defaultSize = (format: BusinessFormat) => Math.min(format.max, Math.max(format.min, format.max > 1 ? 4 : 1));

/** Step 3: the server issues the code and the amount. Mr. Jay confirms by hand, so this page never says "paid". */
function BusinessPayment({ locale, format, onIssued }: { locale: Locale; format: BusinessFormat; onIssued: (memo: string, amount: number) => void }) {
  const l = catalogueLang(locale);
  const t = (en: string, vi: string) => (l === 'vi' ? vi : en);
  const [agreed, setAgreed] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{ memo: string; amount: number } | null>(null);
  const [startedAt] = useState(() => new Date().toISOString());
  const submissionKey = useRef<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => { live.current = false; request.current?.abort(); };
  }, []);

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
      // No code and QR unless the server's amount is exactly the price shown on this page.
      if (body.amount !== format.amountVnd) throw new Error('bad_amount');
      const amount = format.amountVnd;
      if (!live.current) return;
      setConfirmation({ memo, amount });
      onIssued(memo, amount);
    } catch {
      if (live.current) setError(t('We could not prepare the payment code. Please try again. Do not transfer money without a code.', 'Chưa tạo được mã thanh toán. Vui lòng thử lại. Vui lòng không chuyển khoản khi chưa có mã.'));
    } finally {
      window.clearTimeout(timer);
      if (live.current) setPreparing(false);
    }
  }

  return <div data-business-checkout={format.id}>
    {confirmation ? (
      <div className="co-qr" data-live><PayStep key={confirmation.memo} locale={locale} amount={confirmation.amount} memo={confirmation.memo} productId={format.id} /></div>
    ) : <div className="co-gate">
      <p>{t('Your payment code links your transfer to this lesson. Get it here, then your QR code appears.', 'Mã thanh toán gắn giao dịch của bạn với buổi học này. Hãy lấy mã tại đây, sau đó mã QR sẽ hiện ra.')}</p>
      <details className="co-terms"><summary>{TERMS.title[l]}</summary><ul>{TERMS.items.map((item) => <li key={item.en}>{item[l]}</li>)}</ul></details>
      <label className="co-agree">
        <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
        <span>{t('Mr. Jay has confirmed my date, time and place, and I have read the booking terms.', 'Thầy Jay đã xác nhận ngày, giờ và địa điểm học của tôi, và tôi đã đọc điều khoản đặt lịch.')}</span>
      </label>
      <div className="co-actions">
        <button type="button" className="co-send" data-get-payment-code disabled={!agreed || preparing} aria-busy={preparing} onClick={() => void getCode()}>
          {preparing ? t('Preparing your code…', 'Đang tạo mã…') : error ? t('Try again', 'Thử lại') : t('Get my payment code', 'Lấy mã thanh toán')}
        </button>
      </div>
      {error && <p role="alert" className="co-error">{error}</p>}
    </div>}
  </div>;
}

/** Locked adult checkout template: see docs/adult-template-standard.md. */
export function BusinessCheckout({ locale }: { locale: Locale }) {
  const l = catalogueLang(locale);
  const vi = l === 'vi';
  const t = (en: string, viText: string) => (vi ? viText : en);
  const [choice, setChoice] = useState(0);
  const [count, setCount] = useState(1);
  const [copied, setCopied] = useState({ id: '', text: '' });
  const [issued, setIssued] = useState<Issued | null>(null);
  // Read the link after load, so the prerendered page and the first client render match.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const index = Number(query.get('format')) - 1;
    const wanted = BUSINESS_FORMATS[index];
    if (!wanted) return;
    const size = Number(query.get('size'));
    setChoice(index);
    setCount(Number.isInteger(size) && size >= wanted.min && size <= wanted.max ? size : defaultSize(wanted));
  }, []);

  const format = BUSINESS_FORMATS[choice];
  const key = `${format.id}-${count}`;
  const current = issued?.key === key ? issued : null;
  const money = formatVnd(current?.amount ?? format.amountVnd, l);
  const [family, mode] = format.name[l].split(' · ');
  const time = `${format.minutes} ${t('minutes', 'phút')}`;
  const people = vi ? `${count} học viên` : count === 1 ? '1 learner' : `${count} learners`;
  const message = t(
    `Hello Mr. Jay, I would like to book ${family}, ${mode}: ${people}, ${time}. Which times are free?`,
    `Chào thầy Jay, tôi muốn đặt lớp ${family}, ${mode}: ${people}, ${time}. Thầy còn trống giờ nào ạ?`,
  );
  const receipt = t(
    `Hello Mr. Jay, I have paid ${money} for ${family}, ${mode}. My payment code is ${current?.memo}. Here is my receipt.`,
    `Chào thầy Jay, tôi đã chuyển ${money} cho lớp ${family}, ${mode}. Mã thanh toán của tôi là ${current?.memo}. Tôi gửi thầy biên lai.`,
  );
  const pick = (index: number) => { setChoice(index); setCount(defaultSize(BUSINESS_FORMATS[index])); setCopied({ id: '', text: '' }); };
  const copy = async (id: 'message' | 'receipt', text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied({ id, text: t('Copied', 'Đã sao chép') }); }
    catch { setCopied({ id, text: t('Could not copy. Please try again.', 'Chưa sao chép được. Vui lòng thử lại.') }); }
  };
  const copyStatus = (id: string) => (copied.id === id ? copied.text : '');

  return <main id="main-content" tabIndex={-1} lang={l} className="be be-checkout">
    <header className="co-hero"><div>
      <a href={`${vi ? '/vi' : ''}/business-english#be-rates`}>{t('Back to Business English', 'Quay lại Tiếng Anh cho công việc')}</a>
      <h1>{t('Book your lesson with Mr. Jay', 'Đặt buổi học cùng thầy Jay')}</h1>
      <p>{t('Choose a lesson, agree a time, then pay by bank QR. You can see the full price at every step.', 'Chọn buổi học, thống nhất giờ, rồi thanh toán bằng mã QR. Bạn luôn thấy tổng học phí ở mỗi bước.')}</p>
    </div></header>
    <div className="co-grid">
      <section className="co-step co-choose" aria-labelledby="co-1">
        <h2 id="co-1"><i>1</i>{t('Choose your lesson', 'Chọn buổi học')}</h2>
        <div className="co-formats">
          {GROUPS.map((group) => <fieldset key={group.en}><legend>{group[l]}</legend>
            {group.ids.map((index) => {
              const item = BUSINESS_FORMATS[index];
              return <label key={item.id} data-on={index === choice}>
                <input type="radio" name="format" aria-label={item.name[l]} checked={index === choice} onChange={() => pick(index)} />
                <b>{item.name[l].split(' · ')[1]}</b><span>{item.minutes} {t('minutes', 'phút')}</span><em>{formatVnd(item.amountVnd, l)}</em></label>;
            })}
          </fieldset>)}
        </div>
        {format.max > 1 && <div className="co-row"><div role="group" aria-label={t('Group size', 'Sĩ số')}>
          <p>{t('How many learners?', 'Có bao nhiêu học viên?')}</p>
          <div className="co-count">
            <button type="button" disabled={count <= format.min} aria-label={t('One fewer learner', 'Bớt một học viên')} onClick={() => setCount(count - 1)}>−</button>
            <output data-count>{count}</output>
            <button type="button" disabled={count >= format.max} aria-label={t('One more learner', 'Thêm một học viên')} onClick={() => setCount(count + 1)}>+</button>
          </div>
          <small>{t(`${format.min} to ${format.max} people. The price is for the whole group.`, `Từ ${format.min} đến ${format.max} người. Học phí tính cho cả nhóm.`)}</small>
        </div></div>}
      </section>

      <aside className="co-ticket" aria-labelledby="co-ticket-title">
        <div className="co-teacher"><img src="/images/mr-jay-portrait.webp" alt="" width="960" height="960" loading="lazy" />
          <p><b>Nathaniel Jay Adams</b>{t('Your Business English teacher', 'Giáo viên tiếng Anh công việc')}</p>
          <img className="co-shield" src="/adult-samples/shield.webp" alt="Jurassic English" width="256" height="256" loading="lazy" /></div>
        <div className="co-booking" key={choice}>
          <h2 id="co-ticket-title">{family}<span>{mode}</span></h2>
          <p>{format.detail[l]}</p>
          <dl><div><dt>{t('Learners', 'Học viên')}</dt><dd>{count}</dd></div>
            <div><dt>{t('Time', 'Thời lượng')}</dt><dd>{time}</dd></div>
            <div><dt>{t('Sessions', 'Số buổi')}</dt><dd>1</dd></div></dl>
        </div>
        <div className="co-stub">
          <p className="co-total" aria-live="polite"><span>{t('Total', 'Tổng cộng')}</span><strong data-total key={money}>{money}</strong></p>
          <p className="co-ref"><span>{t('Your reference', 'Mã của bạn')}</span><b data-reference>{current?.memo ?? t('Issued at step 3', 'Cấp ở bước 3')}</b></p>
          <p className="co-fine">{t('This is the fee for one session. Mr. Jay confirms your lesson time.', 'Đây là học phí cho một buổi học. Thầy Jay sẽ xác nhận giờ học.')}</p>
        </div>
      </aside>

      <section className="co-step co-time" aria-labelledby="co-2">
        <h2 id="co-2"><i>2</i>{t('Agree a time', 'Thống nhất giờ học')}</h2>
        <p>{t('Send this message to Mr. Jay on Zalo before you pay. It already has your lesson details.', 'Hãy gửi tin nhắn này cho thầy Jay qua Zalo trước khi thanh toán. Tin nhắn đã có sẵn thông tin buổi học.')}</p>
        <blockquote>{message}</blockquote>
        <div className="co-actions"><button type="button" onClick={() => void copy('message', message)}>{t('Copy message', 'Sao chép tin nhắn')}</button>
          <a {...ZALO}>{t('Open Zalo', 'Mở Zalo')}</a><span role="status">{copyStatus('message')}</span></div>
      </section>

      <section className="co-step co-pay" aria-labelledby="co-3">
        <h2 id="co-3"><i>3</i>{t('Pay by bank QR', 'Thanh toán bằng mã QR')}</h2>
        <BusinessPayment key={key} locale={locale} format={format} onIssued={(memo, amount) => setIssued({ key, memo, amount })} />
        <p className="co-note">{t('PayPal is not available for this lesson yet. Please pay by bank transfer.', 'Buổi học này chưa hỗ trợ PayPal. Vui lòng chuyển khoản ngân hàng.')}</p>
        <div className="co-after"><h3>{t('After your transfer', 'Sau khi chuyển khoản')}</h3>
          <ol><li>{t('Send your receipt and payment code to Mr. Jay on Zalo.', 'Gửi biên lai và mã thanh toán cho thầy Jay qua Zalo.')}</li>
            <li>{t('Mr. Jay checks the transfer by hand.', 'Thầy Jay trực tiếp kiểm tra giao dịch.')}</li>
            <li>{t('Your booking is confirmed when Mr. Jay replies.', 'Lịch học được xác nhận khi thầy Jay phản hồi.')}</li></ol>
          {current && <div className="co-actions"><button type="button" onClick={() => void copy('receipt', receipt)}>{t('Copy receipt message', 'Sao chép tin nhắn')}</button>
            <a className="co-send" {...ZALO}>{t('Send your receipt on Zalo', 'Gửi biên lai qua Zalo')}</a><span role="status">{copyStatus('receipt')}</span></div>}</div>
      </section>
    </div>
    <div className="co-bar"><p><span>{t('Total', 'Tổng cộng')}</span><b>{money}</b></p><a href="#co-3">{t('Go to payment', 'Đến phần thanh toán')}</a></div>
  </main>;
}
