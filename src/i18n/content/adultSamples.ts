// One speaking-first sample per section of the adult programme.
// Used twice: scripts/build-adult-samples.mjs draws the watermarked page images, and the page shows the same words as the text version.
// Fictional people and data only. Images are view-only: no PDF, no download.

export type AdultSample = {
  id: string;
  section: [string, string];
  title: [string, string];
  alt: [string, string];
  level: string;
  task: string;
  blocks: { heading: string; lines: string[] }[];
};

export const adultSamples: AdultSample[] = [
  {
    id: 'guide',
    section: ['Curriculum and Guides', 'Chương trình và hướng dẫn'],
    title: ['How you learn to speak', 'Cách bạn luyện nói'],
    alt: ['Sample page: programme map, a speaking lesson and how speaking is scored', 'Trang mẫu: sơ đồ chương trình, một buổi luyện nói và cách chấm phần nói'],
    level: 'A1–C2',
    task: 'Speak first. Get one clear correction. Speak again after something changes.',
    blocks: [
      { heading: '64 lessons in three tracks', lines: ['Office and everyday workplace: 21', 'Business and executive: 22', 'Travel and real world: 21'] },
      { heading: 'One 60-minute lesson', lines: ['First attempt: you speak before any help', 'Model and rehearse: hear a strong version, then practise', 'Change and retry: one detail changes and you answer again', 'Save evidence: keep your best version and one correction'] },
      { heading: 'Speaking is scored 0 to 3', lines: ['0: not yet', '1: with substantial help', '2: mostly on your own', '3: on your own, even after a change'] },
      { heading: 'What we listen for', lines: ['Clarity', 'Factual accuracy', 'Interaction', 'Tone'] },
    ],
  },
  {
    id: 'office',
    section: ['Office and Everyday Workplace', 'Văn phòng và công việc hằng ngày'],
    title: ['Give a 45-second update', 'Báo cáo nhanh trong 45 giây'],
    alt: ['Sample page: a 45-second team update speaking task', 'Trang mẫu: bài nói báo cáo công việc trong 45 giây'],
    level: 'B1',
    task: 'Tell your team one thing you finished, one thing you are doing now, and what is blocking you. Take about 45 seconds.',
    blocks: [
      { heading: 'Useful phrases', lines: ['Yesterday I finished …', 'Today I’m working on …', 'I’m waiting for …', 'Could someone help me with …?', 'I expect to finish by …'] },
      { heading: 'Hear how it sounds', lines: ['Lead: Any blockers?', 'Joon: Yes. I’m waiting for the approved logo from design.', 'Lead: Rafa is on leave until next week.', 'Joon: In that case, could someone help me get the file?', 'Ana: I can. I’ll send it by eleven.', 'Joon: Thanks. Then I expect to finish the email by three.'] },
      { heading: 'Now it changes', lines: ['The person who could help is away. Make a new request and give your next step.'] },
    ],
  },
  {
    id: 'business',
    section: ['Business and Executive', 'Kinh doanh và quản lý'],
    title: ['Recommend one of two options', 'Đề xuất một trong hai phương án'],
    alt: ['Sample page: a buyer phone call speaking task', 'Trang mẫu: bài nói gọi điện cho khách hàng'],
    level: 'B2',
    task: 'A buyer wants 20 lamps tomorrow. Only 12 are ready. Call, explain two options and recommend one.',
    blocks: [
      { heading: 'Useful phrases', lines: ['Before I suggest anything, what’s most urgent for you?', 'There are two ways we could handle this.', 'Alternatively, we can ship all 20 together.', 'The trade-off is an extra delivery charge.', 'On balance, I’d recommend the split delivery.'] },
      { heading: 'Hear how it sounds', lines: ['Nam: 12 of your 20 units are ready. What’s most urgent for you?', 'Ms. Doyle: The showroom opens tomorrow. I need at least 10.', 'Nam: You can have 12 tomorrow and 8 in three working days.', 'Ms. Doyle: Can you waive the second delivery charge?', 'Nam: I can’t promise that. I’ll ask today and confirm by three o’clock.'] },
      { heading: 'Now it changes', lines: ['The last 8 units may take five working days, not three. Weigh the options again and name the new risk.'] },
    ],
  },
  {
    id: 'travel',
    section: ['Travel and Real World', 'Du lịch và đời sống'],
    title: ['Answer at immigration', 'Trả lời tại cửa nhập cảnh'],
    alt: ['Sample page: an immigration desk speaking task', 'Trang mẫu: bài nói tại quầy nhập cảnh'],
    level: 'A2',
    task: 'An officer asks why you are visiting, how long you are staying and where. Answer in short, complete sentences.',
    blocks: [
      { heading: 'Useful phrases', lines: ['I’m here on holiday.', 'I’m staying for eight days.', 'I’m staying at the Harbour Inn.', 'Here is my return ticket.', 'Could you repeat the question, please?'] },
      { heading: 'Hear how it sounds', lines: ['Officer: What is the purpose of your visit?', 'Thu: I’m here on holiday.', 'Officer: How long are you staying?', 'Thu: I’m staying for eight days.', 'Officer: When are you leaving?', 'Thu: I’m leaving on the tenth of March.'] },
      { heading: 'Now it changes', lines: ['Your flight home moves to 12 March, and the officer asks who you are travelling with. Answer again.'] },
    ],
  },
];
