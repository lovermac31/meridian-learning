// The academy footer's words and links. They repeat the main site's footer (src/components/Footer.tsx and
// src/i18n/content/overhaul.ts `footer`), because this app is built on its own; tests/academy-footer.test.ts in the main
// site fails when the two differ. Kept apart from the component so a plain Node test can import it.
import type { HeaderLang } from "./headerProducts";

export type FooterLink = { label: string; href: string };

export const FOOTER = {
  en: {
    body: "Story-led lessons help children and teens explain ideas with details from real books. They learn to speak with confidence and to write clearly.",
    navLabel: "Footer",
    exploreLabel: "Explore",
    explore: [
      { label: "Reading & Story Adventures", href: "/student-academy" },
      { label: "Story Club (ages 5–8)", href: "/story-club" },
      { label: "Private English lessons", href: "/private-lessons" },
      { label: "Academic Framework", href: "/framework" },
      { label: "Products & prices", href: "/products" },
    ],
    schoolsLabel: "For schools",
    schools: [
      { label: "Knowledge Hub", href: "/knowledge" },
      { label: "Curriculum Series", href: "/series/compare" },
      { label: "Thinking Cycle", href: "/thinking-cycle/compare" },
      { label: "School Framework", href: "/school-framework" },
      { label: "For Companies", href: "/companies" },
    ],
    practiceLabel: "Practice and lessons",
    practice: [
      { label: "Level stories", href: "/student-academy/stories" },
      { label: "Preparing for IELTS? Visit JurassicIELTS.", href: "https://jurassicielts.com/?utm_source=jurassiclearning&utm_medium=footer&utm_campaign=ielts-move" },
    ],
    moreLabel: "More learning resources",
    moreNavLabel: "Further resources",
    more: [
      { label: "CEFR alignment", href: "/cefr-alignment" },
      { label: "Teacher standards", href: "/teacher-standards" },
      { label: "WorldWise Learning", href: "/worldwise" },
      { label: "About Mr. Jay Adams", href: "/about/nathaniel-jay-adams" },
    ],
    utilityLabel: "Contact and legal",
    utility: [
      { label: "Contact", href: "/get-started" },
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" },
      { label: "Site map", href: "/site-map" },
      { label: "WorldWise Learning", href: "https://worldwiselearning.app" },
    ],
    opensInNewTab: "(opens in a new tab)",
    institutionalLead: "Looking for university AI governance, Circular 54 readiness, or school curriculum licensing? Visit",
    notice: "Jurassic Learning™ is an independent education provider operated by WorldWise Learning in Hanoi, Vietnam. Contact: info@jurassiclearning.com, Zalo/Phone +84 396 085 076. It is not affiliated with or endorsed by IELTS, IDP, the British Council, or Cambridge. Band figures are coaching estimates, never guaranteed official exam scores.",
    legalLabel: "Legal & privacy requests:",
    copyright: "© 2026 World Wise Learning. All rights reserved.",
    trademark: "Jurassic Learning™ is a trademark of World Wise Learning.",
  },
  vi: {
    body: "Những bài học xoay quanh câu chuyện giúp trẻ em và tuổi teen giải thích ý tưởng bằng chi tiết từ sách thật. Các em tự tin nói thành lời và viết mạch lạc.",
    navLabel: "Chân trang",
    exploreLabel: "Khám phá",
    explore: [
      { label: "Đọc sách & Phiêu lưu truyện (trang tiếng Anh)", href: "/student-academy" },
      { label: "Câu lạc bộ Truyện (5–8 tuổi)", href: "/vi/story-club" },
      { label: "Học tiếng Anh 1 kèm 1", href: "/vi/private-lessons" },
      { label: "Khung học thuật", href: "/vi/framework" },
      { label: "Sản phẩm & bảng giá", href: "/vi/products" },
    ],
    schoolsLabel: "Dành cho trường học",
    schools: [
      { label: "Trung tâm kiến thức (trang tiếng Anh)", href: "/knowledge" },
      { label: "Bộ giáo trình", href: "/vi/series/compare" },
      { label: "Thinking Cycle", href: "/vi/thinking-cycle/compare" },
      { label: "Khung chương trình cho trường (trang tiếng Anh)", href: "/school-framework" },
      { label: "Cho doanh nghiệp (trang tiếng Anh)", href: "/companies" },
    ],
    practiceLabel: "Luyện tập và bài học",
    practice: [
      { label: "Truyện theo cấp độ", href: "/vi/student-academy/stories" },
      { label: "Đang luyện thi IELTS? Xem JurassicIELTS.", href: "https://jurassicielts.com/vi/?utm_source=jurassiclearning&utm_medium=footer&utm_campaign=ielts-move" },
    ],
    moreLabel: "Thêm tài liệu học tập",
    moreNavLabel: "Tài liệu bổ sung",
    more: [
      { label: "Đối chiếu CEFR", href: "/cefr-alignment" },
      { label: "Tiêu chuẩn giáo viên", href: "/teacher-standards" },
      { label: "WorldWise Learning", href: "/worldwise" },
      { label: "Về thầy Jay Adams", href: "/vi/ve-thay-jay-adams" },
    ],
    utilityLabel: "Liên hệ và pháp lý",
    utility: [
      { label: "Liên hệ", href: "/vi/get-started" },
      { label: "Quyền riêng tư", href: "/vi/legal/privacy" },
      { label: "Điều khoản", href: "/vi/legal/terms" },
      { label: "Sơ đồ trang", href: "/vi/so-do-trang" },
      { label: "WorldWise Learning", href: "https://worldwiselearning.app" },
    ],
    opensInNewTab: "(mở trong thẻ mới)",
    institutionalLead: "Bạn đang tìm giải pháp quản trị AI cho trường đại học, hay đang chuẩn bị theo Thông tư 54? Hay cần cấp phép chương trình cho trường học? Mời bạn ghé",
    notice: "Jurassic Learning™ là đơn vị giáo dục độc lập do WorldWise Learning vận hành tại Hà Nội, Việt Nam. Liên hệ: info@jurassiclearning.com, Zalo/Điện thoại +84 396 085 076. Đơn vị không liên kết và không được IELTS, IDP, British Council hay Cambridge xác nhận. Các mức band là ước tính trong quá trình học, không bao giờ là điểm thi chính thức được bảo đảm.",
    legalLabel: "Yêu cầu pháp lý & quyền riêng tư:",
    copyright: "© 2026 World Wise Learning. Bảo lưu mọi quyền.",
    trademark: "Jurassic Learning™ là nhãn hiệu của World Wise Learning.",
  },
} as const satisfies Record<HeaderLang, unknown>;

/** Two links the main footer does not have: this app's own evidence policy, and Family Rewards while that programme is open. */
export const EVIDENCE_LINK: FooterLink = { label: "Claims & Evidence Policy", href: "/evidence" };
export const FAMILY_REWARDS_LABEL = "Family Rewards";

/** The profiles we keep up: the main site's src/config/socialLinks.ts. */
export const SOCIAL_LINKS: readonly FooterLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/144143182/" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61570824718837" },
  { label: "Instagram", href: "https://www.instagram.com/jurassicenglish.vn" },
];
