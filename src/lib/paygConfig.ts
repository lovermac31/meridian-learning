// Pay-as-you-go campaign (WWL-PAYG-20261210-01). Edit here only.
// HIDDEN BY DEFAULT: the pop-up renders only when both start and end are set, e.g. '2026-12-15T00:00:00+07:00'.
// Copy and image are placeholders until the Revenue Desk supplies the final versions; the Vietnamese needs review.
import type {PaygConfig} from './payg';

export const PAYG: PaygConfig = {
  id: 'wwl-payg-20261210-01',
  start: '',
  end: '',
  image: '/images/payg/placeholder.webp',
  routes: ['/', '/products', '/story-club', '/free-stories'],
  copy: {
    en: {
      eyebrow: 'Pay as you go',
      headline: 'Your English. Your schedule. Your choice.',
      price: '60-minute 1-to-1 lesson with Mr. Jay: 800,000 VND.',
      closes: 'Booking window closes on {date}. First come, first served.',
      cta: 'Book one session',
      href: 'https://jurassicielts.com/ai-speaking/lessons?pack=lesson_single&utm_source=jurassicenglish&utm_medium=popup&utm_campaign=payg',
      later: 'Not now',
      close: 'Close',
    },
    vi: {
      eyebrow: 'Học buổi nào, trả buổi đó',
      headline: 'Tiếng Anh của bạn. Lịch của bạn. Lựa chọn của bạn.',
      price: 'Buổi học 1 kèm 1 60 phút với thầy Jay: 800.000₫.',
      closes: 'Đợt đặt lịch kết thúc ngày {date}. Ai đặt trước được xếp trước.',
      cta: 'Đặt một buổi',
      href: 'https://jurassicielts.com/ai-speaking/vi/lessons?pack=lesson_single&utm_source=jurassicenglish&utm_medium=popup&utm_campaign=payg',
      later: 'Để sau',
      close: 'Đóng',
    },
  },
};
