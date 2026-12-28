/**
 * Keeps Vietnamese words whole at the end of a line (VI-10, 28 Dec 2026).
 *
 * Vietnamese writes a space between the syllables of ONE word, so on a phone a browser cuts "giáo viên" (teacher)
 * into "giáo / viên". glue() puts a fixed space (U+00A0) inside the words listed here, between a number and its unit
 * ("4–8 tuổi", "45 phút") and, in a Vietnamese text, before a dash: a dash may end a line but never start one. It changes
 * nothing else, and nothing at all in an English text.
 *
 * Only where a title, a label or a button is DRAWN: <h1>{glue(t.title)}</h1>. Never on data, links, Zalo or email
 * messages, page titles and descriptions, or search data: there it would be a hidden sign nobody can search for.
 *
 * The academy app holds the same file as src/lib/glue.ts; tests/glue.test.ts compares the two.
 */
export const GLUE_WORDS = [
  // Who
  'giáo viên', 'học viên', 'học sinh', 'người học', 'phụ huynh', 'gia đình', 'thầy Jay', 'người sáng lập', 'sáng lập',
  // Where
  'Hà Nội', 'Việt Nam', 'trung tâm', 'trường học', 'lớp học', 'học viện', 'thiếu nhi', 'doanh nghiệp', 'câu lạc bộ',
  // What is learned, and how
  'tiếng Anh', 'tiếng Việt', '1 kèm 1', 'trực tiếp', 'trực tuyến', 'buổi học', 'lịch học', 'cấp độ', 'độ tuổi',
  'đào tạo', 'chương trình', 'tư duy', 'lập luận', 'từ vựng', 'kiến thức', 'giao tiếp', 'công việc', 'cơ bản', 'nâng cao',
  'đánh giá nói', 'đánh giá', 'phản hồi', 'phản biện', 'kết quả', 'phương pháp', 'văn học', 'khóa học', 'ghi âm', 'ghi hình',
  // Books and packs
  'sách truyện', 'Truyện 1', 'câu chuyện', 'bài tập', 'bài làm', 'bài học', 'bài đọc', 'giáo trình', 'giáo án', 'tài liệu',
  'giấy phép', 'sản phẩm', 'trang mẫu', 'sơ đồ', 'chính sách',
  // Asking, booking, paying
  'bắt đầu', 'diễn ra', 'tiếp theo', 'phù hợp', 'lựa chọn', 'rõ ràng', 'minh bạch', 'miễn phí', 'tư vấn', 'xếp lớp', 'câu hỏi',
  'thường gặp', 'thế nào', 'ở đâu', 'bao lâu', 'được gì', 'đăng ký', 'đặt lịch', 'danh sách chờ', 'danh sách', 'liên hệ',
  'bảng giá', 'học phí', 'chi phí', 'khởi điểm', 'thanh toán', 'hoàn tiền', 'điều khoản', 'riêng tư',
  // Titles of the school, method and syllabus pages. 'triết học' stands before 'sinh thái' in one title and holds
  // 'học sinh' by chance, so both are listed.
  'triết học', 'sinh thái', 'giai đoạn', 'ngôn ngữ', 'hành động', 'phát triển', 'mở rộng', 'triển khai', 'kế hoạch', 'hệ thống',
  'chất lượng', 'cốt lõi', 'toàn bộ', 'đầy đủ', 'phía sau', 'kiểm tra', 'theo dõi', 'kỳ vọng', 'hợp lệ', 'hợp tác', 'duy trì',
  'phê bình', 'đạo đức', 'đọc viết', 'tuyển chọn', 'áp dụng', 'soạn sẵn', 'con người', 'môi trường', 'bảo tồn', 'bản địa',
  'quan hệ', 'xung đột', 'gần gũi', 'nuôi dưỡng', 'trong vòng', 'thứ Hai',
  // Titles, questions, buttons and footer links of every Vietnamese page, read at seven widths from 320 to 1440 px.
  // Not listed, because they also stand by chance across two words: 'dạy học' (dạy học sinh), 'năm học', 'lời giải'.
  'kỳ nghỉ', 'thí điểm', 'mở lớp', 'sổ tay', 'chu trình', 'công cụ', 'tổng quan', 'thử thách', 'truyện tranh', 'phiêu lưu',
  'kể chuyện', 'thư viện', 'trọn bộ', 'đọc hiểu', 'học tập', 'luyện tập', 'luyện thi', 'năng lực', 'thành thạo', 'nội dung',
  'thanh thiếu niên', 'người lớn', 'trẻ em', 'cá nhân', 'chúng tôi', 'đội ngũ', 'nhà trường', 'tổ chức', 'quốc gia', 'quốc tế',
  'sâu hơn', 'nền tảng', 'nghiên cứu', 'khả năng', 'thiết kế', 'giảng dạy', 'trung thành', 'quản trị', 'kiểm định', 'kiến trúc',
  'nhận thức', 'thách thức', 'tri thức', 'trọng tâm', 'tiêu chuẩn', 'tiêu chí', 'đề cương', 'so sánh', 'quan sát', 'luận điểm', 'dẫn chứng',
  'bằng chứng', 'chứng chỉ', 'bằng cấp', 'đại học', 'thực hiện', 'thực hành', 'thực chất', 'thực sự', 'đa dạng hóa', 'cấu trúc', 'chiều sâu',
  'thiên nhiên', 'tự nhiên', 'khí hậu', 'tuyệt chủng', 'hệ quả', 'thế giới', 'vấn đề', 'ý tưởng', 'góc nhìn', 'cái nhìn',
  'nhận được gì', 'nhận được', 'điều gì', 'có thể', 'yêu cầu', 'bắt buộc', 'cập nhật', 'quyết định', 'cam kết', 'ưu tiên', 'chuẩn bị', 'tham gia',
  'trả lời', 'giải thích', 'giải quyết', 'trao đổi', 'ngoại ngữ', 'thời gian', 'tối đa', 'tất cả', 'chi tiết', 'khởi động', 'khởi đầu',
  'sử dụng', 'dữ liệu', 'thu thập', 'lưu giữ', 'tiết lộ', 'bảo mật', 'bảo vệ', 'bản quyền', 'sở hữu', 'liên kết', 'dịch vụ',
  'tư cách', 'điều kiện', 'trách nhiệm', 'giới hạn', 'chấm dứt', 'tranh chấp', 'sửa đổi', 'thay đổi', 'đối chiếu', 'đối với', 'đồng ý',
] as const;

// The longest first, so that "danh sách chờ" is not left as "danh sách / chờ". The sign before a word is caught and
// put back; a look-behind would do the same, but an iPhone from before iOS 16.4 cannot read one.
const ANY_WORD = [...GLUE_WORDS].sort((a, b) => b.length - a.length).map((word) => word.replace(/ /g, '[ \\u00a0]')).join('|');
const WHOLE_WORD = new RegExp(`(^|[^\\p{L}\\p{N}])(${ANY_WORD})(?![\\p{L}\\p{N}])`, 'giu');

const NUMBER_AND_UNIT = /(\d) (?=(?:tuổi|phút|giờ|buổi|tuần|ngày|tháng)(?![\p{L}\p{N}]))/giu;
const VIETNAMESE = /[đơư\u1ea0-\u1ef9]/i;

export const glue = (text: string): string => {
  const whole = text
    .replace(WHOLE_WORD, (_, before: string, word: string) => before + word.replace(/ /g, '\u00a0'))
    .replace(NUMBER_AND_UNIT, '$1\u00a0');
  return VIETNAMESE.test(whole) ? whole.replace(/ —(?= )/g, '\u00a0—') : whole;
};
