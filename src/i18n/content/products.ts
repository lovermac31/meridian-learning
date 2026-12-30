/**
 * /products — every Jurassic Learning product with its price and how to buy it (master directive P-1, Jay 27 Oct 2026:
 * "start building things that I can sell").
 *
 * Follows the JE Page Infrastructure Standard: one hub (reached from the footer and Kids Academy, never the header or
 * home page), audience sections with anchors (#families, #teachers, #centres, #ielts), cards with one CTA each, EN/VI twins,
 * and utm_source=products on every outbound link (query before any #anchor).
 *
 * DATA-DRIVEN: PRODUCTS below is the one list of cards. A new product is one entry: whether it is live, its section,
 * price, link, whether it is a digital download, its image, and its EN + VI text. Only live entries are shown; cards
 * appear in list order within their section.
 * `image` names a square (1:1) WebP in public/images/products (ChatGPT illustrations from the image-studio session,
 * 27 Oct 2026, no people or logos); every product has its own, hidden ones included, so going live is one line.
 *
 * Prices approved by Jay on 27 Oct 2026, including the Level 1 Printable Storybook Pack (149.000₫) and the Level 1
 * Teacher Pack (690.000₫); the 11 factory packs' prices were approved the same day (relayed by the master session),
 * with the Curriculum Overview credited against a Centre Licence. Card copy (problem → what's inside → who it's for) is the Kids Academy session's P-3 copy
 * (Drive doc "08 /products page copy" v2, 27 Oct); the later teacher and centre packs follow the Selling Assets index, with two lines aligned to the live pages: the Baseline report as the
 * Baseline page describes it (no fee-credit promise), and 1-to-1 lessons name no single teacher (Jay, 23 Dec 2026).
 * The IELTS Speaking Ladder, Teacher Training Course and Curriculum Overview cards follow their cleared Drive 00 READ MEs
 * (27 Oct): the Ladder is 18 self-study lessons plus a separate 1-lesson One-to-One Starter, not a one-to-one course.
 * The Vietnamese copy is machine-drafted and needs a native read. Only Jurassic Learning's own storybooks are named;
 * the Teacher Packs are built on the original Jurassic Learning stories (13 Nov 2026).
 */
import { shownPrice } from '../../lib/shownPrice.js';
import type { Locale } from '../locales';
import { SAMPLE_PAGE_COUNTS, SAMPLE_PAGE_REVISIONS } from './samplePages.js';
import { STARTERS_IDS, STARTERS_VI_PUBLIC, startersIsLive } from './startersFlags.js';

export const PRODUCTS_PATH = '/products';
export const PRODUCTS_VI_PATH = '/vi/products';
export const PRODUCTS_UTM = 'utm_source=products';
export const PRODUCTS_ZALO = `/go/zalo?${PRODUCTS_UTM}`;
export const PRODUCT_IMAGE_DIR = '/images/products';
// Public sample of each product (Jay, 27 Oct 2026: "Everybody has to see the samples" before a price or a booking):
// three card thumbnails <stem>-p1.webp … -p3.webp and, in the view-only sample viewer, the watermarked page set
// pages/<stem>-pgNN.webp (samplePages.ts). No sample PDF is published (Jay, 27 Oct 2026: no download, no print).
export const PRODUCT_SAMPLE_DIR = '/samples';

/**
 * Responsive sources for a product's 800 px card image (perf, 27 Oct 2026): 400/600 px copies live in w/.
 * Cards show it at ~300 px (phone) to ~440 px (two-column desktop); the product page caps it at 384 px.
 */
export function productImageSources(image: string) {
  const w = `${PRODUCT_IMAGE_DIR}/w/${image}`;
  return {
    src: `${PRODUCT_IMAGE_DIR}/${image}.webp`,
    srcSet: `${w}-400.webp 400w, ${w}-600.webp 600w, ${PRODUCT_IMAGE_DIR}/${image}.webp 800w`,
  };
}

// #ielts (Jay, 27 Oct 2026: "Everything has to be in the right categories"): the IELTS packs for teens and adults, in a
// Speaking and a Writing group, each linked to its IELTS home page on /ai-speaking.
export const PRODUCT_SECTIONS = ['families', 'teachers', 'centres', 'ielts'] as const;
export type ProductSectionId = (typeof PRODUCT_SECTIONS)[number];

// Story Workbooks get their own tile on /products and the home page (Jay, 3 Nov 2026: "I can't find them"). The five cards
// stay in Families (data, prices, JSON-LD and product pages are unchanged); the tile is a cross-section view of them.
export const WORKBOOKS_SEGMENT = 'story-workbooks';
// Jurassic Learning Phonics (Jay, 15 Nov 2026: "GO, your recommendations D1 to D9"): a tile second in the row, built like
// Story Workbooks: the book cards stay in Families data, the tile is a view of them, each book has its own page.
export const PHONICS_SEGMENT = 'phonics';
// Practice tests (Jay, 27 Nov 2026, D1): a tile after Story Workbooks, built the same way: the cards stay in Families data and the
// tile is a view of them. No series hub, no new menu item, no header badge.
export const PRACTICE_TESTS_SEGMENT = 'practice-tests';
export const PRODUCT_SEGMENTS = ['families', PHONICS_SEGMENT, WORKBOOKS_SEGMENT, PRACTICE_TESTS_SEGMENT, 'teachers', 'centres', 'ielts'] as const;
export type ProductSegmentId = (typeof PRODUCT_SEGMENTS)[number];

export const IELTS_GROUPS = ['speaking', 'writing', 'reading', 'listening', 'bundles'] as const;
export type IeltsGroup = (typeof IELTS_GROUPS)[number];
/** Each IELTS group's home page (the AI Speaking app, EN + VI). Reading and Listening have none yet, so no link. */
export const IELTS_HOME: Partial<Record<IeltsGroup, Record<Locale, string>>> & Record<'speaking' | 'writing', Record<Locale, string>> = {
  speaking: { en: '/ai-speaking', vi: '/ai-speaking/vi' },
  writing: { en: '/ai-speaking/writing', vi: '/ai-speaking/vi/writing' },
};

type CardText = {
  label: string;
  title: string;
  problem: string;
  inside: string;
  forWho: string;
  unit: string;
  cta: string;
};

// Card ids that were renamed but may still be linked: each stays an anchor on its card (master, 27 Oct 2026:
// the Level 1 Teacher Pack is #teacher-pack-l1 like Levels 2–5; #teacher-pack keeps working).
export const PRODUCT_FORMER_IDS: Record<string, string[]> = { 'teacher-pack-l1': ['teacher-pack'] };

export type Product = {
  id: string;
  // Shown on the page only when true. A factory-built pack stays false until its Drive 00 READ ME says "Cleared"
  // (copyright and buyer-facing checks done) and Jay has approved its price.
  live: boolean;
  section: ProductSectionId;
  price: string;
  // Internal path (localized and tagged by the page) or 'zalo'.
  href: string;
  // Digital download: the payment and delivery line is shown under the CTA.
  delivery?: boolean;
  // File name (no extension) of the card's square WebP in public/images/products.
  image?: string;
  // International buyers can pay the US$ price (ceil(VND ÷ 25,897), approved by Jay 27 Oct 2026) by PayPal, with
  // Google Drive delivery within 24 hours (S1). VND and VietQR stay first for Vietnam.
  paypal?: boolean;
  // File stem of the product's public sample in public/samples. Set it only once all four files are in the repo
  // (a test checks both ways), so the "See a sample" block never shows a broken link.
  sample?: string;
  // An extra link under the card text, e.g. the Writing Baseline's sample reports (internal path, localized and tagged).
  link?: { href: string; en: string; vi: string };
  // Slug of the product's film in productVideos.ts (public/videos/<slug>/), shown above the sample on its page.
  video?: string;
  // The #ielts sub-group (Speaking or Writing); set on every 'ielts' product.
  group?: IeltsGroup;
  // 'workbooks': listed under a "Workbooks" heading at the end of its section (Families and Teachers). Jay, 3 Nov 2026.
  // 'phonics': a Jurassic Learning Phonics book, shown in the Phonics tile (15 Nov 2026).
  // 'practice-tests': a Starters Practice Test or the 3-test set, shown in the Practice tests tile (27 Nov 2026).
  category?: 'workbooks' | 'phonics' | 'practice-tests';
  // A fixed US$ price approved by Jay (Phonics, 14 Nov 2026: US$7.99 a book); otherwise ceil(VND ÷ 25,897) or the regional tier.
  usd?: number;
  // Ordered only through Zalo (written order summary, then VietQR) or PayPal: no Buy now button and no automatic
  // VietQR checkout (Phonics, 15 Nov 2026: "there is no automatic checkout").
  orderOnly?: boolean;
  // The public sample book in the storybook reader (books.jurassiclearning.com/book.html#<reader>).
  reader?: string;
  // A short audio clip from the product, above the price (public/audio/...; never autoplays).
  clip?: { src: string; seconds: number };
  // Story Workbooks: the titles of the books in the level, listed on the card and the product page (Jay, 3 Nov 2026: "multiple books for level one").
  books?: string[];
  // A one-line pointer to this card from another section's list ({link} = the card title, {price} = its price).
  alsoIn?: { section: ProductSectionId; en: string; vi: string };
  // Paused for sale (audit 11 Nov 2026, Jay: "Approve all four"): the page and URL stay, but there is no buy, VietQR,
  // PayPal or Zalo order button; the card and page show PAUSED_COPY with a Zalo waitlist link instead.
  paused?: boolean;
  // The pre-purchase credit line (audit fix 7, 11 Nov 2026): how the book was made, shown above the price, matching
  // the line printed in the PDF.
  credit?: { en: string; vi: string };
  // The licence the buyer gets, in full, shown above the price on the product page and in the checkout summary
  // (Thinking Expeditions L1, 17 Nov 2026). Products without it keep their licence wording in "Who it's for".
  licence?: { en: string; vi: string };
  // The product's own delivery line (Starters, 27 Nov 2026), shown instead of the generic one under the price.
  deliveryLine?: { en: string; vi: string };
  en: CardText;
  vi: CardText;
};

// Story Workbooks, Levels 1 to 5 (Jay, 3 Nov 2026): the original Jurassic Learning storybooks as print-ready A4 workbooks
// (30 pages each: cover, six chapters with a write-in page each, activities, teacher guide, answer key). Level 1 is 11
// workbooks (16 Nov 2026: Lina and the Orchard Map is back, with the art Jay approved on 11 Nov, as book 11), Levels 2 to 5 are 3 each. One card per level, in Families under "Workbooks", with a pointer from Teachers.
// The sample is 3 watermarked pages of one lead book per level, view-only (no PDF is published). Each full PDF carries
// the licence line and file properties (security Tier 1) and is delivered only after payment.
/** The books in each level: the original Jurassic Learning storybooks, in the order of the print PDFs. */
export const WORKBOOK_BOOKS: Record<1 | 2 | 3 | 4 | 5, string[]> = {
  1: ['Mina and the Midnight Drum', 'The Lantern With Two Handles', 'Kim and the Thunder Inside', 'The Song Across the Lake', 'Not Now, Rosa!', 'Ivy and the Big Umbrella', 'Tess Tells Tales', 'Skip and the Red Roof', 'The Wind, the Sun and the Yellow Coat', 'Grandpa’s Sunflowers', 'Lina and the Orchard Map'],
  // Level 2 is nine books here: the tenth, Mango, the Market Cat, is its own pilot product (mango-l2) and stays untouched.
  2: ['The Bell That Rang Too Early', 'The Rain on Platform Seven', 'The River Promise', 'The New Boy and the Night Sky', 'The Paper Bird Shop', 'The Torch on the Harbour Wall', 'The Kingdom Behind the Bamboo', 'Nia’s New Word', 'The Golden Fig'],
  3: ['The Song They Took Out', 'The Last Clue on Lantern Street', 'The Last Seat on the Night Ferry', 'Kit and the Invisible Line', 'The Unsent Weather Report', 'Mai and the Season of Seeds', 'The Voice in Maya’s Tablet', 'The Honest Scale', 'The Captain of the Old Van', 'Leo and the Paper Theatre'],
  4: ['The Bridge Committee', 'The Night Rota', 'The Reservoir Tokens', 'The Coat Between Us', 'The Missing Column', 'The Glass Orchard', 'A Different Beat', 'Beyond the Blue Markers', 'Where the Reeds Bend', 'The Roof of Small Things'],
  5: ['A Box Called Other', 'The Heron Stamp', 'The Names on the Tarpaulin', 'The Workshop Without Windows', 'A Proof of Her Own', 'Permission to Repair', 'The Credit We Owed', 'Two Accounts of the Crossing', 'The Jacket With Two Linings', 'The Map Beneath the Map'],
};

/** Audit fix 7 (11 Nov 2026): the line every Story Workbooks page shows before the price, as printed in the PDFs. */
export const WORKBOOK_CREDIT = {
  en: 'Original stories by Jurassic Learning; text AI-assisted and human-edited; illustrations AI-generated.',
  vi: 'Truyện gốc của Jurassic Learning; phần chữ có AI hỗ trợ và được người biên tập; tranh minh họa do AI tạo.',
};
/** The Mango single workbook's credit line (Jay's brief, 11 Nov 2026), matching the footer of the v3.1 PDF. */
export const MANGO_CREDIT = {
  en: 'Original story by Jurassic Learning; activities AI-assisted and human-edited; illustrations AI-generated.',
  vi: 'Truyện gốc của Jurassic Learning; phần hoạt động có AI hỗ trợ và được người biên tập; tranh minh họa do AI tạo.',
};
/**
 * Reading & Reasoning Library pilot (WW-20261116-RL20): the credit line printed in the JE-L1-18 commercial build 16b PDFs.
 * A retelling of a public-domain fable with no recorded human editor, so it never uses the Story Workbooks or Mango line.
 */
export const RR_CREDIT = {
  en: 'Retold by Jurassic Learning from Aesop’s fable (public domain), with new characters, setting and words. Text drafted with AI assistance; illustrations AI-generated.',
  vi: 'Jurassic Learning kể lại từ truyện ngụ ngôn của Aesop (phạm vi công cộng), với nhân vật, bối cảnh và lời văn mới. Phần chữ được soạn với sự hỗ trợ của AI; tranh minh họa do AI tạo.',
};
/**
 * Thinking Expeditions Level 1 (WW-20261117-CT60): the credit printed on the copyright page (p3) of the first edition v1.0 PDF
 * ("Text and puzzles: Jurassic Learning, written with AI assistance. Illustrations ... painted for this book with AI image
 * generation (ChatGPT, OpenAI) to Jurassic Learning art direction. Diagrams, grids and tables: drawn by Jurassic Learning.").
 */
export const CT_CREDIT = {
  en: 'Text and puzzles by Jurassic Learning, written with AI assistance; illustrations painted with AI image generation (ChatGPT, OpenAI) to Jurassic Learning art direction; diagrams, grids and tables drawn by Jurassic Learning.',
  vi: 'Phần chữ và câu đố của Jurassic Learning, được viết với sự hỗ trợ của AI; tranh minh họa vẽ bằng công cụ tạo ảnh AI (ChatGPT, OpenAI) theo chỉ đạo mỹ thuật của Jurassic Learning; sơ đồ, lưới và bảng do Jurassic Learning vẽ.',
};
/**
 * Thinking Expeditions Level 1 licence (Jay, KING MASTER EXECUTION DIRECTIVE, 17 Nov 2026), verbatim. Shown in full on the
 * product page and at checkout; the card's "Who it's for" carries a shortened form with the same meaning.
 */
export const CT_LICENCE = {
  en: "Personal licence — one learner. This digital workbook is licensed for use by one individual learner. A parent or guardian may assist that learner and print copies for that learner's personal educational use. This licence does not permit sharing, redistribution, resale, or reproduction for multiple learners, families, classrooms, schools or organisations. Separate licences are required for additional learners or classroom use.",
  vi: 'Giấy phép sử dụng cá nhân — một học viên. Sách bài tập điện tử này được cấp phép sử dụng cho một học viên duy nhất. Cha mẹ hoặc người giám hộ có thể hỗ trợ và in bản phục vụ việc học cá nhân của học viên đó. Giấy phép không cho phép chia sẻ, phân phối lại, bán lại hoặc sao chép để sử dụng cho nhiều học viên, gia đình, lớp học, trường học hoặc tổ chức. Cần có giấy phép riêng cho học viên bổ sung hoặc việc sử dụng trong lớp học.',
};
/** Paused products (audit fix 4, 11 Nov 2026): shown instead of every buy button. */
export const PAUSED_COPY: Record<Locale, { note: string; cta: string }> = {
  en: { note: 'Being rewritten onto original Jurassic Learning stories: ask about the waitlist on Zalo.', cta: 'Ask about the waitlist' },
  vi: { note: 'Đang được viết lại trên các truyện gốc của Jurassic Learning: hỏi về danh sách chờ qua Zalo.', cta: 'Hỏi về danh sách chờ' },
};
// utm_source=products comes last, as on every /products link (tests/products.test.ts).
export const pausedWaitlistHref = (id: string) => `/go/zalo/${id}?utm_content=${id}-waitlist&utm_source=products`;

const storyWorkbook = (level: 1 | 2 | 3 | 4 | 5, price: string, count: number, e: Omit<CardText, 'label' | 'cta' | 'unit'>, v: Omit<CardText, 'label' | 'cta' | 'unit'>): Product => ({
  id: `story-workbooks-l${level}`,
  live: true,
  section: 'families',
  category: 'workbooks',
  books: WORKBOOK_BOOKS[level],
  price,
  href: 'zalo',
  image: `story-workbooks-l${level}`,
  sample: `story-workbooks-l${level}-v2`,
  delivery: true,
  paypal: true,
  credit: WORKBOOK_CREDIT,
  alsoIn: {
    section: 'teachers',
    en: `Teaching Level ${level} stories? The {link} are print-ready with an answer key and a teacher guide: {price} for ${count} workbooks.`,
    vi: `Dạy truyện Level ${level}? {link} (PDF để in), có đáp án và hướng dẫn cho giáo viên: {price} cho ${count} cuốn.`,
  },
  en: { label: 'Digital download · story workbooks', unit: `one-time · ${count} workbooks`, cta: 'Order on Zalo', ...e },
  vi: { label: 'Tài liệu số · sách truyện bài tập', unit: `mua một lần · ${count} cuốn`, cta: 'Đặt mua qua Zalo', ...v },
});

