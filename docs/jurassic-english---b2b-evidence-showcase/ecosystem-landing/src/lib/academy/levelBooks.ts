// The one place that maps each Student Academy level to its two original
// storybooks. Cards, the /student-academy/stories collections and tests all
// read from here; never hard-code a book link in a component.
//
// Book ids and titles come from academy-book-pages/data/original-stories.js
// (26 Oct 2026). `accepted` follows the Revenue Decision Log: Level 1 accepted,
// Level 2 done and free (Jay, 26 Oct); Levels 3–5 stay "in preparation" until
// Jay accepts them.
//
// BOOKS_BASE_URL is where the book app is published. While it is empty the
// story items render as "Opening soon" text, never a link, so the public site
// can never ship a localhost or preview-domain book link. Setting it (one edit,
// no trailing slash) turns every accepted story into a link to
// `${BOOKS_BASE_URL}/book.html#<id>` with its cover image.
import { libraryIncludedHref } from "./readingLibrary";

export const BOOKS_BASE_URL = "https://books.jurassiclearning.com";

/** `line` is what happens in the story, in one or two plain sentences: the book's own cover line (`coverLine` in the book
 * app's stories/*.json, read 28 Dec 2026). The cards showed the book's academic theme before, and a parent could not tell the
 * stories apart (design review DR-5). `lineVi` is our translation for the Vietnamese page (native read needed). The book
 * itself is in English, so titles are never translated. */
export type Book = { id: string; title: string; line: string; lineVi: string };

/**
 * `name`: the level's name on the whole site and in the library: Foundation, Development, Expansion, Mastery, Advanced.
 * `nameVi`: the Vietnamese level pages' name (`levelName` in the main site's src/i18n/content/series.ts).
 * `worldVi`: only for a world whose name is a description. Mistwood Harbor and the others are place names and stay English.
 * `cefr`: the pathway card on /student-academy (StudentAcademyOverhaul LEVELS, studentAcademyData.studentLevels).
 * `library`: how many stories the free library holds for the level (books.jurassiclearning.com, data/story-catalog.js,
 * counted 28 Dec 2026; none of them is locked). The two `stories` are the first ones to read.
 * `workbooks`: how many printable story workbooks the level's product on the main site holds (`story-workbooks-lN` in
 * src/i18n/content/products.ts), or 0 for a level that has no such product: then no link to it is shown.
 * `ages`: the age band of the level's Teacher Pack on the main site's /products (src/i18n/content/products.ts `forWho`,
 * repeated in src/lib/routeMetadata.ts). Display strings, never parsed.
 */
export type AcademyLevel = {
  level: 1 | 2 | 3 | 4 | 5;
  world: string;
  worldVi?: string;
  name: string;
  nameVi: string;
  ages: string;
  cefr: string;
  accepted: boolean;
  library: number;
  workbooks: number;
  stories: [Book, Book];
  extras: Book[];
};

