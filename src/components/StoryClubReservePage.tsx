import { readFirstTouch, useFirstTouch, withFirstTouch } from '../lib/utmFirstTouch';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import type { Locale } from '../i18n/locales';
import { glue } from '../i18n/glue';
import { isValidContactEmail, normalizeVietnamesePhone } from '../i18n/content/samplePack';
import { productImageSources } from '../i18n/content/products';
import { HOLIDAY_SETS } from '../config/holidaySets';
import { recordClientEvent } from '../lib/tracker';
import { validateStoryClubReserve, type ReserveFormValues } from '../lib/storyClubReserve';
import { CATALOGUE_OFFERS } from '../lib/catalogue';
import { shopPicture } from '../lib/shopCatalogue';
import { STORY_CLUB_GROUPS, STORY_CLUB_SAMPLE_URL } from '../config/storyClubReserve';
import { storyClubTryItContent, STORY_CLUB_WAITING_HREF, STORY_CLUB_TRY_IT_ZALO_HREF_RESERVE } from '../i18n/content/storyClubTryIt';
import { StoryClubPaidRound, StoryClubRefund, StoryClubTryIt } from './StoryClubSummary';
import { CheckoutSteps } from './CheckoutSteps';
import { PayStep } from './PayStep';
import { OrderDownload } from './OrderDownload';
import { AUTO_DELIVERED_PRODUCTS, readOrder, saveOrder } from '../lib/orderDownload';
import { isFinalPayState, type PayState } from '../lib/payStatus';
import { STORY_CLUB_ENROLMENT_OPEN, STORY_CLUB_LIST_PRICE_VND, STORY_CLUB_WAITING, storyClubPriceAt, storyClubTierForAmount, STORY_CLUB_GRACE_MINUTES, STORY_CLUB_TIME_ZONE_LABEL } from '../config/storyClubOffer';
import { StoryClubLiveLine, useNow } from './StoryClubLiveLine';
import { paidOffer, paymentAmount, paymentHref } from '../config/payment';
import { PRODUCTS } from '../i18n/content/products';
import { getLocalizedHref } from '../i18n/localizedHref';
import { FIXED_ORDER_CODES, ORDER_CODE_COPY, checkoutZaloHref } from '../lib/productsSource';
import { OrderSummary } from './OrderSummary';
import { PhoneNumberField } from './PhoneNumberField';
import { CountryLocationField } from './CountryLocationField';

const copy = {
  en: {
    title: 'Reserve a Story Club seat', intro: 'A small, friendly English story group with Mr. Jay. Paid sessions run on Saturdays at 09:00 Vietnam time. You can ask Mr. Jay on Zalo before paying.', sample: 'Read a free Story 1 first', sampleTitle: 'Mina and the Midnight Drum · Level 1', price: 'Story Club with Mr. Jay', amount: '590,000₫ · 4 weeks', details: 'Online on Google Meet · Ages 5–8 · Up to 6 children', groupDetails: 'The group meets weekly for four weeks. Mr. Jay reads an original Jurassic Learning story, leads a short discussion, and gives children one small follow-up task.', next: 'Next group:', form: 'Ask for a place', formDetails: 'Pay with the QR first. Then enter your contact details so we can confirm and deliver your order.', name: 'Your name', email: 'Email address for your order', location: 'Country or location', phone: 'Phone / Zalo number', phoneHint: 'Choose your country, then enter your phone number.', age: "Child's age", group: 'Preferred group', consent: 'I agree Jurassic Learning may use these details to confirm and deliver this purchase. See the privacy notice.', submit: 'Send my details', invalid: 'Please check your name, email address, location and phone number. Age and group are optional.', failed: 'We could not send your request. Please try again or message Mr. Jay on Zalo.', thanks: 'Thank you. Your request has been received.', pay: 'Pay now', transfer: 'Transfer memo', qrFallback: 'Mr. Jay will send the payment QR on Zalo within the day', zalo: 'Ask Mr. Jay on Zalo', privacy: 'Privacy notice', required: 'Please agree before sending your request.', ivePaid: 'I’ve paid — enter my details', question: 'Have a question before paying? Ask on Zalo',
    getCodeHeading: 'Get your payment code', getCodeText: 'When you have read the summary above and want to join the paid round, press the button. We then create your payment QR with the exact amount and a unique transfer memo. Pressing it does not charge you, and this page never asks for card details.', getCode: 'Get my payment code', getCodePreparing: 'Preparing your code…',
    getCodeTextProduct: 'Press the button when you are ready to buy. We then create your payment QR with the exact amount and a unique transfer memo. Pressing it does not charge you, and this page never asks for card details.',
    closed: 'This holiday offer is not open, so no payment code was made. If you already paid before it ended, message Mr. Jay on Zalo with your payment code.',
  },
  vi: {
    title: 'Đặt chỗ Câu lạc bộ Truyện', intro: 'Nhóm tiếng Anh qua truyện nhỏ, thân thiện cùng thầy Jay. Các buổi có phí diễn ra vào thứ Bảy lúc 09:00 giờ Việt Nam. Bạn có thể hỏi thầy Jay qua Zalo trước khi thanh toán.', sample: 'Đọc thử Truyện 1 miễn phí trước', sampleTitle: 'Mina và chiếc trống lúc nửa đêm · Cấp độ 1', price: 'Câu lạc bộ Truyện cùng thầy Jay', amount: '590.000₫ · 4 tuần', details: 'Học trực tuyến qua Google Meet · Bé 5–8 tuổi · Tối đa 6 bé', groupDetails: 'Nhóm gặp nhau mỗi tuần trong bốn tuần. Thầy Jay đọc truyện gốc của Jurassic Learning, cùng các bé trò chuyện và giao một hoạt động nhỏ sau buổi học.', next: 'Nhóm tiếp theo:', form: 'Đăng ký chỗ', formDetails: 'Quét mã QR để thanh toán trước. Sau đó nhập thông tin liên hệ để chúng tôi xác nhận và giao sản phẩm.', name: 'Họ tên', email: 'Địa chỉ email nhận đơn hàng', location: 'Quốc gia hoặc khu vực', phone: 'Số điện thoại / Zalo', phoneHint: 'Chọn quốc gia, sau đó nhập số điện thoại.', age: 'Tuổi của bé', group: 'Nhóm mong muốn', consent: 'Tôi đồng ý để Jurassic Learning sử dụng thông tin này để xác nhận và giao đơn hàng. Xem thông báo quyền riêng tư.', submit: 'Gửi thông tin của tôi', invalid: 'Vui lòng kiểm tra họ tên, email, khu vực và số điện thoại. Tuổi và nhóm không bắt buộc.', failed: 'Chưa gửi được yêu cầu. Vui lòng thử lại hoặc nhắn thầy Jay qua Zalo.', thanks: 'Cảm ơn bạn. Chúng tôi đã nhận được yêu cầu.', pay: 'Thanh toán ngay', transfer: 'Nội dung chuyển khoản', qrFallback: 'Thầy Jay sẽ gửi mã QR thanh toán qua Zalo trong ngày hôm nay', zalo: 'Hỏi thầy Jay qua Zalo', privacy: 'Thông báo quyền riêng tư', required: 'Vui lòng đồng ý trước khi gửi yêu cầu.', ivePaid: 'Tôi đã thanh toán — nhập thông tin', question: 'Có câu hỏi trước khi thanh toán? Hỏi qua Zalo',
    getCodeHeading: 'Lấy mã thanh toán', getCodeText: 'Khi bạn đã đọc bản tóm tắt ở trên và muốn tham gia vòng học có phí, hãy bấm nút bên dưới. Chúng tôi sẽ tạo mã QR thanh toán với đúng số tiền và nội dung chuyển khoản riêng. Bấm nút không bị trừ tiền, và trang này không bao giờ yêu cầu thông tin thẻ.', getCode: 'Lấy mã thanh toán của tôi', getCodePreparing: 'Đang chuẩn bị mã…',
    getCodeTextProduct: 'Bấm nút khi bạn sẵn sàng mua. Chúng tôi sẽ tạo mã QR thanh toán với đúng số tiền và nội dung chuyển khoản riêng. Bấm nút không bị trừ tiền, và trang này không bao giờ yêu cầu thông tin thẻ.',
    closed: 'Ưu đãi kỳ nghỉ hiện không mở, nên chưa tạo mã thanh toán. Nếu bạn đã thanh toán trước khi kết thúc, vui lòng nhắn thầy Jay qua Zalo kèm mã thanh toán.',
  },
} as const;

