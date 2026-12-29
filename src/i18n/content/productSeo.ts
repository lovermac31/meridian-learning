/**
 * One indexable page per product (Jay, 27 Oct 2026: "each of these pages, all 27 of these services, needs to be set
 * up on Bing.com and Google so people can find them"). The /products hub keeps its cards; each live card also gets
 * /products/<id> and /vi/products/<id>, built from PRODUCTS (products.ts) plus the search copy below.
 *
 * Per product: the one search phrase the page targets in each language (Vietnam demand first), and the page title
 * (≤ 60 characters) and meta description (80–160). The H1 uses the localized search title to distinguish the detailed offer from hubs and cards. Phrase choice and evidence:
 * Marketing/SEO-Manager/products-seo-plan.md (SEO Manager, 27 Oct 2026). The Vietnamese is machine-drafted and needs
 * a native read, like the hub's.
 */
import type { Locale } from '../locales';
import { PRODUCTS, STARTERS_INDEPENDENCE, productsPage, type Product } from './products';
import { PHONICS_SHOWN } from '../../config/phonicsHold';
import { PAYPAL_CARD_COPY } from '../../lib/productsSource';
import { SHOP_LEVELS, shopFacts, type ShopFacts } from '../../lib/shopCatalogue';
import { isStartersVietnameseHeld } from './startersFlags';

type SeoText = { keyword: string; title: string; description: string };
export type ProductSeo = Record<Locale, SeoText>;

