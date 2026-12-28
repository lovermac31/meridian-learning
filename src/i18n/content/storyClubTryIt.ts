/**
 * Story Club: the free try-it and the paid round, as one set of facts shared by /story-club and /story-club/reserve.
 *
 * Decided by Jay on 4 Nov 2026 (final): Saturday 7 Nov 2026, 9:00 Hanoi time, is a FREE 30-minute Story Time for new
 * families. Registration is a Zalo message before Friday 6 Nov, 20:00. With fewer than 2 children registered, the try-it
 * moves to Saturday 14 Nov. The paid round is 4 weekly sessions at 590.000 VND from Saturday 21 Nov; parents decide after
 * trying. No promised scores or results.
 *
 * UPDATE 2 Dec 2026 (master decision): no free try-it is scheduled, so the block now describes a paid session (facts the page
 * already stated: (first-session date removed 22 Dec 2026, pending Raquel's confirmation), 30 minutes on Google Meet, up to 6 children, parent beside the child,
 * never recorded). The export names (tryIt, STORY_CLUB_TRY_IT_ZALO_HREF) stay so the Zalo click tracking is unchanged.
 *
 * THE DATES BELOW ARE TIME-BOUND. After the first paid round starts, replace them with the next cohort's dates
 * (or remove the try-it block). The Vietnamese is AI-written and waits for Jay's read.
 */
import type { Locale } from '../locales';
import { STORY_CLUB_PRICE_VND } from '../../config/storyClubReserve';
import { STORY_CLUB_NEXT_DATE_PENDING, storyClubOfferLine, storyClubScheduleLine } from '../../config/storyClubOffer';

export const STORY_CLUB_SESSIONS = 4;
export const STORY_CLUB_SESSION_VND = STORY_CLUB_PRICE_VND / STORY_CLUB_SESSIONS; // 147.500 VND, the per-session make-up/return amount
export const STORY_CLUB_MAX_CHILDREN = 6;
export const STORY_CLUB_MIN_CHILDREN_FOR_TRY_IT = 2;

/** The existing Zalo link mechanism (api/go/zalo.ts counts the click as `zalo_click`); only the utm_content is new. */
export const STORY_CLUB_TRY_IT_ZALO_HREF = '/go/zalo?utm_source=story-club&utm_content=try-it-register';
/** The waiting list (23 Dec 2026): the same Zalo mechanism; nothing is stored by the site. */
export const STORY_CLUB_WAITING_HREF = '/go/zalo?utm_source=story-club&utm_content=waiting-list';
export const STORY_CLUB_TRY_IT_ZALO_HREF_RESERVE = '/go/zalo?utm_source=reserve&utm_content=try-it-register';

/** `live` facts re-render in the browser without the dates that have passed (StoryClubLiveLine); `suffix` follows the live text. */
type Fact = { label: string; value: string; live?: 'offer' | 'schedule'; suffix?: string };

export type StoryClubTryItCopy = {
  /** One line for the hero of /story-club. */
  heroLine: string;
  tryIt: { heading: string; facts: Fact[]; cta: string; note: string };
  paid: { heading: string; facts: Fact[] };
  refund: { heading: string; points: string[] };
  /** Reserve page only: the written summary that comes before any payment instruction. */
  summary: { heading: string; intro: string; readFirst: string; beforePaying: string };
};