type Confirmation = { memo: string; amount: number };
const FIELD = 'mt-1 block min-h-11 w-full rounded-xl border border-sb-field bg-white px-3 py-2 text-base text-sb-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-amber-deep';

/** `initialMemo` is a test seam: server-rendered tests start in the payment-ready state. The live page never passes it. */
/** `intro` may be a function of whether the bank-transfer payment reached a final state (the Live Check hides its PayPal link then). */
// Facts about how this checkout works, for a buyer deciding whether to trust it. No promises beyond the order summary.
const CHECKOUT_CARE = {
  en: {
    lead: 'See exactly what you get before you pay.',
    total: 'Total', code: 'Your payment code', codeLater: 'You get it below',
    heading: 'Feel sure before you buy',
    points: [
      ['Asking for a code is free', 'You are only charged when you make the transfer yourself.'],
      ['You pay in your own banking app', 'This page never asks for a card number or a bank password.'],
      ['You check before you send', 'Your app shows the amount and the code. Both should match this page.'],
    ],
    more: 'How payment works',
    ask: 'Not sure? Ask Mr. Jay on Zalo first',
  },
  vi: {
    lead: 'Xem rõ bạn nhận được gì trước khi thanh toán.',
    total: 'Tổng cộng', code: 'Mã thanh toán của bạn', codeLater: 'Lấy mã ở bên dưới',
    heading: 'Yên tâm trước khi mua',
    points: [
      ['Lấy mã không mất phí', 'Bạn chỉ trả tiền khi tự mình chuyển khoản.'],
      ['Bạn trả bằng ứng dụng ngân hàng của mình', 'Trang này không bao giờ hỏi số thẻ hay mật khẩu ngân hàng.'],
      ['Bạn kiểm tra trước khi chuyển', 'Ứng dụng hiển thị số tiền và mã. Cả hai phải khớp với trang này.'],
    ],
    more: 'Cách thanh toán',
    ask: 'Còn phân vân? Hỏi thầy Jay qua Zalo trước',
  },
} as const;

type OrderLook = 'family' | 'adult';

/**
 * Orders for families, teachers and schools have the site's own look. Orders for adults keep the design of 22 Dec 2026
 * (docs/adult-template-standard.md). The price catalogue names the audience of an offer; its IELTS packs are the shop's
 * own section "ielts". Only the colours, letters and measures differ (src/styles/checkout-page.css), never the page.
 */
function orderLook(productId: string): OrderLook {
  if (PRODUCTS.find((product) => product.id === productId)?.section === 'ielts') return 'adult';
  const page = paymentHref(productId, 'en');
  return CATALOGUE_OFFERS.some((offer) => offer.audience === 'adult' && (offer.offer_id === productId || new URL(offer.destination.en).pathname === page)) ? 'adult' : 'family';
}

