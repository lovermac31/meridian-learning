import type { AtlasSlug } from '../../lib/atlasArt';
import type { Locale } from '../locales';

/**
 * The family half of each level page (Living Story Atlas, 27 Dec 2026): the story world, one plain sentence, and what to
 * read next. Curriculum terms stay below, under "For teachers". Prices and counts repeat products.ts
 * (tests/level-family.test.ts fails if they drift). The Vietnamese is AI-written and needs a native read.
 */
export const LEVEL_FAMILY: Record<number, {
  art: AtlasSlug;
  world?: string;
  story: { id: string; title: string };
  starter?: 'rr-l1-wind-sun-yellow-coat' | 'mango-l2';
  /** How many workbooks the set holds. */
  workbooks: number;
  /** The book of the set that faces you on the card, with its place in the set: the first one whose picture is not already on the page. */
  front: { title: string; number: number };
}> = {
  1: { art: 'world-mistwood', world: 'Mistwood Harbor', story: { id: 'the-lantern-with-two-handles', title: 'The Lantern With Two Handles' }, starter: 'rr-l1-wind-sun-yellow-coat', workbooks: 11, front: { title: 'Mina and the Midnight Drum', number: 1 } },
  2: { art: 'world-whispering', world: 'Whispering Woods', story: { id: 'the-rain-on-platform-seven', title: 'The Rain on Platform Seven' }, starter: 'mango-l2', workbooks: 9, front: { title: 'The Bell That Rang Too Early', number: 1 } },
  3: { art: 'world-archive', world: 'Grand Archive', story: { id: 'the-unsent-weather-report', title: 'The Unsent Weather Report' }, workbooks: 10, front: { title: 'The Song They Took Out', number: 1 } },
  4: { art: 'world-cloudpeak', world: 'Cloudpeak Observatory', story: { id: 'the-bridge-committee', title: 'The Bridge Committee' }, workbooks: 10, front: { title: 'The Night Rota', number: 2 } },
  5: { art: 'teen-explorer', story: { id: 'the-map-beneath-the-map', title: 'The Map Beneath the Map' }, workbooks: 10, front: { title: 'A Box Called Other', number: 1 } },
};
/**
 * The open book itself. Same address as the academy's bookHref (levelBooks.ts); tests/level-family.test.ts compares them.
 * From a Vietnamese page it carries `?lang=vi`: the reader then speaks Vietnamese to the parent, the story stays English.
 */
export const freeStoryHref = (id: string, locale: Locale = 'en'): string => `https://books.jurassiclearning.com/book.html${locale === 'vi' ? '?lang=vi' : ''}#${id}`;
export const LEVEL_WORKBOOK_PRICE = '290.000₫';
export const LEVEL_STARTER_PRICE = '49.000₫';

const en = {
  world: 'Story world',
  sentence: {
    1: 'First picture stories in short, clear English. Your child names what they see and gives one reason why.',
    2: 'Stories with a few characters and a problem to solve. Your child explains a choice in full sentences.',
    3: 'Longer stories told in chapters. Your child finds proof in the text and builds a short argument.',
    4: 'Longer, more grown-up stories. Your child weighs two sides before deciding.',
    5: 'Demanding stories and texts for older learners, who defend an idea in speech and in writing.',
  } as Record<number, string>,
  story: 'Read a free story',
  levels: 'All levels',
  heading: 'What to read at this level',
  storyCard: { tag: 'Free story', body: 'An illustrated story to read together in your browser.', cta: 'Start reading' },
  allStories: 'All free Level {n} stories',
  starter: { 'rr-l1-wind-sun-yellow-coat': { title: 'The Wind, the Sun and the Yellow Coat', body: 'A good first book: storybook, workbook and guide, 3 PDFs.' }, 'mango-l2': { title: 'Mango, the Market Cat', body: 'A good first book: 1 workbook, 30 A4 pages, PDF.' } },
  set: { title: 'Level {n} Story Workbooks', body: '{count} workbooks to print, with an answer key and a teacher guide. PDF.' },
  see: 'See it and the sample pages',
  unsure: 'Not sure this is the right level?',
  finder: 'Start from your child’s age',
  teachers: 'For teachers and schools',
  teachersIntro: 'Level design, competencies and progression, with the syllabus and sample lesson material.',
  /** The closing of the page: the next book on the shelf. Level 5 is the last level, so it closes with its own stories. */
  next: { eyebrow: 'The next level', see: 'See Level {n}', compare: 'Compare all five levels' },
  last: { eyebrow: 'The last level', title: 'There is always another story', body: 'Level 5 completes the series. Choose another free story, or practise speaking and writing with a teacher.', lessons: 'Private English lessons' },
};

const vi: typeof en = {
  world: 'Thế giới truyện',
  sentence: {
    1: 'Những truyện tranh đầu tiên bằng tiếng Anh ngắn và rõ. Con gọi tên điều con thấy và nói một lý do.',
    2: 'Truyện có vài nhân vật và một vấn đề cần giải quyết. Con giải thích lựa chọn bằng câu đầy đủ.',
    3: 'Truyện dài hơn, chia thành chương. Con tìm dẫn chứng trong bài và lập luận ngắn gọn.',
    4: 'Truyện dài hơn và chín chắn hơn. Con cân nhắc hai phía trước khi đưa ra ý kiến.',
    5: 'Truyện và bài đọc nhiều thử thách cho người học lớn hơn, biết bảo vệ ý kiến khi nói và khi viết.',
  },
  story: 'Đọc một truyện miễn phí',
  levels: 'Tất cả các cấp',
  heading: 'Con có thể đọc gì ở cấp này',
  storyCard: { tag: 'Truyện miễn phí', body: 'Truyện có tranh để cùng con đọc ngay trên trình duyệt.', cta: 'Bắt đầu đọc' },
  allStories: 'Tất cả truyện miễn phí Level {n}',
  starter: { 'rr-l1-wind-sun-yellow-coat': { title: 'The Wind, the Sun and the Yellow Coat', body: 'Cuốn đầu tiên phù hợp: sách truyện, sách bài tập và hướng dẫn, 3 PDF.' }, 'mango-l2': { title: 'Mango, the Market Cat', body: 'Cuốn đầu tiên phù hợp: 1 sách bài tập, 30 trang A4, PDF.' } },
  set: { title: 'Sách truyện bài tập Level {n}', body: '{count} sách bài tập để in, có đáp án và hướng dẫn cho giáo viên. PDF.' },
  see: 'Xem sách và các trang mẫu',
  unsure: 'Bạn chưa chắc đây là cấp phù hợp?',
  finder: 'Bắt đầu từ độ tuổi của con',
  teachers: 'Dành cho giáo viên và nhà trường',
  teachersIntro: 'Thiết kế cấp độ, năng lực và lộ trình, kèm đề cương và tài liệu bài học mẫu.',
  next: { eyebrow: 'Cấp độ tiếp theo', see: 'Xem Cấp độ {n}', compare: 'So sánh cả năm cấp độ' },
  last: { eyebrow: 'Cấp độ cuối cùng', title: 'Luôn còn một câu chuyện nữa để đọc', body: 'Cấp độ 5 hoàn tất cả chuỗi. Con có thể chọn một truyện miễn phí khác, hoặc luyện nói và viết cùng giáo viên.', lessons: 'Học tiếng Anh 1 kèm 1' },
};

export const levelFamily: Record<Locale, typeof en> = { en, vi };