export const storyClubTryItContent: Record<Locale, StoryClubTryItCopy> = {
  en: {
    heroLine: `${STORY_CLUB_NEXT_DATE_PENDING.en} 30\u00a0minutes · Google\u00a0Meet · never recorded`,
    tryIt: {
      heading: 'How a Story Club session works',
      facts: [
        { label: 'When', value: `${storyClubScheduleLine('en')}`, live: 'schedule' },
        { label: 'How long', value: '30 minutes.' },
        { label: 'Where', value: 'Google Meet. We send the link to registered parents on the morning of the session.' },
        { label: 'Who', value: `Children aged 5–8, at most ${STORY_CLUB_MAX_CHILDREN} children. A parent sits beside the child.` },
        { label: 'Rules', value: 'The session is not recorded.' },
        { label: 'Questions', value: 'Message us on Zalo. No payment is needed now.' },
      ],
      cta: 'Message Mr. Jay on Zalo to ask about a place',
      note: 'You can ask Mr. Jay on Zalo before paying.',
    },
    paid: {
      heading: 'The paid round: 4 weeks',
      facts: [
        { label: 'Price', value: storyClubOfferLine('en'), live: 'offer' },
        { label: 'When', value: `${storyClubScheduleLine('en')} 30 minutes on Google Meet.`, live: 'schedule', suffix: ' 30 minutes on Google Meet.' },
        { label: 'Who', value: `Children aged 5–8, up to ${STORY_CLUB_MAX_CHILDREN} children per group.` },
        { label: 'Before you pay', value: 'No payment is needed now. Join the waiting list and we will tell you when the next dates open.' },
        { label: 'What it is', value: 'Story time, speaking practice and a personal reply from Mr. Jay. We do not promise exam scores or results.' },
      ],
    },
    refund: {
      heading: 'Refunds and cancelled sessions',
      points: [
        'Full refund on request before the first paid session, within 24 hours of paying.',
        'If Mr. Jay cancels a session, you can have a replacement session or a refund of 147,500₫, the price of one session (25% of the original four-session price).',
      ],
    },
    summary: {
      heading: 'Summary: read this before you pay',
      intro: 'Here is what Story Club is, when it meets, who it is for, the rules and the refund rule. The payment details come after this summary.',
      readFirst: 'Please read this summary, and ask Mr. Jay on Zalo if you have a question before you pay.',
      beforePaying: 'By paying you accept the rules and the refund rule in this summary.',
    },
  },
  vi: {
    heroLine: `${STORY_CLUB_NEXT_DATE_PENDING.vi} 30\u00a0phút · Google\u00a0Meet · không bao giờ ghi âm, ghi\u00a0hình`,
    tryIt: {
      heading: 'Một buổi Câu lạc bộ Truyện diễn ra thế nào',
      facts: [
        { label: 'Khi nào', value: `${storyClubScheduleLine('vi')}`, live: 'schedule' },
        { label: 'Thời lượng', value: '30 phút.' },
        { label: 'Ở đâu', value: 'Google Meet. Chúng tôi gửi đường dẫn cho phụ huynh đã đăng ký vào sáng ngày học.' },
        { label: 'Dành cho ai', value: `Bé 5–8 tuổi, tối đa ${STORY_CLUB_MAX_CHILDREN} bé. Phụ huynh ngồi cạnh bé.` },
        { label: 'Quy định', value: 'Buổi học không được ghi âm, ghi hình.' },
        { label: 'Câu hỏi', value: 'Nhắn chúng tôi qua Zalo. Hiện chưa cần thanh toán.' },
      ],
      cta: 'Nhắn thầy Jay qua Zalo để hỏi còn chỗ không',
      note: 'Bạn có thể hỏi thầy Jay qua Zalo trước khi thanh toán.',
    },
    paid: {
      heading: 'Vòng học có phí: 4 tuần',
      facts: [
        { label: 'Học phí', value: storyClubOfferLine('vi'), live: 'offer' },
        { label: 'Khi nào', value: `${storyClubScheduleLine('vi')} 30 phút qua Google Meet.`, live: 'schedule', suffix: ' 30 phút qua Google Meet.' },
        { label: 'Dành cho ai', value: `Bé 5–8 tuổi, tối đa ${STORY_CLUB_MAX_CHILDREN} bé mỗi nhóm.` },
        { label: 'Trước khi thanh toán', value: 'Hiện chưa cần thanh toán. Hãy đăng ký danh sách chờ, chúng tôi sẽ báo cho bạn khi có lịch.' },
        { label: 'Nội dung', value: 'Nghe kể chuyện, thực hành nói và phản hồi riêng từ thầy Jay. Chúng tôi không cam kết điểm thi hay kết quả.' },
      ],
    },
    refund: {
      heading: 'Hoàn tiền và buổi học bị hủy',
      points: [
        'Hoàn tiền đầy đủ nếu bạn yêu cầu trước buổi học có phí đầu tiên, trong vòng 24 giờ kể từ khi thanh toán.',
        'Nếu thầy Jay hủy một buổi, bạn có thể chọn học bù hoặc được hoàn lại 147.500₫, bằng học phí một buổi (25% học phí gói 4 buổi).',
      ],
    },
    summary: {
      heading: 'Tóm tắt: vui lòng đọc trước khi thanh toán',
      intro: 'Dưới đây là Câu lạc bộ Truyện là gì, học khi nào, dành cho ai, các quy định và quy định hoàn tiền. Thông tin thanh toán nằm sau bản tóm tắt này.',
      readFirst: 'Vui lòng đọc bản tóm tắt này, và hỏi thầy Jay qua Zalo nếu bạn có câu hỏi trước khi thanh toán.',
      beforePaying: 'Khi thanh toán, bạn đồng ý với các quy định và quy định hoàn tiền trong bản tóm tắt này.',
    },
  },
};