/** Phonics (15 Nov 2026): the reader host for the public samples, and the intro line Jay chose (D7, wording 2). */
export const READER_URL = 'https://books.jurassiclearning.com';
export const PHONICS_INTRO: Record<Locale, string> = { en: 'Learn to read with Dane and Kate', vi: 'Học đọc cùng Dane và Kate' };
/** The disclosure on every Phonics card and page, as on each book's Audio and Credits page. */
export const PHONICS_CREDIT = {
  en: 'Illustrations made with AI tools; the voice is synthetic.',
  vi: 'Hình minh họa được tạo bằng công cụ AI; giọng đọc là giọng tổng hợp.',
};
/** The sample's reader link: query before the #anchor (blueprint section 3), utm_source last as on every /products link. */
export const phonicsReaderHref = (product: { id: string; reader?: string }, source = 'products') =>
  `${READER_URL}/book.html?utm_content=${product.id}&utm_source=${source}#${product.reader}`;

/** Sold with an order on Zalo and sent by hand: Phonics and the centre licence (24 Dec 2026). */
export const HAND_DELIVERY = {
  en: 'Pay by VietQR after a written order summary; your files arrive by Google Drive within 24 hours.',
  vi: 'Thanh toán qua VietQR sau khi nhận bản tóm tắt đơn hàng; tài liệu được gửi qua Google Drive trong vòng 24 giờ.',
};
// Jurassic Learning Phonics, Books 1 and 2 (Jay, 14 Nov 2026: "GO, these prices"; 15 Nov: D1 to D9). Books 3 to 5 and the
// Complete Series join one PR each as their gates clear: a book with no PASS has no card at all. Series name as on the
// covers, no ™; nothing about who holds the rights (record still open). Copy from PHONICS-LISTING-PACK-2026-11-14 ("what the buyer
// gets", licence line, disclosure). Order: Zalo (written summary, then VietQR) or PayPal US$7.99; no Buy now.
const phonicsBook = (n: 1 | 2, title: { en: string; vi: string }, price: string, tracks: number, clipSeconds: number, problem: { en: string; vi: string }): Product => ({
  id: `phonics-b${n}`,
  live: true,
  section: 'families',
  category: 'phonics',
  price,
  usd: 7.99,
  orderOnly: true,
  href: 'zalo',
  image: `phonics-b${n}`,
  sample: `phonics-b${n}`,
  reader: `phonics-b${n}-sample`,
  clip: { src: `/audio/phonics/phonics-b${n}-clip.mp3`, seconds: clipSeconds },
  delivery: true,
  deliveryLine: HAND_DELIVERY,
  paypal: true,
  credit: PHONICS_CREDIT,
  en: {
    label: 'Digital download · Phonics · New',
    title: `Jurassic Learning Phonics, Book ${n}: ${title.en}`,
    problem: problem.en,
    inside: `Listen, read, write, play: 8 themed units, 2 review units and a challenge, with audio tracks for every listening page (${tracks} MP3s), an answer key, a teacher guide and parent homework sheets in English and Vietnamese. A colour, print-friendly PDF.`,
    forWho: 'Children aged 4–7 (CEFR Pre-A1 → A1). Start here, before Story Workbooks. Licensed to one learner for one copy. Not for sharing, classroom redistribution, reselling, or public upload.',
    unit: 'one-time · 1 book with audio',
    cta: 'Order on Zalo',
  },
  vi: {
    label: 'Tài liệu số · Phonics · Mới',
    title: `Jurassic Learning Phonics, Quyển ${n}: ${title.vi}`,
    problem: problem.vi,
    inside: `Nghe, đọc, viết, chơi: 8 bài theo chủ đề, 2 bài ôn tập và 1 phần thử thách, có file âm thanh cho mọi bài nghe (${tracks} file MP3), đáp án, hướng dẫn cho giáo viên và phiếu bài tập về nhà cho phụ huynh bằng tiếng Anh và tiếng Việt. File PDF màu, dễ in.`,
    forWho: 'Bé 4–7 tuổi (CEFR Pre-A1 → A1). Bắt đầu từ đây, trước Sách truyện bài tập. Cấp phép cho một học viên, một bản sao. Không chia sẻ, phân phối cho lớp học, bán lại hoặc đăng công khai.',
    unit: 'mua một lần · 1 quyển có âm thanh',
    cta: 'Đặt mua qua Zalo',
  },
});
export const PHONICS_BOOKS: Product[] = [
  phonicsBook(1, { en: 'The Alphabet', vi: 'Bảng chữ cái' }, '79.000₫', 46, 12, {
    en: 'Your child is starting English and still mixes up the names and the sounds of the letters.',
    vi: 'Con mới bắt đầu học tiếng Anh và vẫn còn nhầm tên chữ cái với âm của chữ.',
  }),
  phonicsBook(2, { en: 'Short Vowels', vi: 'Nguyên âm ngắn' }, '129.000₫', 55, 20, {
    en: 'Your child knows the letters but cannot yet sound out short words such as cat, hen, pig, dog and sun.',
    vi: 'Con đã biết các chữ cái nhưng chưa tự đánh vần được những từ ngắn như cat, hen, pig, dog và sun.',
  }),
];

/** The age range each level's card states in "Who it's for" (a test keeps the two in step); shown on the level picker. */
export const WORKBOOK_AGES: Record<string, string> = {
  'story-workbooks-l1': '4–8', 'rr-l1-wind-sun-yellow-coat': '4–8', 'story-workbooks-l2': '8–10', 'mango-l2': '8–10', 'story-workbooks-l3': '10–12', 'story-workbooks-l4': '13–15', 'story-workbooks-l5': '15+',
};

export const MANGO_ID = 'mango-l2';
export const RR_WIND_SUN_ID = 'rr-l1-wind-sun-yellow-coat';
const STORY_WORKBOOKS: Product[] = [
  storyWorkbook(1, '290.000₫', 11, {
    title: 'Level 1 Story Workbooks',
    problem: 'Your child enjoys stories, but you want pages to write on, questions that check they understood, and a reason to talk about the story together.',
    inside: '11 original Jurassic Learning storybooks as print-ready workbooks, 30 A4 pages each: the story in six short chapters, a fill-in, circle and draw page for every chapter, a word search, a reading log, a teacher guide and an answer key.',
    forWho: 'Children aged 4–8 (CEFR Pre-A1 → A1), read with a parent or teacher. One-learner licence: print for your own child. Teachers and tutors can ask on Zalo about using them with a class.',
  }, {
    title: 'Sách truyện bài tập Level 1',
    problem: 'Con thích nghe truyện, nhưng bố mẹ muốn có trang để con viết, câu hỏi kiểm tra con hiểu truyện chưa, và một dịp để bố mẹ và con cùng trò chuyện về câu chuyện.',
    inside: '11 truyện gốc của Jurassic Learning, mỗi truyện là một cuốn sách bài tập PDF để in, 30 trang A4: truyện chia sáu chương ngắn, mỗi chương một trang điền từ, khoanh đáp án và vẽ, thêm trò tìm từ, nhật ký đọc, hướng dẫn cho giáo viên và đáp án.',
    forWho: 'Trẻ 4–8 tuổi (CEFR Pre-A1 → A1), đọc cùng bố mẹ hoặc giáo viên. Bản quyền cho một học viên: in cho con bạn. Giáo viên và gia sư muốn dùng cho lớp xin nhắn Zalo.',
  }),
  // Reading & Reasoning Library pilot (WW-20261116-RL20; master, 16 Nov 2026: option A, the approved Mango single-story price,
  // 49.000₫, VND only, so no PayPal). One Level 1 story, three PDFs (reader, workbook, teacher and parent guide) from the
  // JE-L1-18 commercial build 16b. Order code WINDSUN-L1 (productsSource.ts FIXED_ORDER_CODES); samples are the 3 pages of
  // its watermarked preview.pdf (cover, story page 1, its workbook page). Portal buy stays off until the portal product is active.
  {
    id: RR_WIND_SUN_ID,
    live: true,
    section: 'families',
    category: 'workbooks',
    books: ['The Wind, the Sun and the Yellow Coat'],
    price: '49.000₫',
    href: 'zalo',
    image: RR_WIND_SUN_ID,
    sample: RR_WIND_SUN_ID,
    delivery: true,
    credit: RR_CREDIT,
    en: {
      label: 'Digital download · Reading & Reasoning · New',
      title: 'The Wind, the Sun and the Yellow Coat',
      problem: 'Your child can follow a short story, but you want them to point to the clue in the text and say why, not just guess.',
      inside: 'A new Jurassic Learning retelling of Aesop’s fable, with a new girl, Ruby, and her yellow coat. Three print-ready A4 PDFs: a story reader (6 illustrated story pages, glossary and index; 14 pages), a workbook (numbered questions for every story page, four Think pages, Listen and choose, Put the story in order, and an answer key; 21 pages), and a teacher and parent guide (three 25-minute sessions, expected answers, a rubric and ideas for different learners; 18 pages).',
      forWho: 'Children aged 4–8, Level 1 · Foundation (intended CEFR Pre-A1 → A1, a design target, not a certificate), read with a parent or teacher. One-learner licence: print for your own child. An earlier edition of this story is one of the 11 books in the Level 1 Story Workbooks; this Reading & Reasoning edition is new and is sold on its own.',
      unit: 'one-time · 1 story: reader, workbook and guide',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · Đọc & Tư duy · Mới',
      title: 'The Wind, the Sun and the Yellow Coat',
      problem: 'Con theo được một câu chuyện ngắn, nhưng bố mẹ muốn con chỉ ra chi tiết trong truyện và nói được vì sao, chứ không chỉ đoán.',
      inside: 'Một bản kể lại mới của Jurassic Learning từ truyện ngụ ngôn Aesop, với cô bé Ruby và chiếc áo khoác vàng. Ba file PDF để in khổ A4: sách truyện (6 trang truyện có tranh, bảng từ và mục lục tra cứu; 14 trang), sách bài tập (câu hỏi đánh số cho từng trang truyện, bốn trang Suy nghĩ, Nghe và chọn, Sắp xếp câu chuyện, và đáp án; 21 trang), và hướng dẫn cho giáo viên và phụ huynh (ba buổi 25 phút, đáp án mong đợi, thang đánh giá và gợi ý cho từng nhóm học sinh; 18 trang).',
      forWho: 'Trẻ 4–8 tuổi, Level 1 · Foundation (CEFR dự kiến Pre-A1 → A1, là mục tiêu thiết kế, không phải chứng chỉ), đọc cùng bố mẹ hoặc giáo viên. Bản quyền cho một học viên: in cho con bạn. Một phiên bản trước của truyện này nằm trong 11 cuốn của bộ Sách truyện bài tập Level 1; phiên bản Đọc & Tư duy này là bản mới và được bán riêng.',
      unit: 'mua một lần · 1 truyện: sách truyện, sách bài tập và hướng dẫn',
      cta: 'Đặt mua qua Zalo',
    },
  },
  { ...storyWorkbook(2, '290.000₫', 9, {
    title: 'Level 2 Story Workbooks',
    problem: 'Your child reads short texts, but you can’t tell whether they understand the story or only decode the words.',
    inside: '9 original Jurassic Learning storybooks as print-ready workbooks, 30 A4 pages each: the story in chapters, a fill-in, circle and write page for every chapter, a Thinking Cycle page, a word search, a reading log, a teacher guide and an answer key.',
    forWho: 'Children aged 8–10 (CEFR A1 → A2). One-learner licence: print for your own child. Teachers and tutors can ask on Zalo about using them with a class.',
  }, {
    title: 'Sách truyện bài tập Level 2',
    problem: 'Con đọc được các đoạn ngắn, nhưng bố mẹ chưa chắc con hiểu câu chuyện hay chỉ đọc đúng từng chữ.',
    inside: '9 truyện gốc của Jurassic Learning, mỗi truyện là một cuốn sách bài tập PDF để in, 30 trang A4: truyện chia chương, mỗi chương một trang điền từ, khoanh đáp án và viết, thêm trang Chu trình Tư duy, trò tìm từ, nhật ký đọc, hướng dẫn cho giáo viên và đáp án.',
    forWho: 'Trẻ 8–10 tuổi (CEFR A1 → A2). Bản quyền cho một học viên: in cho con bạn. Giáo viên và gia sư muốn dùng cho lớp xin nhắn Zalo.',
  }), link: { href: `/products/${MANGO_ID}`, en: 'Try one book first: Mango, the Market Cat, 49,000₫', vi: 'Muốn thử một cuốn trước: Mango, the Market Cat, 49.000₫' } },
  // Mango pilot (Jay, 11 Nov 2026: "Yes, 49k"; pilot 11–25 Nov): one Level 2 book on its own, 49.000₫, order code MANGO-L2
  // (productsSource.ts FIXED_ORDER_CODES). Samples are 3 watermarked pages of the canonical v3.1 PDF (cover, chapter 1,
  // its workbook page). VND only: no US$ price was approved, so no PayPal.
  {
    id: MANGO_ID,
    live: true,
    section: 'families',
    category: 'workbooks',
    books: ['Mango, the Market Cat'],
    price: '49.000₫',
    href: 'zalo',
    image: MANGO_ID,
    sample: MANGO_ID,
    delivery: true,
    credit: MANGO_CREDIT,
    en: {
      label: 'Digital download · one story workbook',
      title: 'Mango, the Market Cat',
      problem: 'Your child reads English but struggles to explain why a character did something.',
      inside: 'One original Jurassic Learning storybook as a print-ready workbook, 30 A4 pages: three neighbours claim the same orange cat, and a notebook helps one child find the truth. Six short chapters, a fill-in, circle and write page for every chapter, a Thinking Cycle page, word games, parent and teacher pages and an answer key.',
      forWho: 'Children aged 8–10 (CEFR A1 → A2). One-learner licence: print for your own child. Mango is sold on its own; it is not one of the nine books in the Level 2 Story Workbooks.',
      unit: 'one-time · 1 workbook',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · một sách truyện bài tập',
      title: 'Mango, the Market Cat',
      problem: 'Con đọc được tiếng Anh nhưng chưa giải thích được vì sao nhân vật làm vậy.',
      inside: 'Một truyện gốc của Jurassic Learning dưới dạng sách bài tập PDF để in, 30 trang A4: một chú mèo cam ở chợ, ba người hàng xóm đều nói mèo là của mình, và một cuốn sổ tay giúp bé tìm ra sự thật. Sáu chương ngắn, mỗi chương một trang điền từ, khoanh đáp án và viết, trang Chu trình Tư duy, trò chơi từ vựng, trang cho phụ huynh và giáo viên, và đáp án.',
      forWho: 'Trẻ 8–10 tuổi (CEFR A1 → A2). Bản quyền cho một học viên: in cho con bạn. Mango được bán riêng, không nằm trong 9 cuốn của bộ Sách truyện bài tập Level 2.',
      unit: 'mua một lần · 1 cuốn',
      cta: 'Đặt mua qua Zalo',
    },
  },
  storyWorkbook(3, '290.000₫', 10, {
    title: 'Level 3 Story Workbooks',
    problem: 'Your child reads longer stories but rarely explains why a character did something, or what in the text proves it.',
    inside: '10 original Jurassic Learning storybooks as print-ready workbooks, 30 A4 pages each: the story in chapters, questions that ask for the clue, a Thinking Cycle page (analyse, evaluate, justify, reflect), a word search, a teacher guide, a rubric and an answer key.',
    forWho: 'Children aged 10–12 (CEFR A2 → B1). One-learner licence: print for your own child. Teachers and tutors can ask on Zalo about using them with a class.',
  }, {
    title: 'Sách truyện bài tập Level 3',
    problem: 'Con đọc được truyện dài hơn nhưng ít khi giải thích được vì sao nhân vật làm vậy, hay chi tiết nào trong truyện chứng minh điều đó.',
    inside: '10 truyện gốc của Jurassic Learning, mỗi truyện là một cuốn sách bài tập PDF để in, 30 trang A4: truyện chia chương, câu hỏi yêu cầu chỉ ra chi tiết, trang Chu trình Tư duy (phân tích, đánh giá, lập luận, suy ngẫm), trò tìm từ, hướng dẫn cho giáo viên, thang đánh giá và đáp án.',
    forWho: 'Trẻ 10–12 tuổi (CEFR A2 → B1). Bản quyền cho một học viên: in cho con bạn. Giáo viên và gia sư muốn dùng cho lớp xin nhắn Zalo.',
  }),
  storyWorkbook(4, '290.000₫', 10, {
    title: 'Level 4 Story Workbooks',
    problem: 'Your teenager reads fluently, but their answers about a text stay vague: no evidence, no weighing of two readings.',
    inside: '10 original Jurassic Learning storybooks as print-ready workbooks, 30 A4 pages each: longer chapters, questions that ask for a quoted clue, a Thinking Cycle page that asks for a claim with evidence, a teacher guide, a rubric and an answer key.',
    forWho: 'Learners aged 13–15 (CEFR B1+ → B2). One-learner licence: print for your own child. Teachers and tutors can ask on Zalo about using them with a class.',
  }, {
    title: 'Sách truyện bài tập Level 4',
    problem: 'Con đọc trôi chảy, nhưng câu trả lời về văn bản vẫn chung chung: thiếu dẫn chứng, chưa biết cân nhắc hai cách hiểu.',
    inside: '10 truyện gốc của Jurassic Learning, mỗi truyện là một cuốn sách bài tập PDF để in, 30 trang A4: chương dài hơn, câu hỏi yêu cầu trích dẫn chi tiết, trang Chu trình Tư duy yêu cầu nêu nhận định kèm dẫn chứng, hướng dẫn cho giáo viên, thang đánh giá và đáp án.',
    forWho: 'Học sinh 13–15 tuổi (CEFR B1+ → B2). Bản quyền cho một học viên: in cho con bạn. Giáo viên và gia sư muốn dùng cho lớp xin nhắn Zalo.',
  }),
  storyWorkbook(5, '290.000₫', 10, {
    title: 'Level 5 Story Workbooks',
    problem: 'Your older learner can summarise a text, but not yet argue a position from it, answer a counterargument or weigh a consequence.',
    inside: '10 original Jurassic Learning storybooks as print-ready workbooks, 30 A4 pages each: chapter stories on real-world decisions, evidence questions, a Thinking Cycle page with claim, evidence, interpretation and counterargument, a teacher guide, a rubric and an answer key.',
    forWho: 'Learners aged 15+ (CEFR B2+ → C1). One-learner licence: print for your own use. Teachers and tutors can ask on Zalo about using them with a class.',
  }, {
    title: 'Sách truyện bài tập Level 5',
    problem: 'Học sinh lớn đã tóm tắt được văn bản, nhưng chưa biết bảo vệ một quan điểm từ văn bản, đáp lại phản biện hay cân nhắc hệ quả.',
    inside: '10 truyện gốc của Jurassic Learning, mỗi truyện là một cuốn sách bài tập PDF để in, 30 trang A4: truyện chia chương về những quyết định thực tế, câu hỏi dẫn chứng, trang Chu trình Tư duy với nhận định, dẫn chứng, diễn giải và phản biện, hướng dẫn cho giáo viên, thang đánh giá và đáp án.',
    forWho: 'Học sinh từ 15 tuổi (CEFR B2+ → C1). Bản quyền cho một học viên: in cho riêng bạn. Giáo viên và gia sư muốn dùng cho lớp xin nhắn Zalo.',
  }),
];

