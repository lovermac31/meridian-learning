import { createHash } from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { logId, sampleLeadNotes, writeNotionSampleLead, type SampleLead } from './_lib/notionCrmWriter.js';
import { checkRateLimit, createThrottleLogContext, getClientHash, logRateLimited } from './_lib/requestSecurity.js';
import { logEvent } from './_lib/observability.js';
import { createStoryClubReservation, hasStoryClubReservation } from './_lib/supabaseWriter.js';
import { applyCors, handlePreflight } from './_lib/corsSecurity.js';
import { STORY_CLUB_ENROLMENT_OPEN, STORY_CLUB_WAITING, storyClubPriceAt } from '../src/config/storyClubOffer.js';
import { HOLIDAY_SETS, holidaySetClosedAt } from '../src/config/holidaySets.js';
import { BUSINESS_FORMATS } from '../src/config/businessEnglish.js';
import { isAutomatedRequest } from './_lib/automation.js';
import { deliverReceipt, digitalDeliveryOn, digitalProduct, registerDigitalOrder, alertEmailChange, setDigitalOrderContact } from './_lib/digitalDelivery.js';

// Reserved memo prefixes of the Starters Practice Tests (27 Nov 2026): manual order path only (Zalo, then VietQR sent by Jay, or PayPal),
// so these are deliberately excluded from PRODUCT_MAP and paidOffer: the site mints no payment code and no QR for them.
export const DRAFT_STARTERS_PRODUCTS = {
  'starters-practice-test-1': { prefix: 'PR1G', amount: 99000 },
  'starters-practice-test-2': { prefix: 'PR1H', amount: 99000 },
  'starters-practice-test-3': { prefix: 'PR1J', amount: 99000 },
  'starters-practice-tests-pack': { prefix: 'PR1K', amount: 249000 },
} as const;

