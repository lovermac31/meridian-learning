/**
 * Live Speaking Baseline (690.000₫) — the paid entry offer, booked in the AI
 * Speaking app (rewrite-served at /ai-speaking). Its booking page speaks EN and
 * VI; every other language falls back to the English page.
 *
 * Shared by the SPA (home fork, proof strip, testimonials empty state) and the
 * static YL page runtime (src/yl/pageI18n.ts). scripts/prerender-yl-vi.mjs
 * hard-codes the same VI URL because it runs as plain Node without TS.
 */
import { catalogueLang, catalogueOffer, offerHref } from './catalogue';

export const BASELINE_PATH = '/ai-speaking/baseline';

/**
 * IELTS migration P7: the booking page is served at jurassicielts.com/ai-speaking, so the link goes straight there
 * (movedHref reads the vercel.json redirect and keeps the query), in the SPA bundle, the static YL runtime and JSON-LD alike.
 */
/**
 * REVENUE-P1-20261222: straight to the booking section, from the price catalogue (src/data/catalogue.json):
 * EN https://jurassicielts.com/ai-speaking/baseline?for=child#book, VI https://jurassicielts.com/ai-speaking/vi/baseline?for=child#book
 * (/vi/baseline returns 404, so never that).
 */
export function baselineHref(lang: string): string {
  return offerHref(catalogueOffer('baseline-family'), catalogueLang(lang));
}
