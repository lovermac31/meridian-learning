// Pay-as-you-go campaign (WWL-PAYG-20261210-01). Edit here only.
// Window approved 10 Dec 2026: 14 Dec 00:00 to 20 Dec 23:59 Vietnam time. Empty start or end = never shown.
// Copy and image: Revenue Desk pack PAYG-AD-PACK-2026-12-10.
import type {PaygConfig} from './payg';

export const PAYG: PaygConfig = {
  id: 'wwl-payg-20261210-01',
  start: '2026-12-14T00:00:00+07:00',
  end: '2026-12-21T00:00:00+07:00',
  image: '/images/payg/hero.webp',
  routes: ['/', '/products', '/story-club', '/free-stories'],
  copy: {
    en: {
      headline: 'Pay as you go',
      price: '1-to-1 English with Mr. Jay: 800,000₫ per 60-minute lesson',
      scarcity: 'Lesson times are first come, first served.',
      closes: 'Booking window closes 20 December.',
      cta: 'Ask about one lesson',
      href: '/products/one-to-one',
      later: 'Not now',
      close: 'Close',
    },
    vi: {
      headline: 'Học buổi nào, trả buổi đó',
      price: 'Học 1 kèm 1 với thầy Jay: 800.000₫ một buổi 60 phút',
      scarcity: 'Ai đặt giờ trước được xếp trước.',
      closes: 'Nhận đặt lịch đến hết ngày 20/12.',
      cta: 'Hỏi lịch học một buổi',
      href: '/vi/products/one-to-one',
      later: 'Để sau',
      close: 'Đóng',
    },
  },
};