// Server-safe product map. Do not import src/config/payment.ts here — it uses import.meta.env (Vite) and crashes the serverless function.
const PRODUCT_MAP: Record<string, { prefix: string; amount: number }> = {
  'story-club': { prefix: 'SC', amount: 590000 },
  'baseline': { prefix: 'BL', amount: 690000 },
  'one-to-one': { prefix: '1T', amount: 5600000 },
  'printable-pack': { prefix: 'PR03', amount: 149000 },
  'parent-pack-l1': { prefix: 'PR04', amount: 249000 },
  'parent-pack-l2': { prefix: 'PR05', amount: 249000 },
  'parent-pack-l3': { prefix: 'PR06', amount: 249000 },
  'holiday-reading-challenge': { prefix: 'PR07', amount: 149000 },
  'teacher-pack-l1': { prefix: 'PR08', amount: 690000 },
  'teacher-pack-l2': { prefix: 'PR09', amount: 690000 },
  'teacher-pack-l3': { prefix: 'PR0A', amount: 690000 },
  'teacher-pack-l4': { prefix: 'PR0B', amount: 690000 },
  'teacher-pack-l5': { prefix: 'PR0C', amount: 690000 },
  'teacher-bundle': { prefix: 'PR0D', amount: 2900000 },
  'student-workbook-l1': { prefix: 'PR0E', amount: 190000 },
  'student-workbook-l2': { prefix: 'PR0F', amount: 190000 },
  'student-workbook-l3': { prefix: 'PR0G', amount: 190000 },
  'student-workbook-l4': { prefix: 'PR0H', amount: 190000 },
  'student-workbook-l5': { prefix: 'PR0I', amount: 190000 },
  'word-fossil-flashcards-l1': { prefix: 'PR0J', amount: 190000 },
  'thinking-cycle-set': { prefix: 'PR0K', amount: 490000 },
  'thinking-cycle-posters': { prefix: 'PR0L', amount: 149000 },
  'reasoning-assessment-kit': { prefix: 'PR0M', amount: 390000 },
  'centre-licence': { prefix: 'PR0N', amount: 4900000 },
  'teacher-training-course': { prefix: 'PR0O', amount: 1490000 },
  'pilot-class-kit': { prefix: 'PR0P', amount: 690000 },
  'curriculum-overview': { prefix: 'PR0Q', amount: 290000 },
  'story-workbooks-l1': { prefix: 'PR0Z', amount: 290000 },
  'story-workbooks-l2': { prefix: 'PR10', amount: 290000 },
  'story-workbooks-l3': { prefix: 'PR11', amount: 290000 },
  'story-workbooks-l4': { prefix: 'PR12', amount: 290000 },
  'story-workbooks-l5': { prefix: 'PR13', amount: 290000 },
  'ielts-speaking-ladder': { prefix: 'PR0R', amount: 299000 },
  'ielts-one-to-one-starter': { prefix: 'PR0S', amount: 149000 },
  'ielts-cue-card-bank': { prefix: 'PR0T', amount: 199000 },
  'writing-baseline': { prefix: 'PR0U', amount: 79000 },
  'ielts-writing-ladder-task2': { prefix: 'PR0V', amount: 299000 },
  'ielts-writing-task1-method': { prefix: 'PR0W', amount: 199000 },
  'ielts-essay-bank-task2': { prefix: 'PR0X', amount: 199000 },
  'ielts-writing-teacher-pack': { prefix: 'PR0Y', amount: 690000 },
  'ielts-reading-ladder': { prefix: 'PR14', amount: 250000 },
  'ielts-listening-profiler': { prefix: 'PR15', amount: 299000 },
  // Price-ladder bundles (5 Nov 2026): keep in step with the PRODUCTS prices (scripts/probe-price-consistency.mts checks it).
  'ielts-writing-band-up': { prefix: 'PR16', amount: 499000 },
  'ielts-speaking-band-up': { prefix: 'PR17', amount: 449000 },
  'ielts-four-skill-kit': { prefix: 'PR18', amount: 999000 },
  'ielts-diagnostic-mock': { prefix: 'PR19', amount: 199000 },
  // Mango pilot single workbook (11 Nov 2026).
  'mango-l2': { prefix: 'PR1A', amount: 49000 },
  // Reading & Reasoning single story (16 Nov 2026).
  'rr-l1-wind-sun-yellow-coat': { prefix: 'PR1B', amount: 49000 },
  // Thinking Expeditions Level 1 (17 Nov 2026).
  'thinking-expeditions-l1': { prefix: 'PR1C', amount: 190000 },
  // Thinking Expeditions Level 2 (17 Nov 2026).
  'thinking-expeditions-l2': { prefix: 'PR1D', amount: 190000 },
  // Unlisted 30-minute Live Speaking Check (mirrors LIVE_CHECK_OFFER in src/config/payment.ts).
  'live-speaking-check': { prefix: 'LC', amount: 250000 },
  // Unlisted IELTS Mock Tests Full Report pass (mirrors MOCK_REPORT_OFFER in src/config/payment.ts; 237.000₫, Jay 28 Nov 2026).
  'ielts-mock-report': { prefix: 'PR1L', amount: 237000 },
  // Holiday sets (28 Nov to 6 Dec 2026, Jay 25 Nov 2026): the sale price. src/config/holidaySets.ts is pure and import-safe here;
  // holidaySetClosedAt() below refuses a payment code or an order outside the window, so the price cannot outlive it.
  ...Object.fromEntries(HOLIDAY_SETS.map((set) => [set.id, { prefix: set.prefix, amount: set.saleVnd }])),
  ...Object.fromEntries(BUSINESS_FORMATS.map((format) => [format.id, { prefix: format.prefix, amount: format.amountVnd }])),
};

// Paused for sale (audit fix 4, 11 Nov 2026): no new payment code or order. Mirrors `paused: true` in products.ts (a test checks).
// Empty since 13 Nov 2026: the Level 2-5 Teacher Packs, Student Workbooks and the Teacher Bundle were rewritten onto original
// Jurassic Learning stories and are on sale again (task WW-20261113-07). The mechanism stays for the next pause.
export const PAUSED_PRODUCTS = new Set<string>();

