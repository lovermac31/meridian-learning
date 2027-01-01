import { ieltsCalculatorFaqs } from './ieltsToolsFaq';
import { legalDocuments } from './legalContent';
import { atlasArt } from './atlasArt';
import { getSeriesLevelByPath, seriesLevels } from './seriesContent';
import { getSyllabusByRoutePath, syllabusData } from './syllabusContent';
import { getThinkingCycleStageByPath, thinkingCycleStages } from './thinkingCycleContent';
import {
  type Locale,
  getLocaleDefinition,
} from '../i18n/locales';
import { getPublicContentGroup, isPublicContentReleased } from '../i18n/content';
import { getOverhaulContent } from '../i18n/content/overhaul';
import { getLocalizedPathname, getLocalizablePublicPaths, resolveLocalizedRoute } from '../i18n/routing';
import { getLocalizedSeriesLevelByPath, shownAgeBand } from '../i18n/content/series';
import { getLocalizedSyllabusByRoutePath } from '../i18n/content/syllabus';
import { getLocalizedThinkingCycleStageByPath } from '../i18n/content/thinkingCycle';
import { getLocalizedLegalDocument } from '../i18n/content/legal';
import { getPublishedInsightArticles, INSIGHTS_BASE_PATH } from './insightsContent';
import marketPricing from '../content/marketPricing.json';
import { PAGE_PRODUCTS, PRODUCT_PAGE_PATHS, PRODUCT_SEO, productFaq, productPath } from '../i18n/content/productSeo';
import { HOLIDAY_SETS, holidaySetPath } from '../config/holidaySets';
import { isHeldPhonicsPage } from '../config/phonicsHold';
import { holidayPageSeo } from '../i18n/content/holidaySets';
import { createVideoJsonLd, productPageVideo, storyClubVideos, videoId } from './videoSeo';
import { getZhPreviewPage, zhPreviewPaths } from '../i18n/content/zhPreview';
import { getSeoPageMeta as getSeoPage, seoPagePaths, seoEnglishPaths, isInternationalMarketPath, getInternationalAlternates } from './seoPageMeta';
import {
  createBreadcrumbJsonLd,
  createCourseJsonLd,
  createFaqJsonLd,
  createOrganizationJsonLd,
  createServiceJsonLd,
  createWebPageJsonLd,
  createWebsiteJsonLd,
  createArticleJsonLd,
  createProductListJsonLd,
  createProductJsonLd,
  type JsonLd,
} from './structuredData';

// Indexable pages also allow full snippets and large image and video previews (search and AI answer features).
const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

const SITE_URL = 'https://jurassiclearning.com';

// Google documents ProfilePage.dateModified as a DateTime. Our content
// manifest intentionally stores editorial dates as YYYY-MM-DD for sitemap
// and display use, so add the site's local midnight only at the schema
// boundary rather than changing the source-of-truth date format.
const toProfileDateTime = (date: string): string =>
  date.includes('T') ? date : `${date}T00:00:00+07:00`;
const DEFAULT_OG_IMAGE_WIDTH = 1200;
const DEFAULT_OG_IMAGE_HEIGHT = 630;

// The share picture: what Zalo, Facebook and chat apps show for a link. scripts/atlas/make-share-pictures.mjs draws
// public/images/share/<name>.jpg from pictures already on the site, without words, so one serves every language.
// A product shows itself. Any other page shows the scene or photo that stands on it; the first rule that fits wins.
const SHARE_PICTURES: ReadonlyArray<readonly [RegExp, string]> = [
  [/^\/products$/, 'shop'],
  [/^\/series\/level-1-/, 'world-mistwood'],
  [/^\/series\/level-2-/, 'world-whispering'],
  [/^\/series\/level-3-/, 'world-archive'],
  [/^\/series\/level-4-/, 'world-cloudpeak'],
  [/^\/series\/level-5-/, 'teen-explorer'],
  [/^\/series\/compare$/, 'levels'],
  [/^\/story-club(?:\/|$)/, 'story-club-online'],
  [/^\/(?:about\/nathaniel-jay-adams|ve-thay-jay-adams|private-lessons|live-speaking-check|mock-report-pass|ielts-speaking-online|business-english|companies)(?:\/|$)/, 'mr-jay'],
  [/^\/(?:insights|tools|cong-cu|worldwise)(?:\/|$)/, 'teen-explorer'],
  [/^\/(?:framework|methodology|thinking-cycle)(?:\/|$)/, 'method'],
  [/^\/get-started$/, 'teacher-guided-dialogue'],
  [/^\/(?:audit-sprint|teacher-standards)$/, 'teacher-resource-desk'],
  [/^\/(?:pilot-programme|centres|schools|external)(?:\/|$)/, 'small-reading-circle'],
  [/^\/cefr-alignment$/, 'world-cloudpeak'],
  [/^\/knowledge$/, 'world-archive'],
  [/^\/discovery$/, 'rex-expedition'],
];
const shareImageFor = (url: string): string => {
  const path = new URL(url, SITE_URL).pathname.replace(/^\/(?:vi|en|es|pt|id|ms|th|ar|ur|bn|zh-han[st])(?=\/|$)/, '') || '/';
  if (isHeldPhonicsPage(path)) return 'family-read-together';
  if (path.startsWith('/products/')) return `product-${path.slice('/products/'.length)}`;
  return SHARE_PICTURES.find(([pattern]) => pattern.test(path))?.[1] ?? 'home';
};

