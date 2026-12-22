/** Business English page copy, EN and VI. Prices live in src/config/businessEnglish.ts. */
type Pair = { en: string; vi: string };
const p = (en: string, vi: string): Pair => ({ en, vi });

export const WHO: { title: Pair; items: Array<{ lead: Pair; rest: Pair }> } = {
  title: p('Built for adults with real situations to handle', 'Dành cho người lớn có tình huống thật cần xử lý'),
  items: [
    { lead: p('Office workers', 'Người làm văn phòng'), rest: p('who write emails or chat with foreign colleagues, join standups, or schedule meetings in English.', 'cần viết email, nhắn tin công việc với đồng nghiệp nước ngoài, họp đầu ngày hoặc sắp xếp lịch bằng tiếng Anh.') },
    { lead: p('Business professionals, managers and owners', 'Người làm kinh doanh, quản lý và chủ doanh nghiệp'), rest: p('who meet clients, present, negotiate or write proposals.', 'cần gặp khách hàng, thuyết trình, đàm phán hoặc viết đề xuất.') },
    { lead: p('Travellers', 'Người đi du lịch'), rest: p('who want to handle airports, hotels, restaurants, directions and problems abroad with confidence.', 'muốn tự tin ở sân bay, khách sạn, nhà hàng, khi hỏi đường và khi gặp sự cố ở nước ngoài.') },
    { lead: p('Adults at any level', 'Người lớn ở mọi trình độ'), rest: p('from first greetings (A1) to executive polish (C1+).', 'từ những câu chào hỏi đầu tiên (A1) đến trình độ điều hành (C1+).') },
    { lead: p('Companies', 'Doanh nghiệp'), rest: p('that want coaching for one employee or a small team at the office.', 'muốn kèm riêng cho một nhân viên hoặc một nhóm nhỏ ngay tại văn phòng.') },
  ],
};

export const TRACKS: { title: Pair; practise: Pair; close: Pair; level: Pair; items: Array<{ name: Pair; covers: Pair; practise: Pair }> } = {
  title: p('Three practical tracks', 'Ba lộ trình thực tế'),
  practise: p('You practise', 'Bạn luyện'),
  close: p('You can focus on one track or combine tracks. Your plan follows the situations you actually face.', 'Bạn có thể tập trung vào một lộ trình hoặc kết hợp nhiều lộ trình. Kế hoạch học dựa trên những tình huống bạn thực sự gặp.'),
  level: p('Your level is estimated in your first session from a real task. It is a starting point for planning, not a certificate.', 'Trình độ của bạn được ước tính trong buổi học đầu tiên qua một nhiệm vụ thực tế. Đây là điểm khởi đầu để lập kế hoạch, không phải chứng chỉ.'),
  items: [
    {
      name: p('Office & Everyday Workplace English', 'Tiếng Anh văn phòng hằng ngày'),
      covers: p('Emails, work chat on Teams, Slack or Zalo, daily standups, status updates, scheduling, polite requests, clarifying tasks, and small talk with foreign colleagues.', 'Email, tin nhắn công việc trên Teams, Slack hoặc Zalo, họp đầu ngày, báo cáo tiến độ, sắp xếp lịch, nhờ vả lịch sự, làm rõ nhiệm vụ và trò chuyện xã giao với đồng nghiệp nước ngoài.'),
      practise: p('a clear request · a 45-second update · a polite follow-up · a short handover.', 'một lời đề nghị rõ ràng · một báo cáo 45 giây · một tin nhắn theo dõi lịch sự · một bản bàn giao ngắn.'),
    },
    {
      name: p('Business & Executive English', 'Tiếng Anh công việc & điều hành'),
      covers: p('Client meetings, presentations, negotiations, proposals, handling tough questions, cross-cultural communication and executive summaries.', 'Họp với khách hàng, thuyết trình, đàm phán, đề xuất, xử lý câu hỏi khó, giao tiếp đa văn hóa và tóm tắt dành cho cấp điều hành.'),
      practise: p('a client update · a 90-second recommendation · an objection · a decision email · a negotiation summary.', 'cập nhật cho khách hàng · đề xuất 90 giây · xử lý phản đối · email xác nhận quyết định · tóm tắt kết quả đàm phán.'),
    },
    {
      name: p('Travel & Real-World English', 'Tiếng Anh du lịch & đời sống thực tế'),
      covers: p('Airports and immigration, hotels, dining, directions, delays and emergencies, networking abroad and social confidence.', 'Sân bay và nhập cảnh, khách sạn, ăn uống, hỏi đường, chuyến bay bị hoãn và tình huống khẩn cấp, kết nối với người mới ở nước ngoài và sự tự tin khi giao tiếp.'),
      practise: p('check-in · booking and changing reservations · explaining a travel problem · a complaint · small talk with new people.', 'làm thủ tục nhận phòng · đặt và đổi chỗ · giải thích sự cố chuyến đi · khiếu nại · trò chuyện với người mới quen.'),
    },
  ],
};

export const PROGRESS: { title: Pair; items: Pair[] } = {
  title: p('See your progress through evidence', 'Theo dõi tiến bộ bằng minh chứng'),
  items: [
    p('Your first attempt and improved version of the same task.', 'Lần thử đầu và phiên bản đã cải thiện của cùng một nhiệm vụ.'),
    p('Short written follow-ups: emails, updates, booking messages, complaints.', 'Các phản hồi viết ngắn: email, báo cáo tiến độ, tin nhắn đặt chỗ, khiếu nại.'),
    p('A simple lesson note on clarity, accuracy, interaction and tone.', 'Ghi chú buổi học đơn giản về độ rõ ràng, độ chính xác, khả năng tương tác và sắc thái.'),
    p("These are lesson observations that show what you can do in real tasks. They are not exam scores, and we don't promise a specific level or result.", 'Đây là quan sát trong buổi học, cho thấy bạn làm được gì trong nhiệm vụ thực tế. Đây không phải điểm thi, và chúng tôi không cam kết một trình độ hay kết quả cụ thể.'),
  ],
};