// Audit fix 6 (11 Nov 2026): payment codes are made only when a buyer presses "Get my payment code", and that click has
// its own rate-limit key with a higher ceiling, because Vietnamese mobile carriers put many buyers behind one IP. The
// free-sample and contact forms keep the strict 5-per-10-minutes key.
// Story Club alone writes a durable reservation row for each code (public.story_club_reservations), and a class holds at most
// six children, so its code click gets a tighter ceiling than the other products (bot guard, 1 Dec 2026): 6 codes per IP per 10 minutes.
export const RATE_LIMITS = {
  form: { key: 'sample-pack', windowMs: 10 * 60 * 1000, max: 5 },
  preparePayment: { key: 'prepare-payment', windowMs: 10 * 60 * 1000, max: 30 },
  prepareStoryClub: { key: 'prepare-payment-story-club', windowMs: 10 * 60 * 1000, max: 6 },
} as const;
export const rateLimitFor = (body: unknown) => {
  if (!body || typeof body !== 'object' || (body as { intent?: unknown }).intent !== 'prepare_payment') return RATE_LIMITS.form;
  return (body as { product?: unknown }).product === 'story-club' ? RATE_LIMITS.prepareStoryClub : RATE_LIMITS.preparePayment;
};

function paidOffer(id: string) {
  const entry = PRODUCT_MAP[id];
  return entry ? { id, prefix: entry.prefix, amount: entry.amount } : undefined;
}

const MIN_SUBMISSION_DELAY_MS = 30_000;
const MIN_RESERVE_SUBMISSION_DELAY_MS = 1_500;
// A person reads the Story Club summary before pressing "Get my payment code"; a script that posts or clicks at once does not.
const MIN_STORY_CLUB_CODE_DELAY_MS = 3_000;
const MAX_SUBMISSION_AGE_MS = 1000 * 60 * 60 * 8;
const RESEND_TIMEOUT_MS = 8_000;
const NOTION_TIMEOUT_MS = 4_000;

type Input = {
  name: string; phone: string; email: string; location: string; childAge: string; teacher: boolean; consent: boolean;
  locale: string; placement: string; source: string; website: string; startedAt: string;
  product?: string; submissionKey?: string; intent?: string; utm_source?: string; utm_content?: string; utm_medium?: string; utm_campaign?: string; utm_term?: string; group?: string;
};

const str = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Vietnam mobile: 0xxxxxxxxx or +84xxxxxxxxx. No libphonenumber-js (crashes the serverless function). */
function normalizeVietnamesePhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s().-]/g, '');
  if (/^0[0-9]{9}$/.test(cleaned)) return `+84${cleaned.slice(1)}`;
  if (/^84[0-9]{9}$/.test(cleaned)) return `+${cleaned}`;
  if (/^\+84[0-9]{9}$/.test(cleaned)) return cleaned;
  return null;
}

function looksLikePhone(value: string): boolean {
  return normalizeVietnamesePhone(value) !== null;
}

function looksLikeEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

const ERRORS = {
  en: {
    contact: 'Enter a Zalo number or an email.',
    phone: 'Enter a valid phone number for the selected country.',
    email: 'Enter a valid email address.',
    consent: 'Tick the box so we can send the sample.',
    failed: 'That didn’t send. Please try again.',
    offer_closed: 'This holiday offer is not open. If you already paid before it ended, message Mr. Jay on Zalo with your payment code.',
  },
  vi: {
    contact: 'Vui lòng nhập số Zalo hoặc email.',
    phone: 'Vui lòng nhập số điện thoại hợp lệ.',
    email: 'Vui lòng nhập địa chỉ email hợp lệ.',
    consent: 'Vui lòng đánh dấu ô đồng ý.',
    failed: 'Chưa gửi được. Vui lòng thử lại.',
    offer_closed: 'Ưu đãi kỳ nghỉ hiện không mở. Nếu bạn đã thanh toán trước khi kết thúc, vui lòng nhắn thầy Jay qua Zalo kèm mã thanh toán.',
  },
} as const;

