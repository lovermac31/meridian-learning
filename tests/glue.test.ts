import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GLUE_WORDS, glue } from '../src/i18n/glue';
import { PricingPage } from '../src/components/PricingPage';
import { productsContent } from '../src/i18n/content/products';

const FIXED = '\u00a0';
const plain = (text: string) => text.replaceAll(FIXED, ' ');

// Where the design review of 28 Dec 2026 saw a line end inside a Vietnamese word ("|" is the end of the line).
const CUTS = [
  'Lựa chọn bắt|đầu rõ ràng & học phí minh bạch',
  'Gửi yêu cầu tư|vấn xếp lớp Đọc',
  'Sách truyện bài|tập',
  'Dành cho giáo|viên',
  'Dành cho trung|tâm',
  'Học tiếng Anh 1|kèm 1 cho con',
  'Câu lạc bộ đọc truyện tiếng|Anh online cho bé 5–8 tuổi',
  'Học phí và lịch học tiếp|theo',
  'Một tuần diễn|ra như thế nào',
  'Phụ huynh nhận được|gì',
  'Đọc miễn phí Truyện|1 của mỗi cấp độ',
  'Thầy Jay đang dạy gì tại Hà|Nội',
  'BUỔI HỌC TRỰC TIẾP VÀ BÀI ĐÁNH GIÁ|NÓI',
  'Chưa chắc cấp độ nào phù|hợp?',
  'Danh sách|chờ Story Club',
  'Sách truyện bài|tập Level 1',
  'Bộ tài liệu Giáo|viên Level 1',
  'Giấy phép Trung|tâm Level 1',
  'Thầy Jay Adams — Người|sáng lập & Giáo viên chính',
  'Khóa đào tạo giáo viên (đào|tạo người đào tạo)',
  'Google Meet · không bao giờ ghi|âm, ghi hình',
  // Seen on the school, method and syllabus pages between 320 and 1440 px.
  'Kiến trúc sâu hơn phía|sau Jurassic Learning™',
  'So sánh toàn bộ bốn giai|đoạn của Thinking Cycle',
  'Văn học được tuyển|chọn để nuôi dưỡng tư duy thực chất',
  'Đa dạng hóa hành|động và diễn đạt',
  // Seen on the shop, club, founder and legal pages and in the footer, between 320 and 1440 px.
  'Thử thách đọc sách tiếng Anh kỳ|nghỉ, Level 1–2',
  'Bộ tài liệu mở lớp tiếng Anh thí|điểm (6–8 tuần)',
  'Bộ Sổ|tay Chu trình Tư duy Jurassic',
  'Bộ Sổ tay Chu|trình Tư duy Jurassic',
  'Bộ công|cụ Đánh giá Lập luận',
  'IELTS: thanh thiếu|niên và người lớn',
  'Kiến trúc sâu|hơn phía sau Jurassic Learning™',
  'Bằng cấp và chứng|chỉ của thầy Jay',
  'Cách chúng tôi sử|dụng dữ liệu của bạn',
  'Khung chương|trình cho trường',
  'Tài liệu học|tập',
  'Đang luyện|thi IELTS?',
  'Chưa chắc sản|phẩm này phù hợp thì sao?',
  'Muốn biết điều|gì đang giữ band Speaking của bạn lại?',
  'Cầu nối đại|học và kỳ thi',
  'Cách chúng tôi dạy học|sinh giải thích một ý tưởng',
  // A dash ends a line and never starts one.
  'Thầy Jay Adams|— Người sáng lập & Giáo viên chính',
  'Đặt lịch Đánh giá Nói trực tiếp|— 690.000₫',
  'cho bé 4–8 tuổi|— giáo viên mới dạy được ngay từ thứ Hai',
  // A number stays with its unit.
  'Trọn một năm “tiếng Anh tư duy” cho bé 4–\u20608|tuổi — giáo viên mới dạy được ngay từ thứ Hai.',
  'Tiếng Anh Đọc, Nói & Tư duy 45|phút',
  'Bộ tài liệu mở lớp tiếng Anh thí điểm (6–8|tuần)',
  'Gói 8|buổi học tiếng Anh 1 kèm 1',
  'Khung năng lực ngoại|ngữ 6 bậc',
  'Tên của bạn (không bắt|buộc)',
  'Cách chúng tôi hướng dẫn (Luận|điểm + Dẫn chứng + Giải thích)',
  'Bắt đầu từ chính bài|làm của người học.',
  'Tôi tìm phần luyện IELTS ở|đâu?',
];

test('no line can end inside a word where the review saw one end', () => {
  for (const cut of CUTS) {
    const text = cut.replace('|', ' ');
    assert.equal(glue(text)[cut.indexOf('|')], FIXED, cut);
    assert.equal(plain(glue(text)), text, 'only the spaces change');
  }
});

