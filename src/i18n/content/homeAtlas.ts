import type { Locale } from '../locales';

/**
 * Home page, Living Story Atlas (Jay's build directive, 27 Dec 2026): the age finder, the three ways to learn, the book
 * shelf and "After you buy". Prices, ages and page counts repeat products.ts and the delivery line repeats the products
 * page; tests/home-atlas.test.ts fails if they drift. The Vietnamese is AI-written and needs a native read.
 * Ages are suggestions, never limits and never a placement.
 */
export type HomeAge = { age: '4-7' | '8-10' | '11-14' | '15-up'; art: string; levels: { n: number; world?: string; href: string }[] };

export const HOME_AGES: HomeAge[] = [
  { age: '4-7', art: 'world-mistwood', levels: [{ n: 1, world: 'Mistwood Harbor', href: '/series/level-1-foundation' }] },
  { age: '8-10', art: 'world-whispering', levels: [{ n: 2, world: 'Whispering Woods', href: '/series/level-2-development' }] },
  { age: '11-14', art: 'world-archive', levels: [{ n: 3, world: 'Grand Archive', href: '/series/level-3-expansion' }, { n: 4, world: 'Cloudpeak Observatory', href: '/series/level-4-mastery' }] },
  { age: '15-up', art: 'teen-explorer', levels: [{ n: 5, href: '/series/level-5-advanced' }] },
];

/**
 * The shelf shows whole covers, and an age is printed on each cover. So only books whose cover and page give the same age
 * stand here. The sets for Levels 4 and 5 have two different ages (design review AR-2, the owner's decision).
 */
export const HOME_SHELF: { id: string; level: number; ages: string; price: string; format: 'set' | 'one' | 'ten' | 'eleven'; title: string }[] = [
  { id: 'rr-l1-wind-sun-yellow-coat', level: 1, ages: '4–8', price: '49.000₫', format: 'set', title: 'The Wind, the Sun and the Yellow Coat' },
  { id: 'story-workbooks-l1', level: 1, ages: '4–8', price: '290.000₫', format: 'eleven', title: '' },
  { id: 'mango-l2', level: 2, ages: '8–10', price: '49.000₫', format: 'one', title: 'Mango, the Market Cat' },
  { id: 'story-workbooks-l3', level: 3, ages: '10–12', price: '290.000₫', format: 'ten', title: '' },
];

/** The Interactive Library. The tag after the question mark tells the visitor counts which banner was used. */
const LIBRARY = 'https://books.jurassiclearning.com/?utm_source=jurassiclearning&utm_medium=internal&utm_content=';
export const LIBRARY_HREF: Record<Locale, string> = { en: `${LIBRARY}home-header`, vi: `${LIBRARY}vi-home-header` };

export const STORIES_HREF: Record<Locale, string> = { en: '/student-academy/stories', vi: '/vi/student-academy/stories' };

const en = {
  formerName: { text: 'Jurassic English is now Jurassic Learning. Same teacher, Mr. Jay.', link: 'Read the announcement' },
  library: { title: 'Interactive Library', open: 'Open the library' },
  teacher: 'Meet your teacher',
  short: 'Stories, workbooks and live lessons that help children explain what they think.',
  finder: {
    heading: 'How old is your child?',
    intro: 'Pick an age to see books that usually suit it. It is a starting point, not a test.',
    ages: { '4-7': 'Ages 4–7', '8-10': 'Ages 8–10', '11-14': 'Ages 11–14', '15-up': 'Ages 15+' },
    stage: { '4-7': 'Starting English.', '8-10': 'Reading short sentences.', '11-14': 'Following longer stories.', '15-up': 'Discussing ideas.' },
    see: 'See the books',
    level: 'Level',
    unsure: 'Not sure yet?',
    story: 'Read a free story',
    or: 'Or go straight to',
  },
  ways: {
    heading: 'Three ways to learn with us',
    home: { title: 'Read at home', body: 'Story workbooks to print, read and talk about together, at your own pace.' },
    lesson: { title: 'Private English', body: 'One teacher, one child, 60 minutes live on Google Meet.' },
    club: {
      title: 'Story Club',
      body: 'A small group reads one story and talks about it. Next dates are not set yet.',
      teacher: 'With Mr. Jay',
      picture: 'A laptop open at a dinosaur picture book, with storybooks, a mug and a small toy dinosaur',
    },
  },
  method: { heading: 'From a one-line answer to a real explanation', example: 'See one example, step by step', more: 'See how the method works', plate: 'Professor Rex, our storybook guide, helps three young explorers look for proof.', gloss: null as null | { excerpt: string; question: string; before: string; steps: string[] } },
  shelf: {
    heading: 'Books to start with',
    all: 'See all books and materials',
    set: 'Story Workbooks, Level\u00a0{n}',
    meta: 'Ages {ages} · Level\u00a0{n}',
    format: { set: 'Storybook, workbook and guide, 3\u00a0PDFs.', one: '1 workbook, 30 A4 pages, PDF.', ten: '10 workbooks, 30 A4 pages each, PDF.', eleven: '11 workbooks, 30 A4 pages each, PDF.' },
    look: 'See it and the sample pages',
    cover: '{title}, product cover',
  },
  after: {
    heading: 'After you buy',
    files: { title: 'Your files', body: 'Your files are sent to you online. The order page says how and when they arrive, before you pay.' },
    help: { title: 'Help with an order', body: 'Email us or message us on Zalo with your order code.' },
    refunds: { title: 'Refunds', body: 'Digital files are non-refundable once accessed, so look at the sample pages first. For private lessons, see the terms, or ask before you pay.', link: 'Read the terms' },
  },
};