export function coerceSampleInput(body: unknown): Input {
  const r = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  return {
    name: str(r.name, 120),
    phone: str(r.phone, 32),
    email: str(r.email, 254),
    location: str(r.location, 2),
    childAge: str(r.childAge, 2),
    teacher: r.teacher === true,
    consent: r.consent === true,
    locale: str(r.locale, 2),
    placement: str(r.placement, 16),
    source: str(r.source, 64),
    website: typeof r.website === 'string' ? r.website : '',
    startedAt: str(r.startedAt, 40),
    product: str(r.product, 32),
    intent: str(r.intent, 24),
    submissionKey: str(r.submissionKey, 36),
    utm_source: str(r.utm_source, 64),
    utm_content: str(r.utm_content, 64),
    group: str(r.group, 32),
    utm_medium: str(r.utm_medium, 64),
    utm_campaign: str(r.utm_campaign, 64),
    utm_term: str(r.utm_term, 64),
  };
}

function isSpam(startedAt: string, website: string, product: string, intent?: string) {
  if (intent === 'prepare_payment') {
    return website.trim().length > 0;
  }
  if (website.trim().length > 0 || !startedAt) return true;
  const started = new Date(startedAt).getTime();
  if (Number.isNaN(started)) return true;
  const elapsed = Date.now() - started;
  return elapsed < (product ? MIN_RESERVE_SUBMISSION_DELAY_MS : MIN_SUBMISSION_DELAY_MS) || elapsed > MAX_SUBMISSION_AGE_MS;
}

/**
 * Bot guard for the Story Club payment-code click only (1 Dec 2026). Returns why the request is refused, or null for a person.
 * - 'automated_client': no User-Agent, a headless browser, crawler or HTTP library, or the repo's own test header (api/_lib/automation.ts).
 * - 'submission_timing': no page-load time, or the click came under 3 seconds after the page loaded.
 * `startedAt` is the page-load time the browser sends. A phone whose clock runs ahead gives a negative age and is let through,
 * so a wrong clock never blocks a parent; the check only stops scripts that post or click immediately. Rows already stored are never touched.
 */
export function storyClubCodeRefusal(
  input: Pick<Input, 'intent' | 'product' | 'startedAt'>,
  headers: Parameters<typeof isAutomatedRequest>[0],
  method: string | undefined,
  nowMs = Date.now(),
): 'automated_client' | 'submission_timing' | null {
  if (input.intent !== 'prepare_payment' || input.product !== 'story-club') return null;
  if (isAutomatedRequest(headers, method)) return 'automated_client';
  const started = new Date(input.startedAt).getTime();
  if (!input.startedAt || Number.isNaN(started)) return 'submission_timing';
  const elapsed = nowMs - started;
  return elapsed >= 0 && elapsed < MIN_STORY_CLUB_CODE_DELAY_MS ? 'submission_timing' : null;
}