// What each picture shows, in the language of the page; {n} is the level or number at the end of its name.
// A scene that is not in this list keeps the sentence it has on the pages (atlasArt.generated.json).
const SHARE_ALT: Record<string, Record<string, string>> = {
  shop: { en: 'Five story workbooks on a shelf, The Song They Took Out in front', vi: 'Năm cuốn sách truyện bài tập trên kệ, phía trước là cuốn The Song They Took Out' },
  levels: { en: 'Five drawings side by side: a lighthouse, a wood, a library, an observatory and a boy at his desk', vi: 'Năm bức tranh đặt cạnh nhau: ngọn hải đăng, khu rừng, thư viện, đài quan sát và một bạn học sinh bên bàn học' },
  method: { en: 'A girl reads a book of maps, stops to think, then explains her idea to an adult', vi: 'Một bạn học sinh đọc cuốn sách có bản đồ, dừng lại suy nghĩ rồi giải thích ý tưởng cho người lớn' },
  'mr-jay': {
    en: 'Photo of Mr. Jay Adams in glasses and a dark blue suit, smiling',
    vi: 'Ảnh thầy Jay Adams đeo kính, mặc vest xanh đậm và mỉm cười',
    es: 'Foto de Mr. Jay Adams, sonriente, con gafas y traje azul oscuro',
    'pt-BR': 'Foto de Mr. Jay Adams sorrindo, de óculos e terno azul-escuro',
    id: 'Foto Mr. Jay Adams tersenyum, berkacamata dan mengenakan jas biru tua',
    ms: 'Gambar Mr. Jay Adams tersenyum, berkaca mata dan memakai sut biru tua',
    th: 'ภาพถ่าย Mr. Jay Adams ยิ้ม สวมแว่นตาและชุดสูทสีน้ำเงินเข้ม',
    ar: 'صورة Mr. Jay Adams مبتسمًا، يرتدي نظارة وبدلة زرقاء داكنة',
    ur: 'Mr. Jay Adams کی تصویر: مسکراتے ہوئے، عینک اور گہرے نیلے سوٹ میں',
    bn: 'Mr. Jay Adams-এর ছবি: চশমা ও গাঢ় নীল স্যুট পরে হাসছেন',
  },
  'teen-explorer': { 'zh-Hans': '一名少年坐在书桌前，看着一本带地图的画册并做笔记', 'zh-Hant': '一名少年坐在書桌前，看著一本附地圖的圖畫書並做筆記' },
  'story-club': { en: 'A laptop open at a picture of a green dinosaur, beside story books, a soft toy dinosaur and a mug', vi: 'Máy tính xách tay đang mở hình chú khủng long xanh, bên cạnh là sách truyện, khủng long nhồi bông và chiếc cốc' },
  baseline: { en: 'A clipboard with a bar chart, beside headphones, an hourglass and a toy dinosaur', vi: 'Bảng kẹp giấy có biểu đồ cột, bên cạnh là tai nghe, đồng hồ cát và khủng long đồ chơi' },
  'one-to-one': { en: 'A microphone, a stack of story books, a stopwatch, a toy dinosaur and an open notebook', vi: 'Micro, chồng sách truyện, đồng hồ bấm giờ, khủng long đồ chơi và cuốn sổ đang mở' },
  'printable-pack': { en: 'A dinosaur story book with printed cards, a colouring page, stickers and a certificate', vi: 'Cuốn truyện khủng long cùng thẻ hình, trang tô màu, nhãn dán và giấy khen' },
  'parent-pack': { en: 'A woman and a child read a dinosaur book together', vi: 'Một phụ nữ và một bạn nhỏ cùng đọc cuốn sách về khủng long' },
  'holiday-reading-challenge': { en: 'A wall chart with gold stars, a stack of books, a straw hat and a small backpack', vi: 'Bảng treo tường gắn sao vàng, chồng sách, mũ rơm và chiếc ba lô nhỏ' },
  'thinking-expeditions': { en: 'The cover of Thinking Expeditions, Level {n}: two children and a small green dinosaur explore together', vi: 'Bìa Thinking Expeditions, Level {n}: hai bạn nhỏ và chú khủng long xanh cùng khám phá' },
  'story-workbooks': { en: 'The Level {n} story workbooks side by side: three covers and the spines of the other books', vi: 'Bộ sách truyện bài tập Level {n} xếp cạnh nhau: ba bìa sách và gáy của những cuốn còn lại' },
  'rr-l1-wind-sun-yellow-coat': { en: 'The cover of The Wind, the Sun and the Yellow Coat: a girl in a red cap rides a bicycle', vi: 'Bìa The Wind, the Sun and the Yellow Coat: bạn nhỏ đội mũ đỏ đạp xe' },
  mango: { en: 'The cover of Mango, the Market Cat: a boy reads at a market, an orange cat beside him', vi: 'Bìa Mango, the Market Cat: bạn nhỏ đọc sách ở chợ, bên cạnh là chú mèo cam' },
  'starters-practice-test': { en: 'The cover of Starters Practice Test {n}: happy children in a park', vi: 'Bìa Starters Practice Test {n}: các bạn nhỏ vui vẻ trong công viên' },
  'starters-practice-tests-pack': { en: 'The covers of Starters Practice Tests 1, 2 and 3', vi: 'Bìa ba cuốn Starters Practice Test 1, 2 và 3' },
  'teacher-pack': { en: 'A Level {n} book with a dinosaur on the cover and a fan of picture cards', vi: 'Cuốn sách Level {n} có hình khủng long trên bìa và những tấm thẻ hình xòe ra' },
  'teacher-bundle': { en: 'Five dinosaur books in five colours, tied with a gold ribbon', vi: 'Năm cuốn sách khủng long năm màu, buộc ruy băng vàng' },
  'student-workbook': { en: 'The Level {n} workbook, open at drawings of fossils, and a magnifying glass', vi: 'Sách bài tập Level {n} đang mở trang vẽ hóa thạch, bên cạnh là kính lúp' },
  'word-fossil-flashcards': { en: 'A green tin of fossil cards, a magnifying glass and a brush', vi: 'Hộp thẻ hình hóa thạch màu xanh, kính lúp và chiếc cọ' },
  'thinking-cycle-set': { en: 'Four dinosaur books, four cards and a small easel with four signs', vi: 'Bốn cuốn sách khủng long, bốn tấm thẻ và chiếc giá nhỏ có bốn biểu tượng' },
  'thinking-cycle-posters': { en: 'Four posters on a wall: an eye, a question mark, a light bulb and a pencil', vi: 'Bốn tấm poster trên tường: con mắt, dấu hỏi, bóng đèn và bút chì' },
  'reasoning-assessment-kit': { en: 'Five coloured folders, a clipboard with a table, picture cards and star stickers', vi: 'Năm bìa hồ sơ năm màu, bảng kẹp giấy, thẻ hình và nhãn dán ngôi sao' },
  'centre-licence': { en: 'A classroom with green chairs, wooden tables and shelves of books', vi: 'Lớp học có ghế xanh, bàn gỗ và các kệ sách' },
  'teacher-training-course': { en: 'A meeting table with green folders in front of a screen with a circle diagram', vi: 'Bàn họp với các bìa hồ sơ xanh trước màn hình có sơ đồ vòng tròn' },
  'pilot-class-kit': { en: 'An open box with a dinosaur book and picture cards, beside a calendar', vi: 'Chiếc hộp mở có sách khủng long và thẻ hình, bên cạnh là tờ lịch' },
  'curriculum-overview': { en: 'An illustrated map with a path through five numbered places, and a compass', vi: 'Bản đồ minh họa có lối đi qua năm điểm đánh số, bên cạnh là la bàn' },
  'ielts-speaking-ladder': { en: 'A small ladder with five speech bubbles, headphones and a notebook', vi: 'Chiếc thang nhỏ có năm bong bóng lời thoại, tai nghe và cuốn sổ' },
  'ielts-one-to-one-starter': { en: 'A laptop with two speech bubbles on the screen, a microphone and two cups', vi: 'Máy tính xách tay hiện hai bong bóng lời thoại, micro và hai chiếc cốc' },
  'ielts-cue-card-bank': { en: 'A fan of cards, a small clock and a phone that is recording', vi: 'Những tấm thẻ xòe ra, đồng hồ nhỏ và điện thoại đang ghi âm' },
  'writing-baseline': { en: 'An open folder with a lined page and coloured bars, a magnifying glass and a pen', vi: 'Bìa hồ sơ đang mở có trang kẻ dòng và các thanh màu, kính lúp và bút' },
  'ielts-writing-ladder-task2': { en: 'A clipboard with a lined page, a clock and a small ladder of cards', vi: 'Bảng kẹp giấy có trang kẻ dòng, đồng hồ và chiếc thang nhỏ gắn thẻ' },
  'ielts-writing-task1-method': { en: 'Three sheets with a line chart, a map and lines for writing, and a clock', vi: 'Ba tờ giấy có biểu đồ đường, bản đồ và các dòng kẻ, bên cạnh là đồng hồ' },
  'ielts-essay-bank-task2': { en: 'An open ring binder with coloured tabs, a clock and a pen', vi: 'Bìa còng đang mở có nhãn chia trang nhiều màu, đồng hồ và bút' },
  'ielts-writing-teacher-pack': { en: 'A clipboard with a ticked list, a table on a small stand and a red pen', vi: 'Bảng kẹp giấy có danh sách đã đánh dấu, bảng ô trên giá nhỏ và bút đỏ' },
  'ielts-reading-ladder': { en: 'An open book under a magnifying glass, a clock and five picture cards', vi: 'Cuốn sách mở dưới kính lúp, đồng hồ và năm tấm thẻ hình' },
  'ielts-listening-profiler': { en: 'A microphone, headphones, an hourglass, a clipboard and picture cards', vi: 'Micro, tai nghe, đồng hồ cát, bảng kẹp giấy và các thẻ hình' },
  'ielts-diagnostic-mock': { en: 'A book under a magnifying glass, a clock, picture cards and a green notebook', vi: 'Cuốn sách dưới kính lúp, đồng hồ, các thẻ hình và cuốn sổ xanh' },
  'ielts-writing-band-up': { en: 'Three writing packs: a clipboard with a lined page, an open ring binder and sheets with a chart and a map', vi: 'Ba bộ luyện viết: bảng kẹp giấy, bìa còng đang mở và các tờ có biểu đồ, bản đồ' },
  'ielts-speaking-band-up': { en: 'Three speaking packs: a small ladder with speech bubbles, a fan of cards and a laptop', vi: 'Ba bộ luyện nói: chiếc thang nhỏ có bong bóng lời thoại, những tấm thẻ xòe ra và máy tính xách tay' },
  'ielts-four-skill-kit': { en: 'Four packs, for speaking, writing, reading and listening', vi: 'Bốn bộ tài liệu, cho kỹ năng nói, viết, đọc và nghe' },
  'holiday-reading-set': { en: 'A wall chart with gold stars and a stack of books, a woman and a child reading, and a tin of fossil cards', vi: 'Bảng treo tường gắn sao vàng và chồng sách, một phụ nữ đọc sách cùng bạn nhỏ, và hộp thẻ hình hóa thạch' },
  'teacher-starter-set': { en: 'Dinosaur books with a small easel, a Level 1 book with picture cards, and five coloured folders', vi: 'Sách khủng long cùng chiếc giá nhỏ, sách Level 1 cùng thẻ hình và năm bìa hồ sơ năm màu' },
};
const shareAltFor = (name: string, locale: string): string => {
  const [, key, number = ''] = name.match(/^(?:product-)?(.+?)(?:-l?(\d))?$/)!;
  const own = SHARE_ALT[key];
  const text = own?.[locale] ?? atlasArt(name === 'home' ? 'home-hero-mobile' : name, locale)?.alt ?? own?.en ?? '';
  return text.replace('{n}', number);
};
const SITE_NAME = 'Jurassic Learning™';

type BaseMetadata = {
  title: string;
  description: string;
  canonical?: string;
  robots?: string;
  alternates?: Array<{ hrefLang: string; href: string }>;
  jsonLd?: JsonLd[];
};

export type RouteMetadata = BaseMetadata & {
  htmlLang: string;
  og: {
    title: string;
    description: string;
    url: string;
    image: string;
    imageWidth: number;
    imageHeight: number;
    imageAlt: string;
    type: string;
    siteName: string;
    locale: string;
  };
  twitter: {
    card: string;
    title: string;
    description: string;
    image: string;
  };
};

type StaticRouteDefinition = {
  title: string;
  description: string;
  canonicalPath: string;
  shouldIndex?: boolean;
  breadcrumbs?: Array<{ name: string; path: string }>;
  jsonLd?: JsonLd[];
  // JSON-LD built for the page language (used instead of `jsonLd`).
  jsonLdFor?: (locale: Locale) => JsonLd[];
  localized?: Partial<Record<Locale, Pick<StaticRouteDefinition, 'title' | 'description' | 'breadcrumbs'> & { faqJsonLd?: JsonLd }>>;
};

// Search discovery follows the live general-English catalogue. IELTS destination
// pages remain on JurassicIELTS; no country-specific availability is implied.
const privateLessonService = (locale: Locale) => locale === 'vi' ? {
  name: 'Học tiếng Anh 1 kèm 1 cho trẻ em',
  description: 'Một giáo viên, một học viên, 60 phút trực tuyến qua Google Meet, từ 6 tuổi. 800.000₫ một buổi học.',
  url: 'https://jurassiclearning.com/vi/private-lessons',
  serviceType: 'Học tiếng Anh 1 kèm 1 cho trẻ em',
  areaServed: 'Vietnam, Asia, Online',
  audienceRole: 'student',
} : {
  name: 'Private English lessons for children',
  description: 'One teacher, one child, 60 minutes live on Google Meet, from age 6. 800,000₫ for one lesson.',
  url: 'https://jurassiclearning.com/private-lessons',
  serviceType: 'One-to-one English lessons for children',
  areaServed: 'Vietnam, Asia, Online',
  audienceRole: 'student',
};

const homeTitle = 'English Tutors, Storybooks & Workbooks | Jurassic Learning™';
const homeDescription =
  'Explore online English tutoring, original storybooks, printable workbooks and literature-based learning with Mr. Jay for children, families and teachers.';

// FAQPage must mirror the FAQ visible on the page (human-centered overhaul,
// Oct 2026): the homepage's six-section layout ends with three questions in
// src/i18n/content/overhaul.ts, published here per locale.
const homeFaqEntries = (locale: Locale) =>
  getOverhaulContent(locale).home.faq.items.map(({ q, a }) => ({ question: q, answer: a }));