const vi: typeof en = {
  formerName: { text: 'Jurassic English nay là Jurassic Learning. Vẫn là thầy Jay.', link: 'Đọc thông báo' },
  library: { title: 'Thư viện tương tác', open: 'Mở thư viện' },
  teacher: 'Gặp giáo viên',
  short: 'Truyện, sách bài tập và buổi học trực tiếp giúp con giải thích điều con nghĩ.',
  finder: {
    heading: 'Con bạn mấy tuổi?',
    intro: 'Chọn độ tuổi để xem những cuốn thường phù hợp. Đây là gợi ý ban đầu, không phải bài kiểm tra.',
    ages: { '4-7': '4–7 tuổi', '8-10': '8–10 tuổi', '11-14': '11–14 tuổi', '15-up': 'Từ 15 tuổi' },
    stage: { '4-7': 'Mới bắt đầu tiếng Anh.', '8-10': 'Đọc được câu ngắn.', '11-14': 'Theo được truyện dài hơn.', '15-up': 'Thảo luận ý tưởng.' },
    see: 'Xem sách',
    level: 'Level',
    unsure: 'Bạn chưa chắc?',
    story: 'Đọc một truyện miễn phí',
    or: 'Hoặc đi thẳng tới',
  },
  ways: {
    heading: 'Ba cách học cùng chúng tôi',
    home: { title: 'Đọc ở nhà', body: 'Sách truyện bài tập để in ra, cùng đọc và trò chuyện theo nhịp của gia đình.' },
    lesson: { title: 'Học 1 kèm 1', body: 'Một giáo viên, một học sinh, 60 phút trực tiếp trên Google Meet.' },
    club: {
      title: 'Story Club',
      body: 'Một nhóm nhỏ cùng đọc một truyện và trò chuyện về truyện. Chưa có lịch tiếp theo.',
      teacher: 'Cùng thầy Jay',
      picture: 'Máy tính xách tay mở một cuốn truyện tranh khủng long, bên cạnh là sách truyện, chiếc cốc và một chú khủng long đồ chơi nhỏ',
    },
  },
  method: {
    heading: 'Từ câu trả lời một dòng đến lời giải thích thật sự',
    example: 'Xem một ví dụ, từng bước một',
    more: 'Xem phương pháp hoạt động thế nào',
    plate: 'Giáo sư Rex, người dẫn đường trong truyện, giúp ba nhà thám hiểm nhỏ tìm bằng chứng.',
    gloss: {
      excerpt: 'Khi cơn bão mạnh lên, Maya nhìn quả pháo sáng khô cuối cùng. Bạn ấy có thể giữ nó để gọi thuyền cứu hộ cho mình, hoặc bắn ngay để đội thuyền cá bị lạc nhìn thấy rạn đá ngầm.',
      question: 'Maya có khôn ngoan khi bắn pháo sáng cho đội thuyền cá không? Hãy giải thích bằng một chi tiết trong truyện.',
      before: 'Có, em nghĩ Maya chọn đúng vì bạn ấy rất dũng cảm và tốt bụng với người khác.',
      steps: ['Em nghĩ Maya đã chọn đúng...', '...vì bạn ấy bắn quả pháo sáng khô cuối cùng để báo cho đội thuyền cá bị lạc biết có rạn đá ngầm...', '...điều đó cho thấy bạn ấy coi việc cứu nhiều người ngay lúc này quan trọng hơn việc giữ lại cho mình.'],
    },
  },
  shelf: {
    heading: 'Những cuốn nên bắt đầu',
    all: 'Xem tất cả sách và tài liệu',
    set: 'Sách truyện bài tập Level\u00a0{n}',
    meta: '{ages} tuổi · Level\u00a0{n}',
    format: { set: 'Sách truyện, sách bài tập và hướng\u00a0dẫn, 3\u00a0PDF.', one: '1 sách bài tập, 30 trang A4, PDF.', ten: '10 sách bài tập, mỗi cuốn 30 trang A4, PDF.', eleven: '11 sách bài tập, mỗi cuốn 30 trang A4, PDF.' },
    look: 'Xem sách và các trang mẫu',
    cover: '{title}, bìa sản phẩm',
  },
  after: {
    heading: 'Sau khi bạn mua',
    files: { title: 'Tài liệu của bạn', body: 'Tài liệu được gửi cho bạn qua mạng. Trang đặt hàng cho biết cách nhận và thời gian nhận trước khi bạn thanh toán.' },
    help: { title: 'Hỗ trợ đơn hàng', body: 'Gửi email hoặc nhắn Zalo cho chúng tôi, kèm mã đơn hàng của bạn.' },
    refunds: { title: 'Hoàn tiền', body: 'Tài liệu số không được hoàn tiền sau khi đã truy cập, vì vậy hãy xem các trang mẫu trước. Với buổi học 1 kèm 1, vui lòng xem điều khoản hoặc hỏi trước khi thanh toán.', link: 'Đọc điều khoản' },
  },
};

export const homeAtlas: Record<Locale, typeof en> = { en, vi };