export function toSampleLead(input: Input, now = new Date()): SampleLead | { error: 'contact' | 'phone' | 'email' | 'consent' | 'name' | 'age' | 'group' | 'product' | 'submission' | 'offer_closed' } {
  if (input.product && (!paidOffer(input.product) || PAUSED_PRODUCTS.has(input.product))) return { error: 'product' };
  // A holiday set is sold only inside its dated window (src/config/holidaySets.ts); outside it no order is taken.
  if (holidaySetClosedAt(input.product, now)) return { error: 'offer_closed' };
  if (input.product) {
    if (!looksLikePhone(input.phone)) return { error: 'phone' };
    if (!input.name.trim()) return { error: 'name' };
    if (!looksLikeEmail(input.email)) return { error: 'email' };
    if (!/^[A-Z]{2}$/.test(input.location)) return { error: 'contact' };
    const age = Number(input.childAge);
    if (input.childAge && (!Number.isInteger(age) || age < 5 || age > 8)) return { error: 'age' };
    if (input.group && !/^(sat-0900|flexible)$/.test(input.group)) return { error: 'group' };
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.submissionKey ?? '')) return { error: 'submission' };
  }
  const hasPhone = input.phone.trim().length > 0;
  const hasEmail = input.email.trim().length > 0;
  if (!hasPhone && !hasEmail) return { error: 'contact' };
  if (hasPhone && !looksLikePhone(input.phone)) return { error: 'phone' };
  if (hasEmail && !looksLikeEmail(input.email)) return { error: 'email' };
  if (!input.consent) return { error: 'consent' };
  const phone = hasPhone ? normalizeVietnamesePhone(input.phone) : null;
  return {
    submissionId: input.product
      ? `JE-${paidOffer(input.product)!.prefix}-${input.submissionKey!.toLowerCase()}`
      : `JE-SP-${now.getTime().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    submittedAt: now.toISOString(),
    name: input.name,
    ...(input.email.trim() ? { email: input.email.trim().toLowerCase() } : {}),
    ...(phone ? { zalo: phone } : {}),
    teacher: input.teacher,
    ...(/^\d{1,2}$/.test(input.childAge) ? { childAge: input.childAge } : {}),
    locale: input.locale === 'vi' ? 'vi' : 'en',
    placement: input.placement === 'products' ? 'products' : 'home',
    ...(/^[a-z0-9_-]+$/i.test(input.source) ? { source: input.source } : {}),
    ...(input.product ? {
      product: input.product,
      location: input.location,
      ...(input.group ? { group: input.group as 'sat-0900' | 'flexible' } : {}),
      ...( /^[a-z0-9 _.-]+$/i.test(input.utm_medium ?? '') ? { utmMedium: input.utm_medium } : {}),
      ...( /^[a-z0-9 _.-]+$/i.test(input.utm_campaign ?? '') ? { utmCampaign: input.utm_campaign } : {}),
      ...( /^[a-z0-9 _.-]+$/i.test(input.utm_term ?? '') ? { utmTerm: input.utm_term } : {}),
      ...( /^[a-z0-9_-]+$/i.test(input.utm_source ?? '') ? { utmSource: input.utm_source } : {}),
      ...( /^[a-z0-9_-]+$/i.test(input.utm_content ?? '') ? { utmContent: input.utm_content } : {}),
    } : {}),
  };
}

async function safeNotion(lead: SampleLead) {
  return Promise.race([
    writeNotionSampleLead(lead),
    new Promise<{ ok: false; reason: string }>((resolve) => setTimeout(() => resolve({ ok: false, reason: 'timeout' }), NOTION_TIMEOUT_MS)),
  ]).catch(() => ({ ok: false as const, reason: 'threw' }));
}

async function sendEmail(lead: SampleLead): Promise<'sent' | 'skipped' | 'failed'> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.GET_STARTED_NOTIFY_EMAIL?.trim();
  const from = process.env.GET_STARTED_FROM_EMAIL?.trim() || 'onboarding@resend.dev';
  if (!apiKey || !to) return 'skipped';
  const who = lead.teacher ? 'Teacher' : 'Parent';
  const isReserve = !!lead.product;
  const contact = lead.email ? `Email: ${lead.email}` : `Zalo: ${lead.zalo}`;
  const text = [
    `${isReserve ? `${lead.product} reserve request` : 'Free sample pack request'} (${who})`,
    '',
    `Name: ${lead.name || '(not given)'}`,
    contact,
    lead.childAge ? `Child's age: ${lead.childAge}` : null,
    `Reference: ${lead.submissionId}`,
    sampleLeadNotes(lead),
    '',
    isReserve ? 'The reserve thank-you screen showed the payment amount, transfer memo and available QR or Zalo fallback.' : 'The thank-you screen showed the view-only samples and "Book Story Club on Zalo". Send the pack and follow up within 24 hours.',
  ].filter((line) => line !== null).join('\n');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: controller.signal,
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        ...(lead.email ? { reply_to: lead.email } : {}),
        subject: `${isReserve ? `${lead.product} reserve` : 'Free sample pack'} — ${who} — ${lead.email ? 'email' : 'Zalo'} (${lead.placement})`,
        text,
      }),
    });
    return res.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  } finally {
    clearTimeout(timer);
  }
}