export const PRODUCT_SEO: Record<string, ProductSeo> = {
  // Starters Practice Tests (27 Nov 2026, blueprint section 5): titles under 60 characters, no exam board named, no pass promise.
  // The Vietnamese lines are a machine draft with no native read: they are not routed while STARTERS_VI_PUBLIC is false.
  ...Object.fromEntries([1, 2, 3].map(number => [`starters-practice-test-${number}`, {
    en: {
      keyword: 'starters practice test for kids',
      title: `Pre A1 Starters-format Practice Test ${number} for Kids 6 to 8`,
      description: `Practice Test ${number}: a complete original test for ages 6 to 8 with Reading and Writing, Listening with audio, and Speaking. Printable PDF and key. 99,000₫.`,
    },
    vi: {
      keyword: 'bài luyện tập starters cho bé',
      title: `Bài luyện tập Starters ${number} cho bé 6–8 tuổi, có âm thanh`,
      description: `Bài luyện tập số ${number}, gốc và hoàn chỉnh cho bé 6 đến 8 tuổi: Đọc và Viết, Nghe có âm thanh và Nói. PDF in được, có đáp án. 99.000₫.`,
    },
  }])),
  'starters-practice-tests-pack': {
    en: {
      keyword: 'starters practice tests set of three',
      title: 'Practice Tests 1 to 3: Starters-format Set with Audio',
      description: 'Three complete original practice tests for ages 6 to 8, with twelve listening tracks, answer keys and printable PDFs. Set of three: 249,000₫.',
    },
    vi: {
      keyword: 'bộ ba bài luyện tập starters',
      title: 'Bộ 3 bài luyện tập Starters có âm thanh cho bé 6–8 tuổi',
      description: 'Ba bài luyện tập gốc hoàn chỉnh cho bé 6 đến 8 tuổi, có mười hai bài nghe, đáp án và PDF in được. Bộ ba bài: 249.000₫. Đặt qua Zalo.',
    },
  },
  'story-club': {
    en: {
      keyword: 'online english story club for kids',
      title: 'Online English Story Club for Kids 5–8 | Mr. Jay',
      description: 'A small online English story group for ages 5–8: four 30-minute sessions, a task at home each week and Mr. Jay’s personal reply. 590,000₫.',
    },
    vi: {
      keyword: 'câu lạc bộ đọc truyện tiếng anh cho bé',
      title: 'Câu lạc bộ đọc truyện tiếng Anh online cho bé 5–8 tuổi',
      description: 'Nhóm nhỏ đọc truyện tiếng Anh trực tuyến cho bé 5–8 tuổi: 4 buổi học, bài nhỏ ở nhà mỗi tuần và thầy Jay phản hồi riêng từng bé. 590.000₫.',
    },
  },
  baseline: {
    en: {
      keyword: 'english speaking level test for kids',
      title: 'English Speaking Level Test for Ages 9–18 | Baseline',
      description: 'A live 15–20 minute speaking session with Mr. Jay, then a written plan: four criterion bands, an overall band and what to work on next. 690,000₫.',
    },
    vi: {
      keyword: 'kiểm tra trình độ nói tiếng anh cho con',
      title: 'Kiểm tra trình độ nói tiếng Anh cho con 9–18 tuổi',
      description: 'Một buổi nói trực tiếp 15–20 phút với thầy Jay, sau đó là kế hoạch bằng văn bản: điểm bốn tiêu chí, điểm tổng và điều cần luyện tiếp. 690.000₫.',
    },
  },
  'one-to-one': {
    en: {
      keyword: 'online 1-to-1 english lessons',
      title: 'Online English Tutor: Private 1-to-1 Lessons | From Age 6',
      description: 'Private 60-minute online English lessons for children from age 6, live on Google Meet and adapted to age, English level and learning needs. 800,000₫ a lesson.',
    },
    vi: {
      keyword: 'học tiếng anh 1 kèm 1 online',
      title: 'Học tiếng Anh 1 kèm 1 online cho trẻ từ 6 tuổi',
      description: 'Buổi học tiếng Anh riêng 60 phút qua Google Meet cho trẻ từ 6 tuổi, điều chỉnh theo độ tuổi, trình độ và nhu cầu học tập. 800.000₫/buổi.',
    },
  },
  'printable-pack': {
    en: {
      keyword: 'printable english storybooks for kids',
      title: 'Printable English Storybooks for Kids 4–8 (PDF)',
      description: 'Print-ready PDFs of 3 original Jurassic Learning Level 1 storybooks for ages 4–8. One-family licence, print as many copies as you like. 149,000₫.',
    },
    vi: {
      keyword: 'truyện tiếng anh cho bé pdf',
      title: 'Truyện tiếng Anh cho bé 4–8 tuổi bản in PDF',
      description: 'Bản PDF để in của 3 truyện tiếng Anh gốc Level 1 của Jurassic Learning cho bé 4–8 tuổi. Giấy phép một gia đình, in bao nhiêu bản tùy ý. 149.000₫.',
    },
  },
  'parent-pack-l1': {
    en: {
      keyword: 'english reading at home for kids 4–8',
      title: 'English Reading at Home for Kids 4–8 | Parent Pack',
      description: 'A ten-minute daily English reading routine for parents of children aged 4–8: bilingual guide, three storybooks, 12 activity pages, progress chart. 249,000₫.',
    },
    vi: {
      keyword: 'dạy con đọc tiếng anh tại nhà',
      title: 'Dạy con đọc tiếng Anh tại nhà (4–8 tuổi) | Level 1',
      description: 'Lộ trình đọc tiếng Anh 10 phút mỗi ngày cho phụ huynh có con 4–8 tuổi: hướng dẫn song ngữ, 3 truyện, 12 trang hoạt động, bảng tiến bộ. 249.000₫.',
    },
  },
  'parent-pack-l2': {
    en: {
      keyword: 'english reading at home for kids 8–10',
      title: 'English Reading at Home for Kids 8–10 | Parent Pack',
      description: 'A fifteen-minute daily English reading routine for parents of children aged 8–10: bilingual guide, two storybooks, activity pages, progress chart. 249,000₫.',
    },
    vi: {
      keyword: 'dạy con đọc tiếng anh 8–10 tuổi',
      title: 'Dạy con đọc tiếng Anh tại nhà (8–10 tuổi) | Level 2',
      description: 'Lộ trình đọc tiếng Anh 15 phút mỗi ngày cho phụ huynh có con 8–10 tuổi: hướng dẫn song ngữ, 2 truyện, trang hoạt động và bảng tiến bộ. 249.000₫.',
    },
  },
  'teacher-pack-l1': {
    en: {
      keyword: 'english lesson plans for kids ages 4–8',
      title: 'English Lesson Plans for Kids 4–8 | Teacher Pack L1',
      description: '40 scripted English lessons for ages 4–8 with the teacher’s lines and a simple rubric, plus the curriculum overview. One teacher. 690,000₫.',
    },
    vi: {
      keyword: 'giáo án tiếng anh cho trẻ em',
      title: 'Giáo án tiếng Anh cho trẻ 4–8 tuổi | Level 1',
      description: '40 giáo án tiếng Anh soạn sẵn từng phút cho trẻ 4–8 tuổi, có lời thoại giáo viên và tiêu chí chấm, kèm tổng quan chương trình. 690.000₫.',
    },
  },
  'teacher-pack-l2': {
    en: {
      keyword: 'english lesson plans for ages 8–10',
      title: 'English Lesson Plans for Ages 8–10 | Teacher Pack L2',
      description: 'Level 2 teacher materials for ages 8–10 (CEFR A1 → A2): the curriculum overview and 40 lesson plans. One teacher. 690,000₫.',
    },
    vi: {
      keyword: 'giáo án tiếng anh 8–10 tuổi',
      title: 'Giáo án tiếng Anh cho học sinh 8–10 tuổi | Level 2',
      description: 'Tài liệu giáo viên Level 2 cho học sinh 8–10 tuổi (CEFR A1 → A2): tổng quan chương trình và 40 giáo án chia sẵn thời gian, mỗi bài kèm tiêu chí chấm. 690.000₫.',
    },
  },
  'teacher-pack-l3': {
    en: {
      keyword: 'english lesson plans for ages 10–12',
      title: 'English Lesson Plans for Ages 10–12 | Teacher Pack L3',
      description: 'Level 3 teacher materials for ages 10–12 (CEFR A2 → B1): the curriculum overview and 40 lesson plans. One teacher. 690,000₫.',
    },
    vi: {
      keyword: 'giáo án tiếng anh 10–12 tuổi',
      title: 'Giáo án tiếng Anh cho học sinh 10–12 tuổi | Level 3',
      description: 'Tài liệu giáo viên Level 3 cho học sinh 10–12 tuổi (CEFR A2 → B1): tổng quan chương trình và 40 giáo án chia sẵn thời gian, mỗi bài kèm tiêu chí chấm. 690.000₫.',
    },
  },
  'teacher-pack-l4': {
    en: {
      keyword: 'english lesson plans for ages 13–15',
      title: 'English Lesson Plans for Ages 13–15 | Teacher Pack L4',
      description: 'Level 4 teacher materials for ages 13–15 (CEFR B1+ → B2): the syllabus, a teacher implementation guide and 40 lesson plans. One teacher. 690,000₫.',
    },
    vi: {
      keyword: 'giáo án tiếng anh thcs',
      title: 'Giáo án tiếng Anh cho học sinh 13–15 tuổi | Level 4',
      description: 'Tài liệu giáo viên Level 4 cho học sinh 13–15 tuổi (CEFR B1+ → B2): khung chương trình, hướng dẫn triển khai và 40 giáo án. Một giáo viên. 690.000₫.',
    },
  },
  'teacher-pack-l5': {
    en: {
      keyword: 'english lesson plans for teenagers 15+',
      title: 'English Lesson Plans for Teens 15+ | Teacher Pack L5',
      description: 'Level 5 teacher materials for ages 15+ (CEFR B2+ → C1): the syllabus, the Teacher Implementation Manual and 40 lesson plans. One teacher. 690,000₫.',
    },
    vi: {
      keyword: 'giáo án tiếng anh thpt nâng cao',
      title: 'Giáo án tiếng Anh nâng cao cho học sinh 15+ | Level 5',
      description: 'Tài liệu giáo viên Level 5 cho học sinh từ 15 tuổi (CEFR B2+ → C1): khung chương trình, sổ tay triển khai và 40 giáo án. Một giáo viên. 690.000₫.',
    },
  },
  'teacher-bundle': {
    en: {
      keyword: 'english curriculum lesson plans levels 1–5',
      title: '200 English Lesson Plans, Levels 1–5 | Teacher Bundle',
      description: 'All five Jurassic Learning Teacher Packs: a course overview and 40 lesson plans for each level, 200 in all. One teacher. 2,900,000₫ (US$112).',
    },
    vi: {
      keyword: 'trọn bộ giáo án tiếng anh',
      title: 'Trọn bộ 200 giáo án tiếng Anh Level 1–5',
      description: 'Cả năm bộ tài liệu giáo viên Jurassic Learning: tổng quan chương trình và 40 giáo án mỗi level, tổng 200 giáo án. Một giáo viên. 2.900.000₫.',
    },
  },
  // Jurassic Learning Phonics (15 Nov 2026, blueprint 6.1): titles from the blueprint; descriptions from the listing pack line.
  'phonics-b1': {
    en: {
      keyword: 'phonics book for kids with audio',
      title: 'Phonics Book 1 for Kids 4–7: The Alphabet, with Audio',
      description: 'Listen, read, write, play: phonics for ages 4 to 7, with audio and a teacher guide. Book 1 teaches the 26 letters, their names and sounds. 79,000₫.',
    },
    vi: {
      keyword: 'sách phonics cho bé',
      title: 'Sách Phonics Quyển 1 cho bé 4–7 tuổi: Bảng chữ cái',
      description: 'Nghe, đọc, viết, chơi: học phonics cho bé 4 đến 7 tuổi, có âm thanh và hướng dẫn cho giáo viên. Quyển 1: 26 chữ cái, tên và âm của chữ. 79.000₫.',
    },
  },
  'phonics-b2': {
    en: {
      keyword: 'short vowels phonics book for kids',
      title: 'Phonics Book 2 for Kids 4–7: Short Vowels, with Audio',
      description: 'Listen, read, write, play: phonics for ages 4 to 7, with audio and a teacher guide. Book 2 teaches the short vowels a, e, i, o and u. 129,000₫.',
    },
    vi: {
      keyword: 'sách phonics nguyên âm ngắn',
      title: 'Sách Phonics Quyển 2 cho bé 4–7 tuổi: Nguyên âm ngắn',
      description: 'Nghe, đọc, viết, chơi: học phonics cho bé 4 đến 7 tuổi, có âm thanh và hướng dẫn cho giáo viên. Quyển 2: nguyên âm ngắn a, e, i, o, u. 129.000₫.',
    },
  },
  'story-workbooks-l1': {
    en: {
      keyword: 'english story workbook for kids',
      title: 'Printable English Story Workbooks for Kids 4–8 | Level 1',
      description: '11 original storybooks as printable A4 workbooks for children aged 4–8 (CEFR Pre-A1 → A1), with an answer key and a teacher guide. 290,000₫ one-time.',
    },
    vi: {
      keyword: 'sách truyện tiếng anh cho bé',
      title: 'Sách truyện tiếng Anh cho bé 4–8 tuổi, có bài tập | Level 1',
      description: '11 truyện gốc thành sách bài tập PDF để in khổ A4 cho bé 4–8 tuổi (CEFR Pre-A1 → A1), có đáp án và hướng dẫn cho giáo viên. 290.000₫ mua một lần.',
    },
  },
  'story-workbooks-l2': {
    en: {
      keyword: 'english reading workbook for kids 8-10',
      title: 'Printable English Reading Workbooks for Kids 8–10 | L2',
      description: '9 original storybooks as printable A4 workbooks for children aged 8–10 (CEFR A1 → A2), with a Thinking Cycle page and an answer key. 290,000₫ one-time.',
    },
    vi: {
      keyword: 'sách truyện tiếng anh cho bé 8-10 tuổi',
      title: 'Sách truyện tiếng Anh cho bé 8–10 tuổi, có bài tập | Level 2',
      description: '9 truyện gốc thành sách bài tập PDF để in khổ A4 cho trẻ 8–10 tuổi (CEFR A1 → A2), có trang Chu trình Tư duy và đáp án. 290.000₫ mua một lần.',
    },
  },
  'rr-l1-wind-sun-yellow-coat': {
    en: {
      keyword: 'english reading story workbook for kids 4-8',
      title: 'The Wind, the Sun and the Yellow Coat: Story + Workbook 4–8',
      description: 'A Level 1 retelling of Aesop’s fable for ages 4–8: story reader, workbook with an answer key and a teacher and parent guide. 49,000₫ one-time.',
    },
    vi: {
      keyword: 'sách truyện tiếng anh có bài tập cho bé 4-8 tuổi',
      title: 'The Wind, the Sun and the Yellow Coat: truyện có bài tập 4–8',
      description: 'Truyện ngụ ngôn Aesop kể lại cho bé 4–8 tuổi, Level 1: sách truyện, sách bài tập có đáp án và hướng dẫn cho giáo viên, phụ huynh. 49.000₫ mua một lần.',
    },
  },
  'mango-l2': {
    en: {
      keyword: 'english story workbook for kids 8-10',
      title: 'Mango, the Market Cat: English Story Workbook 8–10',
      description: 'One original storybook as a printable A4 workbook for ages 8–10 (CEFR A1 → A2): six chapters, activities and an answer key. 49,000₫ one-time.',
    },
    vi: {
      keyword: 'sách truyện tiếng anh có bài tập cho bé 8-10 tuổi',
      title: 'Mango, the Market Cat: sách truyện bài tập 8–10 tuổi',
      description: 'Một truyện gốc thành sách bài tập PDF để in khổ A4 cho trẻ 8–10 tuổi (CEFR A1 → A2): sáu chương, hoạt động và đáp án. 49.000₫ mua một lần.',
    },
  },
  'story-workbooks-l3': {
    en: {
      keyword: 'english reading comprehension workbook 10-12',
      title: 'English Reading Comprehension Workbooks 10–12 | Level 3',
      description: '10 original storybooks as printable A4 workbooks for ages 10–12 (CEFR A2 → B1): evidence questions, a Thinking Cycle page and an answer key. 290,000₫ one-time.',
    },
    vi: {
      keyword: 'sách bài tập đọc hiểu tiếng anh 10-12 tuổi',
      title: 'Sách bài tập đọc hiểu tiếng Anh cho trẻ 10–12 tuổi | Level 3',
      description: '10 truyện gốc thành sách bài tập PDF để in khổ A4 cho trẻ 10–12 tuổi (CEFR A2 → B1): câu hỏi dẫn chứng, Chu trình Tư duy và đáp án. 290.000₫ mua một lần.',
    },
  },
  'story-workbooks-l4': {
    en: {
      keyword: 'english reading comprehension workbook 13-15',
      title: 'English Reading Comprehension Workbooks 13–15 | Level 4',
      description: '10 original storybooks as printable A4 workbooks for ages 13–15 (CEFR B1+ → B2): quoted-evidence questions, a Thinking Cycle page, a rubric. 290,000₫ one-time.',
    },
    vi: {
      keyword: 'sách bài tập đọc hiểu tiếng anh 13-15 tuổi',
      title: 'Sách bài tập đọc hiểu tiếng Anh 13–15 tuổi | Level 4',
      description: '10 truyện gốc, sách bài tập PDF để in khổ A4 cho học sinh 13–15 tuổi (CEFR B1+ → B2): câu hỏi trích dẫn, Chu trình Tư duy, thang đánh giá. 290.000₫ mua một lần.',
    },
  },
  'story-workbooks-l5': {
    en: {
      keyword: 'advanced english reading workbook for teens',
      title: 'Advanced English Reading Workbooks for Teens 15+ | L5',
      description: '10 original storybooks as printable A4 workbooks for learners 15+ (CEFR B2+ → C1): claim and counterargument practice, a rubric, an answer key. 290,000₫ one-time.',
    },
    vi: {
      keyword: 'sách bài tập đọc hiểu tiếng anh nâng cao',
      title: 'Sách bài tập đọc hiểu tiếng Anh nâng cao 15+ | Level 5',
      description: '10 truyện gốc, sách bài tập PDF để in khổ A4 cho học sinh từ 15 tuổi (CEFR B2+ → C1): luyện nhận định và phản biện, thang đánh giá, đáp án. 290.000₫ mua một lần.',
    },
  },
  'student-workbook-l1': {
    en: {
      keyword: 'printable english workbook for kids 4–8',
      title: 'Printable English Workbook for Kids 4–8 | Level 1',
      description: '63 printable A4 English pages for ages 4–8: 40 lesson pages, story openers and a Thinking Passport. 190,000₫ per learner, class set of 10 for 1,490,000₫.',
    },
    vi: {
      keyword: 'sách bài tập tiếng anh cho bé',
      title: 'Sách bài tập tiếng Anh cho bé 4–8 tuổi | Level 1',
      description: '63 trang PDF để in khổ A4 cho bé 4–8 tuổi: 40 trang bài học, mở đầu truyện và Hộ chiếu Tư duy. 190.000₫ mỗi học viên, bộ lớp 10 em 1.490.000₫.',
    },
  },
  'student-workbook-l2': {
    en: {
      keyword: 'english workbook for ages 8–10',
      title: 'Printable English Workbook for Ages 8–10 | Level 2',
      description: '58 printable A4 pages for learners aged 8–10 (CEFR A1 → A2), in the order of the Level 2 Teacher Pack. 190,000₫ per learner, class set of 10 1,490,000₫.',
    },
    vi: {
      keyword: 'sách bài tập tiếng anh 8–10 tuổi',
      title: 'Sách bài tập tiếng Anh cho học sinh 8–10 tuổi | Level 2',
      description: '58 trang PDF để in khổ A4 cho học sinh 8–10 tuổi (CEFR A1 → A2), theo thứ tự giáo án Level 2. 190.000₫ mỗi học viên, bộ lớp 10 em 1.490.000₫.',
    },
  },
  'student-workbook-l3': {
    en: {
      keyword: 'english workbook for ages 10–12',
      title: 'Printable English Workbook for Ages 10–12 | Level 3',
      description: '62 printable A4 pages for learners aged 10–12 (CEFR A2 → B1), in the order of the Level 3 Teacher Pack. 190,000₫ per learner, class set of 10 1,490,000₫.',
    },
    vi: {
      keyword: 'sách bài tập tiếng anh 10–12 tuổi',
      title: 'Sách bài tập tiếng Anh cho học sinh 10–12 tuổi | Level 3',
      description: '62 trang PDF để in khổ A4 cho học sinh 10–12 tuổi (CEFR A2 → B1), theo thứ tự giáo án Level 3. 190.000₫ mỗi học viên, bộ lớp 10 em 1.490.000₫.',
    },
  },
  'student-workbook-l4': {
    en: {
      keyword: 'english workbook for ages 13–15',
      title: 'Printable English Workbook for Ages 13–15 | Level 4',
      description: '58 printable A4 pages for learners aged 13–15 (CEFR B1+ → B2), in the order of the Level 4 Teacher Pack. 190,000₫ per learner, class set of 10 1,490,000₫.',
    },
    vi: {
      keyword: 'sách bài tập tiếng anh thcs',
      title: 'Sách bài tập tiếng Anh cho học sinh 13–15 tuổi | Level 4',
      description: '58 trang PDF để in khổ A4 cho học sinh 13–15 tuổi (CEFR B1+ → B2), theo thứ tự giáo án Level 4. 190.000₫ mỗi học viên, bộ lớp 10 em 1.490.000₫.',
    },
  },
  'student-workbook-l5': {
    en: {
      keyword: 'advanced english workbook for teens',
      title: 'Advanced English Workbook for Teens 15+ | Level 5',
      description: '62 printable A4 pages for learners aged 15+ (CEFR B2+ → C1), in the order of the Level 5 Teacher Pack. 190,000₫ per learner, class set of 10 1,490,000₫.',
    },
    vi: {
      keyword: 'sách bài tập tiếng anh nâng cao',
      title: 'Sách bài tập tiếng Anh nâng cao cho học sinh 15+ | Level 5',
      description: '62 trang PDF để in khổ A4 cho học sinh từ 15 tuổi (CEFR B2+ → C1), theo thứ tự giáo án Level 5. 190.000₫ mỗi học viên, bộ lớp 10 em 1.490.000₫.',
    },
  },
  'thinking-cycle-set': {
    en: {
      keyword: 'critical thinking lesson plan for english class',
      title: 'Critical Thinking Routine for English Classes | Manuals',
      description: 'Teacher and student manuals for the Jurassic Thinking Cycle (Analyze, Evaluate, Justify, Reflect), the CEIW writing framework, a lesson template. 490,000₫.',
    },
    vi: {
      keyword: 'dạy tư duy phản biện tiếng anh',
      title: 'Dạy tư duy phản biện trong lớp tiếng Anh | Sổ tay',
      description: 'Sổ tay giáo viên và học sinh cho Chu trình Tư duy Jurassic bốn bước (Phân tích, Đánh giá, Lập luận, Suy ngẫm), khung viết CEIW và mẫu giáo án. 490.000₫.',
    },
  },
  'reasoning-assessment-kit': {
    en: {
      keyword: 'english placement test and rubric for kids',
      title: 'English Reasoning Assessment & Placement Kit, Levels 1–5',
      description: 'Reasoning worksheets for Levels 1–5, scoring sheets with feedback codes, a placement guide and a parent report template. For teachers and centres. 390,000₫.',
    },
    vi: {
      keyword: 'bài kiểm tra xếp lớp tiếng anh trẻ em',
      title: 'Bộ đánh giá lập luận và xếp lớp tiếng Anh Level 1–5',
      description: 'Phiếu lập luận Level 1–5, phiếu chấm có mã nhận xét, hướng dẫn kiểm tra xếp lớp và mẫu báo cáo cho phụ huynh. Dành cho giáo viên và trung tâm. 390.000₫.',
    },
  },
  'ielts-speaking-ladder': {
    en: {
      keyword: 'ielts speaking self-study band 5 to 7',
      title: 'IELTS Speaking Self-Study: Band 5.0 to 6.5–7.0',
      description: '18 self-study IELTS Speaking lessons from Band 5.0 to 6.5–7.0, one habit per lesson, timed Part 1–3 tasks. Not an official IELTS score. 299,000₫.',
    },
    vi: {
      keyword: 'tự học ielts speaking',
      title: 'Tự học IELTS Speaking từ 5.0 lên 6.5–7.0',
      description: '18 bài tự học IELTS Speaking từ Band 5.0 lên 6.5–7.0, mỗi bài sửa một thói quen, bài nói Part 1–3 bấm giờ. Không phải điểm IELTS chính thức. 299.000₫.',
    },
  },
  'ielts-writing-ladder-task2': {
    en: {
      keyword: 'ielts writing task 2 self-study',
      title: 'IELTS Writing Task 2 Self-Study: 7 Lessons from 5.5',
      description: 'Seven IELTS Writing Task 2 lessons: take a position, give reasons that hold, answer the other side, finish in 40 minutes. Not an official IELTS score. 299,000₫.',
    },
    vi: {
      keyword: 'ielts writing task 2',
      title: 'Tự học IELTS Writing Task 2: 7 bài từ 5.5 trở lên',
      description: '7 bài IELTS Writing Task 2: chọn quan điểm, đưa lý do vững, phản biện ý ngược lại, xong bài trong 40 phút. Không phải điểm IELTS chính thức. 299.000₫.',
    },
  },
  'ielts-writing-task1-method': {
    en: {
      keyword: 'ielts writing task 1 method',
      title: 'IELTS Writing Task 1: the 20-Minute Method (4 Lessons)',
      description: 'Four IELTS Writing Task 1 lessons for Academic and General Training: overview first, compare figures, maps, processes, letters. Not an official score. 199,000₫.',
    },
    vi: {
      keyword: 'ielts writing task 1',
      title: 'IELTS Writing Task 1: phương pháp 20 phút (4 bài)',
      description: '4 bài IELTS Writing Task 1 cho Academic và General Training: overview trước, so sánh số liệu, bản đồ, quy trình, thư. Không phải điểm chính thức. 199.000₫.',
    },
  },
  'ielts-writing-teacher-pack': {
    en: {
      keyword: 'ielts writing lesson plans for teachers',
      title: 'IELTS Writing Lesson Plans for Teachers (10 Lessons)',
      description: 'Ten ready-to-teach 60-minute IELTS Writing class lessons: six for Task 2 and four for Task 1 reports and letters. For teachers and centres. 690,000₫.',
    },
    vi: {
      keyword: 'giáo án ielts writing',
      title: 'Giáo án IELTS Writing cho giáo viên (10 buổi)',
      description: '10 giáo án IELTS Writing 60 phút dạy ngay: 6 buổi Task 2 và 4 buổi Task 1 (báo cáo và thư). Dành cho giáo viên và trung tâm. 690.000₫.',
    },
  },
  'ielts-reading-ladder': {
    en: {
      keyword: 'ielts reading practice',
      title: 'IELTS Reading Practice: 11 Lessons, 175 Questions',
      description: 'Find the trap that costs you IELTS Reading marks, then fix it: 11 lessons, 175 questions with proved answers and a full 60-minute test. 250,000₫.',
    },
    vi: {
      keyword: 'luyện ielts reading',
      title: 'Luyện IELTS Reading: 11 bài học, 175 câu hỏi',
      description: 'Tìm lỗi bẫy làm bạn mất điểm IELTS Reading rồi sửa: 11 bài học, 175 câu hỏi có bằng chứng trong bài và một bài thi đầy đủ 60 phút. 250.000₫.',
    },
  },
  'ielts-listening-profiler': {
    en: {
      keyword: 'ielts listening practice with a tutor',
      title: 'IELTS Listening Practice With a Tutor: 8 Lessons',
      description: 'Name and fix the traps that cost IELTS Listening marks: a tutor or partner reads each script and you answer aloud. 70 drills, 9 case files. 299,000₫.',
    },
    vi: {
      keyword: 'luyện ielts listening',
      title: 'Luyện IELTS Listening cùng gia sư: 8 bài học',
      description: 'Nhận diện và sửa những cái bẫy làm mất điểm IELTS Listening: gia sư hoặc bạn học đọc kịch bản, bạn trả lời thành tiếng. 70 bài luyện, 9 bộ đề. 299.000₫.',
    },
  },
  'ielts-diagnostic-mock': {
    en: {
      keyword: 'ielts listening and reading mock test',
      title: 'IELTS Listening and Reading Mock Test With Diagnosis',
      description: 'A full Listening and Reading mock, 80 questions. Every wrong answer gets a trap code and you get one named priority. Practice, not an official score. 199,000₫.',
    },
    vi: {
      keyword: 'đề thi thử ielts listening reading',
      title: 'Đề thi thử IELTS Listening và Reading có chẩn đoán',
      description: 'Đề thi thử Listening và Reading đầy đủ, 80 câu. Mỗi câu sai có mã bẫy và bạn nhận một ưu tiên được gọi tên. Tài liệu luyện tập. 199.000₫.',
    },
  },
  'centre-licence': {
    en: {
      keyword: 'english curriculum licence for language centres',
      title: 'English Curriculum Licence for Centres, Ages 4–8',
      description: 'A full school year of English for ages 4–8: 40 scripted lessons, implementation and training manuals and slides. Per campus, per school year. 4,900,000₫.',
    },
    vi: {
      keyword: 'chương trình tiếng anh cho trung tâm',
      title: 'Bản quyền chương trình tiếng Anh cho trung tâm (4–8 tuổi)',
      description: 'Trọn một năm học tiếng Anh cho trẻ 4–8 tuổi: 40 giáo án soạn sẵn, sổ tay triển khai và đào tạo, slide. Mỗi cơ sở, mỗi năm học. 4.900.000₫.',
    },
  },
  'teacher-training-course': {
    en: {
      keyword: 'english teacher training course for centres',
      title: 'English Teacher Training Course for Centres (Trainer Kit)',
      description: 'Train your own teachers in the Jurassic Learning method: Train-the-Trainer manual, rubric calibration session, observation checklist. One centre. 1,490,000₫.',
    },
    vi: {
      keyword: 'khóa đào tạo giáo viên tiếng anh',
      title: 'Khóa đào tạo giáo viên tiếng Anh cho trung tâm',
      description: 'Tự đào tạo giáo viên theo phương pháp Jurassic Learning: sổ tay đào tạo người đào tạo, buổi thống nhất tiêu chí chấm, phiếu dự giờ. Một trung tâm. 1.490.000₫.',
    },
  },
  'pilot-class-kit': {
    en: {
      keyword: 'how to launch a pilot english class',
      title: 'Pilot English Class Launch Kit for Centres (6–8 Weeks)',
      description: 'Run one pilot English class before rolling out: a 6–8 week plan, teacher guide, parent orientation script and FAQ, and demo lessons for Levels 1–5. 690,000₫.',
    },
    vi: {
      keyword: 'mở lớp tiếng anh thí điểm',
      title: 'Bộ tài liệu mở lớp tiếng Anh thí điểm (6–8 tuần)',
      description: 'Chạy một lớp tiếng Anh thí điểm trước khi triển khai: kế hoạch 6–8 tuần, hướng dẫn giáo viên, kịch bản họp phụ huynh và bài dạy mẫu Level 1–5. 690.000₫.',
    },
  },
  'curriculum-overview': {
    en: {
      keyword: 'english curriculum overview for schools',
      title: 'English Curriculum Overview for Schools, Levels 1–5',
      description: 'The Four-Lesson Cycle, the curriculum framework, models for all five levels and the Levels 1–5 syllabus. For principals comparing programmes. 290,000₫.',
    },
    vi: {
      keyword: 'khung chương trình tiếng anh cho trường học',
      title: 'Khung chương trình tiếng Anh cho trường học, Level 1–5',
      description: 'Chu trình Bốn Bài học, khung chương trình, mô hình cho cả năm level và đề cương Level 1–5. Dành cho hiệu trưởng so sánh chương trình. 290.000₫.',
    },
  },
  // 35-today plan (27 Oct 2026): search copy for the eight new products; each page appears when its card goes live.
  'parent-pack-l3': {
    en: {
      keyword: 'english reading at home for kids 10-12',
      title: 'Level 3 Parent Home Reading Pack: Ages 10–12 (PDF)',
      description: 'A parent guide in English and Vietnamese, three original Level 3 storybooks, 12 activity pages and a progress chart: six weeks at home, ages 10–12. 249,000₫.',
    },
    vi: {
      keyword: 'đọc sách tiếng anh tại nhà cho con 10-12 tuổi',
      title: 'Bộ đọc sách tại nhà cho phụ huynh Level 3 (10–12 tuổi)',
      description: 'Hướng dẫn cho phụ huynh song ngữ, ba truyện gốc Level 3, 12 trang hoạt động và bảng theo dõi tiến bộ: sáu tuần tại nhà cho con 10–12 tuổi. 249.000₫.',
    },
  },
  'holiday-reading-challenge': {
    en: {
      keyword: 'holiday reading challenge for kids',
      title: 'Holiday Reading Challenge for Kids, Levels 1–2 (PDF)',
      description: 'A four-week home reading plan for the holidays: a reading log, 12 story activities and a certificate, for children at Levels 1–2. 149,000₫.',
    },
    vi: {
      keyword: 'thử thách đọc sách tiếng anh kỳ nghỉ',
      title: 'Thử thách đọc sách tiếng Anh kỳ nghỉ, Level 1–2',
      description: 'Kế hoạch đọc tại nhà bốn tuần cho kỳ nghỉ: sổ ghi chép đọc sách, 12 hoạt động theo truyện và giấy khen cho con ở Level 1–2. 149.000₫.',
    },
  },
  'thinking-expeditions-l1': {
    en: {
      keyword: 'critical thinking workbook for kids 6-8',
      title: 'Thinking Expeditions L1: Critical Thinking Workbook 6–8',
      description: 'Eight picture-led critical thinking units for ages 6–8: compare, find patterns, sort, read clues and say why. 142 A4 pages. 190,000₫ one-time.',
    },
    vi: {
      keyword: 'sách bài tập tư duy phản biện cho bé 6-8 tuổi',
      title: 'Sách bài tập tư duy phản biện cho bé 6–8 tuổi | Level 1',
      description: 'Tám bài học tư duy phản biện bằng tranh cho trẻ 6–8 tuổi: so sánh, tìm quy luật, phân loại, đọc manh mối và nói vì sao. 142 trang A4. 190.000₫ mua một lần.',
    },
  },
  'thinking-expeditions-l2': {
    en: {
      keyword: 'critical thinking workbook for kids 8-10',
      title: 'Thinking Expeditions L2: Critical Thinking Workbook 8–10',
      description: 'Eight picture-led critical thinking units for ages 8–10: analogies, clue or guess, cause, rules, Venn sorting, point of view, evidence and fair tests. 144 A4 pages. 190,000₫ one-time.',
    },
    vi: {
      keyword: 'sách bài tập tư duy phản biện cho bé 8-10 tuổi',
      title: 'Sách bài tập tư duy phản biện cho bé 8–10 tuổi | Level 2',
      description: 'Tám bài học tư duy phản biện bằng tranh cho trẻ 8–10 tuổi: phép tương tự, manh mối hay đoán, nguyên nhân, quy luật, sơ đồ Venn, góc nhìn, bằng chứng và thử nghiệm công bằng. 144 trang A4. 190.000₫ mua một lần.',
    },
  },
  'word-fossil-flashcards-l1': {
    en: {
      keyword: 'printable english flashcards for kids',
      title: 'Printable English Picture Flashcards, Level 1 (120)',
      description: '120 printable picture flashcards in English and Vietnamese for Level 1 learners aged 4–8, for teachers and parents. 190,000₫.',
    },
    vi: {
      keyword: 'thẻ từ vựng tiếng anh có hình cho bé',
      title: 'Thẻ từ vựng tiếng Anh có hình để in, Level 1 (120 thẻ)',
      description: '120 thẻ từ vựng có hình để in, song ngữ Anh–Việt, cho học sinh Level 1 từ 4–8 tuổi, dành cho giáo viên và phụ huynh. 190.000₫.',
    },
  },
  'thinking-cycle-posters': {
    en: {
      keyword: 'critical thinking classroom posters',
      title: 'Thinking Cycle Classroom Posters: 8 A3, EN/VI (PDF)',
      description: '8 A3 classroom posters of the Jurassic Thinking Cycle in English and Vietnamese, ready to print, for teachers and centres. 149,000₫.',
    },
    vi: {
      keyword: 'poster tư duy phản biện cho lớp học',
      title: 'Bộ poster lớp học Thinking Cycle: 8 tờ A3 song ngữ',
      description: '8 poster A3 cho lớp học về Jurassic Thinking Cycle, song ngữ Anh–Việt, sẵn sàng để in, dành cho giáo viên và trung tâm. 149.000₫.',
    },
  },
  'ielts-one-to-one-starter': {
    en: {
      keyword: 'ielts speaking 1 to 1 lesson plan',
      title: 'IELTS Speaking One-to-One Lesson Plan (90 min, PDF)',
      description: 'One complete 90-minute IELTS Speaking one-to-one lesson with tutor notes, keys, scripts and an answer-free student handout. For tutors. 149,000₫.',
    },
    vi: {
      keyword: 'giáo án ielts speaking 1 kèm 1',
      title: 'Giáo án IELTS Speaking 1 kèm 1 trọn vẹn 90 phút',
      description: 'Một giáo án IELTS Speaking 1 kèm 1 trọn vẹn 90 phút, có ghi chú cho gia sư, đáp án, kịch bản và phiếu cho học viên. Dành cho gia sư. 149.000₫.',
    },
  },
  'ielts-cue-card-bank': {
    en: {
      keyword: 'ielts speaking part 2 cue cards',
      title: 'IELTS Speaking Part 2 Cue Cards with Model Answers',
      description: '60 original IELTS Speaking Part 2 cue cards, each with a 1-minute plan, a Band 7-style answer and Band 6 and 8-style moments. Practice material. 199,000₫.',
    },
    vi: {
      keyword: 'đề ielts speaking part 2 có bài mẫu',
      title: 'Bộ thẻ đề IELTS Speaking Part 2 kèm bài mẫu',
      description: '60 thẻ đề IELTS Speaking Part 2 gốc, mỗi thẻ có dàn ý 1 phút, bài trả lời mức Band 7 và đoạn mẫu mức Band 6, 8. Tài liệu luyện tập. 199.000₫.',
    },
  },
  'writing-baseline': {
    en: {
      keyword: 'ielts writing task 2 feedback',
      title: 'IELTS Writing Task 2 Feedback: One Essay, Three Priorities',
      description: 'Send one IELTS Task 2 essay. Mr. Jay reads it by hand and returns one strength and three ranked priorities by Zalo or email. From 79,000₫.',
    },
    vi: {
      keyword: 'chấm bài ielts writing task 2',
      title: 'Chấm bài IELTS Writing Task 2: một bài, ba ưu tiên sửa',
      description: 'Gửi một bài IELTS Task 2. Thầy Jay đọc bằng tay và gửi lại một điểm mạnh, ba ưu tiên cần sửa qua Zalo hoặc email. Từ 79.000₫.',
    },
  },
  'ielts-essay-bank-task2': {
    en: {
      keyword: 'ielts writing task 2 sample essays',
      title: 'IELTS Writing Task 2 Essay Bank: 40 Prompts and Models',
      description: '40 original IELTS Writing Task 2 prompts, each with a Thinking Cycle plan and a Band 7-style model essay. Practice material. 199,000₫.',
    },
    vi: {
      keyword: 'bài mẫu ielts writing task 2',
      title: 'Ngân hàng bài luận IELTS Writing Task 2: 40 đề và bài mẫu',
      description: '40 đề IELTS Writing Task 2 gốc, mỗi đề có dàn ý theo Thinking Cycle và một bài mẫu mức Band 7. Tài liệu luyện tập. 199.000₫.',
    },
  },
  // Price-ladder bundles (5 Nov 2026).
  'ielts-writing-band-up': {
    en: {
      keyword: 'ielts writing bundle task 1 and task 2',
      title: 'IELTS Writing Bundle: Task 1, Task 2 and Essay Bank',
      description: 'Three IELTS Writing packs in one: the Task 1 method, the Task 2 ladder and the 40-essay bank. 499,000₫, 28% less than buying them separately.',
    },
    vi: {
      keyword: 'combo ielts writing task 1 task 2',
      title: 'Combo IELTS Writing: Task 1, Task 2 và ngân hàng bài luận',
      description: 'Ba bộ IELTS Writing trong một: phương pháp Task 1, Task 2 Ladder và ngân hàng 40 bài luận. 499.000₫, rẻ hơn 28% so với mua lẻ.',
    },
  },
  'ielts-speaking-band-up': {
    en: {
      keyword: 'ielts speaking bundle',
      title: 'IELTS Speaking Bundle: Ladder, Cue Cards and Lesson Plan',
      description: 'Three IELTS Speaking packs in one: the 18-lesson ladder, 60 Part 2 cue cards and a full one-to-one lesson plan. 449,000₫, 31% less than separately.',
    },
    vi: {
      keyword: 'combo ielts speaking',
      title: 'Combo IELTS Speaking: Ladder, thẻ đề và giáo án 1 kèm 1',
      description: 'Ba bộ IELTS Speaking trong một: 18 bài Ladder, 60 thẻ đề Part 2 và một giáo án 1 kèm 1 trọn vẹn. 449.000₫, rẻ hơn 31% so với mua lẻ.',
    },
  },
  'ielts-four-skill-kit': {
    en: {
      keyword: 'ielts four skills self-study kit',
      title: 'IELTS Four-Skill Kit: Speaking, Writing, Reading, Listening',
      description: 'Seven IELTS packs for all four skills: the four ladders, the Task 1 method, the Essay Bank and the Cue Card Bank. 999,000₫, 43% less than separately.',
    },
    vi: {
      keyword: 'bộ tự học ielts 4 kỹ năng',
      title: 'Bộ IELTS 4 kỹ năng: Speaking, Writing, Reading, Listening',
      description: 'Bảy bộ IELTS cho cả bốn kỹ năng: bốn bộ Ladder, phương pháp Task 1, ngân hàng bài luận và thẻ đề. 999.000₫, rẻ hơn 43% so với mua lẻ.',
    },
  },
};

