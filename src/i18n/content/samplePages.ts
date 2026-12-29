// Full sample page sets for the view-only sample viewer on /products (Jay, 27 Oct 2026: no PDF download, no print).
// Each stem has public/samples/pages/<stem>-pg01.webp … -pgNN.webp: watermarked 1200×1699 page images from factory B
// (Sale Team/sellable-products-pdf/<id>/samples/pages/pages.json). A stem not listed here shows its three card
// thumbnails in the viewer until its page set lands. A test keeps this list and the files in sync.
// The three IELTS bundles (12 Nov 2026) show byte-identical copies of pages from the packs they contain: Writing and Speaking
// Band-Up pages 1, 3 and 5 of each of their 3 packs, Four-Skill Kit pages 1 and 3 of each of its 7 packs, in the order the
// bundle's product text names the packs. No new images.
export const SAMPLE_PAGE_COUNTS: Record<string, number> = {
  'starters-practice-test-1': 7,
  'starters-practice-test-2': 7,
  'starters-practice-test-3': 7,
  'starters-practice-tests-pack': 9,
  'baseline': 8,
  'centre-licence': 19,
  'curriculum-overview': 11,
  'holiday-challenge': 11,
  'ielts-cue-card-bank': 11,
  'ielts-diagnostic-mock': 10,
  'ielts-essay-bank-task2': 10,
  'ielts-four-skill-kit': 14,
  'ielts-listening-profiler': 11,
  'ielts-one-to-one-starter': 8,
  'ielts-reading-ladder': 10,
  'ielts-speaking-band-up': 9,
  'ielts-speaking-ladder': 10,
  'ielts-writing-band-up': 9,
  'ielts-writing-ladder-task2': 9,
  'ielts-writing-task1-method': 9,
  'ielts-writing-teacher-pack': 10,
  'mango-l2': 3,
  'one-to-one': 7,
  // Jurassic Learning Phonics Books 1 and 2 (15 Nov 2026): the 14 pages of each approved free sample PDF.
  'phonics-b1': 14,
  'phonics-b2': 14,
  'parent-pack-l1': 10,
  'parent-pack-l2': 10,
  'parent-pack-l3': 10,
  'pilot-class-kit': 11,
  'printable-pack-l1': 16,
  'reasoning-assessment-kit': 10,
  // Reading & Reasoning, The Wind, the Sun and the Yellow Coat (16 Nov 2026): the 3 pages of its watermarked preview.pdf.
  'rr-l1-wind-sun-yellow-coat': 3,
  'story-club': 8,
  'story-workbooks-l1-v2': 6,
  'story-workbooks-l2-v2': 6,
  'story-workbooks-l3-v2': 6,
  'story-workbooks-l4-v2': 6,
  'story-workbooks-l5-v2': 6,
  'student-workbook-l1-v2': 6,
  'student-workbook-l2-v2': 6,
  'student-workbook-l3-v2': 6,
  'student-workbook-l4-v2': 6,
  'student-workbook-l5-v2': 6,
  'teacher-bundle-v2': 10,
  'teacher-pack-l1-v2': 7,
  'teacher-pack-l2-v2': 7,
  'teacher-pack-l3-v2': 7,
  'teacher-pack-l4-v2': 7,
  'teacher-pack-l5-v2': 7,
  'teacher-training-course': 9,
  // Thinking Expeditions Level 1 (17 Nov 2026): the free Unit 1 sample PDF's cover and its whole ten-page unit (pages 7-16).
  'thinking-expeditions-l1': 11,
  // Thinking Expeditions Level 2 (17 Nov 2026): the free Unit 2 sample PDF's cover and its whole ten-page unit (pages 7-16).
  'thinking-expeditions-l2': 11,
  'thinking-cycle-posters': 8,
  'thinking-cycle-set': 10,
  'word-fossil-flashcards-l1': 7,
  'writing-baseline': 7,
};

export const SAMPLE_PAGE_WIDTH = 1200;
export const SAMPLE_PAGE_HEIGHT = 1699;

// Only the seven approved replacement images need new browser cache keys.
export const SAMPLE_PAGE_REVISIONS: Record<string, string> = {
  'ielts-writing-teacher-pack-pg01.webp': 'a42a1c36e02b',
  'parent-pack-l2-pg01.webp': '7362c1e8f39a',
  'parent-pack-l2-pg02.webp': '41e3262c1034',
  'parent-pack-l2-pg03.webp': '47477d838d3a',
  'parent-pack-l2-pg04.webp': '6b9fb5454b02',
  'parent-pack-l2-pg09.webp': '15624fad864e',
  'parent-pack-l2-pg10.webp': '5a73ce9f1a0a',
  // 11 Nov 2026: Printable Pack v2 (new Lina art; v2.1 credit and licence footer on the picture pages).
  'printable-pack-l1-pg05.webp': 'b122540c3cbc',
  'printable-pack-l1-pg06.webp': 'a80bfa1445f3',
  'printable-pack-l1-pg07.webp': '374bf7dc1542',
  'printable-pack-l1-pg08.webp': 'ff53a89758e1',
  'printable-pack-l1-pg09.webp': '01b47633cd89',
  'printable-pack-l1-pg10.webp': '22f7d8cbf998',
  'printable-pack-l1-pg11.webp': 'dd848e5e97d8',
  'printable-pack-l1-pg13.webp': '5e159a68ed93',
  'printable-pack-l1-pg15.webp': '81c5ccd8467a',
  // 12 Nov 2026: Story Club sample: outdated "Founding price for the first group" line removed (pages 3 and 8).
  'story-club-pg03.webp': '8c7b3abf3b8e',
  'story-club-pg08.webp': '733c240a459d',
};
