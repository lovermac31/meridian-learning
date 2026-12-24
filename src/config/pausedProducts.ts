/**
 * Products that are not for sale. Jay, 24 Dec 2026 ("Hide them": no sale without proven delivery): every product whose buyer
 * should receive files stays paused until that delivery has been proven. The page, price and sample stay; the page shows no buy,
 * VietQR, PayPal or Zalo order button, and the server makes no payment code.
 *
 * To put a product back on sale: prove its delivery, remove its line here, and add it to PROVEN_DELIVERY_IDS.
 * Pure data: api/sample-pack.ts imports it too.
 */
export const PAUSED_PRODUCT_IDS: readonly string[] = [
  'printable-pack',
  'parent-pack-l1',
  'parent-pack-l2',
  'parent-pack-l3',
  'holiday-reading-challenge',
  'thinking-expeditions-l1',
  'thinking-expeditions-l2',
  'phonics-b1',
  'phonics-b2',
  'story-workbooks-l1',
  'story-workbooks-l2',
  'mango-l2',
  'story-workbooks-l3',
  'story-workbooks-l4',
  'story-workbooks-l5',
  'starters-practice-test-1',
  'starters-practice-test-2',
  'starters-practice-test-3',
  'starters-practice-tests-pack',
  'teacher-pack-l1',
  'teacher-pack-l2',
  'teacher-pack-l3',
  'teacher-pack-l4',
  'teacher-pack-l5',
  'teacher-bundle',
  'student-workbook-l1',
  'student-workbook-l2',
  'student-workbook-l3',
  'student-workbook-l4',
  'student-workbook-l5',
  'word-fossil-flashcards-l1',
  'thinking-cycle-set',
  'thinking-cycle-posters',
  'reasoning-assessment-kit',
  'centre-licence',
  'teacher-training-course',
  'pilot-class-kit',
  'curriculum-overview',
  'ielts-speaking-ladder',
  'ielts-one-to-one-starter',
  'ielts-cue-card-bank',
  'ielts-writing-ladder-task2',
  'ielts-writing-task1-method',
  'ielts-essay-bank-task2',
  'ielts-writing-teacher-pack',
  'ielts-reading-ladder',
  'ielts-listening-profiler',
  'ielts-diagnostic-mock',
  'ielts-writing-band-up',
  'ielts-speaking-band-up',
  'ielts-four-skill-kit',
];

/** File products a paying buyer is proven to receive: the automatic emailed download (api/_lib/digitalDelivery.ts). */
export const PROVEN_DELIVERY_IDS: readonly string[] = ['rr-l1-wind-sun-yellow-coat'];