export const productPath = (id: string) => `/products/${id}`;

/** The live products that have a page, in list order. */
export const PAGE_PRODUCTS: Product[] = PRODUCTS.filter((product) => product.live && PRODUCT_SEO[product.id]);
/** English paths of every product page (the /vi twin comes from the locale routing). */
export const PRODUCT_PAGE_PATHS = PAGE_PRODUCTS.map((product) => productPath(product.id));

/** The live product a /products/<id> path names, or null (an unknown id stays a 404). */
export function getProductByPath(pathname: string, locale: Locale = 'en'): Product | null {
  const id = pathname.match(/^\/products\/([^/]+)$/)?.[1];
  // The Vietnamese Starters pages are held (no native read yet): no product for a /vi Starters path until STARTERS_VI_PUBLIC.
  if (locale === 'vi' && isStartersVietnameseHeld(pathname)) return null;
  return (id && PAGE_PRODUCTS.find((product) => product.id === id)) || null;
}

// "You may also need" picks that lead the list: Level 1 Story Workbooks names Phonics Book 1 as soon as Phonics is on sale again
// (blueprint section 5, 15 Nov 2026); the price of the Curriculum Overview is credited against a Centre Licence; after the
// speaking check come the lessons.
export const RELATED_FIRST: Record<string, string[]> = {
  'story-workbooks-l1': ['phonics-b1'],
  'curriculum-overview': ['centre-licence'],
  baseline: ['one-to-one'],
};