const staticRoutes: Record<string, StaticRouteDefinition> = {
  '/tools/ielts-band-score-calculator': {
    title: 'IELTS Score Calculator: Free Overall Band Calculator',
    description: 'Free IELTS band calculator: enter your Listening, Reading, Writing and Speaking bands to get the overall score. See how .25 rounds up to .5 and .75 up to 1.0.',
    canonicalPath: '/tools/ielts-band-score-calculator',
    localized: { vi: { title: 'Cách làm tròn điểm IELTS Overall: công cụ tính điểm', description: 'Điểm IELTS làm tròn thế nào? Trung bình ,25 làm tròn lên 0,5 và ,75 lên 1,0 (6,25 → 6,5; 6,75 → 7,0). Nhập 4 điểm kỹ năng để tính overall ngay.' } },
  },
  '/tools/ielts-speaking-part-2-timer': {
    title: 'IELTS Speaking Part 2 Timer, 1 + 2 Min | Jurassic Learning™',
    description: 'Free IELTS Speaking Part 2 timer: one minute to prepare, two minutes to speak, original practice cue cards and optional private, on-device recording.',
    canonicalPath: '/tools/ielts-speaking-part-2-timer',
    localized: { vi: { title: 'Đồng hồ IELTS Speaking Part 2 | Jurassic Learning™', description: 'Đồng hồ miễn phí cho IELTS Speaking Part 2: 1 phút chuẩn bị, 2 phút nói, thẻ chủ đề luyện tập tự soạn và ghi âm tùy chọn chỉ trên thiết bị.' } },
  },
  '/insights': {
    title: 'IELTS Speaking & English Resources | Jurassic Learning™',
    description: 'Evidence-led guidance on IELTS Speaking practice, typed feedback and one-to-one learning from Mr. Jay at Jurassic Learning™: what to fix first and how to choose your next step.',
    canonicalPath: '/insights',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Learning resources', path: '/insights' }],
    localized: { vi: { title: 'Tài liệu luyện IELTS Speaking | Jurassic Learning™', description: 'Hướng dẫn luyện IELTS Speaking dựa trên bằng chứng từ thầy Jay tại Jurassic Learning™: hiểu phản hồi, biết nên sửa gì trước và chọn bước học tiếp theo.', breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Tài liệu học tập', path: '/insights' }] } },
  },
  '/about/nathaniel-jay-adams': {
    title: 'Nathaniel Jay Adams | Jurassic Learning & WorldWise Learning',
    description: 'Meet Nathaniel Jay Adams, publicly known as Mr. Jay Adams, and understand the separate learner-facing and university-focused work of Jurassic Learning and WorldWise Learning.',
    canonicalPath: '/about/nathaniel-jay-adams',
    jsonLd: [{
      '@context': 'https://schema.org', '@type': 'Person',
      '@id': `${SITE_URL}/about/nathaniel-jay-adams#person`,
      name: 'Nathaniel Jay Adams', alternateName: 'Mr. Jay Adams',
      url: `${SITE_URL}/about/nathaniel-jay-adams`,
      description: 'Nathaniel Jay Adams leads the education work presented by Jurassic Learning and WorldWise Learning.',
      worksFor: [
        { '@id': 'https://jurassiclearning.com/#organization' },
        { '@type': 'Organization', '@id': 'https://www.worldwiselearning.app/#organization', name: 'WorldWise Learning', url: 'https://www.worldwiselearning.app/' },
      ],
    }],
  },
  ...Object.fromEntries(getPublishedInsightArticles().map((article) => [`${INSIGHTS_BASE_PATH}/${article.slug}`, {
    title: `${article.seoTitle ?? article.title} | Jurassic Learning™`,
    description: article.description ?? article.deck,
    canonicalPath: `${INSIGHTS_BASE_PATH}/${article.slug}`,
    jsonLd: [createArticleJsonLd({ headline: article.title, description: article.description ?? article.deck, slug: article.slug, datePublished: article.datePublished, dateModified: article.dateModified, image: article.heroImage, authorName: article.authorName, authorType: 'Organization', section: article.section })],
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Learning resources', path: '/insights' }, { name: article.section, path: `${INSIGHTS_BASE_PATH}/${article.slug}` }],
  } as StaticRouteDefinition])),
  // One page per live product (Jay, 27 Oct 2026): its own title and description (productSeo.ts), Product + Offer
  // (VND, and USD where PayPal is offered), the FAQ shown on the page, and Home → Products → product breadcrumbs.
  ...Object.fromEntries(PAGE_PRODUCTS.map((product) => {
    const path = productPath(product.id);
    const seo = PRODUCT_SEO[product.id];
    return [path, {
      title: seo.en.title,
      description: seo.en.description,
      canonicalPath: path,
      jsonLdFor: (locale: Locale) => {
        const video = productPageVideo(product, locale);
        return [
          createProductJsonLd(product, locale, video ? videoId(video) : undefined),
          ...(video ? [createVideoJsonLd(video)] : []),
          createFaqJsonLd(productFaq(product, locale)),
        ];
      },
      // Phonics (blueprint 6.2): Home → Products → Phonics → Book N. Practice tests (27 Nov 2026): Home → Products → Practice tests → Test N.
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, ...(product.category === 'phonics' ? [{ name: 'Phonics', path: '/products#phonics' }] : []), ...(product.category === 'practice-tests' ? [{ name: 'Practice tests', path: '/products#practice-tests' }] : []), { name: product.en.title, path }],
      // Shared links show the product (image studio, 27 Oct 2026), not the site's generic compass image.
      localized: {
        vi: {
          title: seo.vi.title,
          description: seo.vi.description,
          breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Sản phẩm', path: '/products' }, ...(product.category === 'phonics' ? [{ name: 'Phonics', path: '/products#phonics' }] : []), ...(product.category === 'practice-tests' ? [{ name: 'Bài luyện tập', path: '/products#practice-tests' }] : []), { name: product.vi.title, path }],
        },
      },
    } as StaticRouteDefinition];
  })),
  // Holiday sets (28 Nov to 6 Dec 2026): dated, temporary pages. shouldIndex false means robots noindex, no canonical, no hreflang,
  // no JSON-LD in the head, and (because only indexable routes are listed) no sitemap entry. vercel.json adds X-Robots-Tag too.
  ...Object.fromEntries(HOLIDAY_SETS.map((set) => {
    const path = holidaySetPath(set.id);
    const en = holidayPageSeo(set.id, 'en');
    const vi = holidayPageSeo(set.id, 'vi');
    return [path, {
      title: en.title,
      description: en.description,
      canonicalPath: path,
      shouldIndex: false,
      ogImage: { url: `${SITE_URL}/images/products/${set.image}.webp`, width: 800, height: 800 },
      localized: { vi: { title: vi.title, description: vi.description } },
    } as StaticRouteDefinition];
  })),
  '/': {
    title: homeTitle,
    description: homeDescription,
    canonicalPath: '/',
    jsonLdFor: (locale) => [
      createOrganizationJsonLd(),
      createWebsiteJsonLd(),
      // The main family offer (ADR-20261223-FAMILY-SITE).
      createServiceJsonLd(privateLessonService(locale)),
      createFaqJsonLd(homeFaqEntries(locale === 'vi' ? 'vi' : 'en')),
    ],
    localized: {
      vi: {
        title:
          'Truyện, sách bài tập & học tiếng Anh | Jurassic Learning™',
        description:
          'Khám phá truyện tiếng Anh, sách bài tập PDF, tài liệu giáo viên và lớp học trực tuyến cùng thầy Jay, dành cho trẻ em, gia đình và nhà trường.',
      },
    },
  },
  '/products': {
    title: 'English Workbooks, Storybooks & Lessons | Jurassic Learning™',
    description:
      'Browse English storybooks, reading workbooks, phonics, Level 1–5 teacher resources and online lessons. Compare ages, formats, prices and licences.',
    canonicalPath: '/products',
    // Product + Offer (VND) for every card on the page, in the page language.
    jsonLdFor: (locale) => [createProductListJsonLd(locale)],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Products', path: '/products' },
    ],
    localized: {
      vi: {
        title: 'Sách bài tập, truyện & lớp tiếng Anh | Jurassic Learning™',
        description:
          'Xem truyện tiếng Anh, sách bài tập PDF, phonics, tài liệu giáo viên Level 1–5 và lớp học trực tuyến. So sánh độ tuổi, định dạng, giá và giấy phép.',
        breadcrumbs: [
          { name: 'Trang chủ', path: '/' },
          { name: 'Sản phẩm', path: '/products' },
        ],
      },
    },
  },
  '/story-club': {
    title: 'Story Club with Mr. Jay, Ages 5–8 | Jurassic Learning™',
    description:
      'A small online story group for children aged 5–8: a 30-minute live story time each week, one small task at home and a personal reply from Mr. Jay. Up to 6 children per group.',
    canonicalPath: '/story-club',
    // The three Story Club films shown on the page (video SEO, 27 Oct 2026).
    jsonLdFor: (locale) => storyClubVideos(locale).map(createVideoJsonLd),
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Story Club', path: '/story-club' },
    ],
    localized: {
      vi: {
        title: 'Câu lạc bộ Truyện thầy Jay, bé 5–8 tuổi | Jurassic Learning™',
        description:
          'Nhóm nhỏ trực tuyến cho bé 5–8 tuổi: mỗi tuần 30 phút kể chuyện trực tiếp, một bài nhỏ ở nhà và phản hồi riêng từ thầy Jay. Tối đa 6 bạn mỗi nhóm.',
        breadcrumbs: [
          { name: 'Trang chủ', path: '/' },
          { name: 'Câu lạc bộ Truyện', path: '/story-club' },
        ],
      },
    },
  },
  '/story-club/reserve': {
    title: 'Story Club waiting list — Jurassic Learning™',
    description: 'Join the waiting list for Story Club, a small online English story group for ages 5–8. The next dates are not set yet and no payment is needed now.',
    canonicalPath: '/story-club/reserve',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Story Club', path: '/story-club' }, { name: 'Waiting list', path: '/story-club/reserve' }],
    localized: {
      vi: {
        title: 'Danh sách chờ Câu lạc bộ Truyện — Jurassic Learning™',
        description: 'Đăng ký danh sách chờ Câu lạc bộ Truyện, nhóm nhỏ học tiếng Anh qua truyện trực tuyến cho bé 5–8 tuổi. Lịch học tiếp theo chưa được ấn định, hiện chưa cần thanh toán.',
        breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Câu lạc bộ Truyện', path: '/story-club' }, { name: 'Danh sách chờ', path: '/story-club/reserve' }],
      },
    },
  },
  '/framework': {
    title: 'Critical Thinking Framework | Jurassic Learning™',
    description:
      'The Jurassic Learning™ framework integrates the Jurassic Thinking Cycle, CEFR progression, and ecocentric pedagogy into a structured school curriculum from Pre-A1 to C1.',
    canonicalPath: '/framework',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Framework', path: '/framework' },
    ],
    localized: {
      vi: {
        title: 'Khung tư duy phản biện dựa trên văn học | Jurassic Learning™',
        description:
          'Khung Jurassic Learning™ tích hợp Jurassic Thinking Cycle, tiến trình CEFR và định hướng sư phạm sinh thái vào một chương trình học đường có cấu trúc từ Pre-A1 đến C1.',
        breadcrumbs: [
          { name: 'Trang chủ', path: '/' },
          { name: 'Khung chương trình', path: '/framework' },
        ],
      },
    },
  },
  '/get-started': {
    title: 'Get Started: Schools, Teachers, Families | Jurassic Learning',
    description:
      'Get started with Jurassic Learning™: teacher training, school licensing, curriculum review, academic consulting, and family enquiries about academic English and IELTS-aligned speaking coaching for ages 9-18.',
    canonicalPath: '/get-started',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Get Started', path: '/get-started' },
    ],
    localized: {
      vi: {
        title: 'Đào tạo giáo viên và cấp phép trường | Jurassic Learning™',
        description:
          'Liên hệ Jurassic Learning™ để trao đổi về đào tạo giáo viên, cấp phép cho trường, rà soát chương trình hoặc tư vấn học thuật phù hợp với bối cảnh của bạn.',
        breadcrumbs: [
          { name: 'Trang chủ', path: '/' },
          { name: 'Bắt đầu', path: '/get-started' },
        ],
      },
    },
  },
  '/knowledge': {
    title: 'Knowledge Hub: CEFR and IELTS Speaking | Jurassic Learning™',
    description:
      'One place for the depth on demand: the Jurassic Learning™ framework, methodology, CEFR alignment, teacher standards, the Jurassic Thinking Cycle™, and parent answers on reading, diagnostics, progress, and IELTS-aligned speaking for ages 9-18.',
    canonicalPath: '/knowledge',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Knowledge Hub', path: '/knowledge' },
    ],
    localized: {
      vi: {
        title: 'Hỏi / Trung tâm Kiến thức — Khung, Phương pháp, CEFR & hơn thế | Jurassic Learning™',
        description:
          'Một nơi cho chiều sâu khi cần: khung Jurassic Learning™, phương pháp, căn chỉnh CEFR, chuẩn giáo viên và Jurassic Thinking Cycle™ — cùng giải đáp cho phụ huynh về đọc, đánh giá và tiến bộ.',
        breadcrumbs: [
          { name: 'Trang chủ', path: '/' },
          { name: 'Trung tâm Kiến thức', path: '/knowledge' },
        ],
      },
    },
  },
  '/available-soon': {
    title: 'Available soon | Jurassic Learning™',
    description: 'This section is being prepared and will be available shortly.',
    canonicalPath: '/available-soon',
    shouldIndex: false,
  },
  '/series/compare': {
    title: 'Compare Curriculum Levels | Jurassic Learning™',
    description:
      'Compare all five Jurassic Learning™ curriculum levels — ages 4–15+, Pre-A1 to C1 — by age band, CEFR range, text complexity, and reasoning expectations.',
    canonicalPath: '/series/compare',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Series Comparison', path: '/series/compare' },
    ],
    localized: {
      vi: {
        title: 'So sánh các cấp độ chương trình | Jurassic Learning™',
        description:
          'So sánh toàn bộ năm cấp độ chương trình Jurassic Learning™ theo độ tuổi, dải CEFR, độ phức tạp văn bản và kỳ vọng về tư duy học thuật.',
        breadcrumbs: [
          { name: 'Trang chủ', path: '/' },
          { name: 'So sánh chuỗi cấp độ', path: '/series/compare' },
        ],
      },
    },
  },
  '/thinking-cycle/compare': {
    title: 'Thinking Cycle: All Four Stages | Jurassic Learning™',
    description:
      'Compare the Analyze, Evaluate, Justify, and Reflect stages of the Jurassic Thinking Cycle™ and see how structured reasoning develops across every lesson.',
    canonicalPath: '/thinking-cycle/compare',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Thinking Cycle Comparison', path: '/thinking-cycle/compare' },
    ],
    localized: {
      vi: {
        title: 'Thinking Cycle: so sánh bốn giai đoạn | Jurassic Learning™',
        description:
          'So sánh bốn giai đoạn Analyze, Evaluate, Justify và Reflect của Jurassic Thinking Cycle™ để thấy cách lập luận có cấu trúc phát triển qua từng bài học.',
        breadcrumbs: [
          { name: 'Trang chủ', path: '/' },
          { name: 'So sánh Thinking Cycle', path: '/thinking-cycle/compare' },
        ],
      },
    },
  },
  '/teacher-standards': {
    title: 'Teacher Quality and iPGCE Standards | Jurassic Learning™',
    description:
      'Why teacher quality must be structural, not personality-dependent. iPGCE and PGCE qualification standards, Jurassic Thinking Cycle™ methodology preparation, and the delivery governance architecture that makes classroom consistency possible at scale.',
    canonicalPath: '/teacher-standards',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'WorldWise Learning', path: '/worldwise' },
      { name: 'Teacher Standards', path: '/teacher-standards' },
    ],
  },
  '/cefr-alignment': {
    title: 'CEFR, CEFR-V and MOET 2030 Alignment | Jurassic Learning™',
    description:
      'How Jurassic Learning™ and WorldWise Learning map to CEFR, CEFR-V and MOET 2030 national standards, for procurement, accreditation and compliance review.',
    canonicalPath: '/cefr-alignment',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'WorldWise Learning', path: '/worldwise' },
      { name: 'CEFR Alignment', path: '/cefr-alignment' },
    ],
  },
  '/methodology': {
    title: 'Jurassic Thinking Cycle™ Methodology | Jurassic Learning™',
    description:
      'Explore the four-stage reasoning architecture behind Jurassic Learning™ lessons: analyze, evaluate, justify, and reflect.',
    canonicalPath: '/methodology',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Framework', path: '/framework' },
      { name: 'Methodology', path: '/methodology' },
    ],
  },
  '/discovery': {
    title: 'Discovery Call for Schools | Jurassic Learning™',
    description:
      'Book a structured consultation for curriculum alignment, teacher training, school licensing, or academic English implementation.',
    canonicalPath: '/discovery',
    jsonLd: [
      createServiceJsonLd({
        name: 'Discovery Call for Schools',
        description:
          'A structured consultation for curriculum alignment, teacher training, school licensing, or academic English implementation, scoped to your school or learning centre.',
        url: `${SITE_URL}/discovery`,
        serviceType: 'Educational consulting',
        areaServed: 'International schools and English learning centers',
        audienceRole: 'school',
      }),
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'WorldWise Learning', path: '/worldwise' },
      { name: 'Discovery Call', path: '/discovery' },
    ],
  },
  '/audit-sprint': {
    title: 'Curriculum Coherence Audit Sprint | Jurassic Learning™',
    description:
      'A focused curriculum review for schools and centers: alignment, materials, teacher practice, progression logic, and an implementation roadmap.',
    canonicalPath: '/audit-sprint',
    jsonLd: [
      createServiceJsonLd({
        name: 'Curriculum Coherence Audit Sprint',
        description:
          'A focused curriculum review for schools and centers covering alignment, materials, teacher practice, and progression logic, delivered as a formal gap analysis with an implementation roadmap.',
        url: `${SITE_URL}/audit-sprint`,
        serviceType: 'Curriculum audit',
        areaServed: 'International schools and English learning centers',
        audienceRole: 'school',
      }),
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'WorldWise Learning', path: '/worldwise' },
      { name: 'Audit Sprint', path: '/audit-sprint' },
    ],
  },
  '/companies': {
    title: 'Business and Technical English for Teams | Jurassic Learning',
    description:
      "Business and technical English for Vietnam's tech and export teams (Ho Chi Minh City & Hanoi), measured in CEFR/IELTS gains. Book a scoping call.",
    canonicalPath: '/companies',
    jsonLd: [
      createServiceJsonLd({
        name: 'Business & Technical English for Tech Teams',
        description:
          'Business and technical English training for tech and export employers in Vietnam, delivered as coached cohorts with CEFR/IELTS-aligned placement and measured readiness outcomes.',
        url: `${SITE_URL}/companies`,
        serviceType: 'Corporate English training',
        areaServed: 'Ho Chi Minh City, Hanoi, and online',
        audienceRole: 'business',
      }),
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'For Companies', path: '/companies' },
    ],
  },
  '/pilot-programme': {
    title: 'Pilot Programme: 6–8 Week Evaluation | Jurassic Learning™',
    description:
      'A structured 6-8 week Jurassic Learning™ pilot for schools, academies and training centres. Measure reasoning evidence and readiness before rollout.',
    canonicalPath: '/pilot-programme',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'WorldWise Learning', path: '/worldwise' },
      { name: 'Pilot Programme', path: '/pilot-programme' },
    ],
  },
  '/worldwise': {
    title: 'WorldWise Learning Curriculum | Jurassic Learning™',
    description:
      'WorldWise Learning provides the structural foundation for high-quality English instruction — standards alignment, methodology governance, and implementation architecture for schools, training centres, and institutional partners.',
    canonicalPath: '/worldwise',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'WorldWise Learning', path: '/worldwise' },
    ],
  },
  // Unlisted sales page for centre owners, shared only in Zalo: noindex, no canonical or alternates, out of the
  // sitemap. The description carries no price (the number lives in the written order summary only).
  '/centres/level-1': {
    title: 'Level 1 Centre Licence for Ages 4–8 | Jurassic Learning™',
    description:
      'A full school year of thinking-English for ages 4–8: 40 lessons scripted minute by minute, teacher training and three original Jurassic Learning storybooks, licensed per campus.',
    canonicalPath: '/centres/level-1',
    shouldIndex: false,
    localized: {
      vi: {
        title: 'Giấy phép trung tâm Level 1, bé 4–8 tuổi | Jurassic Learning',
        description:
          'Trọn một năm “tiếng Anh tư duy” cho bé 4–8 tuổi: 40 giáo án soạn sẵn từng phút, đào tạo giáo viên và ba truyện tranh gốc của Jurassic Learning, cấp phép theo từng cơ sở.',
      },
    },
  },
  // Free stories (DRAFT preview, 15 Nov 2026): unlisted and noindex until Jay approves; out of the sitemap, no canonical or alternates.
  '/free-stories': {
    title: 'Free stories | Jurassic Learning™',
    description: 'Preview free Jurassic Learning story samples and check PDF availability. Each sample includes half a story and three activity pages.',
    canonicalPath: '/free-stories',
    shouldIndex: false,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Free stories', path: '/free-stories' }],
    localized: {
      vi: {
        title: 'Truyện miễn phí | Jurassic Learning™',
        description: 'Xem trước các bản đọc thử miễn phí của Jurassic Learning và kiểm tra bản PDF đã có hay chưa. Mỗi bản có nửa đầu truyện và ba trang hoạt động.',
        breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Truyện miễn phí', path: '/free-stories' }],
      },
    },
  },
  // Pricing (REVENUE-P1-20261222): live catalogue offers only, EN and VI; prices are public without registration.
  '/business-english': {
    title: 'Business English for adults | Jurassic Learning™',
    description: 'Practise professional English with Mr. Jay, from first introductions to negotiations. Explore six sample tasks and online one-to-one lessons.',
    canonicalPath: '/business-english',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Business English', path: '/business-english' }],
    localized: { vi: {
      title: 'Tiếng Anh cho công việc | Jurassic Learning™',
      description: 'Học tiếng Anh công việc trực tuyến 1 kèm 1 cùng thầy Jay. Thử sáu tình huống từ giới thiệu bản thân đến đàm phán với đối tác quốc tế.',
      breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Tiếng Anh cho công việc', path: '/business-english' }],
    } },
  },
  '/business-english/checkout': {
    title: 'Checkout: Business English | Jurassic Learning™',
    description: 'Choose a Business English lesson, agree a time with Mr. Jay, then pay by bank QR.',
    canonicalPath: '/business-english/checkout',
    shouldIndex: false,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Business English', path: '/business-english' }, { name: 'Checkout', path: '/business-english/checkout' }],
    localized: { vi: {
      title: 'Thanh toán: Tiếng Anh cho công việc | Jurassic Learning™',
      description: 'Chọn buổi học tiếng Anh công việc, thống nhất giờ với thầy Jay, rồi thanh toán bằng mã QR.',
      breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Tiếng Anh cho công việc', path: '/business-english' }, { name: 'Thanh toán', path: '/business-english/checkout' }],
    } },
  },
  '/private-lessons': {
    title: 'Private English Lessons for Children | Jurassic Learning™',
    description: 'One teacher, one child, 60 minutes live on Google Meet. Private English lessons from age 6: reading, stories, ideas and speaking. 800,000₫ for one lesson.',
    canonicalPath: '/private-lessons',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Private English lessons', path: '/private-lessons' }],
    jsonLdFor: (locale) => [createServiceJsonLd(privateLessonService(locale))],
    localized: {
      vi: {
        title: 'Học tiếng Anh 1 kèm 1 cho con | Jurassic Learning™',
        description: 'Một giáo viên, một học viên, 60 phút trực tuyến qua Google Meet. Học tiếng Anh 1 kèm 1 từ 6 tuổi. 800.000₫ một buổi học.',
        breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Học tiếng Anh 1 kèm 1', path: '/private-lessons' }],
      },
    },
  },
  '/pricing': {
    title: 'Prices | Jurassic Learning™',
    description: 'Prices for the Jurassic Learning speaking assessment and one-to-one lessons, in Vietnamese đồng, with a direct booking link for each.',
    canonicalPath: '/pricing',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Prices', path: '/pricing' }],
    localized: {
      vi: {
        title: 'Bảng giá | Jurassic Learning™',
        description: 'Bảng giá buổi đánh giá kỹ năng Nói và lớp học 1 kèm 1 của Jurassic Learning, tính bằng đồng Việt Nam, kèm đường dẫn đặt lịch trực tiếp.',
        breadcrumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Bảng giá', path: '/pricing' }],
      },
    },
  },
  '/plans-pricing-access': {
    title: 'Private Plans and Pricing Access | Jurassic Learning™',
    description:
      'Private access route for approved Jurassic Learning™ plans and pricing review. This page is not intended for search indexing.',
    canonicalPath: '/plans-pricing-access',
    shouldIndex: false,
  },
  // Unlisted school demo request (Ali's Pakistan schools trip, drafted 29 Nov 2026): reached from a printed QR code or a
  // partner's link only. noindex, no canonical or alternates, out of the sitemap, no price anywhere in the page.
  // The buyer's download page, opened from the receipt email (24 Dec 2026). noindex, linked from nowhere on the site.
  '/my-order': {
    title: 'Your order | Jurassic Learning™',
    description: 'Download the files from your Jurassic Learning order.',
    canonicalPath: '/my-order',
    shouldIndex: false,
  },
  '/schools/demo-request': {
    title: 'Request a school demo | Jurassic Learning™',
    description:
      'Request a demonstration of the Jurassic Learning coursebooks and phonics books for your school.',
    canonicalPath: '/schools/demo-request',
    shouldIndex: false,
  },
  '/live-speaking-check': {
    title: 'Live Speaking Check, 30 Min, 250,000₫ | Jurassic Learning™',
    description: 'A 30-minute one-to-one IELTS Speaking check with Mr. Jay Adams, plus a short written summary. 250,000₫; counts toward the Baseline if you book within 14 days.',
    canonicalPath: '/live-speaking-check',
  },
  '/official-announcement': {
    title: "We've moved to Jurassic Learning | Official announcement",
    description: 'Our educational platform has transitioned to Jurassic Learning. Our courses, learning resources and educational services continue under our new official website.',
    canonicalPath: '/official-announcement',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Official announcement', path: '/official-announcement' }],
  },
  '/mock-report-pass': {
    title: 'Payment step | Jurassic Learning™',
    description: 'Payment step for a jurassicielts.com purchase. This page is not intended for search indexing.',
    canonicalPath: '/mock-report-pass',
    shouldIndex: false,
  },
  '/external/pilot': {
    title: 'External Pilot Resource Portal | Jurassic Learning™',
    description:
      'Token-protected external pilot resource portal for approved institutional review. This page is not intended for search indexing.',
    canonicalPath: '/external/pilot',
    shouldIndex: false,
  },
  '/internal/digital-orders': {
    title: 'Digital Orders | Jurassic Learning™',
    description: 'Internal operator record of paid digital orders. This page is not intended for search indexing.',
    canonicalPath: '/internal/digital-orders',
    shouldIndex: false,
  },
  '/internal/pilot-requests': {
    title: 'Internal Pilot Requests | Jurassic Learning™',
    description:
      'Internal operator portal for reviewing pilot access requests. This page is not intended for search indexing.',
    canonicalPath: '/internal/pilot-requests',
    shouldIndex: false,
  },
};