export const TERMS: { title: Pair; items: Pair[] } = {
  title: p('Booking terms', 'Điều khoản đặt lịch'),
  items: [
    p('Agree your date, time and place with Mr. Jay before you pay. A payment code does not reserve a time.', 'Vui lòng thống nhất ngày, giờ và địa điểm với thầy Jay trước khi thanh toán. Mã thanh toán không giữ chỗ.'),
    p('Fees are per class for the whole booking. For groups, the organiser or company pays the agreed total.', 'Học phí tính theo buổi cho cả lớp. Với nhóm, người tổ chức hoặc công ty thanh toán tổng học phí đã thống nhất.'),
    p('You can move a class with at least 24 hours’ notice. Terms for later changes are confirmed in writing before you pay.', 'Bạn có thể đổi lịch nếu báo trước ít nhất 24 giờ. Điều khoản cho thay đổi muộn hơn được xác nhận bằng văn bản trước khi bạn thanh toán.'),
    p('If the teacher cancels, you choose a replacement class or a refund.', 'Nếu giáo viên hủy buổi học, bạn được chọn học bù hoặc hoàn tiền.'),
    p('If someone in a group is absent, the class fee stays the same.', 'Nếu có thành viên trong nhóm vắng mặt, học phí của buổi học không thay đổi.'),
    p('Travel of up to 20 minutes each way is included. The organiser pays for any room hire.', 'Học phí đã gồm thời gian di chuyển tối đa 20 phút mỗi chiều. Người tổ chức trả phí thuê phòng nếu có.'),
    p('Groups of nine or more: please ask for a separate quote.', 'Nhóm từ chín người trở lên: vui lòng liên hệ để nhận báo giá riêng.'),
  ],
};

export const FAQ: { title: Pair; items: Array<{ q: Pair; a: Pair }> } = {
  title: p('Questions adults often ask', 'Câu hỏi người lớn thường gặp'),
  items: [
    { q: p("I'm a complete beginner. Can I join?", 'Tôi mới bắt đầu hoàn toàn. Tôi có học được không?'), a: p('Yes. Absolute beginners start with a modelled greeting and picture or word prompts, then build everyday phrases step by step.', 'Có. Người mới bắt đầu sẽ được làm mẫu một câu chào hỏi và dùng hình ảnh hoặc từ gợi ý, sau đó xây dựng các mẫu câu hằng ngày từng bước.') },
    { q: p('Which track should I choose?', 'Tôi nên chọn lộ trình nào?'), a: p('Choose the situations you face most: office communication, business with clients, or travel. You can combine tracks.', 'Chọn theo tình huống bạn gặp nhiều nhất: giao tiếp văn phòng, làm việc với khách hàng, hoặc du lịch. Bạn có thể kết hợp các lộ trình.') },
    { q: p('Can I take morning classes?', 'Tôi có thể học buổi sáng không?'), a: p('Morning sessions are available on request, subject to availability. Send two possible times and we confirm before you book.', 'Có thể học buổi sáng theo yêu cầu, tùy lịch trống. Bạn gửi hai khung giờ phù hợp và chúng tôi xác nhận trước khi bạn đặt học.') },
    { q: p('Are classes online or in person?', 'Học online hay trực tiếp?'), a: p('Both. Online, at your location or a quiet café in Hanoi, or at your company office.', 'Cả hai. Online, tại địa điểm của bạn hoặc quán cà phê yên tĩnh ở Hà Nội, hoặc tại văn phòng công ty.') },
    { q: p('Do I need to prepare anything?', 'Tôi cần chuẩn bị gì?'), a: p('Bring one real upcoming situation, with fictionalised details. No confidential documents.', 'Mang theo một tình huống thật sắp tới, với thông tin giả định. Không cần tài liệu mật.') },
    { q: p('How will I see progress?', 'Tôi thấy tiến bộ bằng cách nào?'), a: p("You keep your first and improved attempts and short written follow-ups, plus lesson notes. We don't promise exam scores or a set level.", 'Bạn lưu lần thử đầu và phiên bản đã cải thiện, các phản hồi viết ngắn cùng ghi chú buổi học. Chúng tôi không cam kết điểm thi hay một trình độ nhất định.') },
    { q: p('Can my company book for a team?', 'Công ty có thể đăng ký cho cả nhóm không?'), a: p('Yes. Company coaching and team sessions take place at the office. Reporting is agreed in advance, and individual feedback stays private unless agreed.', 'Có. Buổi kèm riêng và buổi học nhóm cho doanh nghiệp diễn ra tại văn phòng. Việc báo cáo được thống nhất trước; góp ý cá nhân được giữ riêng tư trừ khi có thỏa thuận khác.') },
    { q: p('How do I book and pay?', 'Tôi đặt học và thanh toán thế nào?'), a: p('Message us on Zalo or send the email enquiry. We confirm the format, full fee and time before you decide. Then choose your format on this page and pay with your own QR code.', 'Nhắn Zalo hoặc gửi email liên hệ. Chúng tôi xác nhận hình thức học, tổng học phí và thời gian trước khi bạn quyết định. Sau đó, bạn chọn hình thức học trên trang này và thanh toán bằng mã QR riêng.') },
  ],
};