/** The picture the buyer saw in the shop: a book's whole cover, or the product picture. Mr. Jay's portrait for the services that have no card. */
function CheckoutPicture({ productId, look }: { productId: string; look: OrderLook }) {
  const product = PRODUCTS.find((candidate) => candidate.id === productId);
  const shop = look === 'family' && product ? shopPicture(product) : null;
  if (shop) return <div className={`cp-picture cp-picture-${shop.kind}`}><img src={shop.src} srcSet={shop.srcSet} sizes={shop.kind === 'cover' ? '150px' : '(max-width: 900px) 96px, 380px'} width={shop.width} height={shop.height} alt="" decoding="async" /></div>;
  const image = product?.image ?? HOLIDAY_SETS.find((set) => set.id === productId)?.image;
  return <div className="cp-picture">{image
    ? <img {...productImageSources(image)} sizes={look === 'family' ? '(max-width: 900px) 96px, 380px' : '(max-width: 900px) 100vw, 380px'} width={800} height={800} alt="" decoding="async" />
    : <img src="/images/mr-jay-portrait.webp" width={960} height={960} alt="" decoding="async" />}</div>;
}

/** The two pages that keep their language in `?lang=vi` have no language switch in the header, so they bring their own. */
function OwnLanguageSwitch({ productId, locale }: { productId: string; locale: Locale }) {
  if (!paymentHref(productId, 'vi').includes('lang=vi')) return null;
  return (
    <div className="cp-language" role="group" aria-label={locale === 'vi' ? 'Ngôn ngữ' : 'Language'}>
      {(['en', 'vi'] as const).map((language) => <a key={language} lang={language} aria-current={locale === language ? 'page' : undefined} href={locale === language ? undefined : paymentHref(productId, language)}>{language === 'en' ? 'English' : 'Tiếng Việt'}</a>)}
    </div>
  );
}

/** The consent tick, never set for the buyer. The last words of its own sentence are the link to the notice, so no second link follows (VI-14). */
function ConsentTick({ locale, errorId, wrong, announce, ...input }: { locale: Locale; errorId: string; wrong: boolean; announce: boolean; checked?: boolean; onChange?: (event: ChangeEvent<HTMLInputElement>) => void }) {
  const { consent, required } = copy[locale];
  const notice = consent.lastIndexOf('. ') + 2;
  return (
    <div>
      <label className="cp-tick"><input type="checkbox" name="consent" required aria-invalid={wrong || undefined} aria-describedby={wrong ? errorId : undefined} {...input} /><span>{consent.slice(0, notice)}<a className="underline" href={locale === 'vi' ? '/vi/legal/privacy' : '/legal/privacy'}>{consent.slice(notice, -1)}</a>.</span></label>
      {wrong ? <p id={errorId} role={announce ? 'alert' : undefined} className="cp-error">{required}</p> : null}
    </div>
  );
}

type ContactBox = keyof ReserveFormValues | 'consent';
const CONTACT_BOXES = ['name', 'email', 'location', 'phone', 'childAge', 'group'] as const;
const GOOD_ANSWERS: ReserveFormValues = { name: 'A', phone: '+84901234567', email: 'a@example.com', location: 'VN', childAge: '', group: '' };
/** Every wrong box, in the order of the page. The validator names only its first finding, so each box is checked beside good answers. Exported for its test. */
export const wrongBoxes = (values: ReserveFormValues, consent: boolean): ContactBox[] => [
  ...CONTACT_BOXES.filter((box) => validateStoryClubReserve({ ...GOOD_ANSWERS, [box]: values[box] })),
  ...(consent ? [] : ['consent' as const]),
];

/** After a refused send the first wrong box takes the focus (AC-8). `refusals` counts them, so pressing again moves the focus again. */
function useFirstWrongBox(refusals: number) {
  const form = useRef<HTMLFormElement | null>(null);
  useEffect(() => {
    if (!refusals) return;
    const box = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    box?.focus({ preventScroll: true });
    box?.scrollIntoView({ block: 'center' });
  }, [refusals]);
  return form;
}

/** Tells the stylesheet how high the ticket column is, so that it stays in view on a computer and never hides its own last line. */
function useSideHeight() {
  const side = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const column = side.current;
    if (!column || typeof ResizeObserver === 'undefined') return;
    const watcher = new ResizeObserver(() => column.style.setProperty('--cp-side-height', `${column.offsetHeight}px`));
    watcher.observe(column);
    return () => watcher.disconnect();
  }, []);
  return side;
}

type CheckoutProps = { locale: Locale; productId?: string; intro?: ReactNode | ((payFinal: boolean) => ReactNode); initialMemo?: string };