test('every listed word is glued in small, capital and title letters, and between any other signs', () => {
  for (const word of GLUE_WORDS) {
    const title = word.replace(/(^|\s)(\p{L})/gu, (_, space: string, letter: string) => space + letter.toUpperCase());
    for (const form of [word, word.toLowerCase(), word.toUpperCase(), title]) {
      const whole = form.replaceAll(' ', FIXED);
      assert.equal(glue(form), whole);
      assert.equal(glue(`(${form}) · ${form}, ${form} ${form}?`), `(${whole}) · ${whole}, ${whole} ${whole}?`);
    }
  }
});

test('the ordinary spaces between words stay, so a long title still finds its line ends', () => {
  assert.equal(glue('Đặt buổi học tiếng Anh 1 kèm 1 · 800.000₫'), 'Đặt buổi\u00a0học tiếng\u00a0Anh 1\u00a0kèm\u00a01 · 800.000₫');
  assert.equal(glue('Học trực tiếp theo danh sách truyện'), 'Học trực\u00a0tiếp theo danh\u00a0sách truyện');
  assert.equal(glue('Triết học sinh thái'), 'Triết\u00a0học sinh\u00a0thái', '"học sinh" (student) stands here only by chance');
  assert.equal(glue('Dạy học sinh giải toán'), 'Dạy học\u00a0sinh giải toán', '"dạy học" stands here only by chance');
  assert.equal(glue('1 truyện, 1 trang bài tập và 1 giáo án'), '1 truyện, 1 trang bài\u00a0tập và 1 giáo\u00a0án', 'only an age or a time is a unit');
  // The longest, "thanh thiếu niên", is 245 px wide in the page title of a phone; a phone of 320 px has 288 px.
  // It is the only word above 14 letters: measure every other long word on a phone before it may stand here too.
  const measured = ['thanh thiếu niên'];
  assert.ok(GLUE_WORDS.every((word) => word.length <= 14 || measured.includes(word)), 'no glued word is too long for a phone of 320 px');
});

test('the space after a dash stays free, and only in a Vietnamese text does the one before it change', () => {
  assert.equal(glue('Thầy Jay Adams — Người sáng lập'), 'Thầy\u00a0Jay Adams\u00a0— Người\u00a0sáng\u00a0lập');
  for (const text of ['Mr. Jay Adams — Founder & Lead Teacher', 'IELTS Writing Task 2 — Evidence-First Argumentation', 'Đọc—hiểu', 'Đọc —hiểu', '— Đọc']) {
    assert.equal(glue(text), text);
  }
});

test('the academy app holds the same file', () => {
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  assert.equal(read('docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/lib/glue.ts'), read('src/i18n/glue.ts'));
});

test('running it twice gives the same text as once, also on a text that is glued in part', () => {
  for (const text of [...CUTS.map(plain), ...GLUE_WORDS, 'danh sách\u00a0chờ', '1\u00a0kèm 1']) {
    assert.equal(glue(glue(text)), glue(text));
    assert.equal(plain(glue(text)), plain(text));
  }
});

test('every other text stays byte for byte as it is', () => {
  const others = [
    '', ' ', '\n', 'Truyện 10', '11 kèm 1', '1 kèm 12', 'bắt  đầu', 'bắt\nđầu', 'giáo-viên', 'giáo viênx', 'đánh, giá',
    '8 buổix', 'tuổi 8', '8  tuổi', '8\ntuổi', 'Ages 4–8 · 45 minutes',
    'Prices', 'Book one lesson · 800,000₫ (US$31)', 'Story workbooks and the Story Club waiting list', 'Mr. Jay',
    '日本語 1 対 1', 'Đặt ngay · 290.000₫', 'https://zalo.me/84123?text=xin%20chào',
  ];
  for (const text of others) assert.equal(glue(text), text);
  const english = JSON.stringify(productsContent.en);
  assert.equal(glue(english), english, 'the English shop holds none of the words');
});

test('the Vietnamese price page glues its titles, labels and buttons, and no link or data attribute', () => {
  const vi = renderToStaticMarkup(createElement(PricingPage, { locale: 'vi' }));
  for (const words of [
    'Buổi học trực tiếp và bài đánh giá nói', 'Bảng giá', 'Cho phụ huynh', 'Cho người học', 'Giá khởi điểm',
    'Buổi học tiếng Anh 1 kèm 1', 'Gói 8 buổi học tiếng Anh 1 kèm 1', 'Đánh giá Nói trực tiếp', 'Đặt buổi học tiếng Anh 1 kèm 1',
    'Tiếng Anh cho công việc · Từ cơ bản đến nâng cao', 'Học tiếng Anh 1 kèm 1 cho con', 'Sách truyện bài tập và danh sách chờ Story Club',
  ]) {
    assert.notEqual(glue(words), words);
    assert.ok(vi.includes(`>${glue(words)}`), words);
  }
  for (const [, value] of vi.matchAll(/="([^"]*)"/g)) assert.ok(!value.includes(FIXED), value);
  assert.ok(!renderToStaticMarkup(createElement(PricingPage, { locale: 'en' })).includes(FIXED), 'the English page is as it was');
});