// The AI Speaking app's SePay dispatcher reads BL+hex and JE(AI|BL|WR|LD|PD) as its own code families, and a family match that
// runs past a JE code can win, so "BL" or "JE" anywhere in the code could send a JE payment the wrong way (P5c, 15 Nov 2026;
// review MEDIUM 1). A draw is rejected when the prefix's last character plus the suffix contains "BL" or "JE" (e.g. LC-W1A7BL,
// PR03-ABCDBL, PR0B-L3F2A1), or when the suffix ends in "B" or "J" (bank text after the memo could complete BL/JE).
// LC only: bank text often puts the receiving bank "MB" right before the memo ("CK MB LC-ABC123"), and with dashes and spaces
// stripped "MBLC…" reads as "BL" + "C" + the suffix, a Baseline code when the next five characters are hex. Such a suffix is
// redrawn too (about 1.8% of LC draws).
export function isMisroutableMemo(prefix: string, suffix: string): boolean {
  return /BL|JE/.test(prefix.slice(-1) + suffix) || /[BJ]$/.test(suffix) || (prefix === 'LC' && /^[0-9A-F]{5}/.test(suffix));
}
const memoSuffix = (seed: string) =>
  (createHash('sha256').update(seed).digest().readUIntBE(0, 6) % 36 ** 6).toString(36).toUpperCase().padStart(6, '0');

/**
 * The order's memo, stable for one submission (the prepare step and the contact form must agree). A reserved suffix is redrawn
 * deterministically (`:1`, `:2`, …), so a clean suffix is unchanged from before and a redrawn one is still stable on retry.
 */
