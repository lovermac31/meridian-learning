/**
 * School demo request handler (helper, NOT a serverless function)
 * ─────────────────────────────────────────────────────────────────────────────
 * Lives under api/_lib/ so Vercel does not deploy it as another function. Invoked from `api/get-started.ts` when the
 * inbound payload sets `source: "school-demo"`, exactly like the Student Academy registration helper.
 *
 * Draft of 29 Nov 2026 for Ali's Pakistan schools trip. No new environment variables: it reuses SUPABASE_URL and the
 * write key, plus RESEND_API_KEY, GET_STARTED_NOTIFY_EMAIL and GET_STARTED_FROM_EMAIL for the internal notice.
 *
 * It sends NO email to the school: the school is answered by a person. The internal notice goes to the owner only.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  isSchoolDemoSpam,
  validateSchoolDemoRequest,
  type NormalizedSchoolDemoRequest,
} from '../../src/lib/schoolDemoRequestSchema.js';
import { writeSupabaseSchoolDemoRequest } from './supabaseWriter.js';
import {
  checkRateLimit,
  createThrottleLogContext,
  getClientHash,
  getClientIp,
  getEmailDomain,
  logRateLimited,
} from './requestSecurity.js';
import { logEvent } from './observability.js';

const ROUTE_LABEL = 'school-demo-request';
const ROUTE = '/api/get-started#school-demo';
const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX = 6;
const RESEND_TIMEOUT_MS = 7_000;

type ApiResponse =
  | { ok: true; submissionId: string; message: string }
  | { ok: false; error: string; field?: string };

function json(res: VercelResponse, status: number, body: ApiResponse): void {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.send(JSON.stringify(body));
}

function generateSubmissionId(): string {
  const cryptoRef = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  return cryptoRef?.randomUUID ? cryptoRef.randomUUID() : `school-demo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Plain-text body of the internal notice. The submission is the school's own data, sent only to the owner. */
export function formatSchoolDemoNotice(r: NormalizedSchoolDemoRequest): string {
  return [
    `Submission ID: ${r.submissionId}`,
    `Submitted at: ${r.submittedAt}`,
    `Referrer code: ${r.referrerCode ?? 'none'}`,
    `Campaign: ${[r.utmSource, r.utmMedium, r.utmCampaign, r.utmContent].filter(Boolean).join(' / ') || 'none'}`,
    '',
    `School: ${r.schoolName}`,
    `City: ${r.city}`,
    `Region: ${r.region}`,
    `Country: ${r.country}`,
    `Students: ${r.studentCount}`,
    `Grade levels: ${r.gradeLevels.join(', ')}`,
    `Interested in: ${r.productsInterest.join(', ') || 'not stated'}`,
    '',
    `Contact: ${r.contactName} (${r.contactRole ?? 'role not stated'})`,
    `Email: ${r.contactEmail}`,
    `Phone: ${r.contactPhone ?? 'not given'}`,
    '',
    'Message:',
    r.message ?? 'none',
  ].join('\n');
}

async function sendInternalNotice(r: NormalizedSchoolDemoRequest): Promise<'sent' | 'skipped' | 'failed'> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const notifyEmail = process.env.GET_STARTED_NOTIFY_EMAIL?.trim();
  const fromEmail = process.env.GET_STARTED_FROM_EMAIL?.trim() || 'Jurassic Learning <onboarding@jurassiclearning.com>';
  if (!apiKey || !notifyEmail) return 'skipped';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: fromEmail,
        to: [notifyEmail],
        reply_to: r.contactEmail,
        subject: `[School demo] ${r.schoolName}, ${r.city}${r.referrerCode ? ` (ref ${r.referrerCode})` : ''}`,
        text: formatSchoolDemoNotice(r),
      }),
      signal: controller.signal,
    });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Handle a parsed school-demo POST. The caller (api/get-started.ts) has already confirmed the method and parsed the body.
 * Order: body size, rate limit, anti-spam (cloaked), validation, Supabase write, internal notice (best effort).
 */
export async function handleSchoolDemoRequest(
  req: VercelRequest,
  res: VercelResponse,
  payload: Record<string, unknown>,
): Promise<void> {
  const lengthHeader = req.headers['content-length'];
  const declaredLength = typeof lengthHeader === 'string' ? Number.parseInt(lengthHeader, 10) : NaN;
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return json(res, 413, { ok: false, error: 'payload_too_large' });
  }

  const rate = await checkRateLimit(req, {
    key: `${ROUTE_LABEL}:${getClientIp(req)}`,
    windowMs: RATE_LIMIT_WINDOW_MS,
    max: RATE_LIMIT_MAX,
    failMode: 'closed',
  });
  if (!rate.allowed) {
    console.warn('[school-demo] rate limit hit', createThrottleLogContext(req, ROUTE_LABEL, rate.retryAfterSeconds));
    logRateLimited(req, ROUTE, rate);
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    return json(res, 429, { ok: false, error: 'rate_limited' });
  }

  if (isSchoolDemoSpam(payload.startedAt, payload.website)) {
    const honeypot = typeof payload.website === 'string' && payload.website.trim().length > 0;
    logEvent({
      event: 'spam_rejected',
      route: ROUTE,
      status: 200, // cloaked: the client sees a normal success
      clientHash: getClientHash(req),
      reason: honeypot ? 'honeypot_filled' : 'submission_timing',
    });
    return json(res, 200, { ok: true, submissionId: 'spam-rejected', message: 'Request received.' });
  }

  const submissionId = generateSubmissionId();
  const submittedAt = new Date().toISOString();
  const validation = validateSchoolDemoRequest(payload, { submissionId, submittedAt });
  if (validation.ok !== true) {
    logEvent({
      event: 'validation_failed',
      route: ROUTE,
      status: 400,
      clientHash: getClientHash(req),
      reason: validation.reason,
      field: validation.field ?? null,
    });
    return json(res, 400, { ok: false, error: validation.reason, field: validation.field });
  }
  const request = validation.submission;

  const write = await writeSupabaseSchoolDemoRequest(request);
  if (!write.ok) {
    console.error('[school-demo] supabase write failed', { submissionId, reason: write.reason });
    return json(res, 502, { ok: false, error: 'storage_unavailable' });
  }

  const notice = await sendInternalNotice(request);
  if (notice === 'failed') console.error('[school-demo] internal notice failed', { submissionId });

  logEvent({
    event: 'submission_accepted',
    route: ROUTE,
    status: 200,
    submissionId,
    emailDomain: getEmailDomain(request.contactEmail),
    hasReferrer: request.referrerCode !== null,
    region: request.region,
    supabaseOk: true,
    emailQueued: notice === 'sent',
  });

  return json(res, 200, {
    ok: true,
    submissionId,
    message: 'Your request has been received. We will contact you to arrange the demo.',
  });
}