// Sets whose own text does not name each product inside: the five packs, the three tests, and the same three Level 1 storybooks.
const SET_OF: Record<string, RegExp> = {
  'teacher-bundle': /^teacher-pack-l\d$/,
  'starters-practice-tests-pack': /^starters-practice-test-\d$/,
  'printable-pack': /^parent-pack-l1$/,
  'parent-pack-l1': /^printable-pack$/,
};
/** The products a set already holds: a workbook set lists its books, an IELTS bundle names its packs. */
const partsOf = (product: Product) => PAGE_PRODUCTS.filter((entry) => entry.id !== product.id
  && (SET_OF[product.id]?.test(entry.id) || product.books?.includes(entry.en.title) || (product.group === 'bundles' && product.en.inside.includes(entry.en.title))));

/** How far two products' levels are from each other, on average. "Any level" counts as all of them; no level given counts as 1.5. */
function levelGap(from: ShopFacts, to: ShopFacts): number {
  const [a, b] = [from, to].map((facts) => (facts.anyLevel ? SHOP_LEVELS : facts.levels).map(Number));
  if (!a.length || !b.length) return 1.5;
  const reach = (one: number[], two: number[]) => one.reduce((sum, level) => sum + Math.min(...two.map((other) => Math.abs(level - other))), 0) / one.length;
  return (reach(a, b) + reach(b, a)) / 2;
}