// Starters Practice Tests (Jay, 27 Nov 2026, D1 to D8): original Pre A1 practice material for ages 6 to 8, written and designed by
// Jurassic Learning. Tests 1 and 2 are live in English from the launch PR; Test 3 and the 3-test set follow only after Jay has listened
// to the Test 3 tracks (STARTERS_TEST3_AND_SET_PUBLIC, startersFlags.ts); the Vietnamese copy stays unrouted until a native read
// (STARTERS_VI_PUBLIC). Order: Zalo (written summary, then VietQR), or PayPal US$ outside Vietnam, then a private Drive folder within
// 24 hours: manual, exactly like Phonics (orderOnly: no Buy now, no automatic checkout, no portal). Prices (D5, a test price, review at
// 14 days): 99.000₫ / US$4 a test, 249.000₫ / US$10 for the set. Sample (D6): the site's own view-only viewer plus a 16 s Part 1
// example clip (Tests 1 and 2 only). No film (D7). Licence scope (D8): one learner or one classroom, as printed in the books.
// Wording is the "approved for review" text of WORDING-FOR-APPROVAL.md (sections 1 to 4), listed in the PR body. No exam board is named
// anywhere (Jay, 27 Nov 2026), and neither is "authentic", "official" as a claim, "approved" or any pass promise.
export const STARTERS_LICENCE = {
  en: 'Licence: one learner or one classroom. Print the book and play the audio for those learners only. Please do not share the files, post them online or resell them. Schools and centres: ask us about a centre licence.',
  vi: 'Giấy phép: một học viên hoặc một lớp học. Bạn được in sách và phát âm thanh cho các học viên đó. Vui lòng không chia sẻ tệp, đăng lên mạng hoặc bán lại. Trường và trung tâm: hãy hỏi chúng tôi về giấy phép trung tâm.',
};
export const STARTERS_CREDIT = {
  en: 'Pictures were made with AI image tools and arranged by Jurassic Learning. The audio uses synthetic AI voices.',
  vi: 'Hình minh họa được tạo bằng công cụ AI và do Jurassic Learning sắp xếp. Âm thanh dùng giọng đọc AI tổng hợp.',
};
export const STARTERS_DELIVERY = {
  en: 'Digital download. After you confirm your order on Zalo and your VietQR payment arrives, we share a private Google Drive folder with the PDF (colour and greyscale) and the four listening tracks, within 24 hours.',
  vi: 'Tải về kỹ thuật số. Sau khi bạn xác nhận đơn trên Zalo và thanh toán VietQR được ghi nhận, chúng tôi chia sẻ thư mục Google Drive riêng gồm tệp PDF (bản màu và thang xám) cùng bốn bài nghe, trong vòng 24 giờ.',
};
// The set: the same approved line with "the PDF" and "the four listening tracks" made plural for three tests (flagged in the PR).
export const STARTERS_SET_DELIVERY = {
  en: 'Digital download. After you confirm your order on Zalo and your VietQR payment arrives, we share a private Google Drive folder with the three PDFs (colour and greyscale) and the twelve listening tracks, within 24 hours.',
  vi: 'Tải về kỹ thuật số. Sau khi bạn xác nhận đơn trên Zalo và thanh toán VietQR được ghi nhận, chúng tôi chia sẻ thư mục Google Drive riêng gồm ba tệp PDF (bản màu và thang xám) cùng mười hai bài nghe, trong vòng 24 giờ.',
};
export const STARTERS_INDEPENDENCE = {
  en: 'Original practice material written and designed by Jurassic Learning for ages 6 to 8, at the Pre A1 level. It is a practice test, not an official exam.',
  vi: 'Tài liệu luyện tập gốc do Jurassic Learning biên soạn và thiết kế cho trẻ 6 đến 8 tuổi, ở mức Pre A1. Đây là bài luyện tập, không phải kỳ thi chính thức.',
};
const STARTERS_COMMON = {
  section: 'families', category: 'practice-tests', href: 'zalo', orderOnly: true, delivery: true, paypal: true,
  credit: STARTERS_CREDIT, licence: STARTERS_LICENCE,
} as const satisfies Partial<Product>;
const startersTest = (number: 1 | 2 | 3): Product => ({
  ...STARTERS_COMMON,
  id: `starters-practice-test-${number}`,
  live: startersIsLive(`starters-practice-test-${number}`),
  price: '99.000₫', usd: 4,
  image: `starters-practice-test-${number}`, sample: `starters-practice-test-${number}`,
  deliveryLine: STARTERS_DELIVERY,
  // Test 3's example clip stays out of the repo until a person has listened to the Test 3 tracks (Tests 1 and 2 were listened to and passed).
  ...(number === 3 ? {} : { clip: { src: `/audio/starters/starters-practice-test-${number}-clip.mp3`, seconds: number === 1 ? 17.300 : 16.700 } }),
  en: {
    label: 'Digital download · Practice test · New',
    title: `Starters Practice Test ${number}`,
    problem: 'Your child is 6 to 8 and you want one complete practice test to sit at the table: Reading and Writing, Listening with audio, and Speaking, ready to print and play.',
    inside: `One 21-page A4 practice test: five Reading and Writing parts, four Listening parts and four Speaking parts, with an answer key, a mark sheet and read-aloud scripts for the adult. Colour and greyscale PDFs and four listening tracks (MP3). The sample shows seven real pages${number === 3 ? '.' : ' and a short audio example.'}`,
    forWho: `${STARTERS_INDEPENDENCE.en} Best used with a parent or tutor. The Pre A1 level is a design target, not a certificate; the illustrated cast is fictional. ${STARTERS_LICENCE.en}`,
    unit: 'one-time · 1 test, PDF + 4 audio tracks', cta: 'Order on Zalo',
  },
  vi: {
    label: 'Tài liệu số · Bài luyện tập · Mới',
    title: `Starters Practice Test ${number}`,
    problem: 'Con bạn 6 đến 8 tuổi và bạn muốn một bài luyện tập hoàn chỉnh để con làm tại bàn học: Đọc và Viết, Nghe có âm thanh, và Nói, sẵn sàng để in và phát.',
    inside: `Một bài luyện tập 21 trang A4: năm phần Đọc và Viết, bốn phần Nghe và bốn phần Nói, kèm đáp án, bảng chấm điểm và kịch bản đọc to cho người lớn. File PDF màu và thang xám cùng bốn bài nghe (MP3). Bản mẫu có bảy trang thật${number === 3 ? '.' : ' và một đoạn âm thanh ví dụ ngắn.'}`,
    forWho: `${STARTERS_INDEPENDENCE.vi} Nên dùng cùng bố mẹ hoặc gia sư. Mức Pre A1 là mục tiêu thiết kế, không phải chứng chỉ; nhân vật minh họa là hư cấu. ${STARTERS_LICENCE.vi}`,
    unit: 'mua một lần · 1 bài, PDF + 4 bài nghe', cta: 'Đặt mua qua Zalo',
  },
});
const STARTERS_PRODUCTS: Product[] = [
  startersTest(1), startersTest(2), startersTest(3),
  {
    ...STARTERS_COMMON,
    id: 'starters-practice-tests-pack',
    live: startersIsLive('starters-practice-tests-pack'),
    price: '249.000₫', usd: 10,
    image: 'starters-practice-tests-pack', sample: 'starters-practice-tests-pack',
    deliveryLine: STARTERS_SET_DELIVERY,
    // The set reuses the Test 1 Part 1 example clip (Test 3's clip stays withheld).
    clip: { src: '/audio/starters/starters-practice-test-1-clip.mp3', seconds: 17.300 },
    en: {
      label: 'Digital download · Practice tests · New',
      title: 'Starters Practice Tests 1 to 3',
      problem: 'Your child is 6 to 8 and you want three complete practice tests for a few weeks of calm, regular practice: Reading and Writing, Listening with audio, and Speaking.',
      inside: 'Three complete 21-page A4 practice tests: each has five Reading and Writing parts, four Listening parts and four Speaking parts, with answer keys, mark sheets and read-aloud scripts for the adult. Colour and greyscale PDFs and twelve listening tracks (MP3). The sample shows nine real pages, three from each test, and a short audio example.',
      forWho: `${STARTERS_INDEPENDENCE.en} Best used with a parent or tutor. The Pre A1 level is a design target, not a certificate; the illustrated cast is fictional. ${STARTERS_LICENCE.en}`,
      unit: 'one-time · 3 tests, PDFs + 12 audio tracks', cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · Bài luyện tập · Mới',
      title: 'Starters Practice Tests 1 to 3',
      problem: 'Con bạn 6 đến 8 tuổi và bạn muốn ba bài luyện tập hoàn chỉnh để luyện đều đặn, nhẹ nhàng trong vài tuần: Đọc và Viết, Nghe có âm thanh, và Nói.',
      inside: 'Ba bài luyện tập hoàn chỉnh, mỗi bài 21 trang A4: năm phần Đọc và Viết, bốn phần Nghe và bốn phần Nói, kèm đáp án, bảng chấm điểm và kịch bản đọc to cho người lớn. File PDF màu và thang xám cùng mười hai bài nghe (MP3). Bản mẫu có chín trang thật, ba trang từ mỗi bài, và một đoạn âm thanh ví dụ ngắn.',
      forWho: `${STARTERS_INDEPENDENCE.vi} Nên dùng cùng bố mẹ hoặc gia sư. Mức Pre A1 là mục tiêu thiết kế, không phải chứng chỉ; nhân vật minh họa là hư cấu. ${STARTERS_LICENCE.vi}`,
      unit: 'mua một lần · 3 bài, PDF + 12 bài nghe', cta: 'Đặt mua qua Zalo',
    },
  },
];
export const PRODUCTS: Product[] = [
  {
    id: 'story-club',
    video: 'story-club',
    live: true,
    section: 'families',
    price: '590.000₫',
    href: '/story-club',
    image: 'story-club',
    sample: 'story-club',
    en: {
      label: 'Live online group',
      title: 'Story Club with Mr. Jay',
      problem: 'Your child reads, but nobody checks they understood, and big classes give no personal feedback.',
      inside: '4 sessions of 30 minutes on Google Meet (not recorded), one small task at home each week, and Mr. Jay’s personal reply to every child on Zalo.',
      forWho: 'Ages 5–8. Up to 6 children a group.',
      unit: 'for 4 weeks',
      cta: 'About Story Club',
    },
    vi: {
      label: 'Nhóm nhỏ trực tuyến',
      title: 'Câu lạc bộ Truyện cùng thầy Jay',
      problem: 'Con có đọc truyện, nhưng không ai kiểm tra con hiểu đến đâu, và lớp đông thì không có nhận xét riêng cho con.',
      inside: '4 buổi, mỗi buổi 30 phút qua Google Meet (không ghi hình), mỗi tuần một bài nhỏ ở nhà, và thầy Jay phản hồi riêng cho từng bé qua Zalo.',
      forWho: 'Bé 5–8 tuổi. Tối đa 6 bé một nhóm.',
      unit: 'cho 4 tuần',
      cta: 'Tìm hiểu Story Club',
    },
  },
  {
    id: 'baseline',
    video: 'baseline',
    live: true,
    section: 'families',
    price: '690.000₫',
    href: '/ai-speaking/baseline',
    image: 'baseline',
    sample: 'baseline',
    en: {
      label: 'Live online · one session',
      title: 'Live Speaking Baseline',
      problem: 'You pay for courses without knowing your child’s real speaking level or what to fix first.',
      inside: 'One live 15–20 minute speaking session with Mr. Jay, then a written plan: four criterion bands, an overall band and what to work on next.',
      forWho: 'Learners aged 9–18 with a school or exam target, and parents who want a diagnosis before they buy a course. Bought an IELTS pack or bundle in the last 30 days? Message Mr. Jay on Zalo with your order code and the Baseline is 100,000₫ off.',
      unit: 'one session',
      cta: 'Book a Baseline',
    },
    vi: {
      label: 'Trực tuyến · một buổi',
      title: 'Đánh giá Nói trực tiếp',
      problem: 'Bố mẹ đóng tiền khóa học mà chưa biết con thực sự nói tiếng Anh ở mức nào, và cần ưu tiên cải thiện điều gì trước.',
      inside: 'Một buổi nói trực tiếp 15–20 phút với thầy Jay, sau đó là kế hoạch bằng văn bản: điểm bốn tiêu chí, điểm tổng và điều cần luyện tiếp theo.',
      forWho: 'Học sinh 9–18 tuổi có mục tiêu ở trường hoặc kỳ thi, và phụ huynh muốn biết rõ trình độ trước khi đăng ký khóa học. Đã mua một bộ hoặc combo IELTS trong 30 ngày qua? Nhắn Zalo cho thầy Jay kèm mã đơn hàng, Đánh giá Nói trực tiếp được giảm 100.000₫.',
      unit: 'một buổi',
      cta: 'Đặt lịch đánh giá',
    },
  },
  {
    id: 'one-to-one',
    video: 'one-to-one',
    live: true,
    section: 'families',
    price: '800.000₫',
    href: '/private-lessons', // ADR-20261223-FAMILY-SITE: one lesson at 800.000₫ first
    image: 'one-to-one',
    sample: 'one-to-one',
    en: {
      label: 'Live online · private',
      title: 'Private 1-to-1 English lessons',
      problem: 'Your child is shy in big classes, or needs one specific skill fixed, and group lessons move at someone else’s pace.',
      inside: '60-minute private lessons on Google Meet, planned around your child’s own goals.',
      forWho: 'From age 6. For families who need their own times.',
      unit: 'per 60-minute lesson',
      cta: 'Book a Private English Lesson',
    },
    vi: {
      label: 'Trực tuyến · học riêng',
      title: 'Học tiếng Anh 1 kèm 1',
      problem: 'Con nhút nhát trong lớp đông, hoặc cần cải thiện đúng một kỹ năng, mà lớp nhóm lại đi theo tốc độ của người khác.',
      inside: 'Buổi học riêng 60 phút qua Google Meet, xây dựng theo mục tiêu của chính con.',
      forWho: 'Từ 6 tuổi. Phù hợp với gia đình cần lịch học riêng.',
      unit: 'mỗi buổi 60 phút',
      cta: 'Đặt buổi học tiếng Anh 1 kèm 1',
    },
  },
  {
    id: 'printable-pack',
    video: 'printable-pack',
    live: true,
    section: 'families',
    price: '149.000₫',
    href: 'zalo',
    image: 'printable-pack-l1',
    sample: 'printable-pack-l1',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download',
      title: 'Level 1 Printable Storybook Pack',
      problem: 'Your young child loves the free stories on screen, but you want something to read together away from the screen, with activities that turn reading into talking.',
      inside: 'Print-ready PDFs of the 3 original Jurassic Learning Level 1 storybooks (Mina and the Midnight Drum, The Lantern With Two Handles, Lina and the Orchard Map) with their activity books, plus certificates.',
      forWho: 'Families with children aged 4–8. One-family licence: print as many copies as you like for your own home.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số',
      title: 'Bộ truyện in Level 1',
      problem: 'Con thích đọc truyện miễn phí trên màn hình, nhưng bố mẹ muốn có truyện in để cùng đọc với con, kèm hoạt động giúp con nói về câu chuyện.',
      inside: 'Bản PDF sẵn sàng để in của 3 cuốn truyện gốc Jurassic Learning Level 1 (Mina and the Midnight Drum, The Lantern With Two Handles, Lina and the Orchard Map) kèm sách hoạt động và giấy chứng nhận.',
      forWho: 'Gia đình có bé 4–8 tuổi. Bản quyền cho một gia đình: in bao nhiêu bản cũng được để dùng trong nhà.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'parent-pack-l1',
    video: 'parent-pack-l1',
    live: true,
    section: 'families',
    price: '249.000₫',
    href: 'zalo',
    image: 'parent-pack-l1',
    sample: 'parent-pack-l1',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · families',
      title: 'Level 1 Parent Home Reading Pack',
      problem: 'You want to read English with your child at home but are not sure what to do or say, especially if your own English feels rusty.',
      inside: 'A parent guide in English and Vietnamese with a ten-minute daily routine, the three original Level 1 storybooks, 12 activity pages, and a progress chart with a certificate: 46 printable A4 pages for six weeks of reading together.',
      forWho: 'Parents of children aged 4–8 (CEFR Pre-A1 → A1). No teaching experience needed. One-family licence, printable at home.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · gia đình',
      title: 'Bộ đọc sách tại nhà cho phụ huynh Level 1',
      problem: 'Bạn muốn đọc tiếng Anh cùng con ở nhà nhưng chưa biết nên làm gì, nói gì, nhất là khi tiếng Anh của bạn đã lâu không dùng.',
      inside: 'Hướng dẫn cho phụ huynh bằng tiếng Anh và tiếng Việt với nếp đọc mười phút mỗi ngày, ba truyện tranh gốc Level 1, 12 trang hoạt động và bảng theo dõi tiến bộ kèm giấy khen: 46 trang A4 in được cho sáu tuần đọc cùng con.',
      forWho: 'Phụ huynh có con 4–8 tuổi (CEFR Pre-A1 → A1). Không cần kinh nghiệm dạy học. Bản quyền cho một gia đình, in tại nhà.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'parent-pack-l2',
    video: 'parent-pack-l2',
    live: true,
    section: 'families',
    price: '249.000₫',
    href: 'zalo',
    image: 'parent-pack-l2',
    sample: 'parent-pack-l2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · families',
      title: 'Level 2 Parent Home Reading Pack',
      problem: 'Your 8–10 year old reads English alone now, but rarely explains what a story means or backs up an idea with evidence.',
      inside: 'A parent guide in English and Vietnamese with a fifteen-minute daily routine, two original Level 2 storybooks with their activity pages, and a progress chart: 34 printable A4 pages for four weeks of reading together.',
      forWho: 'Parents of children aged 8–10 (CEFR A1 → A2). No teaching experience needed. One-family licence, printable at home.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · gia đình',
      title: 'Bộ đọc sách tại nhà cho phụ huynh Level 2',
      problem: 'Con 8–10 tuổi đã tự đọc tiếng Anh, nhưng hiếm khi giải thích ý nghĩa câu chuyện hay dùng chi tiết trong truyện để chứng minh ý kiến.',
      inside: 'Hướng dẫn cho phụ huynh bằng tiếng Anh và tiếng Việt với nếp đọc mười lăm phút mỗi ngày, hai truyện tranh gốc Level 2 kèm trang hoạt động, và bảng theo dõi tiến bộ: 34 trang A4 in được cho bốn tuần đọc cùng con.',
      forWho: 'Phụ huynh có con 8–10 tuổi (CEFR A1 → A2). Không cần kinh nghiệm dạy học. Bản quyền cho một gia đình, in tại nhà.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026): sample approved by the master; copy from the factory’s product definition (pdf-studio/products/parent-pack-l3.json).
    id: 'parent-pack-l3',
    video: 'parent-pack-l3',
    live: true,
    section: 'families',
    price: '249.000₫',
    href: 'zalo',
    image: 'parent-pack-l3',
    sample: 'parent-pack-l3',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · families',
      title: 'Level 3 Parent Home Reading Pack',
      problem: 'You want to keep reading English with your older child at home, but the books and the talk need to grow with them.',
      inside: 'Fifteen minutes a day for six weeks: a parent guide in English and Vietnamese, three original storybooks (two illustrated, and one text edition whose pictures come later), 12 activity pages and a progress chart with a certificate: 41 printable A4 pages.',
      forWho: 'Parents of children aged 10–12 (CEFR A2 → B1). No teaching experience needed. One family, for its own children; printable at home.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · gia đình',
      title: 'Bộ đọc sách tại nhà cho phụ huynh Level 3',
      problem: 'Bạn muốn tiếp tục đọc tiếng Anh cùng con lớn hơn ở nhà, nhưng sách và cách trò chuyện cần lớn lên cùng con.',
      inside: 'Mười lăm phút mỗi ngày trong sáu tuần: hướng dẫn cho phụ huynh bằng tiếng Anh và tiếng Việt, ba truyện gốc (hai truyện có tranh, một bản chữ sẽ có tranh sau), 12 trang hoạt động và bảng theo dõi tiến bộ kèm giấy khen: 41 trang A4 in được.',
      forWho: 'Phụ huynh có con 10–12 tuổi (CEFR A2 → B1). Không cần kinh nghiệm dạy học. Một gia đình, cho con của mình; in tại nhà.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026): sample approved by the master; copy from the factory’s product definition (pdf-studio/products/holiday-challenge.json).
    id: 'holiday-reading-challenge',
    video: 'holiday-reading-challenge',
    live: true,
    section: 'families',
    price: '149.000₫',
    href: 'zalo',
    image: 'holiday-reading-challenge',
    sample: 'holiday-challenge',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · families',
      title: 'Holiday Reading Challenge, Levels 1–2',
      problem: 'Over the holidays your child stops reading English, and the first weeks back at school are hard.',
      inside: 'Four weeks, four original stories (free to read in the online reader), ten to fifteen minutes a day: a day-by-day home plan in English and Vietnamese, 12 story activities, a reading log and a certificate: 29 printable A4 pages.',
      forWho: 'Families with children aged 4–10 at Levels 1–2. One family, for its own children; printable at home.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · gia đình',
      title: 'Thử thách đọc sách kỳ nghỉ, Level 1–2',
      problem: 'Trong kỳ nghỉ con ngừng đọc tiếng Anh, và những tuần đầu quay lại trường thật vất vả.',
      inside: 'Bốn tuần, bốn truyện gốc (đọc miễn phí trên trình đọc trực tuyến), mười đến mười lăm phút mỗi ngày: kế hoạch từng ngày tại nhà bằng tiếng Anh và tiếng Việt, 12 hoạt động theo truyện, sổ ghi chép đọc sách và giấy khen: 29 trang A4 in được.',
      forWho: 'Gia đình có con 4–10 tuổi ở Level 1–2. Một gia đình, cho con của mình; in tại nhà.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // Thinking Expeditions Level 1 (WW-20261117-CT60; Jay's "GO 190k", relayed by the master, 17 Nov 2026): the Level 1 critical
    // thinking workbook, first edition v1.0, 142 pages, passed its final gate 16 Nov 2026. 190.000₫, VND only (no US$ price was
    // approved, so no PayPal). Sample = the free Level 1 Unit 1 sample PDF: its cover and the whole ten-page unit (pages 7-16),
    // no answer key. Portal buy stays off until the portal product is active. Licence (Jay, 17 Nov 2026): personal, ONE LEARNER
    // (CT_LICENCE, verbatim); classroom use needs a separate licence and is never included in this price.
    id: 'thinking-expeditions-l1',
    live: true,
    section: 'families',
    price: '190.000₫',
    href: 'zalo',
    image: 'thinking-expeditions-l1',
    sample: 'thinking-expeditions-l1',
    delivery: true,
    credit: CT_CREDIT,
    licence: CT_LICENCE,
    en: {
      label: 'Digital download · Critical thinking · New',
      title: 'Thinking Expeditions Level 1: Foundation',
      problem: 'Your child picks an answer but can’t yet say why. You want them to look closely, compare and give a reason with “because”.',
      inside: 'A full-year critical thinking workbook: 142 print-ready A4 pages. Eight picture-led units with Professor Rex, Mai and Leo (Same, Different, Odd One Out; What Comes Next?; First, Next, Last; Sort the Dig; Clue Hunt; Because Detectives; Kind and Fair; Rex’s Choices), ten pages each in the same nine steps, plus a pre-check, a post-check, a certificate, an answer key with what to accept, notes for teachers and parents, a glossary and an index. The sample shows all of Unit 1.',
      forWho: 'Children aged about 6–8, Level 1 · Foundation (intended English level Pre-A1 to A1, a design target, not a certificate), with a parent or teacher. The pictures carry the thinking, so reading is never the obstacle. About 16 sessions of 25 minutes. Personal licence — one learner: for one learner’s personal use only. Separate licences are required for additional learners or classroom use.',
      unit: 'one-time · 1 book, 8 units (PDF)',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · Tư duy phản biện · Mới',
      title: 'Thinking Expeditions Level 1: Foundation',
      problem: 'Con chọn được đáp án nhưng chưa nói được vì sao. Bố mẹ muốn con quan sát kỹ, so sánh và đưa ra lý do bằng “because”.',
      inside: 'Sách bài tập tư duy phản biện cho cả năm: 142 trang PDF để in khổ A4. Tám bài học bằng tranh cùng Giáo sư Rex, Mai và Leo (Same, Different, Odd One Out; What Comes Next?; First, Next, Last; Sort the Dig; Clue Hunt; Because Detectives; Kind and Fair; Rex’s Choices), mỗi bài mười trang theo cùng chín bước, kèm bài kiểm tra đầu vào, bài kiểm tra cuối, giấy khen, đáp án có hướng dẫn chấp nhận câu trả lời, ghi chú cho giáo viên và phụ huynh, bảng từ và mục lục tra cứu. Trang mẫu có trọn Unit 1.',
      forWho: 'Trẻ khoảng 6–8 tuổi, Level 1 · Foundation (trình độ tiếng Anh dự kiến Pre-A1 đến A1, là mục tiêu thiết kế, không phải chứng chỉ), học cùng bố mẹ hoặc giáo viên. Tranh minh họa mang phần tư duy, nên việc đọc không bao giờ là rào cản. Khoảng 16 buổi, mỗi buổi 25 phút. Giấy phép sử dụng cá nhân — một học viên: chỉ dùng cho việc học cá nhân của một học viên. Cần có giấy phép riêng cho học viên bổ sung hoặc việc sử dụng trong lớp học.',
      unit: 'mua một lần · 1 cuốn, 8 bài (PDF)',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // Thinking Expeditions Level 2 (WW-20261117-CT62; Jay's "Finish Thinking Expeditions Level 2", relayed by the master, 17 Nov 2026):
    // the Level 2 critical thinking workbook, first edition v1.0, 144 pages, passed its final gate 17 Nov 2026. 190.000₫ is the master's
    // proposal, the same as Level 1; Jay's merge of the site PR is his approval of the price. VND only (no US$ price, so no PayPal).
    // Sample = the free Level 2 Unit 2 sample PDF: its cover and the whole ten-page unit (pages 7-16), no answer key. Portal buy stays
    // off until the portal product is active. Licence (Jay, 17 Nov 2026, D4): personal, ONE LEARNER (CT_LICENCE, verbatim, the same
    // as Level 1); classroom use needs a separate licence and is never included in this price.
    id: 'thinking-expeditions-l2',
    live: true,
    section: 'families',
    price: '190.000₫',
    href: 'zalo',
    image: 'thinking-expeditions-l2',
    sample: 'thinking-expeditions-l2',
    delivery: true,
    credit: CT_CREDIT,
    licence: CT_LICENCE,
    en: {
      label: 'Digital download · Critical thinking · New',
      title: 'Thinking Expeditions Level 2: Development',
      problem: 'Your child gives an answer but can’t yet tell a clue from a guess or back a claim with evidence. You want them to test an idea, not just state it.',
      inside: 'A full-year critical thinking workbook: 144 print-ready A4 pages. Eight picture-led units at River Bend Camp with Professor Rex, Nia and Bao (Fossil Analogies; Clue or Guess?; Chains of Cause; Patterns and Rules; Two-Way Sorting; Whose Point of View?; Claim and Evidence; Plan a Fair Test), ten pages each, plus a pre-check, a post-check, a certificate, an answer key with what to accept, notes for teachers and parents, a glossary and an index. The sample shows all of Unit 2, Clue or Guess?.',
      forWho: 'Children aged about 8–10, Level 2 · Development (intended English level A1 to A2, a design target, not a certificate), with a parent or teacher. Short sentences and pictures keep the thinking, not the reading, as the challenge. About 16 sessions of 30 minutes. Personal licence — one learner: for one learner’s personal use only. Separate licences are required for additional learners or classroom use.',
      unit: 'one-time · 1 book, 8 units (PDF)',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · Tư duy phản biện · Mới',
      title: 'Thinking Expeditions Level 2: Development',
      problem: 'Con đưa ra được câu trả lời nhưng chưa phân biệt được manh mối với đoán mò, hay nêu bằng chứng cho nhận định của mình. Bố mẹ muốn con thử nghiệm một ý tưởng chứ không chỉ phát biểu.',
      inside: 'Sách bài tập tư duy phản biện cho cả năm: 144 trang PDF để in khổ A4. Tám bài học bằng tranh tại River Bend Camp cùng Giáo sư Rex, Nia và Bao (Fossil Analogies; Clue or Guess?; Chains of Cause; Patterns and Rules; Two-Way Sorting; Whose Point of View?; Claim and Evidence; Plan a Fair Test), mỗi bài mười trang, kèm bài kiểm tra đầu vào, bài kiểm tra cuối, giấy khen, đáp án có hướng dẫn chấp nhận câu trả lời, ghi chú cho giáo viên và phụ huynh, bảng từ và mục lục tra cứu. Trang mẫu có trọn Unit 2, Clue or Guess?.',
      forWho: 'Trẻ khoảng 8–10 tuổi, Level 2 · Development (trình độ tiếng Anh dự kiến A1 đến A2, là mục tiêu thiết kế, không phải chứng chỉ), học cùng bố mẹ hoặc giáo viên. Câu ngắn và tranh minh họa giữ cho thử thách nằm ở tư duy chứ không ở việc đọc. Khoảng 16 buổi, mỗi buổi 30 phút. Giấy phép sử dụng cá nhân — một học viên: chỉ dùng cho việc học cá nhân của một học viên. Cần có giấy phép riêng cho học viên bổ sung hoặc việc sử dụng trong lớp học.',
      unit: 'mua một lần · 1 cuốn, 8 bài (PDF)',
      cta: 'Đặt mua qua Zalo',
    },
  },
  ...PHONICS_BOOKS,
  ...STORY_WORKBOOKS,
  ...STARTERS_PRODUCTS,
  {
    id: 'teacher-pack-l1',
    live: true,
    section: 'teachers',
    price: '690.000₫',
    href: 'zalo',
    image: 'teacher-pack-l1',
    sample: 'teacher-pack-l1-v2',
    video: 'teacher-pack-l1',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · one teacher',
      title: 'Level 1 Teacher Pack',
      problem: 'You teach young children privately and spend your evenings planning lessons from scratch.',
      inside: 'The Level 1 course and its method, and 40 ready lesson plans, each built on one of ten original Jurassic Learning stories, plus four bonus lessons on Lina and the Orchard Map (139 A4 pages in all). Also eleven Teacher Books, one for each of those stories and one for Lina and the Orchard Map: how to teach it, a unit plan, a rubric and the answer key. 12 PDFs.',
      forWho: 'One named tutor or teacher, for their own classes (ages 4–8, CEFR Pre-A1 → A1). Not for use across a centre; centres need the Centre Licence. Students read the stories in the Level 1 Story Workbooks (sold separately).',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · một giáo viên',
      title: 'Bộ tài liệu Giáo viên Level 1',
      problem: 'Thầy cô dạy kèm các bé và mất cả buổi tối để tự soạn bài từ đầu.',
      inside: 'Khóa học Level 1 và phương pháp, cùng 40 giáo án soạn sẵn, mỗi giáo án dựa trên một trong mười truyện gốc của Jurassic Learning, và bốn giáo án bổ sung về Lina and the Orchard Map (tổng cộng 139 trang A4). Kèm mười một Sách giáo viên, một cuốn cho mỗi truyện đó và một cuốn cho Lina and the Orchard Map: cách dạy, kế hoạch bài học, thang đánh giá và đáp án. 12 tệp PDF.',
      forWho: 'Một giáo viên đứng tên, dùng cho lớp của chính mình (4–8 tuổi, CEFR Pre-A1 → A1). Không dùng cho cả trung tâm; trung tâm cần Giấy phép Trung tâm. Học viên đọc truyện trong bộ Sách truyện bài tập Level 1 (bán riêng).',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'teacher-pack-l2',
    video: 'teacher-pack-l2',
    live: true,
    section: 'teachers',
    price: '690.000₫',
    href: 'zalo',
    image: 'teacher-pack-l2',
    sample: 'teacher-pack-l2-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · one teacher',
      title: 'Level 2 Teacher Pack',
      problem: 'Your students have moved past picture books, and planning a year of lessons that make them explain why takes every evening.',
      inside: 'The Level 2 course and its method, and 40 ready lesson plans (128 A4 pages), each built on one of ten original Jurassic Learning stories. Also the Teacher Books for the nine stories sold as the Level 2 Story Workbooks: how to teach it, a unit plan, a rubric and the answer key. 10 PDFs.',
      forWho: 'One named tutor or teacher, for their own classes (ages 8–10, CEFR A1 → A2). Not for use across a centre; centres need the Centre Licence. Students read the stories in the Level 2 Story Workbooks and in Mango, the Market Cat (both sold separately).',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · một giáo viên',
      title: 'Bộ tài liệu Giáo viên Level 2',
      problem: 'Học sinh đã vượt qua truyện tranh, và việc soạn cả năm bài học giúp các em giải thích “vì sao” chiếm hết buổi tối của thầy cô.',
      inside: 'Khóa học Level 2 và phương pháp, cùng 40 giáo án soạn sẵn (128 trang A4), mỗi giáo án dựa trên một trong mười truyện gốc của Jurassic Learning. Kèm Sách giáo viên cho chín truyện bán trong bộ Sách truyện bài tập Level 2: cách dạy, kế hoạch bài học, thang đánh giá và đáp án. 10 tệp PDF.',
      forWho: 'Một giáo viên đứng tên, dùng cho lớp của chính mình (8–10 tuổi, CEFR A1 → A2). Không dùng cho cả trung tâm; trung tâm cần Giấy phép Trung tâm. Học viên đọc truyện trong bộ Sách truyện bài tập Level 2 và trong Mango, the Market Cat (bán riêng).',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'teacher-pack-l3',
    video: 'teacher-pack-l3',
    live: true,
    section: 'teachers',
    price: '690.000₫',
    href: 'zalo',
    image: 'teacher-pack-l3',
    sample: 'teacher-pack-l3-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · one teacher',
      title: 'Level 3 Teacher Pack',
      problem: 'Your students can read, but explaining and weighing ideas in English is where they stall, and building those lessons from scratch takes weeks.',
      inside: 'The Level 3 course and its method, and 40 ready lesson plans (124 A4 pages), each built on one of ten original Jurassic Learning stories. Also the ten Teacher Books, one for each story: how to teach it, a unit plan, a rubric and the answer key. 11 PDFs.',
      forWho: 'One named tutor or teacher, for their own classes (ages 10–12, CEFR A2 → B1). Not for use across a centre; centres need the Centre Licence. Students read the stories in the Level 3 Story Workbooks (sold separately).',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · một giáo viên',
      title: 'Bộ tài liệu Giáo viên Level 3',
      problem: 'Học sinh đọc được, nhưng lại chững lại khi phải giải thích và cân nhắc ý kiến bằng tiếng Anh, còn tự soạn bài từ đầu mất hàng tuần.',
      inside: 'Khóa học Level 3 và phương pháp, cùng 40 giáo án soạn sẵn (124 trang A4), mỗi giáo án dựa trên một trong mười truyện gốc của Jurassic Learning. Kèm mười Sách giáo viên, mỗi truyện một cuốn: cách dạy, kế hoạch bài học, thang đánh giá và đáp án. 11 tệp PDF.',
      forWho: 'Một giáo viên đứng tên, dùng cho lớp của chính mình (10–12 tuổi, CEFR A2 → B1). Không dùng cho cả trung tâm; trung tâm cần Giấy phép Trung tâm. Học viên đọc truyện trong bộ Sách truyện bài tập Level 3 (bán riêng).',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'teacher-pack-l4',
    video: 'teacher-pack-l4',
    live: true,
    section: 'teachers',
    price: '690.000₫',
    href: 'zalo',
    image: 'teacher-pack-l4',
    sample: 'teacher-pack-l4-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · one teacher',
      title: 'Level 4 Teacher Pack',
      problem: 'Your older students need essay-level reasoning and discussion, and you are writing every lesson yourself.',
      inside: 'The Level 4 course and its method, and 40 ready lesson plans (145 A4 pages), each built on one of ten original Jurassic Learning stories. Also the ten Teacher Books, one for each story: how to teach it, a unit plan, a rubric and the answer key. 11 PDFs.',
      forWho: 'One named tutor or teacher, for their own classes (ages 13–15, CEFR B1+ → B2). Not for use across a centre; centres need the Centre Licence. Students read the stories in the Level 4 Story Workbooks (sold separately).',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · một giáo viên',
      title: 'Bộ tài liệu Giáo viên Level 4',
      problem: 'Học sinh lớn cần lập luận ở mức bài luận và thảo luận, mà thầy cô đang phải tự viết từng bài.',
      inside: 'Khóa học Level 4 và phương pháp, cùng 40 giáo án soạn sẵn (145 trang A4), mỗi giáo án dựa trên một trong mười truyện gốc của Jurassic Learning. Kèm mười Sách giáo viên, mỗi truyện một cuốn: cách dạy, kế hoạch bài học, thang đánh giá và đáp án. 11 tệp PDF.',
      forWho: 'Một giáo viên đứng tên, dùng cho lớp của chính mình (13–15 tuổi, CEFR B1+ → B2). Không dùng cho cả trung tâm; trung tâm cần Giấy phép Trung tâm. Học viên đọc truyện trong bộ Sách truyện bài tập Level 4 (bán riêng).',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'teacher-pack-l5',
    video: 'teacher-pack-l5',
    live: true,
    section: 'teachers',
    price: '690.000₫',
    href: 'zalo',
    image: 'teacher-pack-l5',
    sample: 'teacher-pack-l5-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · one teacher',
      title: 'Level 5 Teacher Pack',
      problem: 'Your advanced students need to argue, answer counter-arguments and write at exam level, and lesson plans for that are hard to find.',
      inside: 'The Level 5 course and its method, and 40 ready lesson plans (130 A4 pages), each built on one of ten original Jurassic Learning stories. Also the ten Teacher Books, one for each story: how to teach it, a unit plan, a rubric and the answer key. 11 PDFs.',
      forWho: 'One named tutor or teacher, for their own classes (ages 15+, CEFR B2+ → C1). Not for use across a centre; centres need the Centre Licence. Students read the stories in the Level 5 Story Workbooks (sold separately).',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · một giáo viên',
      title: 'Bộ tài liệu Giáo viên Level 5',
      problem: 'Học sinh nâng cao cần tranh luận, phản biện và viết ở mức bài thi, nhưng giáo án cho việc này rất khó tìm.',
      inside: 'Khóa học Level 5 và phương pháp, cùng 40 giáo án soạn sẵn (130 trang A4), mỗi giáo án dựa trên một trong mười truyện gốc của Jurassic Learning. Kèm mười Sách giáo viên, mỗi truyện một cuốn: cách dạy, kế hoạch bài học, thang đánh giá và đáp án. 11 tệp PDF.',
      forWho: 'Một giáo viên đứng tên, dùng cho lớp của chính mình (từ 15 tuổi, CEFR B2+ → C1). Không dùng cho cả trung tâm; trung tâm cần Giấy phép Trung tâm. Học viên đọc truyện trong bộ Sách truyện bài tập Level 5 (bán riêng).',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'teacher-bundle',
    video: 'teacher-bundle',
    live: true,
    section: 'teachers',
    price: '2.900.000₫',
    href: 'zalo',
    image: 'teacher-bundle',
    sample: 'teacher-bundle-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · one teacher · Levels 1–5',
      title: 'Complete Teacher Bundle, Levels 1–5',
      problem: 'You teach several age groups and want one consistent programme from age 4 to 15+, not five different sets of notes.',
      inside: 'All five Teacher Packs: the course and 40 lesson plans for each level (200 lesson plans in all), each built on original Jurassic Learning stories, and the Teacher Books for every level’s stories (50 in all).',
      forWho: 'One named tutor or teacher who teaches across levels. Bought separately, the five packs cost 3,450,000₫. Students read the stories in the Story Workbooks for each level (sold separately).',
      unit: 'one-time · all 5 levels',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · một giáo viên · Level 1–5',
      title: 'Trọn bộ tài liệu Giáo viên Level 1–5',
      problem: 'Thầy cô dạy nhiều lứa tuổi và muốn một chương trình thống nhất từ 4 đến trên 15 tuổi, thay vì năm bộ ghi chú khác nhau.',
      inside: 'Cả năm Bộ tài liệu Giáo viên: khóa học và 40 giáo án cho mỗi cấp độ (tổng cộng 200 giáo án), mỗi giáo án dựa trên truyện gốc của Jurassic Learning, cùng Sách giáo viên cho các truyện của mọi cấp độ (tổng cộng 50 cuốn).',
      forWho: 'Một giáo viên đứng tên dạy nhiều cấp độ. Mua lẻ, năm bộ có giá 3.450.000₫. Học viên đọc truyện trong các bộ Sách truyện bài tập của từng cấp độ (bán riêng).',
      unit: 'mua một lần · cả 5 cấp độ',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'student-workbook-l1',
    video: 'student-workbook-l1',
    live: true,
    section: 'teachers',
    price: '190.000₫',
    href: 'zalo',
    image: 'student-workbook-l1',
    sample: 'student-workbook-l1-v2',
    delivery: true,
    paypal: true,
    alsoIn: {
      section: 'families',
      en: 'Doing Level 1 at home? The {link} has a page for every lesson: {price} a learner, built on the ten Jurassic Learning stories.',
      vi: 'Học Level 1 ở nhà? {link} có một trang cho mỗi bài học: {price} mỗi học viên, dựa trên mười truyện gốc của Jurassic Learning.',
    },
    en: {
      label: 'Digital download · per learner · class sets',
      title: 'Level 1 Student Workbook',
      problem: 'Your Level 1 learners need their own page for every lesson, and copying worksheets together each week takes hours.',
      inside: '63 printable A4 pages: 40 lesson pages in the order of the Level 1 Teacher Pack, 10 story opener pages and 4 keepsake pages (Thinking Tools, Thinking Passport and a certificate). One PDF.',
      forWho: 'Learners (ages 4–8, CEFR Pre-A1 → A1) doing Level 1 with a teacher, tutor or parent. The ten lesson stories are original Jurassic Learning storybooks, all included in the Level 1 Story Workbooks; no published book is needed. One learner per licence; a class set for 10 learners is 1,490,000₫ on Zalo.',
      unit: 'per learner · class set of 10: 1,490,000₫',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · mỗi học viên · bộ cho lớp',
      title: 'Sách bài tập học viên Level 1',
      problem: 'Học viên Level 1 cần trang riêng cho mỗi bài học, còn tự photo phiếu bài tập mỗi tuần thì tốn hàng giờ.',
      inside: '63 trang A4 in được: 40 trang theo từng bài, đúng thứ tự Bộ tài liệu Giáo viên Level 1, 10 trang mở đầu truyện và 4 trang lưu niệm (Công cụ tư duy, Hộ chiếu tư duy và giấy khen). Một tệp PDF.',
      forWho: 'Học viên (4–8 tuổi, CEFR Pre-A1 → A1) học Level 1 cùng giáo viên, gia sư hoặc phụ huynh. Mười truyện dùng trong bài học là truyện gốc của Jurassic Learning, đều có trong bộ Sách truyện bài tập Level 1; không cần sách đã xuất bản. Mỗi bản quyền cho một học viên; bộ cho lớp 10 học viên giá 1.490.000₫ qua Zalo.',
      unit: 'mỗi học viên · bộ 10 học viên: 1.490.000₫',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'student-workbook-l2',
    video: 'student-workbook-l2',
    live: true,
    section: 'teachers',
    price: '190.000₫',
    href: 'zalo',
    image: 'student-workbook-l2',
    sample: 'student-workbook-l2-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · per learner · class sets',
      title: 'Level 2 Student Workbook',
      problem: 'Your Level 2 learners need their own organiser for every lesson, and building those pages each week takes hours.',
      inside: '58 printable A4 pages: 40 lesson pages in the order of the Level 2 Teacher Pack, 10 story opener pages and 4 keepsake pages (Thinking Tools, Thinking Passport and a certificate). One PDF.',
      forWho: 'Learners (ages 8–10, CEFR A1 → A2) doing Level 2 with a teacher, tutor or parent. The ten stories are original Jurassic Learning storybooks, sold as the Level 2 Story Workbooks and Mango, the Market Cat; no published book is needed. One learner per licence; a class set for 10 learners is 1,490,000₫ on Zalo.',
      unit: 'per learner · class set of 10: 1,490,000₫',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · mỗi học viên · bộ cho lớp',
      title: 'Sách bài tập học viên Level 2',
      problem: 'Sau khi đọc một truyện tiếng Anh, con có thể giải thích vì sao mình chọn câu trả lời đó không? Với mỗi bài, hãy để con ghi ý chính, tìm một chi tiết trong truyện rồi dùng chi tiết ấy để giải thích bằng tiếng Anh.',
      inside: '58 trang A4 in được: 40 trang theo từng bài, đúng thứ tự Bộ tài liệu Giáo viên Level 2, 10 trang mở đầu truyện và 4 trang lưu niệm (Công cụ tư duy, Hộ chiếu tư duy và giấy khen). Một tệp PDF.',
      forWho: 'Học viên (8–10 tuổi, CEFR A1 → A2) học Level 2 cùng giáo viên, gia sư hoặc phụ huynh. Mười truyện là truyện gốc của Jurassic Learning, bán trong bộ Sách truyện bài tập Level 2 và Mango, the Market Cat; không cần sách đã xuất bản. Mỗi bản quyền cho một học viên; bộ cho lớp 10 học viên giá 1.490.000₫ qua Zalo.',
      unit: 'mỗi học viên · bộ 10 học viên: 1.490.000₫',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'student-workbook-l3',
    video: 'student-workbook-l3',
    live: true,
    section: 'teachers',
    price: '190.000₫',
    href: 'zalo',
    image: 'student-workbook-l3',
    sample: 'student-workbook-l3-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · per learner · class sets',
      title: 'Level 3 Student Workbook',
      problem: 'Your Level 3 learners need their own organiser for every lesson, and building those pages each week takes hours.',
      inside: '62 printable A4 pages: 40 lesson pages in the order of the Level 3 Teacher Pack, 10 story opener pages and 4 keepsake pages (Thinking Tools, Thinking Passport and a certificate). One PDF.',
      forWho: 'Learners (ages 10–12, CEFR A2 → B1) doing Level 3 with a teacher, tutor or parent. The ten stories are original Jurassic Learning storybooks, sold as the Level 3 Story Workbooks; no published book is needed. One learner per licence; a class set for 10 learners is 1,490,000₫ on Zalo.',
      unit: 'per learner · class set of 10: 1,490,000₫',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · mỗi học viên · bộ cho lớp',
      title: 'Sách bài tập học viên Level 3',
      problem: 'Học viên Level 3 cần trang tổ chức ý riêng cho mỗi bài học, còn tự soạn những trang đó mỗi tuần thì tốn hàng giờ.',
      inside: '62 trang A4 in được: 40 trang theo từng bài, đúng thứ tự Bộ tài liệu Giáo viên Level 3, 10 trang mở đầu truyện và 4 trang lưu niệm (Công cụ tư duy, Hộ chiếu tư duy và giấy khen). Một tệp PDF.',
      forWho: 'Học viên (10–12 tuổi, CEFR A2 → B1) học Level 3 cùng giáo viên, gia sư hoặc phụ huynh. Mười truyện là truyện gốc của Jurassic Learning, bán trong bộ Sách truyện bài tập Level 3; không cần sách đã xuất bản. Mỗi bản quyền cho một học viên; bộ cho lớp 10 học viên giá 1.490.000₫ qua Zalo.',
      unit: 'mỗi học viên · bộ 10 học viên: 1.490.000₫',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'student-workbook-l4',
    video: 'student-workbook-l4',
    live: true,
    section: 'teachers',
    price: '190.000₫',
    href: 'zalo',
    image: 'student-workbook-l4',
    sample: 'student-workbook-l4-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · per learner · class sets',
      title: 'Level 4 Student Workbook',
      problem: 'Your Level 4 learners need their own organiser for every lesson, and building those pages each week takes hours.',
      inside: '58 printable A4 pages: 40 lesson pages in the order of the Level 4 Teacher Pack, 10 story opener pages and 4 keepsake pages (Thinking Tools, Thinking Passport and a certificate). One PDF.',
      forWho: 'Learners (ages 13–15, CEFR B1+ → B2) doing Level 4 with a teacher, tutor or parent. The ten stories are original Jurassic Learning storybooks, sold as the Level 4 Story Workbooks; no published book is needed. One learner per licence; a class set for 10 learners is 1,490,000₫ on Zalo.',
      unit: 'per learner · class set of 10: 1,490,000₫',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · mỗi học viên · bộ cho lớp',
      title: 'Sách bài tập học viên Level 4',
      problem: 'Học viên Level 4 cần trang tổ chức ý riêng cho mỗi bài học, còn tự soạn những trang đó mỗi tuần thì tốn hàng giờ.',
      inside: '58 trang A4 in được: 40 trang theo từng bài, đúng thứ tự Bộ tài liệu Giáo viên Level 4, 10 trang mở đầu truyện và 4 trang lưu niệm (Công cụ tư duy, Hộ chiếu tư duy và giấy khen). Một tệp PDF.',
      forWho: 'Học viên (13–15 tuổi, CEFR B1+ → B2) học Level 4 cùng giáo viên, gia sư hoặc phụ huynh. Mười truyện là truyện gốc của Jurassic Learning, bán trong bộ Sách truyện bài tập Level 4; không cần sách đã xuất bản. Mỗi bản quyền cho một học viên; bộ cho lớp 10 học viên giá 1.490.000₫ qua Zalo.',
      unit: 'mỗi học viên · bộ 10 học viên: 1.490.000₫',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'student-workbook-l5',
    video: 'student-workbook-l5',
    live: true,
    section: 'teachers',
    price: '190.000₫',
    href: 'zalo',
    image: 'student-workbook-l5',
    sample: 'student-workbook-l5-v2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · per learner · class sets',
      title: 'Level 5 Student Workbook',
      problem: 'Your Level 5 learners need their own organiser for every lesson, and building those pages each week takes hours.',
      inside: '62 printable A4 pages: 40 lesson pages in the order of the Level 5 Teacher Pack, 10 story opener pages and 4 keepsake pages (Thinking Tools, Thinking Passport and a certificate). One PDF.',
      forWho: 'Learners (ages 15+, CEFR B2+ → C1) doing Level 5 with a teacher, tutor or parent. The ten stories are original Jurassic Learning storybooks, sold as the Level 5 Story Workbooks; no published book is needed. One learner per licence; a class set for 10 learners is 1,490,000₫ on Zalo.',
      unit: 'per learner · class set of 10: 1,490,000₫',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · mỗi học viên · bộ cho lớp',
      title: 'Sách bài tập học viên Level 5',
      problem: 'Học viên Level 5 cần trang tổ chức ý riêng cho mỗi bài học, còn tự soạn những trang đó mỗi tuần thì tốn hàng giờ.',
      inside: '62 trang A4 in được: 40 trang theo từng bài, đúng thứ tự Bộ tài liệu Giáo viên Level 5, 10 trang mở đầu truyện và 4 trang lưu niệm (Công cụ tư duy, Hộ chiếu tư duy và giấy khen). Một tệp PDF.',
      forWho: 'Học viên (từ 15 tuổi, CEFR B2+ → C1) học Level 5 cùng giáo viên, gia sư hoặc phụ huynh. Mười truyện là truyện gốc của Jurassic Learning, bán trong bộ Sách truyện bài tập Level 5; không cần sách đã xuất bản. Mỗi bản quyền cho một học viên; bộ cho lớp 10 học viên giá 1.490.000₫ qua Zalo.',
      unit: 'mỗi học viên · bộ 10 học viên: 1.490.000₫',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026): sample approved by the master; copy from the factory’s product definition (pdf-studio/products/word-fossil-flashcards-l1.json).
    id: 'word-fossil-flashcards-l1',
    video: 'word-fossil-flashcards-l1',
    live: true,
    section: 'teachers',
    price: '190.000₫',
    href: 'zalo',
    image: 'word-fossil-flashcards-l1',
    sample: 'word-fossil-flashcards-l1',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · teachers and families',
      title: 'Word Fossil Flashcards, Level 1',
      problem: 'New words from the stories are gone by the next lesson because there is nothing to practise them with.',
      inside: '120 printable picture cards for the Level 1 Word Wall (feelings, character words and nature words), each with an original picture, the English word and the Vietnamese word, plus 8 blank cards and 8 games and routines: 26 printable A4 pages.',
      forWho: 'Teachers and parents of Level 1 learners (ages 4–8). One teacher, one classroom or one family.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · giáo viên và gia đình',
      title: 'Thẻ từ vựng Word Fossil, Level 1',
      problem: 'Từ mới trong truyện bị quên ngay buổi sau vì không có gì để luyện lại.',
      inside: '120 thẻ hình in được cho Bức tường từ vựng Level 1 (từ cảm xúc, từ chỉ tính cách và từ về thiên nhiên), mỗi thẻ có hình gốc, từ tiếng Anh và từ tiếng Việt, kèm 8 thẻ trống và 8 trò chơi, hoạt động: 26 trang A4 in được.',
      forWho: 'Giáo viên và phụ huynh của học sinh Level 1 (4–8 tuổi). Một giáo viên, một lớp học hoặc một gia đình.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'thinking-cycle-set',
    video: 'thinking-cycle-set',
    live: true,
    section: 'teachers',
    price: '490.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'thinking-cycle-set',
    sample: 'thinking-cycle-set',
    en: {
      label: 'Digital download · teachers and tutors',
      title: 'Jurassic Thinking Cycle Manual Set',
      problem: 'Your students give one-word answers and opinions with no reasons, whatever text you use.',
      inside: 'Teacher and student manuals for the four stages, Analyze, Evaluate, Justify and Reflect, plus the CEIW writing framework and a lesson plan template you can use with any text.',
      forWho: 'Teachers and tutors at any level who want a thinking routine to use with their own books and materials.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · giáo viên và gia sư',
      title: 'Bộ Sổ tay Chu trình Tư duy Jurassic',
      problem: 'Học sinh chỉ trả lời một từ và nêu ý kiến không kèm lý do, dù thầy cô dùng văn bản nào.',
      inside: 'Sổ tay giáo viên và học sinh cho bốn bước Analyze, Evaluate, Justify và Reflect, cùng khung viết CEIW và mẫu giáo án dùng được với mọi văn bản.',
      forWho: 'Giáo viên và gia sư ở mọi cấp độ muốn có một thói quen tư duy để dùng với sách và tài liệu của chính mình.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026): sample approved by the master; copy from the factory’s product definition (pdf-studio/products/thinking-cycle-posters.json).
    id: 'thinking-cycle-posters',
    video: 'thinking-cycle-posters',
    live: true,
    section: 'teachers',
    price: '149.000₫',
    href: 'zalo',
    image: 'thinking-cycle-posters',
    sample: 'thinking-cycle-posters',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · teachers and centres',
      title: 'Thinking Cycle Classroom Posters',
      problem: 'Students forget the Thinking Cycle steps between lessons because nothing in the room shows them.',
      inside: 'Eight A3 classroom posters in English and Vietnamese: the Thinking Cycle, Claim, Evidence, Interpretation, Warrant, Word Fossils, the Butterfly Hug and Accountable Talk. A separate true-A3 print file, plus a 14-page guide with the posters at A4.',
      forWho: 'Teachers who use the Thinking Cycle in class, at any level. One teacher, one classroom.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · giáo viên và trung tâm',
      title: 'Bộ poster lớp học Thinking Cycle',
      problem: 'Học sinh quên các bước của Thinking Cycle giữa các buổi học vì trong lớp không có gì nhắc lại.',
      inside: 'Tám poster A3 cho lớp học bằng tiếng Anh và tiếng Việt: Thinking Cycle, Claim, Evidence, Interpretation, Warrant, Word Fossils, Butterfly Hug và Accountable Talk. Kèm một tệp in A3 chuẩn riêng và hướng dẫn 14 trang có các poster khổ A4.',
      forWho: 'Giáo viên dùng Thinking Cycle trong lớp, ở mọi cấp độ. Một giáo viên, một lớp học.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'reasoning-assessment-kit',
    live: true,
    section: 'teachers',
    price: '390.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'reasoning-assessment-kit',
    sample: 'reasoning-assessment-kit',
    video: 'reasoning-assessment-kit',
    en: {
      label: 'Digital download · teachers and centres',
      title: 'Reasoning Assessment Kit, Levels 1–5',
      problem: 'You can hear that a student reasons better, but you have nothing on paper to show parents or to place new students.',
      inside: 'CEIW reasoning worksheets for Levels 1–5, scoring sheets with feedback codes, a placement diagnostic guide and a parent report template.',
      forWho: 'Teachers and centres who want to place students and report their reasoning to parents in writing.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · giáo viên và trung tâm',
      title: 'Bộ công cụ Đánh giá Lập luận Level 1–5',
      problem: 'Thầy cô nghe được học sinh lập luận tốt hơn, nhưng không có gì trên giấy để cho phụ huynh xem hay để xếp lớp học sinh mới.',
      inside: 'Phiếu bài tập lập luận CEIW cho Level 1–5, phiếu chấm điểm kèm mã nhận xét, hướng dẫn kiểm tra xếp lớp và mẫu báo cáo cho phụ huynh.',
      forWho: 'Giáo viên và trung tâm muốn xếp lớp học sinh và báo cáo năng lực lập luận cho phụ huynh bằng văn bản.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'centre-licence',
    video: 'centre-licence',
    live: true,
    section: 'centres',
    price: '4.900.000₫',
    href: 'zalo',
    image: 'centre-licence',
    sample: 'centre-licence',
    delivery: true,
    deliveryLine: HAND_DELIVERY,
    en: {
      label: 'Founding price',
      title: 'Level 1 Centre Licence',
      problem: 'A teacher leaves and the class loses a term, because the curriculum walked out with the teacher.',
      inside: 'A full school year for ages 4–8: 40 scripted lessons with the teacher’s lines, the Teacher Implementation Manual, the Teacher Training Manual and slides, a sample unit, and 10 original storybooks. A new teacher can run it next week.',
      forWho: 'Owners and academic leads of young-learner and kindergarten centres. One campus, one school year, all its teachers. Founding price for the first centres.',
      unit: 'per campus, per school year',
      cta: 'Ask on Zalo to see a lesson',
    },
    vi: {
      label: 'Giá sáng lập',
      title: 'Giấy phép Trung tâm Level 1',
      problem: 'Một giáo viên nghỉ việc là lớp học mất cả một học kỳ, vì giáo trình nằm trong đầu giáo viên đó.',
      inside: 'Trọn một năm học cho bé 4–8 tuổi: 40 giáo án soạn sẵn có lời thoại giáo viên, Sổ tay triển khai, Tài liệu đào tạo giáo viên và slide, bài mẫu, và 10 cuốn truyện gốc. Giáo viên mới có thể dạy ngay từ tuần sau.',
      forWho: 'Chủ trung tâm và trưởng học thuật của trung tâm tiếng Anh thiếu nhi, trường mầm non. Một cơ sở, một năm học, toàn bộ giáo viên. Giá sáng lập dành cho các trung tâm đầu tiên.',
      unit: 'mỗi cơ sở, mỗi năm học',
      cta: 'Hỏi qua Zalo để xem một bài dạy',
    },
  },
  {
    id: 'teacher-training-course',
    video: 'teacher-training-course',
    live: true,
    section: 'centres',
    price: '1.490.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'teacher-training-course',
    sample: 'teacher-training-course',
    en: {
      label: 'Digital course · one centre',
      title: 'Teacher Training Course (train-the-trainer)',
      problem: 'Every new teacher learns your method differently, so lessons drift and quality depends on who is teaching.',
      inside: 'The Train-the-Trainer manual (Edition 1.1), a trainer toolkit with a 3-hour rubric calibration session, a lesson observation checklist, a teacher certification checklist and a common-error coaching guide, and a bank of scored examples for every level.',
      forWho: 'Academic leads who train their own teachers in the Jurassic Learning method. One centre.',
      unit: 'per centre',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Khóa học số · một trung tâm',
      title: 'Khóa đào tạo giáo viên (đào tạo người đào tạo)',
      problem: 'Mỗi giáo viên mới tiếp thu phương pháp một kiểu, nên bài dạy lệch dần và chất lượng phụ thuộc vào người dạy.',
      inside: 'Sổ tay Đào tạo người đào tạo (Phiên bản 1.1), bộ công cụ cho người đào tạo gồm buổi hiệu chuẩn thang đánh giá 3 giờ, danh sách quan sát giờ dạy, danh sách cấp chứng nhận giáo viên và hướng dẫn kèm cặp các lỗi thường gặp, cùng ngân hàng bài mẫu đã chấm cho mọi cấp độ.',
      forWho: 'Trưởng học thuật tự đào tạo giáo viên theo phương pháp Jurassic Learning. Một trung tâm.',
      unit: 'mỗi trung tâm',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'pilot-class-kit',
    video: 'pilot-class-kit',
    live: true,
    section: 'centres',
    price: '690.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'pilot-class-kit',
    sample: 'pilot-class-kit',
    en: {
      label: 'Digital kit · one centre · 6–8 weeks',
      title: 'Pilot Class Launch Kit',
      problem: 'You want to try a new programme with one class first, but planning the pilot, the parent meeting and the review takes more time than teaching it.',
      inside: 'A 6–8 week pilot plan and schedule, a teacher guide, a parent orientation script and FAQ, student onboarding, demo lesson outlines for Levels 1–5, worksheets, a parent reporting template and an end-of-pilot review report.',
      forWho: 'Centre owners who want to run one pilot class before rolling out across the centre. One centre.',
      unit: 'per centre',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Bộ tài liệu số · một trung tâm · 6–8 tuần',
      title: 'Bộ tài liệu Mở lớp thí điểm',
      problem: 'Trung tâm muốn thử chương trình mới với một lớp trước, nhưng lên kế hoạch thí điểm, buổi họp phụ huynh và đánh giá lại tốn nhiều thời gian hơn cả việc dạy.',
      inside: 'Kế hoạch và lịch thí điểm 6–8 tuần, hướng dẫn giáo viên, kịch bản và câu hỏi thường gặp cho buổi gặp phụ huynh, hướng dẫn nhập học cho học sinh, dàn ý bài dạy mẫu Level 1–5, phiếu bài tập, mẫu báo cáo phụ huynh và báo cáo đánh giá cuối đợt thí điểm.',
      forWho: 'Chủ trung tâm muốn chạy một lớp thí điểm trước khi triển khai cho cả trung tâm. Một trung tâm.',
      unit: 'mỗi trung tâm',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'curriculum-overview',
    video: 'curriculum-overview',
    live: true,
    section: 'centres',
    price: '290.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'curriculum-overview',
    sample: 'curriculum-overview',
    en: {
      label: 'Digital · schools and centres',
      title: 'Curriculum Overview for Schools, Levels 1–5',
      problem: 'You need to show your board or parents how a literature-based programme fits together before you commit to it.',
      inside: 'The Four-Lesson Cycle architecture, the curriculum framework, curriculum models for all five levels and the Levels 1–5 syllabus and unit sequence.',
      forWho: 'Principals and heads of English comparing programmes before a licence decision.',
      unit: 'one-time · credited against a Centre Licence',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · trường học và trung tâm',
      title: 'Tổng quan Chương trình cho Trường học, Level 1–5',
      problem: 'Nhà trường cần cho hội đồng hoặc phụ huynh thấy một chương trình dựa trên văn học được xây dựng thế nào trước khi quyết định.',
      inside: 'Kiến trúc Chu trình Bốn Bài học, khung chương trình, mô hình chương trình cho cả năm Level và chương trình học cùng trình tự đơn vị bài học Level 1–5.',
      forWho: 'Hiệu trưởng và trưởng bộ môn tiếng Anh đang so sánh các chương trình trước khi quyết định cấp phép.',
      unit: 'mua một lần · được trừ vào phí Giấy phép Trung tâm',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'ielts-speaking-ladder',
    live: true,
    section: 'ielts',
    group: 'speaking',
    price: '299.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'ielts-speaking-ladder',
    sample: 'ielts-speaking-ladder',
    video: 'ielts-speaking-ladder',
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Speaking Ladder Pack',
      problem: 'You lose marks on the same small habits, like articles, -s and -ed endings and tense, and your Part 2 answer stops after less than a minute.',
      inside: '18 self-study lessons in three levels, from Band 5.0 to 6.5–7.0. Each lesson fixes one habit, with model answers, timed Part 1, 2 and 3 speaking tasks, a self-check and an answer key. Tutors can add the One-to-One Starter: one 90-minute lesson plan with a student handout, 149,000₫ on its own.',
      forWho: 'Learners at IELTS Speaking Band 5.0–6.5, and tutors who teach them one-to-one. Practice material, not an official score.',
      unit: 'self-study pack · also in the Speaking Band-Up bundle, 449,000₫',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'Bộ IELTS Speaking Ladder',
      problem: 'Bạn liên tục mất điểm ở cùng những lỗi nhỏ như mạo từ, đuôi -s và -ed, thì của động từ, và câu trả lời Part 2 dừng lại chưa đến một phút.',
      inside: '18 bài tự học chia ba cấp độ, từ Band 5.0 đến 6.5–7.0. Mỗi bài sửa một thói quen, có câu trả lời mẫu, bài nói Part 1, 2 và 3 có bấm giờ, phần tự kiểm tra và đáp án. Gia sư có thể mua thêm One-to-One Starter: một giáo án 1 kèm 1 dài 90 phút kèm phiếu cho học viên, 149.000₫ nếu mua riêng.',
      forWho: 'Người học đang ở IELTS Speaking Band 5.0–6.5, và gia sư dạy 1 kèm 1. Tài liệu luyện tập, không phải điểm thi chính thức.',
      unit: 'bộ tự học · có trong combo Speaking Band-Up, 449.000₫',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026): built (pdf-studio ielts-one-to-one-starter.json); view-only sample (8 pages with real lesson pages) by ielts-generic-lesson, approved by the master.
    id: 'ielts-one-to-one-starter',
    video: 'ielts-one-to-one-starter',
    live: true,
    section: 'ielts',
    group: 'speaking',
    price: '149.000₫',
    href: 'zalo',
    image: 'ielts-one-to-one-starter',
    sample: 'ielts-one-to-one-starter',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · tutors',
      title: 'IELTS Speaking One-to-One Starter',
      problem: 'You tutor IELTS Speaking one-to-one and plan every lesson from scratch.',
      inside: 'One complete 90-minute one-to-one lesson, Lesson 6 of the Speaking Ladder, "The Full Ladder: 110 Seconds": tutor notes, keys and scripts, and an answer-free student handout.',
      forWho: 'Tutors who teach IELTS Speaking one-to-one. One tutor, with their own students. 490,000₫ together with the 18-lesson IELTS Speaking Ladder Pack. Practice material, not an official score.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · gia sư',
      title: 'IELTS Speaking One-to-One Starter',
      problem: 'Bạn dạy IELTS Speaking 1 kèm 1 và phải tự soạn từng buổi.',
      inside: 'Một giáo án 1 kèm 1 trọn vẹn 90 phút, Bài 6 của Speaking Ladder, "The Full Ladder: 110 Seconds": ghi chú cho gia sư, đáp án và kịch bản, kèm phiếu cho học viên không có đáp án.',
      forWho: 'Gia sư dạy IELTS Speaking 1 kèm 1. Một gia sư, dùng với học viên của mình. 490.000₫ khi mua kèm bộ 18 bài IELTS Speaking Ladder. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026): sample approved by the master; copy from the factory’s product definition (pdf-studio/products/ielts-cue-card-bank.json).
    id: 'ielts-cue-card-bank',
    video: 'ielts-cue-card-bank',
    live: true,
    section: 'ielts',
    group: 'speaking',
    price: '199.000₫',
    href: 'zalo',
    image: 'ielts-cue-card-bank',
    sample: 'ielts-cue-card-bank',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Speaking Part 2 Cue Card Bank',
      problem: 'Your Part 2 answers run out early because you have practised too few cue cards.',
      inside: '60 original Part 2 cue cards across six themes, each with a 1-minute plan on the four-rung ladder, a full Band 7-style answer and the same key moment at Band 6 and Band 8 style, plus two Part 3 questions: 69 printable pages.',
      forWho: 'Teens and adults preparing for IELTS Speaking, and tutors who teach them. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'Bộ thẻ đề IELTS Speaking Part 2',
      problem: 'Câu trả lời Part 2 của bạn hết ý sớm vì bạn mới luyện quá ít đề.',
      inside: '60 thẻ đề Part 2 gốc theo sáu chủ đề, mỗi thẻ có dàn ý 1 phút theo bốn bậc thang, một bài trả lời đầy đủ mức Band 7 và cùng đoạn then chốt ở mức Band 6 và Band 8, kèm hai câu hỏi Part 3: 69 trang in được.',
      forWho: 'Thanh thiếu niên và người lớn luyện IELTS Speaking, và gia sư dạy họ. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026; master's decision): sold now on Zalo as a manual service at the three approved
    // prices (pdf-studio writing-baseline.json). Mr. Jay reads each essay by hand; the Writing app is not
    // open, so the card links only to its sample reports. No PayPal.
    id: 'writing-baseline',
    video: 'writing-baseline',
    live: true,
    section: 'ielts',
    group: 'writing',
    price: '79.000₫',
    href: 'zalo',
    image: 'writing-baseline',
    sample: 'writing-baseline',
    link: { href: '/ai-speaking/writing/demo', en: 'See a sample report', vi: 'Xem báo cáo mẫu' },
    en: {
      label: 'Practice feedback · teens and adults',
      title: 'IELTS Writing Baseline',
      problem: 'You keep writing Task 2 essays without knowing which problem to fix first.',
      inside: 'Send one Task 2 essay. Mr. Jay reads it by hand and sends back, by Zalo or email, one strength to keep and three priorities in the order to fix them. Each priority quotes your own sentence, shows an example of the fix and names the lesson that trains it.',
      forWho: 'Teens and adults preparing for IELTS Writing. Basic 79,000₫ · Intermediate 199,000₫ (your revision and a new essay, read again) · Advanced 449,000₫ (Intermediate plus a written review by Mr. Jay). Practice feedback, not an official IELTS score; no band number is given.',
      unit: 'Basic · one essay',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Phản hồi luyện tập · thanh thiếu niên và người lớn',
      title: 'IELTS Writing Baseline',
      problem: 'Bạn viết bài Task 2 liên tục mà không biết nên sửa điều gì trước.',
      inside: 'Gửi một bài luận Task 2. Thầy Jay đọc bằng tay và gửi lại qua Zalo hoặc email một điểm mạnh cần giữ và ba ưu tiên cần sửa theo thứ tự. Mỗi ưu tiên trích câu của chính bạn, có ví dụ cách sửa và bài học luyện kỹ năng đó.',
      forWho: 'Thanh thiếu niên và người lớn luyện IELTS Writing. Cơ bản 79.000₫ · Trung cấp 199.000₫ (bài sửa và một bài mới, được đọc lại) · Nâng cao 449.000₫ (Trung cấp kèm nhận xét bằng văn bản của thầy Jay). Phản hồi luyện tập, không phải điểm IELTS chính thức; không đưa ra điểm band.',
      unit: 'Cơ bản · một bài luận',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'ielts-writing-ladder-task2',
    video: 'ielts-writing-ladder-task2',
    live: true,
    section: 'ielts',
    group: 'writing',
    price: '299.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'ielts-writing-ladder-task2',
    sample: 'ielts-writing-ladder-task2',
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Writing Ladder: Task 2',
      problem: 'Your Task 2 essays are stuck at 5.5–6.0. Examiners mark your reasoning, and a memorised template does not show it.',
      inside: 'Seven lessons that teach the reasoning: take a position, give reasons that hold, prove them, answer the other side, and finish a full essay in 40 minutes. Every lesson has timed writing, Band 6, 7 and 8-style model answers and a fix-the-paragraph drill, with Vietnamese support.',
      forWho: 'Writers stuck at IELTS Writing 5.5–6.0, and tutors who teach them. Task 2 only. Practice material, not an official score.',
      unit: 'self-study pack · 7 lessons',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'IELTS Writing Ladder: Task 2',
      problem: 'Bài luận Task 2 của bạn đang dừng ở 5.5–6.0. Giám khảo chấm cách bạn lập luận, và một bài mẫu học thuộc lòng không thể hiện được điều đó.',
      inside: 'Bảy bài học dạy chính cách lập luận: nêu quan điểm, đưa lý do vững chắc, chứng minh, phản biện ý kiến trái chiều và hoàn thành bài luận trong 40 phút. Mỗi bài có phần viết bấm giờ, bài mẫu mức Band 6, 7, 8 và bài tập sửa đoạn văn, kèm hỗ trợ tiếng Việt.',
      forWho: 'Người viết đang dừng ở IELTS Writing 5.5–6.0, và gia sư dạy họ. Chỉ Task 2. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'bộ tự học · 7 bài',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'ielts-writing-task1-method',
    video: 'ielts-writing-task1-method',
    live: true,
    section: 'ielts',
    group: 'writing',
    price: '199.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'ielts-writing-task1-method',
    sample: 'ielts-writing-task1-method',
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Writing Task 1: the 20-minute method',
      problem: 'You write Task 1 like an essay: no clear overview, and the figures listed one after another instead of compared.',
      inside: 'Four lessons for Academic and General Training. Write the overview first, then choose and compare figures instead of listing them. Describe maps and processes in order, and write letters in the right tone, all on a 20-minute clock. Each lesson includes model answers in Band 6, 7 and 8 style and a fix-the-paragraph drill, with Vietnamese support.',
      forWho: 'IELTS Academic and General Training candidates, and tutors who teach them. Task 1 only. Practice material, not an official score.',
      unit: 'self-study pack · 4 lessons',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'IELTS Writing Task 1: Phương pháp 20 phút',
      problem: 'Bạn viết Task 1 như một bài luận: không có phần tổng quan rõ ràng, và liệt kê số liệu lần lượt thay vì so sánh.',
      inside: 'Bốn bài học cho Academic và General Training. Viết phần tổng quan trước, rồi chọn và so sánh số liệu thay vì liệt kê. Mô tả bản đồ và quy trình theo thứ tự, và viết thư đúng giọng điệu, tất cả trong 20 phút. Mỗi bài có bài mẫu mức Band 6, 7, 8 và bài tập sửa đoạn văn, kèm hỗ trợ tiếng Việt.',
      forWho: 'Thí sinh IELTS Academic và General Training, và gia sư dạy họ. Chỉ Task 1. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'bộ tự học · 4 bài',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // 35-today plan (Jay, 27 Oct 2026): sample approved by the master; copy from the factory’s product definition (pdf-studio/products/ielts-essay-bank-task2.json).
    id: 'ielts-essay-bank-task2',
    video: 'ielts-essay-bank-task2',
    live: true,
    section: 'ielts',
    group: 'writing',
    price: '199.000₫',
    href: 'zalo',
    image: 'ielts-essay-bank-task2',
    sample: 'ielts-essay-bank-task2',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Writing Task 2 Essay Bank',
      problem: 'You know the essay types, but you have not planned and compared enough complete answers.',
      inside: '40 original Task 2 prompts, eight of each kind (opinion, discuss both views, advantages and disadvantages, causes and solutions, two-part questions), each with a Thinking Cycle plan and a complete Band 7-style model essay of at least 250 words: 85 printable pages.',
      forWho: 'Teens and adults preparing for IELTS Writing, and tutors who teach them. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'Ngân hàng bài luận IELTS Writing Task 2',
      problem: 'Bạn biết các dạng đề, nhưng chưa lập dàn ý và so sánh với đủ nhiều bài viết hoàn chỉnh.',
      inside: '40 đề Task 2 gốc, mỗi dạng tám đề (nêu quan điểm, thảo luận hai quan điểm, ưu và nhược điểm, nguyên nhân và giải pháp, câu hỏi hai phần), mỗi đề có dàn ý theo Thinking Cycle và một bài mẫu hoàn chỉnh mức Band 7 dài ít nhất 250 từ: 85 trang in được.',
      forWho: 'Thanh thiếu niên và người lớn luyện IELTS Writing, và gia sư dạy họ. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'ielts-writing-teacher-pack',
    video: 'ielts-writing-teacher-pack',
    live: true,
    section: 'ielts',
    group: 'writing',
    price: '690.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'ielts-writing-teacher-pack',
    sample: 'ielts-writing-teacher-pack',
    en: {
      label: 'Digital download · teachers and centres',
      title: 'IELTS Writing Teacher Pack',
      problem: 'You plan every IELTS Writing class from scratch, and your marking does not tell students which lesson fixes their mistake.',
      inside: 'Ten ready-to-teach 60-minute class lessons: six for Task 2, built on the Thinking Cycle, and four for Task 1 reports and letters. Every step comes with projected text, teacher notes and a line on running it with a class. Also inside: a countable marking guide, 24 margin codes that each point to the lesson that fixes them, and 55 model scripts in Band 6, 7 and 8 style.',
      forWho: 'Teachers and centres running IELTS Writing classes. Practice material, not an official score.',
      unit: 'one teacher or one centre · one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · giáo viên và trung tâm',
      title: 'Bộ giáo viên IELTS Writing',
      problem: 'Thầy cô soạn từng buổi IELTS Writing từ đầu, và lời chấm bài không cho học viên biết bài học nào sửa được lỗi của mình.',
      inside: 'Mười bài dạy lớp 60 phút, sẵn sàng sử dụng: sáu bài Task 2 theo Thinking Cycle và bốn bài Task 1 về báo cáo và thư. Mỗi bước có phần trình chiếu, ghi chú cho giáo viên và hướng dẫn tổ chức lớp. Kèm theo: bảng chấm điểm dạng đếm, 24 mã sửa bài gắn với bài học tương ứng, và 55 bài mẫu mức Band 6, 7, 8.',
      forWho: 'Giáo viên và trung tâm dạy lớp IELTS Writing. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'một giáo viên hoặc một trung tâm · mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // IELTS Writing factory, 3 Nov 2026; v2 9 Nov 2026: 11 lessons, 14 original passages, 175 questions (Sale Team/ielts-reading-reader); 50-page
    // PDF, 10-page view-only sample. Price 250.000₫ / US$10 (Jay, 9 Nov 2026: "10$"; was 299.000₫ / US$12 from 5 Nov, 390.000₫ / US$16 on 3 Nov).
    id: 'ielts-reading-ladder',
    live: true,
    section: 'ielts',
    group: 'reading',
    price: '250.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'ielts-reading-ladder',
    sample: 'ielts-reading-ladder',
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Reading Ladder',
      problem: 'Your Reading score is stuck because you keep falling into the same trap.',
      inside: 'Eleven lessons: a short diagnostic finds your trap, then each lesson fixes one (locating fast, TRUE/FALSE/NOT GIVEN, paraphrase, headings, the writer’s view, and the completion and matching tasks), two passages at exam pace, a full 60-minute test, a 60-pair paraphrase bank, and a retest with an error log. 14 original passages and 175 questions covering 13 of the 14 Reading task types, and every answer is proved with the passage’s own words: 88 printable pages.',
      forWho: 'Teens and adults preparing for IELTS Academic Reading (Band 5.0 to 8.0+), and tutors who teach them. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'IELTS Reading Ladder',
      problem: 'Điểm Reading của bạn mãi không tăng vì bạn cứ mắc cùng một lỗi bẫy.',
      inside: 'Mười một bài học: bài chẩn đoán ngắn tìm ra lỗi bẫy của bạn, rồi mỗi bài sửa một lỗi (định vị nhanh, TRUE/FALSE/NOT GIVEN, diễn đạt lại, tiêu đề đoạn, quan điểm tác giả, các dạng điền và nối), hai bài đọc đúng tốc độ thi, một bài thi đầy đủ 60 phút, ngân hàng 60 cặp diễn đạt lại, và bài kiểm tra lại kèm nhật ký lỗi. Gồm 14 bài đọc gốc và 175 câu hỏi, bao quát 13 trong 14 dạng câu hỏi Reading, mỗi đáp án đều được chứng minh bằng chính câu chữ trong bài: 88 trang in được.',
      forWho: 'Thanh thiếu niên và người lớn luyện IELTS Academic Reading (Band 5.0 đến 8.0+), và gia sư dạy họ. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // IELTS Writing factory, 3 Nov 2026: 7 lessons on the "Listening Through Speaking" model, 60 spoken drills, 8 case files Edition 1.1 (9 Nov 2026): + Lesson 8 "The Back-to-Back Target" (40 scored items, Target Card, L1–L6 report, tier map): 8 lessons, 70 drills, 9 case files, 73-page PDF.
    // (Sale Team/ielts-listening-reader); a reader reads each script live, no audio plays. 58-page PDF, 11-page view-only
    // sample. Price 299.000₫ / US$12 (price ladder, Jay's go 5 Nov 2026; was 390.000₫ / US$16 on 3 Nov).
    id: 'ielts-listening-profiler',
    live: true,
    section: 'ielts',
    group: 'listening',
    price: '299.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'ielts-listening-profiler',
    sample: 'ielts-listening-profiler',
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Listening Profiler Pack',
      problem: 'You lose Listening marks to the same traps: a detail said and then corrected, the answer in other words, a polite “I suppose” that means no, or the wrong speaker.',
      inside: 'Eight lessons in which a tutor or a partner reads each script once; you answer aloud before you write, and every miss is named by its trap. The last lesson is a back-to-back test with a Target Card to score your hits and a one-page report that names your next step. 70 spoken drills and 9 case files, each with a key and its trap code: 73 printable pages. No audio file is needed.',
      forWho: 'Teens and adults preparing for IELTS Listening (Band 5.0 to 8.0+) with a tutor or a study partner to read the scripts. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'IELTS Listening Profiler Pack',
      problem: 'Bạn mất điểm Listening vì cùng những cái bẫy: chi tiết được nói rồi sửa lại, đáp án được diễn đạt bằng từ khác, câu “I suppose” lịch sự nhưng nghĩa là không, hoặc nhầm người nói.',
      inside: 'Tám bài học, trong đó gia sư hoặc bạn học đọc mỗi đoạn một lần; bạn trả lời thành tiếng trước khi viết, và mỗi lỗi được gọi đúng tên bẫy. Bài cuối là bài luyện ngồi quay lưng với Phiếu mục tiêu để chấm số câu đúng và một trang báo cáo chỉ ra bước tiếp theo. Gồm 70 bài luyện nói và 9 bộ đề, mỗi câu có đáp án và mã bẫy: 73 trang in được. Không cần file nghe.',
      forWho: 'Thanh thiếu niên và người lớn luyện IELTS Listening (Band 5.0 đến 8.0+), có gia sư hoặc bạn học đọc kịch bản. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    // IELTS Diagnostic Mock, 9 Nov 2026 (Sale Team/ielts-diagnostic-mock): Form A, 4 original Listening scripts (40 questions, read aloud
    // once by a live reader) + 3 original Reading passages (40 questions, 60 minutes); marking sheet turns every miss into one of
    // eleven trap codes and names ONE priority. 42-page PDF, 10-page view-only sample. Raw scores only: no band conversion or prediction.
    // Price 199.000₫ / US$8. Product image: a crop of the Reading Ladder scene (clock, cards, notebook) until a mock-specific image exists.
    id: 'ielts-diagnostic-mock',
    live: true,
    section: 'ielts',
    group: 'listening',
    price: '199.000₫',
    href: 'zalo',
    delivery: true,
    paypal: true,
    image: 'ielts-diagnostic-mock',
    sample: 'ielts-diagnostic-mock',
    en: {
      label: 'Digital download · learners and tutors',
      title: 'IELTS Diagnostic Mock: Listening + Reading',
      problem: 'Most mock tests give you a number and stop. A number tells you where you are, not what to do next, so you take another mock and get the same number.',
      inside: 'A full-length Listening paper (four original scripts, 40 questions, read aloud once by a tutor or partner) and a full-length Reading paper (three original passages, 40 questions, 60 minutes). The marking sheet turns every wrong answer into one of eleven trap codes, such as a missed “but”, an answer said in other words, or the wrong speaker. It ranks the codes and names one priority, then points you to the exact lesson in the Listening Profiler Pack or the Reading Ladder that fixes it. Every key line shows the answer, the deciding words and the trap: 42 printable pages.',
      forWho: 'Adults preparing for IELTS Academic who keep getting the same Listening or Reading score, and tutors who want a first-lesson diagnostic with a written priority. Listening needs a live reader; there are no recordings. You get raw scores out of 40 only, with no band conversion and no predicted result. It is one form, so re-measure progress with the packs’ retests. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · học viên và gia sư',
      title: 'IELTS Diagnostic Mock: Listening + Reading',
      problem: 'Phần lớn đề thi thử chỉ cho bạn một con số rồi dừng lại. Con số cho biết bạn đang ở đâu, nhưng không cho biết cần làm gì tiếp theo, nên bạn làm thêm một đề nữa và lại nhận cùng một con số.',
      inside: 'Một bài Listening đầy đủ (bốn đoạn hội thoại và bài nói gốc, 40 câu hỏi, do gia sư hoặc bạn học đọc to một lần) và một bài Reading đầy đủ (ba bài đọc gốc, 40 câu hỏi, 60 phút). Phiếu chấm biến mỗi câu sai thành một trong mười một mã bẫy, ví dụ bỏ lỡ chữ “but”, đáp án được nói bằng từ khác, hoặc nhầm người nói. Phiếu xếp hạng các mã và gọi tên một ưu tiên duy nhất, rồi chỉ đúng bài học trong Listening Profiler Pack hoặc Reading Ladder giúp sửa lỗi đó. Mỗi dòng đáp án đều có đáp án, câu chữ quyết định và tên bẫy: 42 trang in được.',
      forWho: 'Người lớn ôn IELTS Academic mà điểm Listening hoặc Reading mãi không đổi, và gia sư cần một bài chẩn đoán cho buổi học đầu tiên với một ưu tiên được viết rõ. Phần Listening cần một người đọc trực tiếp; không có file ghi âm. Bạn chỉ nhận điểm thô trên 40, không quy đổi sang band và không dự đoán kết quả. Đây là một đề duy nhất, vì vậy hãy đo lại tiến bộ bằng các bài kiểm tra lại trong bộ tài liệu. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần',
      cta: 'Đặt mua qua Zalo',
    },
  },
  // Price ladder (Jay's go, 5 Nov 2026; brief: .regen/command/JURASSICIELTS/PRICING-LADDER-DECISION-2026-11-05.md section 4).
  // Three bundles of existing packs. The list price is the sum of the packs' own prices on this page, the percentage is
  // computed from it (tests/price-ladder.test.ts re-derives both), no "was" price is ever shown struck through, and there is
  // no countdown, scarcity or guarantee. The Vietnamese copy is machine-drafted and needs a native read.
  {
    id: 'ielts-writing-band-up',
    live: true,
    section: 'ielts',
    group: 'bundles',
    price: '499.000₫',
    href: 'zalo',
    image: 'ielts-writing-band-up',
    sample: 'ielts-writing-band-up',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · 3 packs · learners and tutors',
      title: 'IELTS Writing Band-Up Bundle',
      problem: 'You want one steady Writing routine for Task 1 and Task 2, not three separate buying decisions.',
      inside: 'Three packs: IELTS Writing Task 1: the 20-minute method (199,000₫), IELTS Writing Ladder: Task 2 (299,000₫) and IELTS Writing Task 2 Essay Bank (199,000₫). Each is the full pack you can see, with its sample, on its own page.',
      forWho: 'Bought separately the three packs cost 697,000₫; the bundle is 499,000₫, 28% less. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time · 3 packs',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · 3 bộ · học viên và gia sư',
      title: 'Combo IELTS Writing Band-Up',
      problem: 'Bạn muốn một lộ trình Writing đều đặn cho Task 1 và Task 2, thay vì phải quyết định mua từng bộ riêng.',
      inside: 'Ba bộ: IELTS Writing Task 1: Phương pháp 20 phút (199.000₫), IELTS Writing Ladder: Task 2 (299.000₫) và Ngân hàng bài luận IELTS Writing Task 2 (199.000₫). Mỗi bộ là bản đầy đủ, có trang mẫu riêng trên trang của nó.',
      forWho: 'Mua lẻ ba bộ có giá 697.000₫; mua combo là 499.000₫, rẻ hơn 28%. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần · 3 bộ',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'ielts-speaking-band-up',
    live: true,
    section: 'ielts',
    group: 'bundles',
    price: '449.000₫',
    href: 'zalo',
    image: 'ielts-speaking-band-up',
    sample: 'ielts-speaking-band-up',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · 3 packs · learners and tutors',
      title: 'IELTS Speaking Band-Up Bundle',
      problem: 'You want a full Speaking routine: lessons to follow, cue cards to practise on, and a complete lesson plan to run it with a tutor.',
      inside: 'Three packs: IELTS Speaking Ladder Pack (299,000₫), IELTS Speaking Part 2 Cue Card Bank (199,000₫) and IELTS Speaking One-to-One Starter (149,000₫). Each is the full pack you can see, with its sample, on its own page.',
      forWho: 'Bought separately the three packs cost 647,000₫; the bundle is 449,000₫, 31% less. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time · 3 packs',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · 3 bộ · học viên và gia sư',
      title: 'Combo IELTS Speaking Band-Up',
      problem: 'Bạn muốn một lộ trình Speaking đầy đủ: bài học để theo, thẻ đề để luyện, và một giáo án hoàn chỉnh để học cùng gia sư.',
      inside: 'Ba bộ: Bộ IELTS Speaking Ladder (299.000₫), Bộ thẻ đề IELTS Speaking Part 2 (199.000₫) và IELTS Speaking One-to-One Starter (149.000₫). Mỗi bộ là bản đầy đủ, có trang mẫu riêng trên trang của nó.',
      forWho: 'Mua lẻ ba bộ có giá 647.000₫; mua combo là 449.000₫, rẻ hơn 31%. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần · 3 bộ',
      cta: 'Đặt mua qua Zalo',
    },
  },
  {
    id: 'ielts-four-skill-kit',
    live: true,
    section: 'ielts',
    group: 'bundles',
    price: '999.000₫',
    href: 'zalo',
    image: 'ielts-four-skill-kit',
    sample: 'ielts-four-skill-kit',
    delivery: true,
    paypal: true,
    en: {
      label: 'Digital download · 7 packs · learners and tutors',
      title: 'IELTS Four-Skill Kit',
      problem: 'You are preparing for all four IELTS skills and want one kit instead of choosing pack by pack.',
      inside: 'Seven packs: the four ladders, IELTS Speaking Ladder Pack, IELTS Writing Ladder: Task 2 and IELTS Listening Profiler Pack (299,000₫ each) and IELTS Reading Ladder (250,000₫), plus IELTS Writing Task 1: the 20-minute method (199,000₫), IELTS Writing Task 2 Essay Bank (199,000₫) and IELTS Speaking Part 2 Cue Card Bank (199,000₫).',
      forWho: 'Bought separately the seven packs cost 1,744,000₫; the kit is 999,000₫, 43% less. One learner, or one tutor with their own students. Practice material, not an official score.',
      unit: 'one-time · 7 packs',
      cta: 'Order on Zalo',
    },
    vi: {
      label: 'Tài liệu số · 7 bộ · học viên và gia sư',
      title: 'Bộ IELTS Four-Skill Kit',
      problem: 'Bạn đang ôn cả bốn kỹ năng IELTS và muốn một bộ trọn vẹn thay vì chọn từng gói.',
      inside: 'Bảy bộ: bốn bộ Ladder gồm Bộ IELTS Speaking Ladder, IELTS Writing Ladder: Task 2 và IELTS Listening Profiler Pack (299.000₫ mỗi bộ), IELTS Reading Ladder (250.000₫), cùng IELTS Writing Task 1: Phương pháp 20 phút (199.000₫), Ngân hàng bài luận IELTS Writing Task 2 (199.000₫) và Bộ thẻ đề IELTS Speaking Part 2 (199.000₫).',
      forWho: 'Mua lẻ bảy bộ có giá 1.744.000₫; mua trọn bộ là 999.000₫, rẻ hơn 43%. Một học viên, hoặc một gia sư dùng với học viên của mình. Tài liệu luyện tập, không phải điểm chính thức.',
      unit: 'mua một lần · 7 bộ',
      cta: 'Đặt mua qua Zalo',
    },
  },
];

type PageCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  back: string;
  delivery: string;
  leadIns: { problem: string; inside: string; forWho: string; books: string };
  sample: { heading: string; note: string; open: string; cover: string; page: string };
  viewer: { title: string; prev: string; next: string; close: string; counter: string; end: string; viewOnly: string; textVersion: string; hideText: string; pageText: string; textLoading: string; textError: string };
  sections: Record<ProductSectionId, { heading: string; intro: string }>;
  workbooks: string;
  workbooksBand: { heading: string; intro: string; levels: string; ages: string; agesFrom: string; count: string; single: string; singleLevel: string };
  practiceBand: { heading: string; intro: string; tests: string; test: string; set: string; ages: string };
  phonicsBand: { heading: string; intro: string; books: string; book: string; ages: string; isNew: string; listen: string; listenLabel: string; reader: string; readerNote: string };
  ielts: { groups: Record<IeltsGroup, string>; home: Partial<Record<IeltsGroup, string>>; crumb: string };
  /** IELTS migration P6: the one card that replaces the IELTS product cards on /products. */
  ieltsMoved: { heading: string; cta: string; href: string };
  closing: { heading: string; body: string; cta: string };
};

/** IELTS migration P6: IELTS products are sold on jurassicielts.com; their JE pages redirect there (vercel.json). */
export const IELTS_MOVED_SECTION: ProductSectionId = 'ielts';
const IELTS_MOVED_UTM = 'utm_source=jurassiclearning&utm_medium=moved';

const PAGE: Record<Locale, PageCopy> = {
  en: {
    eyebrow: 'Products and prices',
    title: 'Jurassic Learning products',
    lead: 'Small, personal English for children who need to think, explain and speak, not just memorise. Pick the problem you want solved.',
    back: 'Jurassic Learning home',
    delivery: 'Pay by VietQR and we email you a download link once your payment is confirmed. For orders on Zalo or by PayPal, your files arrive by Google Drive within 24 hours.',
    leadIns: { problem: 'The problem', inside: 'What’s inside', forWho: 'Who it’s for', books: 'The books' },
    sample: { heading: 'See a sample', note: 'See exactly what you get before you pay.', open: 'See the sample pages', cover: '{title} cover', page: '{title}, sample page {n}' },
    viewer: { title: 'Sample pages', prev: 'Previous page', next: 'Next page', close: 'Close', counter: 'Page {n} of {total}', end: 'That’s the sample. Ready to order?', viewOnly: 'Sample pages are for viewing only.', textVersion: 'Text version', hideText: 'Hide text version', pageText: 'Sample page text', textLoading: 'Loading the sample page text…', textError: 'The text version could not load. Close the sample and try again.' },
    workbooks: 'Story Workbooks',
    workbooksBand: {
      heading: 'Story Workbooks',
      intro: 'Original Jurassic Learning storybooks as print-ready A4 workbooks, with a teacher guide and an answer key. Pick a level, see the sample pages, then order.',
      levels: 'Story Workbooks by level',
      ages: 'Ages {ages}',
      agesFrom: 'Ages {ages}+',
      count: '{n} workbooks',
      single: '1 workbook',
      singleLevel: 'Level {level} · one book',
    },
    practiceBand: {
      heading: 'Practice tests',
      intro: 'Original Pre A1 practice tests written and designed by Jurassic Learning for ages 6 to 8. A practice test, not an official exam. Print the PDF, play the audio, and see real sample pages before you order.',
      tests: 'Starters practice tests',
      test: 'Test {n}',
      set: 'Tests 1 to 3',
      ages: 'Ages 6–8 · with audio',
    },
    phonicsBand: {
      heading: 'Jurassic Learning Phonics',
      intro: 'Learn to read with Dane and Kate',
      books: 'Jurassic Learning Phonics books',
      book: 'Book {n}',
      ages: 'Ages 4–7 · with audio',
      isNew: 'New',
      listen: 'Listen ({time})',
      listenLabel: 'Listen to a {time} audio clip from {title}',
      reader: 'Open the sample in the reader',
      readerNote: '14 real pages with the audio, free, no sign-up.',
    },
    sections: {
      families: { heading: 'For families', intro: 'Live classes with Mr. Jay, and printables for home.' },
      teachers: { heading: 'For teachers', intro: 'Ready-to-use materials for teachers and tutors.' },
      centres: { heading: 'For centres', intro: 'Programmes and materials for schools and centres.' },
      ielts: { heading: 'IELTS: teens and adults', intro: 'Self-study packs and teaching materials for IELTS Speaking, Writing, Reading and Listening.' },
    },
    ielts: {
      groups: { speaking: 'IELTS Speaking', writing: 'IELTS Writing', reading: 'IELTS Reading', listening: 'IELTS Listening', bundles: 'IELTS bundles' },
      home: { speaking: 'More IELTS Speaking help', writing: 'More IELTS Writing help' },
      crumb: 'IELTS',
    },
    ieltsMoved: { heading: 'IELTS courses and tools are at JurassicIELTS', cta: 'Go to JurassicIELTS', href: `https://jurassicielts.com/solutions/?${IELTS_MOVED_UTM}` },
    closing: { heading: 'Not sure which fits?', body: 'Message Mr. Jay on Zalo and he will point you to the right option. Nothing is charged until you accept a written order summary.', cta: 'Ask Mr. Jay on Zalo' },
  },
  // Machine-drafted (27 Oct 2026, P-3). Needs a native read before merge.
  vi: {
    eyebrow: 'Sản phẩm và học phí',
    title: 'Sản phẩm Jurassic Learning',
    lead: 'Tiếng Anh nhóm nhỏ, kèm riêng, dành cho các con cần biết suy nghĩ, giải thích và nói, không chỉ học thuộc. Chọn đúng vấn đề nhà mình đang cần giải quyết.',
    back: 'Trang chủ Jurassic Learning',
    delivery: 'Thanh toán qua VietQR sau khi nhận bản tóm tắt đơn hàng; tài liệu được gửi qua Google Drive trong vòng 24 giờ.',
    leadIns: { problem: 'Vấn đề', inside: 'Gồm có', forWho: 'Dành cho', books: 'Các cuốn' },
    sample: { heading: 'Xem mẫu', note: 'Xem đúng những gì bạn nhận được trước khi thanh toán.', open: 'Xem các trang mẫu', cover: 'Bìa {title}', page: '{title}, trang mẫu {n}' },
    viewer: { title: 'Trang mẫu', prev: 'Trang trước', next: 'Trang sau', close: 'Đóng', counter: 'Trang {n}/{total}', end: 'Đó là bản mẫu. Sẵn sàng đặt mua?', viewOnly: 'Trang mẫu chỉ để xem.', textVersion: 'Bản văn bản', hideText: 'Ẩn bản văn bản', pageText: 'Nội dung trang mẫu', textLoading: 'Đang tải nội dung trang mẫu…', textError: 'Không tải được bản văn bản. Hãy đóng bản mẫu và thử lại.' },
    workbooks: 'Sách truyện bài tập',
    workbooksBand: {
      heading: 'Sách truyện bài tập',
      intro: 'Truyện gốc của Jurassic Learning dưới dạng sách bài tập PDF để in khổ A4, có hướng dẫn cho giáo viên và đáp án. Chọn cấp độ, xem các trang mẫu, rồi đặt mua.',
      levels: 'Sách truyện bài tập theo cấp độ',
      ages: '{ages} tuổi',
      agesFrom: 'Từ {ages} tuổi',
      count: '{n} cuốn',
      single: '1 cuốn',
      singleLevel: 'Level {level} · một cuốn',
    },
    practiceBand: {
      heading: 'Bài luyện tập',
      intro: 'Bài luyện tập Pre A1 gốc do Jurassic Learning biên soạn và thiết kế cho trẻ 6 đến 8 tuổi. Đây là bài luyện tập, không phải kỳ thi chính thức. In PDF, phát âm thanh và xem trang mẫu thật trước khi đặt mua.',
      tests: 'Các bài luyện tập Starters',
      test: 'Bài {n}',
      set: 'Bài 1 đến 3',
      ages: 'Bé 6–8 tuổi · có âm thanh',
    },
    phonicsBand: {
      heading: 'Jurassic Learning Phonics',
      intro: 'Học đọc cùng Dane và Kate',
      books: 'Các quyển Jurassic Learning Phonics',
      book: 'Quyển {n}',
      ages: 'Bé 4–7 tuổi · có âm thanh',
      isNew: 'Mới',
      listen: 'Nghe thử ({time})',
      listenLabel: 'Nghe đoạn âm thanh {time} của {title}',
      reader: 'Mở bản mẫu trong trình đọc',
      readerNote: '14 trang thật kèm âm thanh, miễn phí, không cần đăng ký.',
    },
    sections: {
      families: { heading: 'Dành cho gia đình', intro: 'Lớp học trực tiếp cùng thầy Jay, và tài liệu để in cho con học ở nhà.' },
      teachers: { heading: 'Dành cho giáo viên', intro: 'Tài liệu dùng ngay cho giáo viên và gia sư.' },
      centres: { heading: 'Dành cho trung tâm', intro: 'Chương trình và tài liệu cho trường học và trung tâm.' },
      ielts: { heading: 'IELTS: thanh thiếu niên và người lớn', intro: 'Bộ tự học và tài liệu giảng dạy IELTS Speaking, Writing, Reading và Listening.' },
    },
    ielts: {
      groups: { speaking: 'IELTS Speaking', writing: 'IELTS Writing', reading: 'IELTS Reading', listening: 'IELTS Listening', bundles: 'Gói combo IELTS' },
      home: { speaking: 'Thêm về luyện IELTS Speaking', writing: 'Thêm về luyện IELTS Writing' },
      crumb: 'IELTS',
    },
    ieltsMoved: { heading: 'Khóa học và công cụ IELTS hiện có tại JurassicIELTS', cta: 'Xem tại JurassicIELTS', href: `https://jurassicielts.com/vi/solutions/?${IELTS_MOVED_UTM}` },
    closing: { heading: 'Chưa chắc sản phẩm nào phù hợp?', body: 'Nhắn thầy Jay qua Zalo, thầy sẽ gợi ý lựa chọn phù hợp. Không thu tiền cho đến khi bạn đồng ý bản tóm tắt đơn hàng bằng văn bản.', cta: 'Hỏi thầy Jay qua Zalo' },
  },
};

export type ProductCard = CardText & Pick<Product, 'id' | 'price' | 'href' | 'delivery' | 'image' | 'sample' | 'paypal' | 'video' | 'group' | 'category' | 'books' | 'usd' | 'orderOnly' | 'reader' | 'clip'> & {
  link?: { href: string; label: string };
  paused?: boolean;
  credit?: string;
  licence?: string;
  deliveryLine?: string;
};

/** A product's extra link in one language. */
export const cardLink = (product: Product, locale: Locale) => (product.link ? { href: product.link.href, label: product.link[locale] } : undefined);

/** The page in one language: its copy, and the sections in order with their cards from PRODUCTS. */
export function productsPage(locale: Locale) {
  const copy = PAGE[locale];
  return {
    ...copy,
    // The moved IELTS section's own heading and intro, for the one card that replaces its product cards (P6).
    ieltsMovedSection: copy.sections[IELTS_MOVED_SECTION],
    sections: PRODUCT_SECTIONS.map((id) => ({
      id,
      ...copy.sections[id],
      // The Baseline is IELTS preparation and is sold on jurassicielts.com; its own page here stays (Jay, 23 Dec 2026).
      // The IELTS section has no cards on /products after P6; ProductsPage shows the one moved card instead.
      // The Vietnamese Starters copy is read by a native (27 Nov 2026) and shown when STARTERS_VI_PUBLIC is true (startersFlags.ts).
      cards: PRODUCTS.filter((p) => p.live && p.id !== 'baseline' && p.section === id && id !== IELTS_MOVED_SECTION && (locale === 'en' || STARTERS_VI_PUBLIC || !STARTERS_IDS.includes(p.id))).map(
        (product): ProductCard => {
          const { id: cardId, price, href, delivery, image, sample, paypal, video, group, category, books, paused, credit, licence, deliveryLine, usd, orderOnly, reader, clip, [locale]: text } = product;
          return { id: cardId, price, href, delivery, image, sample, paypal: paused ? undefined : paypal, video, group, category, books, paused, credit: credit?.[locale], licence: licence?.[locale], deliveryLine: deliveryLine?.[locale], usd, orderOnly, reader, clip, link: cardLink(product, locale), ...text };
        },
      ),
      // One-line pointers to a card listed in another section ({link} becomes a link to that card).
      also: PRODUCTS.filter((p) => p.live && p.alsoIn?.section === id).map((p) => {
        const [before, after] = p.alsoIn![locale].replace('{price}', shownPrice(p.price, locale)).split('{link}');
        return { id: p.id, title: p[locale].title, before, after, category: p.category };
      }),
    })).filter((section) => section.cards.length > 0),
  };
}

export const productsContent: Record<Locale, ReturnType<typeof productsPage>> = { en: productsPage('en'), vi: productsPage('vi') };

/** The sample's PDF and its three page thumbnails, from a product's sample stem. */
export function productSampleFiles(stem: string) {
  const thumbs = [1, 2, 3].map((n) => `${PRODUCT_SAMPLE_DIR}/${stem}-p${n}.webp`);
  const count = SAMPLE_PAGE_COUNTS[stem] ?? 0;
  return {
    thumbs,
    // 300 px copies in small/ for the ~90–130 px card slots; the 600 px originals stay for sharp screens.
    thumbSrcSets: [1, 2, 3].map((n) => `${PRODUCT_SAMPLE_DIR}/small/${stem}-p${n}.webp 300w, ${PRODUCT_SAMPLE_DIR}/${stem}-p${n}.webp 600w`),
    // The viewer's pages: the full watermarked set, or the three thumbnails until that set lands.
    pages: count
      ? Array.from({ length: count }, (_, i) => {
          const file = `${stem}-pg${String(i + 1).padStart(2, '0')}.webp`;
          const revision = SAMPLE_PAGE_REVISIONS[file];
          return `${PRODUCT_SAMPLE_DIR}/pages/${file}${revision ? `?v=${revision}` : ''}`;
        })
      : thumbs,
  };
}

/** Anchor of a card's sample block on /products. */
export const productSampleAnchor = (id: string) => `${id}-sample`;