export const LEVEL_BOOKS: AcademyLevel[] = [
  {
    level: 1,
    world: "Mistwood Harbor",
    name: "Foundation",
    nameVi: "Nền tảng",
    ages: "4–8",
    cefr: "Pre-A1 / A1",
    accepted: true,
    library: 11,
    workbooks: 11,
    stories: [
      {
        id: "mina-and-the-midnight-drum",
        title: "Mina and the Midnight Drum",
        line: "Mina loves the big drum. Her friend Sami needs a quieter sound. Can they find a song for both of them?",
        lineVi: "Mina rất thích chiếc trống lớn. Bạn Sami lại cần một âm thanh nhỏ hơn. Hai bạn có tìm được một bài hát cho cả hai không?",
      },
      {
        id: "the-lantern-with-two-handles",
        title: "The Lantern With Two Handles",
        line: "Nuri wants to carry the lantern all by herself. But her arm gets tired. What can two friends do with one light?",
        lineVi: "Nuri muốn tự mình cầm chiếc đèn lồng. Nhưng tay bạn mỏi dần. Hai người bạn có thể làm gì với một chiếc đèn?",
      },
    ],
    extras: [
      {
        id: "lina-and-the-orchard-map",
        title: "Lina and the Orchard Map",
        line: "Lina finds a little map with a red apple on it. Where will the orchard path take her and Pip?",
        lineVi: "Lina tìm thấy một tấm bản đồ nhỏ có hình quả táo đỏ. Con đường trong vườn cây sẽ đưa Lina và Pip đến đâu?",
      },
    ],
  },
  {
    level: 2,
    world: "Whispering Woods",
    name: "Development",
    nameVi: "Phát triển",
    ages: "8–10",
    cefr: "A1 / A2",
    accepted: true,
    library: 10,
    workbooks: 9,
    stories: [
      {
        id: "the-bell-that-rang-too-early",
        title: "The Bell That Rang Too Early",
        line: "A bell rings before the market is ready. Pavi thinks she knows who did it, but the clues point somewhere else.",
        lineVi: "Chuông reo khi chợ còn chưa sẵn sàng. Pavi nghĩ mình biết ai đã rung chuông, nhưng các manh mối lại chỉ về hướng khác.",
      },
      {
        id: "the-rain-on-platform-seven",
        title: "The Rain on Platform Seven",
        line: "Rain falls, but the garden tank stays empty. Isha and two neighbours follow the evidence to find what changed.",
        lineVi: "Trời mưa, nhưng bể nước của khu vườn vẫn cạn. Isha và hai người hàng xóm lần theo bằng chứng để tìm ra điều gì đã thay đổi.",
      },
    ],
    extras: [],
  },
  {
    level: 3,
    world: "The Grand Archive",
    name: "Expansion",
    nameVi: "Mở rộng",
    ages: "10–12",
    cefr: "A2 / B1",
    accepted: true,
    library: 10,
    workbooks: 10,
    stories: [
      {
        id: "the-unsent-weather-report",
        title: "The Unsent Weather Report",
        line: "One square on the wetland map stays white. Should Lio wait for the missing number, or prepare for a walk that may not happen?",
        lineVi: "Một ô trên bản đồ vùng đất ngập nước vẫn để trắng. Lio nên chờ con số còn thiếu, hay chuẩn bị cho một chuyến đi bộ có thể sẽ không diễn ra?",
      },
      {
        id: "the-last-seat-on-the-night-ferry",
        title: "The Last Seat on the Night Ferry",
        line: "On the old night ferry’s final crossing, Sela carries a sign that says KEEP OUR FERRY. By the last stop, she has a better question to ask.",
        lineVi: "Trên chuyến cuối cùng của con phà đêm cũ, Sela mang theo tấm biển “Hãy giữ lại con phà của chúng ta”. Đến bến cuối, bạn đã có một câu hỏi hay hơn.",
      },
    ],
    extras: [],
  },
  {
    level: 4,
    world: "Cloudpeak Observatory",
    name: "Mastery",
    nameVi: "Thành thạo",
    ages: "13–15",
    cefr: "B1+ / B2",
    accepted: true,
    library: 10,
    workbooks: 10,
    stories: [
      {
        id: "the-missing-column",
        title: "The Missing Column",
        line: "The school paper was opened nearly five thousand times. The story that mattered was opened fourteen times.",
        lineVi: "Tờ báo của trường được mở gần năm nghìn lượt. Câu chuyện thật sự quan trọng chỉ được mở mười bốn lượt.",
      },
      {
        id: "the-bridge-committee",
        title: "The Bridge Committee",
        line: "Seven chairs, seven cards, and a vote everyone agreed with, except the person who wasn’t in the room yet. Can a fair rule still leave someone out?",
        lineVi: "Bảy chiếc ghế, bảy tấm thẻ và một cuộc bỏ phiếu ai cũng đồng ý, trừ người chưa kịp có mặt. Liệu một quy tắc công bằng vẫn có thể bỏ sót ai đó?",
      },
    ],
    extras: [],
  },
  {
    level: 5,
    world: "University & Exam Bridge",
    worldVi: "Cầu nối đại\u00a0học và kỳ\u00a0thi",
    name: "Advanced",
    nameVi: "Nâng cao",
    ages: "15+",
    cefr: "B2+ / C1",
    accepted: true,
    library: 10,
    workbooks: 10,
    stories: [
      {
        id: "a-box-called-other",
        title: "A Box Called Other",
        line: "Every answer was kept. Not every answer was counted. When a survey has a box called OTHER, who decides what a town is allowed to know about itself?",
        lineVi: "Câu trả lời nào cũng được giữ lại, nhưng không phải câu nào cũng được tính. Khi một bản khảo sát có ô mang tên “Khác”, ai quyết định thị trấn được biết gì về chính mình?",
      },
      {
        id: "the-map-beneath-the-map",
        title: "The Map Beneath the Map",
        line: "On the city’s map, the old dye yard is just Parcel 18. Beneath the outline run people, promises and water. Who decides what a map is allowed to forget?",
        lineVi: "Trên bản đồ thành phố, khu xưởng nhuộm cũ chỉ là Lô 18. Bên dưới đường viền ấy là con người, những lời hứa và dòng nước. Ai quyết định một tấm bản đồ được phép quên điều gì?",
      },
    ],
    extras: [],
  },
];