/** How far a product is from another for a reader: the same buyer first, then the nearest level, the nearest age, the same kind. */
function distance(from: ShopFacts, to: ShopFacts): number {
  // The middle of the age guide; an open one ("14 and up") counts two years on. No age given counts as two years apart.
  const middle = ({ ages }: ShopFacts) => (ages ? (ages.from + (ages.to ?? ages.from + 4)) / 2 : null);
  const [a, b] = [middle(from), middle(to)];
  const years = a === null || b === null ? 2 : Math.abs(a - b);
  const shares = <T,>(one: readonly T[], two: readonly T[]) => one.some((value) => two.includes(value));
  return (shares(from.audiences, to.audiences) ? 0 : 100) + 10 * levelGap(from, to) + 3 * years + (shares(from.types, to.types) ? 0 : 8);
}

/**
 * Three related products, the nearest first (review finding 5, 28 Dec 2026). Never the product itself, a paused or held one, or
 * something the buyer would then own twice. IELTS stays beside IELTS: the same skill first, then the bundle that holds the pack.
 */
export function relatedProducts(id: string, count = 3, locale: Locale = 'en'): Product[] {
  const product = PAGE_PRODUCTS.find((entry) => entry.id === id);
  if (!product) return [];
  const ielts = product.section === 'ielts';
  const parts = partsOf(product);
  // A held Vietnamese Starters page (no native read yet) is never suggested on a /vi page. Held Phonics is suggested nowhere.
  // The IELTS Baseline is suggested only beside other IELTS products (ADR-20261223-FAMILY-SITE); its own page stays.
  const pages = PAGE_PRODUCTS.filter((entry) => entry.id !== id && !entry.paused
    && (PHONICS_SHOWN || entry.category !== 'phonics')
    && !(locale === 'vi' && isStartersVietnameseHeld(productPath(entry.id)))
    && (entry.id === 'baseline' ? ielts : (entry.section === 'ielts') === ielts)
    && !parts.includes(entry) && !partsOf(entry).some((part) => parts.includes(part)));
  const first = (RELATED_FIRST[id] ?? []).flatMap((pick) => pages.filter((entry) => entry.id === pick));
  const facts = shopFacts(id);
  const far = (entry: Product) => (ielts
    ? (entry.group && entry.group === product.group ? 0 : partsOf(entry).includes(product) ? 1 : 2)
    : distance(facts, shopFacts(entry.id)));
  const nearest = pages.filter((entry) => !first.includes(entry)).map((entry) => ({ entry, far: far(entry) })).sort((a, b) => a.far - b.far);
  const chosen = [...first];
  // Two packs that hold the same storybooks are never offered side by side: a parent who buys both pays twice (28 Dec 2026).
  for (const { entry } of nearest) if (!chosen.some((pick) => SET_OF[pick.id]?.test(entry.id))) chosen.push(entry);
  return chosen.slice(0, count);
}