export function createPaidMemo(product: string, submissionId: string): string {
  const offer = paidOffer(product);
  if (!offer || !submissionId) throw new Error('Invalid reservation');
  for (let draw = 0; draw < 64; draw += 1) {
    const suffix = memoSuffix(draw === 0 ? `${product}:${submissionId}` : `${product}:${submissionId}:${draw}`);
    if (!isMisroutableMemo(offer.prefix, suffix)) return `${offer.prefix}-${suffix}`;
  }
  // At most about 8% of draws are rejected, so 64 rejections in a row is below 1e-70; fail closed rather than issue a misroutable code.
  throw new Error('Could not draw a payment memo');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  applyCors(req, res);

  const rateLimit = await checkRateLimit(req, { ...rateLimitFor(req.body), failMode: 'closed' });
  if (!rateLimit.allowed) {
    console.warn('[sample-pack] request throttled', createThrottleLogContext(req, '/api/sample-pack', rateLimit.retryAfterSeconds));
    logRateLimited(req, '/api/sample-pack', rateLimit);
    res.setHeader('Retry-After', String(rateLimit.retryAfterSeconds));
    return res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes and try again.' });
  }

  const input = coerceSampleInput(req.body);
  if (isSpam(input.startedAt, input.website, input.product, input.intent)) {
    logEvent({ event: 'spam_rejected', route: '/api/sample-pack', status: 400, clientHash: getClientHash(req), reason: input.website.trim() ? 'honeypot_filled' : 'submission_timing' });
    return res.status(400).json({ ok: false, error: 'Submission could not be accepted.' });
  }

  // No new Story Club payment code until dates are set (storyClubOffer.ts). Checked before anything is stored.
  if (input.intent === 'prepare_payment' && input.product === 'story-club' && !STORY_CLUB_ENROLMENT_OPEN) {
    logEvent({ event: 'validation_failed', route: '/api/sample-pack', status: 400, clientHash: getClientHash(req), errorFields: ['offer_closed'], errorFieldCount: 1 });
    return res.status(400).json({ ok: false, error: 'offer_closed' });
  }

  const codeRefusal = storyClubCodeRefusal(input, req.headers, req.method);
  if (codeRefusal) {
    logEvent({ event: 'spam_rejected', route: '/api/sample-pack', status: 400, clientHash: getClientHash(req), reason: codeRefusal });
    return res.status(400).json({ ok: false, error: 'Submission could not be accepted.' });
  }

  if (input.intent === 'prepare_payment') {
    const offer = PAUSED_PRODUCTS.has(input.product ?? '') ? undefined : paidOffer(input.product ?? '');
    if (!offer || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.submissionKey ?? '')) {
      return res.status(400).json({ ok: false, error: 'invalid_order' });
    }
    // A holiday set outside its window gets no payment code and no Notion lead: the server clock decides, never the page.
    if (holidaySetClosedAt(input.product, new Date())) {
      logEvent({ event: 'validation_failed', route: '/api/sample-pack', status: 400, clientHash: getClientHash(req), errorFields: ['offer_closed'], errorFieldCount: 1 });
      return res.status(400).json({ ok: false, error: 'offer_closed' });
    }
    // Files sent by email: no payment code without an address to send them to, so nobody can pay and be unreachable.
    const buyerEmail = digitalProduct(input.product!) ? input.email.trim().toLowerCase() : undefined;
    if (buyerEmail !== undefined && (!looksLikeEmail(buyerEmail) || !input.consent)) {
      const field = looksLikeEmail(buyerEmail) ? 'consent' : 'email';
      logEvent({ event: 'validation_failed', route: '/api/sample-pack', status: 400, clientHash: getClientHash(req), errorFields: [field], errorFieldCount: 1 });
      return res.status(400).json({ ok: false, error: field, message: ERRORS[input.locale === 'vi' ? 'vi' : 'en'][field] });
    }
    const submissionId = `JE-${offer.prefix}-${input.submissionKey!.toLowerCase()}`;
    let memo: string;
    if (input.product === 'story-club') {
      const reservation = await createStoryClubReservation(submissionId, 'flexible');
      if (!reservation.ok) {
        logEvent({ event: 'story_club_reservation_failed', route: '/api/sample-pack', status: 503, reason: reservation.reason });
        return res.status(503).json({ ok: false, error: 'reserve_temporarily_unavailable' });
      }
      memo = reservation.memo;
    } else {
      memo = createPaidMemo(input.product!, submissionId);
    }

    // Story Club: the amount for the QR is the dated launch-offer price at this moment (src/config/storyClubOffer.ts).
    const amount = input.product === 'story-club' ? storyClubPriceAt(new Date()).priceVnd : offer.amount;
    // Store the memo immediately so the order is trackable even if the buyer never fills the contact form.
    const lead: SampleLead = {
      submissionId,
      submittedAt: new Date().toISOString(),
      name: `(QR prepared) ${input.product}`,
      teacher: false,
      locale: input.locale === 'vi' ? 'vi' : 'en',
      placement: 'products',
      product: input.product,
      paymentMemo: memo,
      paymentAmount: amount,
      source: 'prepare_payment',
      ...(buyerEmail ? { email: buyerEmail } : {}),
    };
    // The order, this browser's key and the email are saved before the code is shown. If they are not, no code is given.
    if (buyerEmail && digitalDeliveryOn(input.product!)) {
      const order = await registerDigitalOrder(memo, input.product!, submissionId, buyerEmail);
      if (order !== 'bound') {
        logEvent({ event: 'validation_failed', route: '/api/sample-pack', status: order === 'refused' ? 409 : 503, clientHash: getClientHash(req), errorFields: [`digital_order_${order}`], errorFieldCount: 1 });
        return order === 'refused' ? res.status(409).json({ ok: false, error: 'code_taken' }) : res.status(503).json({ ok: false, error: 'order_temporarily_unavailable' });
      }
    }
    // Wait for the save (NOTION_TIMEOUT_MS at most): work left running after the response can be stopped by the host.
    // A failed save never costs the customer the payment code; it is logged with the order reference only.
    const saved = await safeNotion(lead);
    if (!saved.ok) {
      logEvent({ event: 'notion_write_failed', route: '/api/sample-pack', reason: `payment_lead_${saved.reason}`, submissionId: logId(submissionId) });
    }

    return res.status(200).json({ ok: true, submissionId, memo, amount });
  }

  const lead = toSampleLead(input);
  if ('error' in lead) {
    logEvent({ event: 'validation_failed', route: '/api/sample-pack', status: 400, clientHash: getClientHash(req), errorFields: [lead.error], errorFieldCount: 1 });
    const locale = input.locale === 'vi' ? 'vi' : 'en';
    const message = ERRORS[locale][lead.error as keyof typeof ERRORS.en] || 'Please check your details.';
    return res.status(400).json({ ok: false, error: lead.error, message });
  }

  let storyClubMemo: string | undefined;
  // While enrolment is closed only a parent who already holds a code may send contact details. Looked up before the
  // reservation call, so a refused request creates no row and sending it again is refused again.
  if (lead.product === 'story-club' && !STORY_CLUB_ENROLMENT_OPEN) {
    const held = await hasStoryClubReservation(lead.submissionId);
    if (held.ok === false) {
      logEvent({ event: 'story_club_reservation_failed', route: '/api/sample-pack', status: 503, reason: held.reason });
      return res.status(503).json({ ok: false, error: 'reserve_temporarily_unavailable' });
    }
    if (!held.exists) {
      logEvent({ event: 'validation_failed', route: '/api/sample-pack', status: 400, clientHash: getClientHash(req), errorFields: ['offer_closed'], errorFieldCount: 1 });
      return res.status(400).json({ ok: false, error: 'offer_closed', message: STORY_CLUB_WAITING[lead.locale].line });
    }
  }
  if (lead.product === 'story-club') {
    const reservation = await createStoryClubReservation(lead.submissionId, lead.group || 'flexible');
    if (!reservation.ok) {
      logEvent({ event: 'story_club_reservation_failed', route: '/api/sample-pack', status: 503, reason: reservation.reason });
      return res.status(503).json({ ok: false, error: 'reserve_temporarily_unavailable' });
    }
    storyClubMemo = reservation.memo;
  }

  if (lead.product) {
    const offer = paidOffer(lead.product)!;
    storyClubMemo ??= createPaidMemo(lead.product, lead.submissionId);
    lead.paymentMemo = storyClubMemo;
    lead.paymentAmount = offer.amount;
  }
  // Side by side with Notion, so neither waits for the other. When the payment is already in, the receipt goes out now.
  const orderPromise = (async () => {
    if (!lead.product || !lead.email || !lead.paymentMemo || !digitalDeliveryOn(lead.product)) return 'off';
    const saved = await setDigitalOrderContact(lead.paymentMemo, lead.submissionId, lead.email, lead.name || '');
    if (saved === 'saved') await deliverReceipt(lead.paymentMemo);
    if (saved === 'other_email') return await alertEmailChange(lead.paymentMemo, lead.email) ? 'other_email_told' : 'other_email';
    return saved;
  })();
  const notionPromise = safeNotion(lead);
  const emailPromise = notionPromise.then((result) =>
    result.ok && result.reason === 'duplicate_skipped' ? 'skipped' : sendEmail(lead));
  const [notion, email, order] = await Promise.all([notionPromise, emailPromise, orderPromise]);
  console.info('[sample-pack] submission', {
    submissionId: logId(lead.submissionId),
    contactKind: lead.zalo ? 'zalo' : 'email',
    teacher: lead.teacher,
    placement: lead.placement,
    notionOk: notion.ok,
    notionReason: notion.reason,
    email,
    order,
  });
  // The order store did not answer: the email may not be the one on the order, so the buyer is asked to try again.
  if (order === 'failed') return res.status(502).json({ ok: false, error: 'not_stored' });
  if (notion.ok || order === 'saved' || order === 'other_email_told' || ((!lead.product || lead.product === 'story-club') && email === 'sent')) return res.status(200).json({ ok: true, submissionId: lead.submissionId, ...(storyClubMemo ? { memo: storyClubMemo } : {}), ...(order.startsWith('other_email') ? { emailUnchanged: true } : {}) });
  return res.status(502).json({ ok: false, error: 'not_stored' });
}