/** Story Club while no dates are set: the price and the waiting list, and no payment step of any kind. */
function StoryClubWaitingPage({ locale }: { locale: Locale }) {
  const touch = useFirstTouch();
  const waiting = STORY_CLUB_WAITING[locale];
  const t = locale === 'vi'
    ? { title: 'Danh sách chờ Story Club', price: 'Học phí', unit: 'cho 4 buổi', paid: 'Đã thanh toán trước đó? Hãy nhắn chúng tôi qua Zalo kèm mã thanh toán của bạn.', more: 'Xem thêm về Story Club' }
    : { title: 'Story Club waiting list', price: 'Price', unit: 'for 4 sessions', paid: 'Already paid? Message us on Zalo with your payment code.', more: 'More about Story Club' };
  useEffect(() => { recordClientEvent({ event: 'reserve_view', product_id: 'story-club', locale }); }, [locale]);
  return (
    <main id="main-content" tabIndex={-1} lang={locale} className="insights-page ielts-tools-page story-club-page cp-page min-h-screen" data-order-look="family" data-story-club-waiting>
      <header className="cp-hero"><div>
        <p className="cp-eyebrow">Jurassic Learning</p>
        <h1>{glue(t.title)}</h1>
        <p className="cp-lead">{waiting.line}</p>
      </div></header>
      <div className="cp-side">
        <section className="cp-ticket" aria-labelledby="waiting-offer">
          <CheckoutPicture productId="story-club" look="family" />
          <div className="cp-ticket-body"><h2 id="waiting-offer" className="cp-name">{glue(paidOffer('story-club')!.title[locale].title)}</h2></div>
          <div className="cp-stub"><p className="cp-total"><span>{t.price}</span><strong data-reserve-price>{paymentAmount(STORY_CLUB_LIST_PRICE_VND, locale)}<small>{t.unit}</small></strong></p></div>
        </section>
      </div>
      <div className="cp-main ielts-tool-content">
        {/* Nothing is paid here, so the way onto the list comes first and the facts of the club after it. */}
        <section className="ielts-tool-card">
          <p>{waiting.next}</p>
          <a className="insights-button-primary mt-4 max-w-md" href={withFirstTouch(STORY_CLUB_WAITING_HREF, touch)} target="_blank" rel="noopener noreferrer nofollow" data-cta="story-club-waiting-list">{waiting.cta}</a>
          <p className="mt-4 cp-note" data-already-paid>{t.paid}</p>
        </section>
        <section className="ielts-tool-card">
          <p className="mb-4">{waiting.about}</p>
          <StoryClubTryIt locale={locale} id="waiting-session" />
        </section>
        <div className="cp-links">
          <a href={STORY_CLUB_SAMPLE_URL} data-reserve-sample>{copy[locale].sample}</a>
          <a href={locale === 'vi' ? '/vi/story-club' : '/story-club'}>{t.more}</a>
        </div>
      </div>
    </main>
  );
}

export function StoryClubReservePage(props: CheckoutProps) {
  return (props.productId ?? 'story-club') === 'story-club' && !STORY_CLUB_ENROLMENT_OPEN ? <StoryClubWaitingPage locale={props.locale} /> : <CheckoutPage {...props} />;
}

