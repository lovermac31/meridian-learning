import { useState } from 'react';
import type { Locale } from '../i18n/locales';
import { MOCK_REPORT_OFFER } from '../config/payment';
import { StoryClubReservePage } from './StoryClubReservePage';

// Unlisted payment step (noindex, not in the sitemap, not linked from this site): the jurassicielts.com IELTS Mock Tests Full Report pass.
// It reuses the products checkout (prepared code + VietQR + contact form + payment status). It is a payment-only page at a neutral path on
// purpose: every IELTS page on this site was moved to jurassicielts.com (see the redirects in vercel.json), so this one must not read as an
// IELTS selling page. The pass is redeemed on jurassicielts.com with the code shown here. Replace with a jurassicielts.com /solutions/ page
// when that opens (after the 16 Dec hold).
const MOCK_TESTS_URL: Record<Locale, string> = {
  en: 'https://jurassicielts.com/practice/studio/mock/',
  vi: 'https://jurassicielts.com/vi/practice/studio/mock/',
};
const COPY: Record<Locale, { lead: string; points: string[]; back: string }> = {
  en: {
    lead: 'The Full Report pass for the JurassicIELTS mock tests: more attempts, and a report for every test you have taken, with each answer, the evidence and your next lesson. Practice material only: any band shown is an estimate, not an official IELTS result.',
    points: [
      'One payment of 237,000₫ by VietQR bank transfer. Keep the payment code shown after you press the button: it looks like PR1L-ABC123.',
      'When the transfer is received, go to the mock tests page on jurassicielts.com, open the pass step and enter the same email you used to take the tests, together with your payment code.',
      'Each payment code can be used for one email only. If the transfer cannot be matched, message Mr. Jay on Zalo with your code and we will fix it by hand.',
    ],
    back: 'Back to the mock tests',
  },
  vi: {
    lead: 'Gói Báo cáo đầy đủ cho các bài thi thử JurassicIELTS: thêm lượt làm bài và báo cáo cho mọi bài bạn đã làm, kèm từng đáp án, bằng chứng và bài học tiếp theo. Chỉ là tài liệu luyện tập: band hiển thị chỉ là ước tính, không phải kết quả IELTS chính thức.',
    points: [
      'Một lần thanh toán 237.000₫ bằng chuyển khoản VietQR. Hãy giữ mã thanh toán hiện ra sau khi bạn bấm nút: dạng PR1L-ABC123.',
      'Khi khoản chuyển được ghi nhận, vào trang bài thi thử trên jurassicielts.com, mở bước kích hoạt gói và nhập đúng email bạn đã dùng khi làm bài, cùng mã thanh toán.',
      'Mỗi mã thanh toán chỉ dùng được cho một email. Nếu khoản chuyển không khớp, hãy nhắn thầy Jay qua Zalo kèm mã của bạn, chúng tôi sẽ xử lý thủ công.',
    ],
    back: 'Quay lại bài thi thử',
  },
};

export function MockReportPassPage() {
  const [locale] = useState<Locale>(() => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('lang') === 'vi' ? 'vi' : 'en'));
  const c = COPY[locale];
  return <StoryClubReservePage locale={locale} productId={MOCK_REPORT_OFFER.id} intro={() => <div data-mock-report-terms>
    <p className="mt-2">{c.lead}</p>
    <ul className="mt-3 list-disc space-y-1 pl-5">{c.points.map((point) => <li key={point}>{point}</li>)}</ul>
    <p className="mt-3 text-sm"><a href={MOCK_TESTS_URL[locale]} className="font-bold underline underline-offset-4" data-mock-tests-link>{c.back}</a></p>
  </div>} />;
}
