// The academy header's links and buttons. They repeat the main site's header (src/i18n/content/overhaul.ts `nav` and
// src/lib/headerCta.ts), because this app is built on its own; tests/academy-header.test.ts in the main site fails when
// the two differ. Kept apart from the components so a plain Node test can import it.
import { getHeaderProducts, type HeaderLang } from "./headerProducts";

export type HeaderLink = { key: string; label: string; desc: string; href: string };

const OTHER_LINKS = {
  en: {
    reading: { label: "Kids Academy", desc: "Reading & Story Adventures", href: "/student-academy" },
    speaking: { label: "Private lessons", desc: "One-to-one English lessons from age 6", href: "/private-lessons" },
    storyclub: { label: "Story Club", desc: "Online story groups for children aged 5–8", href: "/story-club" },
    teachers: { label: "For teachers", desc: "Lesson packs, centre licence and training", href: "/products?for=teachers" },
  },
  vi: {
    reading: { label: "Học viện Thiếu nhi", desc: "Đọc sách & Phiêu lưu truyện", href: "/vi/student-academy/stories" },
    speaking: { label: "Học 1 kèm 1", desc: "Buổi học tiếng Anh 1 kèm 1 từ 6 tuổi", href: "/vi/private-lessons" },
    storyclub: { label: "Câu lạc bộ Truyện", desc: "Nhóm học trực tuyến qua truyện cho bé 5–8 tuổi", href: "/vi/story-club" },
    teachers: { label: "Cho giáo viên", desc: "Bộ giáo án, giấy phép trung tâm và đào tạo", href: "/vi/products?for=teachers" },
  },
} as const;

/** The five doors, in the main header's order. */
export function getHeaderLinks(lang: HeaderLang): HeaderLink[] {
  const other = OTHER_LINKS[lang];
  const products = getHeaderProducts(lang);
  return [
    { key: "reading", ...other.reading },
    { key: "speaking", ...other.speaking },
    { key: "storyclub", ...other.storyclub },
    { key: "products", label: products.label, desc: "", href: products.href },
    { key: "teachers", ...other.teachers },
  ];
}

export const HEADER_PRICING = {
  en: { label: "Pricing", href: "/pricing" },
  vi: { label: "Bảng giá", href: "/vi/pricing" },
} as const;

export const HEADER_BUSINESS = {
  en: { label: "Business English for adults", href: "/business-english" },
  vi: { label: "Tiếng Anh cho người đi làm", href: "/vi/business-english" },
} as const;

/** This app's pages for school leaders: their next step is a conversation, not a child's lesson. */
export function isSchoolPage(pathname: string) {
  return /^\/(?:school-framework|evidence)(?:\/|$)/.test(pathname);
}

/** The header button: the page's own next step, as on the main site (ADR-20261223-FAMILY-SITE for family pages). */
export function getHeaderCta(pathname: string, lang: HeaderLang) {
  if (isSchoolPage(pathname)) {
    const label = lang === "vi" ? "Đặt lịch Tư vấn" : "Book a Discovery Call";
    return { label, short: label, href: lang === "vi" ? "/go/zalo?utm_source=discovery&utm_content=book-call&locale=vi" : "/discovery" };
  }
  return lang === "vi"
    ? { label: "Đặt buổi học tiếng Anh 1 kèm 1", short: "Đặt buổi học 1 kèm 1", href: "/vi/private-lessons" }
    : { label: "Book a Private English Lesson", short: "Book a Private Lesson", href: "/private-lessons" };
}

/**
 * EN | VI always opens a page that speaks the language. Only the stories page exists in both, so VI on the other family
 * pages opens the Vietnamese stories page, and VI on a school page opens the Vietnamese school packs (as VI_SCHOOLS in the
 * main site's LanguageSwitcher.tsx).
 */
export function getLanguageHrefs(pathname: string) {
  const stories = /^(?:\/vi)?\/student-academy\/stories\/?$/.test(pathname);
  return {
    en: stories ? "/student-academy/stories" : pathname,
    vi: isSchoolPage(pathname) ? "/vi/products?for=schools" : "/vi/student-academy/stories",
  };
}