// Phonics pages add two questions (blueprint 6.2), answered from the listing pack and the card copy.
export const PHONICS_FAQ: Record<Locale, { audio: string; audioAnswer: (tracks: string) => string; age: string; ageAnswer: string }> = {
  en: {
    audio: 'Is the audio included?',
    audioAnswer: (tracks) => `Yes. You get ${tracks} MP3 tracks, one for every listening page, named BookN_TrackNN.mp3 to match the headphone tags in the book. The free sample has the Unit 1 tracks.`,
    age: 'What age is it for?',
    ageAnswer: 'Children aged 4–7 (CEFR Pre-A1 → A1), with a parent or teacher. Start here, before Story Workbooks.',
  },
  vi: {
    audio: 'Có kèm file âm thanh không?',
    audioAnswer: (tracks) => `Có. Bạn nhận ${tracks} file MP3, mỗi bài nghe một file, đặt tên BookN_TrackNN.mp3 khớp với số track in trong sách. Bản mẫu miễn phí có các track của Bài 1.`,
    age: 'Sách dành cho bé mấy tuổi?',
    ageAnswer: 'Bé 4–7 tuổi (CEFR Pre-A1 → A1), học cùng bố mẹ hoặc giáo viên. Bắt đầu từ đây, trước Sách truyện bài tập.',
  },
};