export type Locale = "en" | "vi";

export const STORIES_PATH = "/student-academy/stories";
export const STORIES_VI_PATH = "/vi/student-academy/stories";

export const levelAnchor = (level: number) => `level-${level}`;

export const levelHref = (level: number) => `${STORIES_PATH}#${levelAnchor(level)}`;

/** Book link, or null while the book app has no public home or the level is not accepted. From the Vietnamese page it
 * carries `?lang=vi`: the reader then shows its card for parents in Vietnamese (the story stays in English). */
export function bookHref(level: AcademyLevel, book: Book, locale: Locale = "en"): string | null {
  if (!BOOKS_BASE_URL || !level.accepted) return null;
  return `${BOOKS_BASE_URL}/book.html${locale === "vi" ? "?lang=vi" : ""}#${book.id}`;
}

/** The free library's front page, or one level's shelf on it (the library's own anchors are `#level-1` to `#level-5`). */
export function libraryHref(level: AcademyLevel | null, locale: Locale = "en"): string | null {
  if (!BOOKS_BASE_URL || (level && !level.accepted)) return null;
  return `${BOOKS_BASE_URL}/${locale === "vi" ? "?lang=vi" : ""}${level ? `#${levelAnchor(level.level)}` : ""}`;
}

/** Every story in the free library, all levels together. */
export const LIBRARY_TOTAL = LEVEL_BOOKS.reduce((sum, level) => sum + level.library, 0);

/** The level's printable story workbooks on the main site, or null for a level that has no such product. */
export function workbooksHref(level: AcademyLevel, locale: Locale = "en"): string | null {
  return level.workbooks ? libraryIncludedHref(level.level, locale) : null;
}

/**
 * Cover image for a story card: a resized WebP of the book's cover (public/student-academy/covers/<id>-400|640|800.webp,
 * made from books.jurassiclearning.com/assets/art/<id>/cover.jpg). The full 1440 px JPGs were 270–380 KB each, about
 * 2 MB per page (QA, 27 Oct 2026); every WebP stays under 90 KB. The path sits under /student-academy, which
 * jurassiclearning.com already proxies to this app. Two cards side by side fill the 1,240 px page from 768 px up.
 */
export const COVER_WIDTHS = [400, 640, 800] as const;
export const COVER_SIZES = "(min-width: 1288px) 606px, (min-width: 768px) calc(50vw - 38px), (min-width: 640px) calc(100vw - 50px), calc(100vw - 42px)";