function toAbsoluteUrl(pathname: string) {
  return pathname === '/' ? SITE_URL : `${SITE_URL}${pathname}`;
}

function getCanonicalPath(pathname: string, locale: Locale) {
  return getLocalizedPathname(pathname, locale);
}

function createAlternates(pathname: string, locale: Locale) {
  const releasedLocales = (['en', 'vi'] as Locale[]).filter((candidateLocale) =>
    isPublicContentReleased(pathname, candidateLocale),
  );

  if (!releasedLocales.includes(locale)) {
    return undefined;
  }

  return [
    ...releasedLocales.map((releasedLocale) => ({
      hrefLang: releasedLocale,
      href: toAbsoluteUrl(getCanonicalPath(pathname, releasedLocale)),
    })),
    { hrefLang: 'x-default', href: toAbsoluteUrl(pathname) },
  ];
}

function createBreadcrumbs(
  items: Array<{ name: string; path: string }> | undefined,
  locale: Locale,
) {
  if (!items || items.length === 0) {
    return undefined;
  }

  return [
    createBreadcrumbJsonLd(
      items.map((item) => ({
        ...item,
        path: getCanonicalPath(item.path, locale),
      })),
    ),
  ];
}

function normalizeDescription(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

/** Search results show about 160 characters; longer descriptions are cut mid-word. Keep whole sentences where possible (audit 4 Nov 2026). */
const META_DESCRIPTION_MAX = 160;
// A sentence cut shorter than this leaves a thin snippet (audit 11 Nov 2026: nine pages came out at 99-108 characters).
const META_DESCRIPTION_MIN_SENTENCE = 120;

export function fitMetaDescription(text: string): string {
  if (text.length <= META_DESCRIPTION_MAX) {
    return text;
  }
  const window = text.slice(0, META_DESCRIPTION_MAX + 1);
  let cut = -1;
  for (const match of window.matchAll(/[.!?](?=\s|$)/g)) {
    const at = match.index ?? -1;
    if (!/\b(?:Mrs?|Dr|No)$/.test(window.slice(0, at))) cut = at + 1;
  }
  if (cut >= META_DESCRIPTION_MIN_SENTENCE && cut <= META_DESCRIPTION_MAX) {
    return text.slice(0, cut);
  }
  const lastSpace = text.lastIndexOf(' ', META_DESCRIPTION_MAX - 2);
  return `${text.slice(0, lastSpace).replace(/[\s,;:—–-]+$/, '')}…`;
}

function createMetadata({
  title,
  description,
  canonical,
  robots,
  alternates,
  jsonLd,
  ogTitle,
  ogDescription,
  ogUrl,
  locale = 'en',
}: BaseMetadata & {
  ogTitle?: string;
  ogDescription?: string;
  ogUrl?: string;
  locale?: Locale | 'es' | 'pt-BR' | 'id' | 'ms' | 'th' | 'ar' | 'ur' | 'bn' | 'zh-Hans' | 'zh-Hant';
}): RouteMetadata {
  const normalizedDescription = fitMetaDescription(normalizeDescription(description));
  const socialTitle = ogTitle ?? title;
  const socialDescription = normalizeDescription(ogDescription ?? normalizedDescription);
  const socialUrl = ogUrl ?? canonical ?? SITE_URL;
  const shareName = shareImageFor(socialUrl);
  const shareImage = `${SITE_URL}/images/share/${shareName}.jpg`;

  return {
    htmlLang: locale in { en: 1, vi: 1 } ? getLocaleDefinition(locale as Locale).htmlLang : locale,
    title,
    description: normalizedDescription,
    canonical,
    robots,
    alternates,
    jsonLd,
    og: {
      title: socialTitle,
      description: socialDescription,
      url: socialUrl,
      image: shareImage,
      imageWidth: DEFAULT_OG_IMAGE_WIDTH,
      imageHeight: DEFAULT_OG_IMAGE_HEIGHT,
      imageAlt: shareAltFor(shareName, locale),
      type: 'website',
      siteName: SITE_NAME,
      locale: ({ es: 'es_ES', 'pt-BR': 'pt_BR', id: 'id_ID', ms: 'ms_MY', th: 'th_TH', ar: 'ar_AR', ur: 'ur_PK', bn: 'bn_BD', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW' } as Record<string, string>)[locale] ?? getLocaleDefinition(locale as Locale).ogLocale,
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      image: shareImage,
    },
  };
}

function createUnreleasedLocaleMetadata(pathname: string, locale: Locale): RouteMetadata {
  const localizedPath = getCanonicalPath(pathname, locale);
  const title = 'Available soon | Jurassic Learning™';
  const description = 'This section is being prepared and will be available shortly.';

  return createMetadata({
    title,
    description,
    robots: 'noindex, nofollow',
    ogUrl: toAbsoluteUrl(localizedPath),
    locale,
  });
}

function resolveStaticRoute(pathname: string, locale: Locale): RouteMetadata | null {
  const route = staticRoutes[pathname];

  if (!route) {
    return null;
  }

  const localizedRoute = route.localized?.[locale];
  // A localized FAQPage replaces the default one so the markup matches the visible FAQ.
  const localizedFaq = localizedRoute?.faqJsonLd;
  const routeJsonLd = route.jsonLdFor
    ? route.jsonLdFor(locale)
    : route.jsonLd && localizedFaq
      ? route.jsonLd.map((block) => ((block as { '@type'?: string })['@type'] === 'FAQPage' ? localizedFaq : block))
      : route.jsonLd;
  const isReleasedLocale = isPublicContentReleased(pathname, locale);
  const shouldIndex = (route.shouldIndex ?? true) && isReleasedLocale;
  const canonical = shouldIndex
    ? toAbsoluteUrl(getCanonicalPath(route.canonicalPath, locale))
    : undefined;
  const robots = shouldIndex ? INDEX_ROBOTS : 'noindex, nofollow';
  // Phase 14 — when a route declares its own `jsonLd` (e.g. Service
  // schema for /audit-sprint, /discovery), merge with the auto-generated
  // BreadcrumbList rather than replacing it. The home route ('/') passes
  // an explicit Org+WebSite jsonLd and has no breadcrumbs, so this merge
  // is a no-op for it.
  const breadcrumbsLd = createBreadcrumbs(localizedRoute?.breadcrumbs ?? route.breadcrumbs, locale);
  const toolName = pathname.includes('band-score')
    ? locale === 'vi' ? 'Tính điểm IELTS overall' : 'IELTS Band Score Calculator'
    : locale === 'vi' ? 'Đồng hồ IELTS Speaking Part 2' : 'IELTS Speaking Part 2 Timer';
  const toolFaqs = ieltsCalculatorFaqs[locale];
  const toolJsonLd: JsonLd[] = pathname.startsWith('/tools/') ? [{
    '@context': 'https://schema.org', '@type': 'WebApplication',
    name: toolName, url: canonical, applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  }, ...(pathname.includes('band-score') ? [{
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: toolFaqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
  }] : [])] as JsonLd[] : [];
  const jsonLd = shouldIndex
    ? toolJsonLd.length ? [...toolJsonLd, ...(breadcrumbsLd ?? [])] : routeJsonLd
      ? [...routeJsonLd, ...(breadcrumbsLd ?? [])]
      : breadcrumbsLd
    : undefined;

  return createMetadata({
    title: localizedRoute?.title ?? route.title,
    description: localizedRoute?.description ?? route.description,
    canonical,
    robots,
    alternates: route.shouldIndex === false ? undefined : createAlternates(route.canonicalPath, locale),
    jsonLd,
    ogUrl: shouldIndex ? canonical : toAbsoluteUrl(getCanonicalPath(route.canonicalPath, locale)),
    locale,
  });
}

const seriesLevelSeoDescriptions: Record<string, string> = {
  'level-1-foundation':
    'Jurassic Learning™ Level 1 develops critical thinking for ages 4–8 through picture books, guided reasoning, and first academic writing. Supports Pre-A1 to A1 CEFR progression.',
  'level-2-development':
    'Jurassic Learning™ Level 2 builds structured reasoning for ages 8–10 through early chapter books, evidence-based writing, and Socratic discussion. Supports A1 to A2 CEFR progression.',
  'level-3-expansion':
    'Jurassic Learning™ Level 3 develops the Literacy Pivot for ages 10–12, using complex chapter books to build academic reasoning and CEIW writing. Supports A2 to B1 CEFR progression.',
  'level-4-mastery':
    'Jurassic Learning™ Level 4 develops novel analysis and academic argumentation for ages 13–15 through contested texts and multi-paragraph essays. Supports B1+ to B2 CEFR progression.',
  'level-5-advanced':
    'Jurassic Learning™ Level 5 builds full academic language proficiency for ages 15+ through intertextual analysis and research essays. Supports B2+ to C1 CEFR and IB/Cambridge preparation.',
};

const viSeriesLevelSeoDescriptions: Record<string, string> = {
  'level-1-foundation':
    'Jurassic Learning™ Cấp độ 1 cho trẻ 4–8 tuổi: sách tranh, lập luận có hướng dẫn và bài viết đầu tiên. Hỗ trợ CEFR từ Pre-A1 đến A1.',
  'level-2-development':
    'Jurassic Learning™ Cấp độ 2 xây dựng lập luận có cấu trúc cho 8–10 qua truyện chương hồi đầu cấp, viết dựa trên bằng chứng và đối thoại Socratic. CEFR từ A1 đến A2.',
  'level-3-expansion':
    'Jurassic Learning™ Cấp độ 3 phát triển Literacy Pivot cho 10–12, dùng văn bản phức hợp để xây dựng lập luận học thuật và viết CEIW. CEFR từ A2 đến B1.',
  'level-4-mastery':
    'Jurassic Learning™ Cấp độ 4 phát triển phân tích tiểu thuyết và lập luận học thuật cho 13–15 tuổi qua văn bản đa nghĩa và bài luận nhiều đoạn. CEFR từ B1+ đến B2.',
  'level-5-advanced':
    'Jurassic Learning™ Cấp độ 5 phát triển năng lực ngôn ngữ học thuật đầy đủ cho 15+ tuổi qua phân tích liên văn bản và bài luận nghiên cứu. Hỗ trợ CEFR từ B2+ đến C1 và chuẩn bị cho IB/Cambridge.',
};

/** The pages say "Level 3"; the Vietnamese search titles keep the words they have been found with since they went live. */
const searchLevelTitle = (title: string) => title.replace(/^Level (?=\d)/, 'Cấp độ ');

function resolveSeriesRoute(pathname: string, locale: Locale): RouteMetadata | null {
  const level = getSeriesLevelByPath(pathname);
  const localizedLevel = getLocalizedSeriesLevelByPath(pathname, locale);

  if (!level || !localizedLevel) {
    return null;
  }

  const title =
    locale === 'vi'
      ? `${searchLevelTitle(localizedLevel.title)}, ${shownAgeBand(localizedLevel.ageBand, locale)} | Jurassic Learning™`
      : `${localizedLevel.title} — Ages ${localizedLevel.ageBand} | Jurassic Learning™`;
  const description =
    locale === 'vi'
      ? viSeriesLevelSeoDescriptions[level.slug] ??
        `${searchLevelTitle(localizedLevel.title)} là chương trình văn học Jurassic Learning™ cho độ tuổi ${shownAgeBand(localizedLevel.ageBand, locale)}, hỗ trợ người học ${localizedLevel.cefrRange} thông qua lập luận có cấu trúc và diễn đạt học thuật.`
      : seriesLevelSeoDescriptions[level.slug] ??
        `${localizedLevel.title} is the Jurassic Learning™ literature curriculum for ages ${localizedLevel.ageBand}, supporting ${localizedLevel.cefrRange} learners through structured reasoning and academic expression.`;

  const isReleasedLocale = isPublicContentReleased(pathname, locale);
  const canonicalUrl = isReleasedLocale
    ? toAbsoluteUrl(getCanonicalPath(level.path, locale))
    : undefined;

  const breadcrumb = createBreadcrumbs([
    { name: locale === 'vi' ? 'Trang chủ' : 'Home', path: '/' },
    { name: locale === 'vi' ? 'So sánh chuỗi cấp độ' : 'Series Comparison', path: '/series/compare' },
    { name: localizedLevel.title, path: level.path },
  ], locale);

  const course = createCourseJsonLd({
    name: localizedLevel.title,
    description,
    educationalLevel: localizedLevel.cefrRange,
    typicalAgeRange: localizedLevel.ageBand,
    url: canonicalUrl,
    locale,
  });

  return createMetadata({
    title,
    description,
    canonical: canonicalUrl,
    robots: isReleasedLocale ? INDEX_ROBOTS : 'noindex, nofollow',
    alternates: createAlternates(level.path, locale),
    jsonLd: isReleasedLocale ? [...(breadcrumb ?? []), course] : undefined,
    ogUrl: toAbsoluteUrl(getCanonicalPath(level.path, locale)),
    locale,
  });
}

function resolveThinkingCycleRoute(pathname: string, locale: Locale): RouteMetadata | null {
  const stage = getLocalizedThinkingCycleStageByPath(pathname, locale);

  if (!stage) {
    return null;
  }

  const title =
    locale === 'vi'
      ? `${stage.title}: Giai đoạn Thinking Cycle™ | Jurassic Learning™`
      : `${stage.title}: Jurassic Thinking Cycle™ Stage | Jurassic Learning`;
  const description =
    locale === 'vi'
      ? `Giai đoạn ${stage.title} của Jurassic Thinking Cycle™, khung lập luận có cấu trúc. ${stage.line}`
      : `${stage.title}: a structured reasoning framework stage of the Jurassic Thinking Cycle™. ${stage.line}`;

  const isReleasedLocale = isPublicContentReleased(pathname, locale);

  return createMetadata({
    title,
    description,
    canonical: isReleasedLocale ? toAbsoluteUrl(getCanonicalPath(stage.path, locale)) : undefined,
    robots: isReleasedLocale ? INDEX_ROBOTS : 'noindex, nofollow',
    alternates: createAlternates(stage.path, locale),
    jsonLd: isReleasedLocale ? createBreadcrumbs([
      { name: locale === 'vi' ? 'Trang chủ' : 'Home', path: '/' },
      { name: locale === 'vi' ? 'So sánh Thinking Cycle' : 'Thinking Cycle Comparison', path: '/thinking-cycle/compare' },
      { name: stage.title, path: stage.path },
    ], locale) : undefined,
    ogUrl: toAbsoluteUrl(getCanonicalPath(stage.path, locale)),
    locale,
  });
}

function resolveSyllabusRoute(pathname: string, locale: Locale): RouteMetadata | null {
  const syllabus = getLocalizedSyllabusByRoutePath(pathname, locale);

  if (!syllabus) {
    return null;
  }

  const levelPath = pathname.replace('/syllabus', '');
  const level = getSeriesLevelByPath(levelPath);
  const localizedLevel = getLocalizedSeriesLevelByPath(levelPath, locale);

  if (!level || !localizedLevel) {
    return null;
  }

  const title =
    locale === 'vi'
      ? `Đề cương ${searchLevelTitle(localizedLevel.title)}, ${shownAgeBand(localizedLevel.ageBand, locale).replace(/\s*tuổi$/, '')} | Jurassic Learning™`
      : `${localizedLevel.title} Syllabus, Ages ${localizedLevel.ageBand.replace(/\s*years?$/i, '')} | Jurassic Learning`;
  const description =
    locale === 'vi'
      ? `Đề cương ${searchLevelTitle(localizedLevel.title)} cho ${shownAgeBand(localizedLevel.ageBand, locale)}: văn bản cốt lõi, học kỳ, đánh giá, tư duy sinh thái và CEFR ${localizedLevel.cefrRange}. Xem nội dung từng học kỳ.`
      : `Full ${localizedLevel.title} syllabus for ages ${localizedLevel.ageBand}: core texts, terms, assessment, eco-reasoning and CEFR ${localizedLevel.cefrRange}. See what each term covers.`;
  const isReleasedLocale = isPublicContentReleased(pathname, locale);
  const canonicalUrl = isReleasedLocale
    ? toAbsoluteUrl(getCanonicalPath(pathname, locale))
    : undefined;

  return createMetadata({
    title,
    description,
    canonical: canonicalUrl,
    robots: isReleasedLocale ? INDEX_ROBOTS : 'noindex, nofollow',
    alternates: createAlternates(pathname, locale),
    jsonLd: isReleasedLocale ? [...(createBreadcrumbs([
      { name: locale === 'vi' ? 'Trang chủ' : 'Home', path: '/' },
      { name: locale === 'vi' ? 'So sánh chuỗi cấp độ' : 'Series Comparison', path: '/series/compare' },
      { name: localizedLevel.title, path: levelPath },
      { name: locale === 'vi' ? 'Đề cương' : 'Syllabus', path: pathname },
    ], locale) ?? []), createCourseJsonLd({ name: localizedLevel.title, description,
      educationalLevel: localizedLevel.cefrRange, typicalAgeRange: localizedLevel.ageBand,
      url: canonicalUrl, locale,
    })] : undefined,
    ogUrl: toAbsoluteUrl(getCanonicalPath(pathname, locale)),
    locale,
  });
}

// Phase 16 — explicit per-document legal descriptions. The previous
// formula "for Jurassic Learning™, including ${callout.label.toLowerCase()} and
// current policy details…" produced awkward strings such as "including
// please read carefully and current policy details" because callout.label
// is short copy-deck UI text, not a meta description fragment. Hand-tuned
// descriptions read cleanly in SERPs and stay under 160 chars.
const legalDescriptionsEn: Record<string, string> = {
  '/legal/terms':
    'Terms and conditions for using Jurassic Learning™ website content, resources, enquiries, and educational service information.',
  '/legal/privacy':
    'Privacy information for Jurassic Learning™ website visitors, enquiries, forms, communications, and educational service interactions.',
  '/legal/cookies':
    'Cookie policy for the Jurassic Learning™ website, including the categories of cookies we use and how to manage your preferences.',
  '/legal/accessibility':
    'Accessibility statement for the Jurassic Learning™ website, outlining standards we follow and how to request accessibility support.',
  '/legal/disclaimer':
    'Disclaimer for Jurassic Learning™ website content and educational service information, including limits on warranty and liability.',
};

const legalDescriptionsVi: Record<string, string> = {
  '/legal/terms':
    'Điều khoản và điều kiện sử dụng nội dung, tài nguyên, yêu cầu liên hệ và thông tin dịch vụ giáo dục của Jurassic Learning™.',
  '/legal/privacy':
    'Thông tin về quyền riêng tư cho người truy cập website, yêu cầu liên hệ, biểu mẫu, trao đổi và tương tác dịch vụ giáo dục Jurassic Learning™.',
  '/legal/cookies':
    'Chính sách cookie của website Jurassic Learning™, các loại cookie được sử dụng và cách bạn có thể quản lý tùy chọn trong trình duyệt của mình.',
  '/legal/accessibility':
    'Tuyên bố về khả năng tiếp cận của website Jurassic Learning™, các tiêu chuẩn được áp dụng và cách yêu cầu hỗ trợ tiếp cận.',
  '/legal/disclaimer':
    'Tuyên bố miễn trừ trách nhiệm liên quan đến nội dung website và thông tin dịch vụ giáo dục Jurassic Learning™, gồm giới hạn về bảo đảm và trách nhiệm.',
};

function resolveLegalRoute(pathname: string, locale: Locale): RouteMetadata | null {
  const document = getLocalizedLegalDocument(pathname, locale);

  if (!document) {
    return null;
  }

  const enDescription = legalDescriptionsEn[pathname];
  const viDescription = legalDescriptionsVi[pathname];
  const description =
    locale === 'vi'
      ? viDescription ??
        `${document.title} của Jurassic Learning™, bao gồm thông báo trọng tâm và các nội dung chính sách hiện hành dành cho người truy cập website, trường học và đối tác.`
      : enDescription ??
        `${document.title} for Jurassic Learning™, including ${document.callout.label.toLowerCase()} and current policy details for site visitors, schools, and partners.`;

  const isReleasedLocale = isPublicContentReleased(pathname, locale);

  return createMetadata({
    title: `${document.title} | Jurassic Learning™`,
    description,
    canonical: isReleasedLocale ? toAbsoluteUrl(getCanonicalPath(pathname, locale)) : undefined,
    robots: isReleasedLocale ? INDEX_ROBOTS : 'noindex, nofollow',
    alternates: createAlternates(pathname, locale),
    jsonLd: isReleasedLocale ? createBreadcrumbs([
      { name: locale === 'vi' ? 'Trang chủ' : 'Home', path: '/' },
      { name: document.title, path: pathname },
    ], locale) : undefined,
    ogUrl: toAbsoluteUrl(getCanonicalPath(pathname, locale)),
    locale,
  });
}

/**
 * `/pilot/:id` — public-safe pending-approval holding route (served by the
 * SPA via PilotHoldingPage). The id segment is dynamic and unbounded, so it
 * cannot live in `staticRoutes` (that map is also the prerender source list,
 * and we must never prerender a literal `/pilot/:id`). We resolve metadata
 * here instead and force noindex so the <head> agrees with the matching
 * `X-Robots-Tag: noindex, nofollow` header in vercel.json. No record data is
 * referenced — the id is intentionally not read into title/description.
 */
function resolvePilotHoldingRoute(pathname: string, locale: Locale): RouteMetadata | null {
  if (!/^\/pilot\/[^/]+$/.test(pathname)) {
    return null;
  }

  return createMetadata({
    title: 'Pilot Portal | Jurassic Learning™',
    description:
      'This Jurassic Learning™ pilot portal link is awaiting internal review and is not intended for search indexing.',
    canonical: undefined,
    robots: 'noindex, nofollow',
    alternates: undefined,
    jsonLd: undefined,
    ogUrl: SITE_URL,
    locale,
  });
}

function resolveFallbackRoute(locale: Locale): RouteMetadata {
  return createMetadata({
    title: 'Page not found | Jurassic Learning™',
    description: 'This Jurassic Learning™ page could not be found.',
    canonical: undefined,
    robots: 'noindex, nofollow',
    alternates: undefined,
    jsonLd: undefined,
    ogUrl: locale === 'en' ? SITE_URL : toAbsoluteUrl('/vi'),
    locale,
  });
}

/**
 * Every indexable route carries structured data (audit 10 Nov 2026, finding 16): a route that resolved with no
 * JSON-LD of its own gets a plain WebPage node (name, description, canonical URL, share image) so crawlers see
 * the same entity graph everywhere. Noindex routes and routes with their own markup are left unchanged.
 */
export function resolveRouteMetadata(pathname: string): RouteMetadata {
  const metadata = resolveRouteMetadataBase(pathname);
  const indexable = Boolean(metadata.canonical) && (metadata.robots ?? '').startsWith('index');
  if (!indexable || (metadata.jsonLd && metadata.jsonLd.length > 0)) {
    return metadata;
  }
  return {
    ...metadata,
    jsonLd: [createWebPageJsonLd({
      name: metadata.title,
      description: metadata.description,
      url: metadata.canonical as string,
      image: metadata.og.image,
      locale: metadata.htmlLang,
    })],
  };
}

function resolveRouteMetadataBase(pathname: string): RouteMetadata {
  // Unlisted Chinese previews: noindex, no canonical or alternates, out of the sitemap (no native review yet).
  const zhPreview = getZhPreviewPage(pathname);
  if (zhPreview) {
    return createMetadata({ title: zhPreview.title, description: zhPreview.description, robots: 'noindex, nofollow', locale: zhPreview.script, ogUrl: toAbsoluteUrl(zhPreview.path) });
  }
  if (pathname.startsWith('/vi/') && seoEnglishPaths.some(path => `/vi${path}` === pathname) && !getSeoPage(pathname)) {
    return resolveFallbackRoute('vi');
  }
  const seoPage = getSeoPage(pathname);
  if (seoPage) {
    const canonical = toAbsoluteUrl(seoPage.path);
    if (isInternationalMarketPath(seoPage.path)) {
      const isHub = ['/ielts-speaking-online', '/es/ielts-speaking-online', '/pt/ielts-speaking-online'].includes(seoPage.path);
      // Country named the same way on every language version (the h1 is translated, so it cannot be used here).
      const marketNames: Record<string, string> = {
        india: 'India', philippines: 'Philippines', indonesia: 'Indonesia', malaysia: 'Malaysia', singapore: 'Singapore', thailand: 'Thailand',
        uae: 'United Arab Emirates', 'saudi-arabia': 'Saudi Arabia', pakistan: 'Pakistan', bangladesh: 'Bangladesh', nigeria: 'Nigeria', egypt: 'Egypt',
        colombia: 'Colombia', peru: 'Peru', chile: 'Chile', argentina: 'Argentina', brazil: 'Brazil', brasil: 'Brazil',
      };
      const marketSlug = seoPage.path.split('/').at(-1) ?? '';
      const marketKey = marketSlug === 'brasil' ? 'brazil' : marketSlug;
      const areaServed = isHub ? 'Online, outside Vietnam' : { '@type': 'Country', name: marketNames[marketSlug] ?? marketSlug };
      // The approved USD tier for this country (src/content/marketPricing.json): the same prices the page shows and PayPal charges.
      const tier = isHub ? undefined : marketPricing.markets[marketKey as keyof typeof marketPricing.markets];
      const prices = tier ? marketPricing.tiers[String(tier) as keyof typeof marketPricing.tiers] : undefined;
      const offers = prices ? [
        { '@type': 'Offer', name: 'One-to-one IELTS Speaking lesson (60 minutes, online)', price: prices.lesson_usd.toFixed(2), priceCurrency: 'USD', url: canonical },
        { '@type': 'Offer', name: 'Pack of 8 one-to-one lessons (60 minutes each)', price: prices.pack8_usd.toFixed(2), priceCurrency: 'USD', url: canonical },
        { '@type': 'Offer', name: 'Live Speaking Baseline (15-20 minutes, online)', price: prices.baseline_usd.toFixed(2), priceCurrency: 'USD', url: canonical },
      ] : undefined;
      const hubPath = seoPage.locale === 'es' ? '/es/ielts-speaking-online' : seoPage.locale === 'pt-BR' ? '/pt/ielts-speaking-online' : '/ielts-speaking-online';
      const jsonLd: JsonLd[] = [
        createServiceJsonLd({ name: seoPage.h1, description: seoPage.description, url: canonical, serviceType: 'Online IELTS Speaking coaching', areaServed, offers }),
        createFaqJsonLd(seoPage.faq.map(item => ({ question: item.question, answer: item.answer }))),
        createBreadcrumbJsonLd(isHub ? [{ name: 'Home', path: '/' }, { name: seoPage.h1, path: seoPage.path }] : [{ name: 'Home', path: '/' }, { name: 'IELTS Speaking online', path: hubPath }, { name: seoPage.h1, path: seoPage.path }]),
      ];
      const alternates = getInternationalAlternates(seoPage.path);
      return createMetadata({ title: seoPage.title, description: seoPage.description, canonical, robots: INDEX_ROBOTS, locale: seoPage.locale as Locale | 'es' | 'pt-BR' | 'id' | 'ms' | 'th' | 'ar' | 'ur' | 'bn', alternates, jsonLd, ogUrl: canonical });
    }
    const enPath = seoPage.locale === 'en' ? seoPage.path : seoPage.alternatePath;
    const viPath = seoPage.locale === 'vi' ? seoPage.path : seoPage.alternatePath;
    const jsonLd: JsonLd[] = seoPage.path.includes('/insights/') ? [{
      '@context': 'https://schema.org', '@type': 'Article', headline: seoPage.h1,
      inLanguage: seoPage.locale, datePublished: seoPage.datePublished, dateModified: seoPage.dateModified,
      mainEntityOfPage: canonical, author: { '@id': `${SITE_URL}/#jay-adams` },
      publisher: { '@id': `${SITE_URL}/#organization` },
    }] : [{
      '@context': 'https://schema.org', '@type': 'Person', '@id': `${SITE_URL}/#jay-adams`,
      name: 'Nathaniel Jay Adams', alternateName: ['Mr. Jay Adams', 'Jay Adams', 'thầy Jay'],
      url: 'https://jurassiclearning.com/about/nathaniel-jay-adams',
      sameAs: ['https://www.linkedin.com/in/jayadams/', 'https://x.com/WorldWiseJay'],
      nationality: { '@type': 'Country', name: 'United States' },
      workLocation: { '@type': 'Place', name: 'Hanoi, Vietnam' },
      homeLocation: { '@type': 'Place', name: 'Hanoi, Vietnam' },
      jobTitle: ['Founder and Lead Coach', 'Founder and AI Systems Architect'],
      worksFor: [{ '@id': `${SITE_URL}/#organization` }, { '@type': 'Organization', '@id': 'https://www.worldwiselearning.app/#organization', name: 'WorldWise Learning', url: 'https://www.worldwiselearning.app/' }],
      hasCredential: [
        { '@type': 'EducationalOccupationalCredential', name: 'CELTA', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'Cambridge' } },
        { '@type': 'EducationalOccupationalCredential', name: 'Advanced TEFL Certificate (120 hours)', credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'International TESOL TEFL Academy' } },
      ],
      knowsAbout: ['IELTS Speaking', 'English language teaching', 'AI in education'],
    }, {
      '@context': 'https://schema.org', '@type': 'ProfilePage', url: canonical,
      inLanguage: seoPage.locale, mainEntity: { '@id': `${SITE_URL}/#jay-adams` },
      dateModified: toProfileDateTime(seoPage.dateModified), isPartOf: { '@id': `${SITE_URL}/#website` },
    }];
    jsonLd.push(createFaqJsonLd(seoPage.faq.map(item => ({ question: item.question, answer: item.answer }))));
    const answerHub = (seoPage as { hub?: { name: string; path: string } }).hub;
    jsonLd.push(createBreadcrumbJsonLd(answerHub ? [
      { name: 'Home', path: '/' },
      { name: 'IELTS Speaking online', path: '/ielts-speaking-online' },
      { name: answerHub.name, path: answerHub.path },
      { name: seoPage.h1, path: seoPage.path },
    ] : seoPage.path.includes('/insights/') ? [
      { name: seoPage.locale === 'vi' ? 'Trang chủ' : 'Home', path: seoPage.locale === 'vi' ? '/vi' : '/' },
      { name: 'Insights', path: seoPage.locale === 'vi' ? '/vi/insights' : '/insights' },
      { name: seoPage.h1, path: seoPage.path },
    ] : [
      { name: seoPage.locale === 'vi' ? 'Trang chủ' : 'Home', path: seoPage.locale === 'vi' ? '/vi' : '/' },
      { name: seoPage.h1, path: seoPage.path },
    ]));
    return createMetadata({ title: seoPage.title, description: seoPage.description, canonical,
      robots: INDEX_ROBOTS, locale: seoPage.locale as Locale, jsonLd, ogUrl: canonical,
      // A real translation gets the full pair. An English-only page (alternatePath === path) declares only its
      // own address plus x-default, the same as every other English-only page (e.g. /methodology): a true
      // self-reference, never a link to a page that does not exist.
      alternates: seoPage.alternatePath === seoPage.path ? (seoPage.locale === 'en' ? [
        { hrefLang: 'en', href: toAbsoluteUrl(enPath) },
        { hrefLang: 'x-default', href: toAbsoluteUrl(enPath) },
      ] : [{ hrefLang: 'vi', href: toAbsoluteUrl(viPath) }]) : [
        { hrefLang: 'vi', href: toAbsoluteUrl(viPath) },
        { hrefLang: 'en', href: toAbsoluteUrl(enPath) },
        { hrefLang: 'x-default', href: toAbsoluteUrl(enPath) },
      ],
    });
  }
  const localizedRoute = resolveLocalizedRoute(pathname);
  const resolvedLocale = localizedRoute.locale;
  const resolvedPathname =
    localizedRoute.isLocalizable || localizedRoute.isPrivateOrNonLocalized
      ? localizedRoute.pathname
      : pathname;

  if (
    localizedRoute.isLocalizable &&
    getPublicContentGroup(resolvedPathname) &&
    !isPublicContentReleased(resolvedPathname, resolvedLocale)
  ) {
    return createUnreleasedLocaleMetadata(resolvedPathname, resolvedLocale);
  }

  return (
    resolveStaticRoute(resolvedPathname, resolvedLocale) ??
    resolveSeriesRoute(resolvedPathname, resolvedLocale) ??
    resolveSyllabusRoute(resolvedPathname, resolvedLocale) ??
    resolveThinkingCycleRoute(resolvedPathname, resolvedLocale) ??
    resolveLegalRoute(resolvedPathname, resolvedLocale) ??
    resolvePilotHoldingRoute(resolvedPathname, resolvedLocale) ??
    resolveFallbackRoute(resolvedLocale)
  );
}

/**
 * Routes that are public, indexable on the production domain, but are
 * served by external Vercel rewrites — not by the local Vite SPA.
 *
 * These routes:
 *   • appear in dist/sitemap.xml (so search engines see them on the apex
 *     production domain), and
 *   • are excluded from getPrerenderRoutes() (so the prerender pipeline
 *     does not try to generate dist/<route>/index.html for routes the
 *     SPA has no view for), and
 *   • are exempted from validate-prerender-routes.mjs's coverage check.
 *
 * English-only at present. If a localized variant is later added, route
 * its locale fanout through the standard release-gate path the same way
 * native routes are handled.
 *
 * The corresponding rewrite rules in `vercel.json` (production root)
 * point each path at the ecosystem-landing stable alias
 * `je-ecosystem-landing-preview.vercel.app`. Both lists must stay in
 * sync — adding a route here without adding the rewrite (or vice versa)
 * will produce a 404 on production.
 */
const REWRITE_SERVED_ROUTES = [
  '/student-academy',
  // Family Rewards (ecosystem app, FAMILY_REWARDS_ENABLED=1 in production).
  '/student-academy/referrals',
  '/school-framework',
  '/interactive-demo',
  '/evidence',
  '/book-diagnostic',
] as const;

export function getRewriteServedRoutes(): string[] {
  return [...REWRITE_SERVED_ROUTES];
}

/** The Vietnamese academy page has its own rewrite in `vercel.json`; it is not part of the English list above. */
const REWRITE_SERVED_VI_ROUTES: readonly string[] = ['/vi/student-academy', '/vi/student-academy/stories'];

export function isRewriteServedRoute(pathname: string): boolean {
  return (REWRITE_SERVED_ROUTES as readonly string[]).includes(pathname) || REWRITE_SERVED_VI_ROUTES.includes(pathname);
}

export function getPrerenderRoutes(): string[] {
  const rewriteServed = new Set(getRewriteServedRoutes());
  return [
    ...getExpectedPublicIndexableRoutes().filter((route) => !rewriteServed.has(route)),
    ...getScaffoldedLocalizedRoutes(),
    ...getPrivateOrNonIndexableRoutes(),
  ];
}

/**
 * Private, noindex routes whose first render reads request-time state (URL
 * tokens, sessionStorage). The build cannot know that state, so these routes
 * are NOT server-rendered: scripts/prerender-route-metadata.mjs ships them a
 * small static fallback that src/main.tsx replaces client-side (createRoot).
 * Every other prerendered route carries its full server-rendered body.
 *
 * Must stay a subset of getPrivateOrNonIndexableRoutes() — a public, indexable
 * route must never be client-only (tests/prerender-ssr.test.ts enforces this).
 */
const CLIENT_ONLY_ROUTES = [
  '/plans-pricing-access',
  '/external/pilot',
  '/internal/pilot-requests',
  '/internal/digital-orders',
] as const;

export function getClientOnlyRoutes(): string[] {
  return [...CLIENT_ONLY_ROUTES];
}

export function getScaffoldedLocalizedRoutes(): string[] {
  return getLocalizablePublicPaths()
    .flatMap((pathname) =>
      (['vi'] as Locale[])
        .filter((locale) => !isPublicContentReleased(pathname, locale))
        .map((locale) => getLocalizedPathname(pathname, locale)),
    );
}

export function getExpectedPublicIndexableRoutes(): string[] {
  return [
    ...Array.from(
      new Set([
        '/',
        '/framework',
        '/knowledge',
        '/get-started',
        '/worldwise',
        '/audit-sprint',
        '/companies',
        '/pilot-programme',
        '/discovery',
        '/methodology',
        '/cefr-alignment',
        '/teacher-standards',
        '/story-club',
        '/story-club/reserve',
        '/live-speaking-check',
        '/products',
        '/pricing',
        '/private-lessons',
        '/business-english',
        ...PRODUCT_PAGE_PATHS,
        '/series/compare',
        '/thinking-cycle/compare',
        '/tools/ielts-band-score-calculator',
        '/tools/ielts-speaking-part-2-timer',
        ...seriesLevels.map((level) => level.path),
        ...syllabusData.map((s) => s.syllabusRoutePath),
        ...thinkingCycleStages.map((stage) => stage.path),
        ...Object.keys(legalDocuments),
      ].flatMap((pathname) =>
        (['en', 'vi'] as Locale[])
          .filter((locale) => isPublicContentReleased(pathname, locale))
          .map((locale) => getLocalizedPathname(pathname, locale)),
      )),
    ),
    // English-only resources until translated copy receives its own review.
    '/official-announcement',
    ...[INSIGHTS_BASE_PATH, '/vi/insights', ...getPublishedInsightArticles().map((article) => `${INSIGHTS_BASE_PATH}/${article.slug}`)],
    ...seoPagePaths,
    // Rewrite-served routes are listed AFTER the locale fanout because
    // they are not part of the standard EN/VI mirror system. They are
    // public + indexable on the production domain via Vercel rewrites.
    ...getRewriteServedRoutes(),
  ];
}

export function getPrivateOrNonIndexableRoutes(): string[] {
  return [...zhPreviewPaths, ...getStaticNonIndexableRoutes()];
}

function getStaticNonIndexableRoutes(): string[] {
  return Object.entries(staticRoutes).flatMap(([pathname, route]) => {
    if (route.shouldIndex !== false) {
      return [];
    }

    const routes = [pathname];

    if (isPublicContentReleased(pathname, 'vi')) {
      routes.push(getLocalizedPathname(pathname, 'vi'));
    }

    return routes;
  });
}
