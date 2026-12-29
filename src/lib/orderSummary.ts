import type { Locale } from '../i18n/locales';
import { PRODUCTS } from '../i18n/content/products';
import { getLocalizedHref } from '../i18n/localizedHref';
import { paidOffer, paymentAmount } from '../config/payment';
import { AUTO_DELIVERED_PRODUCTS } from './orderDownload';
import { addSecondCurrency } from '../money/currency';

// The Vietnamese line keeps the general wording until a native reader has approved a new one.
const AUTO_FILES_EN = 'Download from this site after payment, with a code sent to your email.';

// The written order summary the product pages promise "before payment" (site dry run, 22 Dec 2026, F2 and F4).
// Every line restates copy that is already published: the product card, the delivery line and terms section 6.3.
// Offers that are not PRODUCTS entries (Live Check, mock report, holiday sets) bring their own terms; Story Club has its own summary.
const COPY = {
  en: {
    heading: 'Your order summary', intro: 'Please read this before you ask for a payment code.',
    item: 'What you are buying', inside: 'What you get', price: 'Total price', use: 'Who may use it', made: 'How it was made', delivery: 'How you get it', refund: 'Refunds', terms: 'Read the full terms',
    lessons: '8 lessons', once: 'one payment',
    files: 'Your files arrive by Google Drive within 24 hours.',
    refundDigital: 'Digital curriculum materials and downloaded resources are non-refundable once accessed.',
    refundLive: 'Refunds are assessed on a case-by-case basis. Please ask Mr. Jay on Zalo if you have a question before you pay.',
    timeHeading: 'Agree a time first', time: 'Confirm a time with us before paying.', timeCta: 'Ask about lesson times on Zalo',
    accept: 'By pressing the button below you accept this order summary. Nothing is charged at that point.',
  },
  vi: {
    heading: 'Tóm tắt đơn hàng', intro: 'Vui lòng đọc phần này trước khi lấy mã thanh toán.',
    item: 'Sản phẩm', inside: 'Bạn nhận được', price: 'Tổng tiền', use: 'Ai được sử dụng', made: 'Cách thực hiện', delivery: 'Cách nhận', refund: 'Hoàn tiền', terms: 'Đọc đầy đủ điều khoản',
    lessons: '8 buổi', once: 'thanh toán một lần',
    files: 'Tài liệu được gửi qua Google Drive trong vòng 24 giờ.',
    refundDigital: 'Tài liệu chương trình số và các tài nguyên đã tải xuống sẽ không được hoàn tiền sau khi đã được truy cập.',
    refundLive: 'Yêu cầu hoàn tiền được xem xét theo từng trường hợp. Vui lòng hỏi thầy Jay qua Zalo nếu bạn có câu hỏi trước khi thanh toán.',
    timeHeading: 'Thống nhất lịch trước', time: 'Xác nhận lịch với chúng tôi trước khi thanh toán.', timeCta: 'Hỏi lịch học qua Zalo',
    accept: 'Khi bấm nút bên dưới, bạn đồng ý với bản tóm tắt đơn hàng này. Bạn chưa bị trừ tiền ở bước đó.',
  },
} as const;

export function orderSummary(productId: string, locale: Locale) {
  const product = PRODUCTS.find((entry) => entry.id === productId);
  const offer = paidOffer(productId);
  if (!product || !offer || productId === 'story-club') return null;
  const t = COPY[locale];
  const card = product[locale];
  const lessons = productId === 'one-to-one';
  return {
    t,
    needsTime: lessons,
    termsHref: getLocalizedHref('/terms', locale),
    rows: [
      { key: 'item', label: t.item, value: card.title },
      { key: 'inside', label: t.inside, value: card.inside },
      { key: 'price', label: t.price, value: `${addSecondCurrency(paymentAmount(offer.amount, locale), { vi: locale === 'vi', productId })} · ${lessons ? t.lessons : t.once}` },
      // The buyer's limits come before any payment step. A full licence text already stands on the order ticket, so it is not said twice.
      ...(product.licence ? [] : [{ key: 'use', label: t.use, value: card.forWho }]),
      ...(product.credit ? [{ key: 'made', label: t.made, value: product.credit[locale] }] : []),
      { key: 'delivery', label: t.delivery, value: product.deliveryLine?.[locale] ?? (AUTO_DELIVERED_PRODUCTS.has(product.id) && locale === 'en' ? AUTO_FILES_EN : product.delivery ? t.files : card.label) },
      { key: 'refund', label: t.refund, value: product.delivery ? t.refundDigital : t.refundLive },
    ],
  };
}