// Practice test pages add two questions (blueprint section 5, 27 Nov 2026): the audio, and "Is this an official test?" (no).
export const PRACTICE_FAQ: Record<Locale, { audio: string; audioAnswer: string; official: string; officialAnswer: string }> = {
  en: {
    audio: 'Is the audio included?',
    audioAnswer: 'Yes. Each test has its own four listening tracks (MP3), shared with the PDF in your private Google Drive folder. The sample has a short Part 1 example clip so you can hear the voices first.',
    official: 'Is this an official test?',
    officialAnswer: `No. ${STARTERS_INDEPENDENCE.en}`,
  },
  vi: {
    audio: 'Có kèm file âm thanh không?',
    audioAnswer: 'Có. Mỗi bài có bốn bài nghe riêng (MP3), được chia sẻ cùng file PDF trong thư mục Google Drive riêng của bạn. Bản mẫu có một đoạn ví dụ ngắn của Phần 1 để bạn nghe thử giọng đọc trước.',
    official: 'Đây có phải bài thi chính thức không?',
    officialAnswer: `Không. ${STARTERS_INDEPENDENCE.vi}`,
  },
};

export const FAQ_QUESTIONS: Record<Locale, { sample: string; pay: string; abroad: string; unsure: string }> = {
  en: {
    sample: 'Can I see it before I pay?',
    pay: 'How do I pay, and when do the files arrive?',
    abroad: 'Can I buy from outside Vietnam?',
    unsure: 'What if I am not sure this is the right one?',
  },
  vi: {
    sample: 'Tôi có xem trước được không?',
    pay: 'Thanh toán thế nào và khi nào nhận được tài liệu?',
    abroad: 'Ở ngoài Việt Nam có mua được không?',
    unsure: 'Nếu chưa chắc sản phẩm này phù hợp thì sao?',
  },
};

