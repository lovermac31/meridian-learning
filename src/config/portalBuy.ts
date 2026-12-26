/**
 * Portal Buy Feature Flags & URL Generator
 * ─────────────────────────────────────────────────────────────────────────────
 * Step 11 of the Portal Go-Live Runbook.
 * Per-product flag map that enables direct checkout on https://my.jurassiclearning.com/buy
 * Defaults to false for EVERY product so existing Zalo ordering is untouched.
 */

export const PORTAL_BUY_FLAGS: Record<string, boolean> = {
  'starters-practice-test-1': false,
  'starters-practice-test-2': false,
  'starters-practice-test-3': false,
  'starters-practice-tests-pack': false,
  'story-club': false,
  'baseline': false,
  'one-to-one': false,
  'printable-pack': false,
  'parent-pack-l1': false,
  'parent-pack-l2': false,
  'parent-pack-l3': false,
  'holiday-reading-challenge': false,
  'thinking-expeditions-l1': false,
  'thinking-expeditions-l2': false,
  'teacher-pack-l1': false,
  'teacher-pack-l2': false,
  'teacher-pack-l3': false,
  'teacher-pack-l4': false,
  'teacher-pack-l5': false,
  'teacher-bundle': false,
  'story-workbooks-l1': false,
  'rr-l1-wind-sun-yellow-coat': false,
  'story-workbooks-l2': false,
  'mango-l2': false,
  'story-workbooks-l3': false,
  'story-workbooks-l4': false,
  'story-workbooks-l5': false,
  'student-workbook-l1': false,
  'student-workbook-l2': false,
  'student-workbook-l3': false,
  'student-workbook-l4': false,
  'student-workbook-l5': false,
  'word-fossil-flashcards-l1': false,
  'thinking-cycle-set': false,
  'thinking-cycle-posters': false,
  'reasoning-assessment-kit': false,
  'centre-licence': false,
  'teacher-training-course': false,
  'pilot-class-kit': false,
  'curriculum-overview': false,
  // IELTS migration P6: the 11 IELTS ids (all false) left with their pages; IELTS sells on jurassicielts.com.
  // The portal SKU ielts-speaking-ladder stays in the database untouched.
};

export function isPortalBuyEnabled(productId: string): boolean {
  return Boolean(PORTAL_BUY_FLAGS[productId]);
}

export function setPortalBuyEnabled(productId: string, enabled: boolean): void {
  PORTAL_BUY_FLAGS[productId] = enabled;
}

export function getPortalBuyUrl(productId: string, lang: 'vi' | 'en' | string): string {
  const normalizedLang = lang === 'vi' ? 'vi' : 'en';
  return `https://my.jurassiclearning.com/buy?sku=${encodeURIComponent(productId)}&lang=${normalizedLang}&ref=site`;
}