export function coverSrc(level: AcademyLevel, book: Book): string | null {
  if (!BOOKS_BASE_URL || !level.accepted) return null;
  return `/student-academy/covers/${book.id}-${COVER_WIDTHS[0]}.webp`;
}

export function coverSrcSet(level: AcademyLevel, book: Book): string | null {
  if (!coverSrc(level, book)) return null;
  return COVER_WIDTHS.map((w) => `/student-academy/covers/${book.id}-${w}.webp ${w}w`).join(", ");
}

/**
 * "For teachers: Level N Teacher Pack": the level's card on the main site's /products. Tagged utm_source=academy like
 * the hub's other links (the Sale Team's UTM table: the Level Stories hub is `academy`, order code AC).
 */
export function teacherPackHref(level: number, locale: Locale = "en"): string {
  return `${locale === "vi" ? "/vi" : ""}/products?utm_source=academy#teacher-pack-l${level}`;
}

/** Phonics is held on the main site (its src/config/phonicsHold.ts), so the hub does not link to it. Turn both on together. */
export const PHONICS_SHOWN: boolean = false;

/**
 * "Before Level 1: Jurassic Learning Phonics" (Phonics blueprint section 5, Jay 15 Nov 2026): the Phonics tile on the main
 * site's /products, tagged utm_source=academy before the #anchor like the hub's other links.
 */
export function phonicsHref(locale: Locale = "en"): string {
  return `${locale === "vi" ? "/vi" : ""}/products?utm_source=academy#phonics`;
}

/** The Level Stories hub's next step: Mr. Jay on Zalo (website assessment, 27 Oct 2026, fix 10). Zalo cannot prefill a
 * message, so the link is tagged utm_source=story-hub for the Sale Team's table. */
export const STORY_HUB_ZALO = "https://zalo.me/84396085076?utm_source=story-hub";

/** The free sample pack form on the main site's home page, tagged like the hub's other links (academy, order code AC). */
export function samplePackHref(locale: Locale = "en"): string {
  return `${locale === "vi" ? "/vi" : "/"}?utm_source=academy#free-sample-pack`;
}

/**
 * The commercial next step, carrying only non-personal context. Story Club is for ages 5–8, so Levels 1–2 go
 * there; Levels 3–5 go to Mr. Jay's Live Speaking Baseline (the same split as the storybooks' own hand-off).
 */
export function continueHref(level: number, locale: Locale = "en"): string {
  if (level <= 2) return `${locale === "vi" ? "/vi" : ""}/story-club/?level=${level}&utm_source=academy`;
  return `https://jurassicielts.com/ai-speaking/${locale === "vi" ? "vi/" : ""}baseline?utm_source=academy&level=${level}`;
}

/** The same two next steps without a level, for the page's closing: there the reader's level is not known. */
export function storyClubHref(locale: Locale = "en"): string {
  return `${locale === "vi" ? "/vi" : ""}/story-club/?utm_source=academy`;
}

export function baselineHref(locale: Locale = "en"): string {
  return `https://jurassicielts.com/ai-speaking/${locale === "vi" ? "vi/" : ""}baseline?utm_source=academy`;
}

/**
 * "Request a placement consultation". The request form on /student-academy is in English only, so the Vietnamese button
 * opens Zalo instead, like the same button on the Vietnamese home page (design review, 28 Dec 2026, VI-5). `/go/zalo` is
 * the site's own counted address (api/go/zalo.ts).
 */
export function placementHref(locale: Locale = "en"): string {
  return locale === "vi" ? "/go/zalo?utm_source=story-hub&utm_content=reading-consultation&locale=vi" : "/student-academy#diagnostic";
}

/** Every printable story workbook set, on the main site's shop page. */
export function allWorkbooksHref(locale: Locale = "en"): string {
  return `${locale === "vi" ? "/vi" : ""}/products?utm_source=academy#story-workbooks-l1`;
}