/** The licence's own two questions: the rules on page 6 of its sample. */
const LICENCE_FAQ: Record<Locale, { campus: string; campusAnswer: string; refund: string; refundAnswer: string }> = {
  en: {
    campus: 'We have two campuses. Is one licence enough?',
    campusAnswer: 'No. One licence covers one campus for one school year: all of its own teachers and any number of classes. A second campus needs its own licence.',
    refund: 'Can we get our money back?',
    refundAnswer: 'Yes, in full, if you cancel before the copy is shared with you. After access is shared there is no refund, because it is a digital product.',
  },
  vi: {
    campus: 'Trung tâm có hai cơ sở. Một giấy phép có đủ không?',
    campusAnswer: 'Không. Một giấy phép dùng cho một cơ sở trong một năm học: tất cả giáo viên của cơ sở đó và không giới hạn số lớp. Cơ sở thứ hai cần giấy phép riêng.',
    refund: 'Trung tâm có được hoàn tiền không?',
    refundAnswer: 'Có. Chúng tôi hoàn lại toàn bộ số tiền nếu bạn hủy trước khi bản tài liệu được chia sẻ. Sau khi đã mở quyền truy cập thì không hoàn tiền, vì đây là sản phẩm số.',
  },
};

/** The page's FAQ: questions answered only with the approved /products copy (sample, delivery, PayPal, closing). */
export function productFaq(product: Product, locale: Locale): Array<{ question: string; answer: string }> {
  const page = productsPage(locale);
  const q = FAQ_QUESTIONS[locale];
  return [
    ...(product.sample ? [{ question: q.sample, answer: `${page.sample.note} ${page.viewer.viewOnly}` }] : []),
    ...(product.delivery ? [{ question: q.pay, answer: product.deliveryLine?.[locale] ?? page.delivery }] : []),
    ...(product.paypal ? [{ question: q.abroad, answer: PAYPAL_CARD_COPY[locale].note }] : []),
    ...(product.category === 'phonics' ? [
      { question: PHONICS_FAQ[locale].audio, answer: PHONICS_FAQ[locale].audioAnswer(product.en.inside.match(/\((\d+) MP3s\)/)?.[1] ?? '') },
      { question: PHONICS_FAQ[locale].age, answer: PHONICS_FAQ[locale].ageAnswer },
    ] : []),
    ...(product.category === 'practice-tests' ? [
      { question: PRACTICE_FAQ[locale].audio, answer: product.clip ? PRACTICE_FAQ[locale].audioAnswer : PRACTICE_FAQ[locale].audioAnswer.split(/ (?:The sample has|Bản mẫu có)/)[0] }, // Test 3 has no example clip until its tracks are listened to
      { question: PRACTICE_FAQ[locale].official, answer: PRACTICE_FAQ[locale].officialAnswer },
    ] : []),
    ...(product.id === 'centre-licence' ? [
      { question: LICENCE_FAQ[locale].campus, answer: LICENCE_FAQ[locale].campusAnswer },
      { question: LICENCE_FAQ[locale].refund, answer: LICENCE_FAQ[locale].refundAnswer },
    ] : []),
    { question: q.unsure, answer: page.closing.body },
  ];
}