/** The checkout itself. Exported so the tests keep covering Story Club's paid state while enrolment is closed. */
export function CheckoutPage({ locale, productId = 'story-club', intro, initialMemo }: CheckoutProps) {
  const offer = paidOffer(productId);
  const isStory = productId === 'story-club';
  const product = PRODUCTS.find((p) => p.id === productId);
  const licence = product?.licence?.[locale];
  /** This page pays by Vietnamese bank code only. A buyer abroad is sent to the product's own page, where PayPal and a regional price stand. */
  const abroad = Boolean(product?.paypal && !product.paused);
  const now = useNow();
  // After load, the headline shows the price due now, with the list price as "usually" (review fix 5). Prerendered, it is the list price.
  const due = isStory && now ? storyClubPriceAt(now) : null;
  const t = copy[locale];
  const { summary, tryIt } = storyClubTryItContent[locale];
  const [confirmation, setConfirmation] = useState<Confirmation | null>(initialMemo ? { memo: initialMemo, amount: offer?.amount ?? 0 } : null);
  const [payState, setPayState] = useState<PayState | null>(null);
  const payFinal = isFinalPayState(payState);
  const [contactFormOpen, setContactFormOpen] = useState(false);
  const firstTouch = useFirstTouch();
  const [preparing, setPreparing] = useState(false);
  const [prepareError, setPrepareError] = useState('');
  // The server refused a holiday-set code or order because the window is closed (api/sample-pack.ts): say so, never "try again".
  const [offerClosed, setOfferClosed] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  // The receipt had already gone to the email given before the payment, and a different one was sent now.
  const [emailUnchanged, setEmailUnchanged] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [startedAt] = useState(() => new Date().toISOString());
  const submissionKey = useRef<string | null>(null);
  const submitting = useRef(false);
  const autoDelivered = AUTO_DELIVERED_PRODUCTS.has(productId);
  const [filesShown, setFilesShown] = useState(false);
  // Files sent by email: the address is asked for before the payment code, so nobody pays without a way to receive them.
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerConsent, setBuyerConsent] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [consentError, setConsentError] = useState(false);
  // The contact form: the wrong boxes, and the box under which its one message stands until all of them are right.
  const [wrong, setWrong] = useState<ContactBox[]>([]);
  const [noteUnder, setNoteUnder] = useState<ContactBox | null>(null);
  const [refusals, setRefusals] = useState(0);
  // The email form goes when the code comes, so the two forms are never open together and share this.
  const openForm = useFirstWrongBox(refusals);
  const side = useSideHeight();
  const trackedView = useRef(false);
  const trackedPay = useRef(false);
  const confirmationRef = useRef<HTMLElement | null>(null);
  const goOnAt = useRef('');

  const preparePayment = async () => {
    if (!offer || confirmation || preparing) return;
    if (autoDelivered && (!isValidContactEmail(buyerEmail) || !buyerConsent)) {
      setPrepareError('');
      setEmailError(isValidContactEmail(buyerEmail) ? '' : locale === 'vi' ? 'Vui lòng nhập địa chỉ email hợp lệ.' : 'Enter a valid email address.');
      setConsentError(!buyerConsent);
      setRefusals((count) => count + 1);
      return;
    }
    setEmailError('');
    setConsentError(false);
    goOnAt.current = '#reserve-confirmation, .cp-gate button';
    setPreparing(true);
    setPrepareError('');
    setOfferClosed(false);
    const key = submissionKey.current ??= window.crypto.randomUUID();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch('/api/sample-pack', {
        method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent: 'prepare_payment', product: productId, submissionKey: key, startedAt, website: '', ...(autoDelivered ? { email: buyerEmail.trim(), consent: buyerConsent, locale } : {}) }),
      });
      if (!response.ok) {
        const refusal = await response.json().catch(() => null) as { error?: unknown } | null;
        if (refusal?.error === 'offer_closed') { setOfferClosed(true); return; }
        // This code already belongs to another order: the next try makes a new one.
        if (refusal?.error === 'code_taken') submissionKey.current = null;
        throw new Error('Could not prepare payment');
      }
      const result = await response.json() as { memo?: unknown; amount?: unknown };
      if (typeof result.memo !== 'string' || !new RegExp(`^${offer.prefix}-[A-Z0-9]{6}$`).test(result.memo)) throw new Error('Invalid payment reference');
      // Story Club: the server returns the dated launch-offer amount (storyClubOffer.ts); a missing value falls back to the same function here.
      const amount = typeof result.amount === 'number' && Number.isSafeInteger(result.amount) && result.amount > 0 ? result.amount : isStory ? storyClubPriceAt(new Date()).priceVnd : offer.amount;
      setConfirmation({ memo: result.memo, amount });
      if (autoDelivered) saveOrder(window.sessionStorage, productId, { key, memo: result.memo, amount });
      setPayState(null);
    } catch {
      setPrepareError(locale === 'vi' ? 'Chưa tạo được mã thanh toán. Vui lòng thử lại.' : 'We could not prepare the payment code. Please try again.');
    } finally {
      clearTimeout(timer);
      setPreparing(false);
    }
  };

  // A reload, or a phone that dropped the tab while the buyer was in the banking app, keeps the same code and its download.
  useEffect(() => {
    if (!autoDelivered || !offer || submissionKey.current) return;
    const saved = readOrder(window.sessionStorage, productId, offer.prefix);
    if (!saved) return;
    submissionKey.current = saved.key;
    setConfirmation({ memo: saved.memo, amount: saved.amount });
  }, [autoDelivered, offer, productId]);

  // Every product prepares its payment only after an explicit click on "Get my payment code" (audit fix 6, 11 Nov 2026;
  // Story Club since 4 Nov), so page loads by bots, crawlers and audits create no payment memo and no Notion lead.

  useEffect(() => {
    if (trackedView.current) return;
    trackedView.current = true;
    recordClientEvent({ event: 'reserve_view', product_id: productId, locale });
  }, [locale, productId]);

  useEffect(() => {
    if (!confirmation || trackedPay.current) return;
    trackedPay.current = true;
    recordClientEvent({ event: 'pay_instructions_shown', product_id: productId, locale });
    // Story Club: stay where the parent is reading. Jumping to the payment section skipped the written summary above it.
    if (!isStory) confirmationRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [confirmation, locale, productId, isStory]);

  // A pressed button is off while it works or goes away with its card, and the focus would be lost with it. The heading of what came instead takes
  // the focus, or the button again after a failed try, so a keyboard or a screen reader goes on from there. Only after a press, never on a reload.
  useEffect(() => {
    if (!goOnAt.current || preparing || sending) return;
    if (document.activeElement === document.body) document.querySelector<HTMLElement>(goOnAt.current)?.focus({ preventScroll: true });
    goOnAt.current = '';
  }, [confirmation, contactFormOpen, preparing, sending]);

  // P5c (15 Nov 2026): the pay step polls the code's status itself (src/lib/payStatus.ts); a received Story Club payment
  // opens the contact form, as the 20-second poll did before. A file order already has its email.
  const onPayState = (state: PayState) => {
    setPayState(state);
    if (state === 'received' && isStory) setContactFormOpen(true);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    const values = {
      name: String(form.get('name') ?? ''), phone: String(form.get('phone') ?? ''),
      email: String(form.get('email') ?? ''), location: String(form.get('location') ?? ''),
      childAge: String(form.get('childAge') ?? ''), group: String(form.get('group') ?? ''),
    };
    const boxes = wrongBoxes(values, form.get('consent') === 'on');
    setError('');
    setWrong(boxes);
    setNoteUnder(boxes[0] ?? null);
    if (boxes.length) { setRefusals((count) => count + 1); return; }
    submitting.current = true;
    goOnAt.current = '[data-reserve-form] [type="submit"]';
    setSending(true);
    const params = new URLSearchParams(window.location.search);
    // The visit's first utm_* set fills in whatever the reserve URL itself does not carry (funnel audit fix 2).
    for (const [key, value] of Object.entries(readFirstTouch(window.sessionStorage))) if (!params.get(key)) params.set(key, value);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch('/api/sample-pack', {
        method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(), phone: normalizeVietnamesePhone(values.phone, { assumeVietnameseCountryCode: true }), email: values.email.trim(), location: values.location, childAge: values.childAge,
          teacher: false, consent: form.get('consent') === 'on', locale, placement: 'home', source: params.get('utm_source') || 'reserve',
          submissionKey: submissionKey.current ??= window.crypto.randomUUID(),
          utm_source: params.get('utm_source') || 'reserve', utm_content: params.get('utm_content') || 'story-club-reserve',
          utm_medium: params.get('utm_medium') || '', utm_campaign: params.get('utm_campaign') || '', utm_term: params.get('utm_term') || '',
          product: productId, group: values.group, website: String(form.get('website') ?? ''), startedAt,
        }),
      });
      if (!response.ok) {
        const refusal = await response.json().catch(() => null) as { error?: unknown } | null;
        if (refusal?.error === 'offer_closed') { setError(t.closed); return; }
        throw new Error('Request failed');
      }
      const result = await response.json() as { memo?: unknown; submissionId?: string; emailUnchanged?: unknown };
      if (!offer || typeof result.memo !== 'string' || !new RegExp(`^${offer.prefix}-[A-Z0-9]{6}$`).test(result.memo)) throw new Error('Missing canonical reserve memo');
      if (typeof result.memo !== 'string' || result.memo !== confirmation?.memo) throw new Error('Order reference mismatch');
      setEmailUnchanged(result.emailUnchanged === true);
      setContactSent(true);
      recordClientEvent({ event: 'reserve_submit', product_id: productId, locale });
    } catch {
      setError(t.failed);
    } finally {
      clearTimeout(timer);
      submitting.current = false;
      setSending(false);
    }
  };

  if (!offer) return <main id="main-content"><h1>{locale === 'vi' ? 'Không tìm thấy sản phẩm' : 'Product not found'}</h1><a href="/products">Products</a></main>;
  const care = CHECKOUT_CARE[locale];
  const title = isStory ? t.title : offer.title[locale].title;
  const look = orderLook(productId);
  // The page title already is the product's name in the site's own look: there the ticket repeats it as a plain line, like a receipt.
  const TicketName = isStory || look === 'adult' ? 'h2' : 'p';
  // Pages with their own intro also offer PayPal, so the banking-app line would not be true there.
  const [firstPoint, ...morePoints] = care.points.filter((_, index) => !intro || index !== 1).map(([head, text]) => <li key={head}><b>{head}</b><span>{text}</span></li>);
  // Under the total in the site's own look, where they get the full width of a phone; above it in the adult ticket.
  const terms = licence || abroad ? <>
    {/* The licence the buyer is paying for, in full, before any payment step (Thinking Expeditions L1, 17 Nov 2026). */}
    {licence ? <p className="cp-licence" data-checkout-licence={productId}>{licence}</p> : null}
    {abroad ? (
      <p data-checkout-abroad={productId}>
        {locale === 'vi' ? 'Bạn ở ngoài Việt Nam? ' : 'Outside Vietnam? '}
        <a className="font-bold underline underline-offset-4" href={getLocalizedHref(`/products/${productId}`, locale)}>{locale === 'vi' ? 'Thanh toán bằng PayPal trên trang sản phẩm' : 'Pay with PayPal on the product page'}</a>
      </p>
    ) : null}
  </> : null;
  // Under the ticket; above the steps where an own introduction already makes the ticket long. Always after the ticket and before the button.
  const reassurance = confirmation ? null : (
    <section className="cp-care" aria-labelledby="checkout-care" data-checkout-care>
      <h2 id="checkout-care">{glue(care.heading)}</h2>
      <ul>{firstPoint}</ul>
      <details>
        <summary>{care.more}</summary>
        <ul>{morePoints}</ul>
      </details>
      <a rel="nofollow" href={withFirstTouch(checkoutZaloHref(productId, 'checkout', 'prepayment-question'), firstTouch)} data-care-question>{care.ask}</a>
    </section>
  );
  const fieldsWrong = wrong.some((box) => box !== 'consent');
  const isWrong = (box: ContactBox) => wrong.includes(box);
  const wrongMarks = (box: ContactBox) => isWrong(box) ? { 'aria-invalid': true, 'aria-describedby': 'reserve-error' } : {};
  const note = (box: ContactBox) => fieldsWrong && noteUnder === box ? <p id="reserve-error" role="alert" className="cp-error">{t.invalid}</p> : null;
  return (
    <main id="main-content" tabIndex={-1} lang={locale} className="insights-page ielts-tools-page story-club-page cp-page min-h-screen" data-order-look={look} data-story-club-reserve>
      <header className="cp-hero"><div>
        <p className="cp-eyebrow">Jurassic Learning</p>
        <h1>{glue(title)}</h1>
        <p className="cp-lead">{isStory ? t.intro : care.lead}</p>
        <OwnLanguageSwitch productId={productId} locale={locale} />
      </div></header>
      {/* The order ticket and the reassurance: first on a phone, beside the steps on a computer. */}
      <div ref={side} className="cp-side">
        <section className="cp-ticket" aria-labelledby="reserve-offer">
          <CheckoutPicture productId={productId} look={look} />
          <div className="cp-ticket-body">
            <TicketName id="reserve-offer" className="cp-name">{glue(offer.title[locale].title)}</TicketName>
            {typeof intro === 'function' ? intro(payFinal) : intro}
            {isStory && <p>{t.details}</p>}
            {isStory && <p className="font-semibold" data-reserve-first-session><StoryClubLiveLine locale={locale} kind="schedule" /></p>}
            {isStory && <p data-reserve-offer><StoryClubLiveLine locale={locale} kind="offer" /></p>}
            {look === 'adult' ? terms : null}
          </div>
          <div className="cp-stub">
            <p className="cp-total"><span>{care.total}</span><strong data-money-for={productId} data-reserve-price>{paymentAmount(due ? due.priceVnd : offer.amount, locale)}{due?.tier ? <small data-reserve-list-price>{locale === 'vi' ? 'thường' : 'usually'} {paymentAmount(due.listPriceVnd, locale)}</small> : null}{productId === 'one-to-one' ? <small>{locale === 'vi' ? '8 buổi' : '8 lessons'}</small> : null}</strong></p>
            <p className="cp-ref"><span>{care.code}</span><b>{confirmation ? confirmation.memo : care.codeLater}</b></p>
          </div>
          {look === 'family' && terms ? <div className="cp-terms">{terms}</div> : null}
        </section>

        {intro ? null : reassurance}
      </div>

      <div className="cp-main ielts-tool-content">
        {intro ? reassurance : null}
        {isStory && (
          <section className="ielts-tool-card" aria-labelledby="reserve-summary-heading" data-reserve-summary>
            <h2 id="reserve-summary-heading">{glue(summary.heading)}</h2>
            <p className="mt-2">{summary.intro}</p>
            <p className="mt-2 font-semibold">{summary.readFirst}</p>
            <p className="mt-2">{t.groupDetails}</p>
            <div className="mt-6 space-y-6">
              <StoryClubTryIt locale={locale} as="h3" id="reserve-try-it">
                <a className="insights-button-primary mt-4 max-w-md" href={withFirstTouch(STORY_CLUB_TRY_IT_ZALO_HREF_RESERVE, firstTouch)} target="_blank" rel="noopener noreferrer nofollow" data-cta="story-club-try-it-zalo">{tryIt.cta}</a>
                <p className="mt-2 text-sm">{tryIt.note}</p>
              </StoryClubTryIt>
              <StoryClubPaidRound locale={locale} as="h3" id="reserve-paid-round" />
              <StoryClubRefund locale={locale} as="h3" id="reserve-refund" />
            </div>
          </section>
        )}

        {!isStory && <OrderSummary productId={productId} locale={locale} accepted={Boolean(confirmation)} delivered={filesShown} />}

        {confirmation ? (
          <section ref={confirmationRef} className="ielts-tool-card scroll-mt-28" aria-labelledby="reserve-confirmation" data-payment-instructions>
            <h2 id="reserve-confirmation" tabIndex={-1} className="outline-none">{t.pay}</h2>
            {contactSent ? null : <CheckoutSteps locale={locale} current={contactFormOpen || payFinal ? 3 : 2} paidLabel={glue(t.ivePaid)} />}
            {isStory && <p className="mt-2 font-semibold" data-pay-rules>{summary.beforePaying} {storyClubTryItContent[locale].refund.points[0]}</p>}
            <PayStep key={confirmation.memo} locale={locale} amount={confirmation.amount} memo={confirmation.memo} productId={productId} contactSent={contactSent} onPayState={onPayState} delivered={filesShown}
              delivery={autoDelivered && submissionKey.current ? <OrderDownload quiet proof={{ code: confirmation.memo, key: submissionKey.current }} refresh={contactSent} onReady={() => setFilesShown(true)} /> : undefined} />
            {isStory && !payFinal && storyClubTierForAmount(confirmation.amount) ? <p className="mt-3 font-semibold" data-payment-valid-until>{locale === 'vi'
              ? `Số tiền này có hiệu lực đến ${storyClubTierForAmount(confirmation.amount)!.untilLabel.vi} ${STORY_CLUB_TIME_ZONE_LABEL.vi}. Khoản chuyển đến muộn tối đa ${STORY_CLUB_GRACE_MINUTES} phút vẫn được chấp nhận; muộn hơn sẽ được thầy Jay kiểm tra thủ công qua Zalo.`
              : `This amount is valid until ${storyClubTierForAmount(confirmation.amount)!.untilLabel.en} ${STORY_CLUB_TIME_ZONE_LABEL.en}. A payment that arrives up to ${STORY_CLUB_GRACE_MINUTES} minutes later is still accepted; after that Mr. Jay checks it by hand on Zalo.`}</p> : null}
            {payFinal ? null : <><p className="mt-4">{locale === 'vi' ? 'Quét mã bằng ứng dụng ngân hàng và kiểm tra đúng số tiền trước khi xác nhận.' : 'Scan with your banking app and verify the exact amount before confirming.'}{autoDelivered ? null : locale === 'vi' ? ' Thông tin cá nhân chỉ cần nhập sau khi thanh toán.' : ' You only need to enter personal details after paying.'}</p>
            <a rel="nofollow" className="cp-ask underline" href={withFirstTouch(checkoutZaloHref(productId, 'checkout', 'prepayment-question'), firstTouch)}>{t.question}</a></>}
            {!contactFormOpen && <button type="button" className="insights-button-primary mt-5 block" onClick={() => { goOnAt.current = '#reserve-form-heading'; setContactFormOpen(true); }} data-open-contact-form>{glue(t.ivePaid)}</button>}
          </section>
        ) : (
          <section className="ielts-tool-card" aria-live="polite" data-payment-preparing data-payment-gate>
            <h2>{glue(t.getCodeHeading)}</h2>
            <CheckoutSteps locale={locale} current={1} paidLabel={glue(t.ivePaid)} />
            {/* Story Club's own words point to the button below them; a product's words stand beside the button, or right under it on a phone. */}
            {isStory ? <p className="cp-explain">{t.getCodeText}</p> : null}
            <div className="cp-gate">
              <div>
                {autoDelivered ? (
                  <form ref={openForm} className="cp-form" method="post" noValidate onSubmit={(event) => { event.preventDefault(); void preparePayment(); }} data-buyer-email-form>
                    <div>
                      <label htmlFor="buyer-email" className="block font-semibold">{t.email}<input className={FIELD} id="buyer-email" name="email" type="email" autoComplete="email" maxLength={254} required value={buyerEmail} onChange={(event) => { setBuyerEmail(event.target.value); if (isValidContactEmail(event.target.value)) setEmailError(''); }} aria-invalid={emailError ? true : undefined} aria-describedby={emailError ? 'buyer-email-error' : locale === 'en' ? 'buyer-email-hint' : undefined} /></label>
                      {emailError ? <p id="buyer-email-error" role="alert" className="cp-error">{emailError}</p> : null}
                      {locale === 'en' ? <p id="buyer-email-hint" className="cp-note mt-1">Your receipt and download link go to this address. Please check it before you pay.</p> : null}
                    </div>
                    <ConsentTick locale={locale} errorId="buyer-consent-error" wrong={consentError} announce={!emailError} checked={buyerConsent} onChange={(event) => { setBuyerConsent(event.target.checked); if (event.target.checked) setConsentError(false); }} />
                    <button type="submit" className="insights-button-primary w-full" disabled={preparing} aria-busy={preparing} aria-describedby={isStory ? undefined : 'get-code-note'} data-get-payment-code>{preparing ? t.getCodePreparing : t.getCode}</button>
                  </form>
                ) : <button type="button" className="insights-button-primary w-full" onClick={() => void preparePayment()} disabled={preparing} aria-busy={preparing} aria-describedby={isStory ? undefined : 'get-code-note'} data-get-payment-code>{preparing ? t.getCodePreparing : t.getCode}</button>}
                {offerClosed ? <><p role="alert" className="cp-error mt-3" data-offer-closed>{t.closed}</p><p><a rel="nofollow" className="cp-ask underline" href={withFirstTouch(checkoutZaloHref(productId, 'checkout', 'offer-closed'), firstTouch)}>{t.zalo}</a></p></> : null}
                {prepareError ? <><p role="alert" className="cp-error mt-3">{prepareError}</p><p className="mt-3" data-prepare-fallback>{t.qrFallback}: <a rel="nofollow" className="underline" href={withFirstTouch(checkoutZaloHref(productId, 'checkout', 'prepare-failed'), firstTouch)}>{t.zalo}</a></p></> : null}
              </div>
              {isStory ? null : <div className="cp-aside cp-note">
                <p id="get-code-note">{t.getCodeTextProduct}</p>
                {FIXED_ORDER_CODES[productId] ? <p data-checkout-order-code={productId}>{ORDER_CODE_COPY[locale].before} <strong>{FIXED_ORDER_CODES[productId]}</strong>{ORDER_CODE_COPY[locale].after}</p> : null}
              </div>}
            </div>
          </section>
        )}

        {confirmation && contactFormOpen && !contactSent ? (
          <section className="ielts-tool-card" aria-labelledby="reserve-form-heading">
            <h2 id="reserve-form-heading" tabIndex={-1} className="outline-none">{locale === 'vi' ? 'Thông tin liên hệ của bạn' : 'Your contact details'}</h2>
            <p className="mt-2">{t.formDetails}</p>
            <form ref={openForm} className="cp-form max-w-xl" aria-labelledby="reserve-form-heading" method="post" onSubmit={onSubmit} noValidate data-reserve-form
              onChange={(event) => { const box = event.target as unknown as HTMLInputElement; const edited = box.name === 'consent' ? 'consent' : box.id.split('-')[1]; setWrong((boxes) => boxes.filter((name) => name !== edited)); }}>
              <div><label htmlFor="reserve-name" className="block font-semibold">{t.name}<input className={FIELD} id="reserve-name" name="name" autoComplete="name" maxLength={120} required {...wrongMarks('name')} /></label>{note('name')}</div>
              <div><label htmlFor="reserve-email" className="block font-semibold">{t.email}<input className={FIELD} id="reserve-email" name="email" type="email" autoComplete="email" maxLength={254} required defaultValue={buyerEmail} {...wrongMarks('email')} /></label>{note('email')}</div>
              <div><CountryLocationField id="reserve-location" name="location" label={t.location} locale={locale} required />{note('location')}</div>
              <div>
                <div className="block font-semibold"><span>{t.phone}</span><PhoneNumberField id="reserve-phone" name="phone" label={t.phone} locale={locale} className="mt-1" placeholder={locale === 'vi' ? 'Nhập số điện thoại' : 'Enter phone number'} required invalid={isWrong('phone')} describedBy={error || isWrong('phone') ? 'reserve-phone-hint reserve-error' : 'reserve-phone-hint'} /></div>
                {note('phone')}
                <p id="reserve-phone-hint" className="cp-note mt-1">{t.phoneHint}</p>
              </div>
              {isStory && <><div><label htmlFor="reserve-childAge" className="block font-semibold">{t.age} ({locale === 'vi' ? 'không bắt buộc' : 'optional'})<select className={FIELD} id="reserve-childAge" name="childAge" defaultValue="" {...wrongMarks('childAge')}><option value="">—</option>{[5, 6, 7, 8].map(age => <option key={age} value={age}>{age}</option>)}</select></label>{note('childAge')}</div>
              <div><label htmlFor="reserve-group" className="block font-semibold">{t.group} ({locale === 'vi' ? 'không bắt buộc' : 'optional'})<select className={FIELD} id="reserve-group" name="group" defaultValue="" {...wrongMarks('group')}><option value="">—</option>{STORY_CLUB_GROUPS.map(group => <option key={group.id} value={group.id}>{group.label[locale]}</option>)}</select></label>{note('group')}</div></>}
              <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <ConsentTick locale={locale} errorId="reserve-consent-error" wrong={isWrong('consent')} announce={!fieldsWrong} />
              {error ? <p id="reserve-error" role="alert" className="cp-error">{error}</p> : null}
              <button className="insights-button-primary" type="submit" disabled={sending} aria-busy={sending}>{glue(t.submit)}</button>
            </form>
          </section>
        ) : contactSent && emailUnchanged && confirmation ? (
          <div role="status" lang="en" className="ielts-tool-card" data-email-unchanged>
            <p className="font-semibold">The email on your order has not changed.</p>
            <p className="mt-2">Your receipt and download link go to the email you gave before you paid, not to the one you just entered. If you cannot open that inbox, write to <a className="underline" href="mailto:info@jurassiclearning.com">info@jurassiclearning.com</a> with your order code {confirmation.memo}.</p>
          </div>
        ) : contactSent ? <p role="status" className="ielts-tool-card font-semibold">{t.thanks}</p> : null}
        {isStory && <p className="cp-note">{locale === 'vi' ? 'Sau khi bạn thanh toán và gửi thông tin liên hệ, thầy Jay sẽ liên hệ qua Zalo để xác nhận chỗ học của bé.' : 'After you pay and send your contact details, Mr. Jay will contact you on Zalo to confirm your child’s place in the group.'}</p>}
        {isStory && <div className="cp-links"><a href={STORY_CLUB_SAMPLE_URL} data-reserve-sample>{t.sample}</a></div>}
      </div>
    </main>
  );
}
