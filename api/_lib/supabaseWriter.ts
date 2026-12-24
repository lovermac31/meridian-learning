/**
 * Supabase Writer
 * ─────────────────────────────────────────────────────────────────────────────
 * Persists JE lead and Get Started records to the WorldWise Learning Supabase
 * project (hvuohtenmsqlsqrbgveg) via the PostgREST REST API.
 *
 * Architecture rules (consistent with notionCrmWriter.ts):
 *   - Raw fetch only — no @supabase/supabase-js SDK
 *   - Server-side only — never imported by the frontend bundle
 *   - Never throws — all errors caught, logged, returned as typed results
 *   - Caller logs the result; never surfaces errors to user-facing responses
 *   - Backend-only write key used server-side; never expose it to the browser
 *
 * Required env vars:
 *   SUPABASE_URL       — https://<project-ref>.supabase.co
 *   SUPABASE_WRITE_KEY — preferred backend-only write key
 *
 * Accepted write-key fallbacks:
 *   SUPABASE_SECRET_KEY       — new opaque sb_secret_* key
 *   SUPABASE_SERVICE_ROLE_KEY — legacy service_role JWT
 */

import type { NormalizedPricingRegistration } from '../../src/lib/pricingRegistrationSchema.js';
import type { NormalizedGetStartedSubmission } from '../../src/lib/getStartedSchema.js';
import type { NormalizedStudentAcademyRegistration } from '../../src/lib/studentAcademyRegistrationSchema.js';
import type { NormalizedSchoolDemoRequest } from '../../src/lib/schoolDemoRequestSchema.js';
import {
  normaliseBuyerType,
  normaliseMAOI,
  map as crmMap,
} from './je-crm-mapper.js';
import { logEvent } from './observability.js';

// ─── Result type ──────────────────────────────────────────────────────────────

export type SupabaseWriteResult =
  | { ok: true;  id: string; reason: 'created' | 'duplicate_skipped' }
  | { ok: false; reason: string };

export type StoryClubReservationResult =
  | { ok: true; memo: string; reason: 'created' | 'duplicate' }
  | { ok: false; reason: string };

export type StoryClubPaidResult =
  | { ok: true; status: 'paid' | 'already_paid'; paidAt: string }
  | { ok: false; reason: 'not_configured' | 'network_error' | 'api_error' | 'invalid_response' | 'not_found' };

export type StoryClubPaymentStatusResult =
  | { ok: true; paid: boolean }
  | { ok: false; reason: 'not_configured' | 'network_error' | 'api_error' | 'invalid_response' };

// ─── Internal helpers ─────────────────────────────────────────────────────────

type SupabaseWriteKey =
  | { value: string; kind: 'opaque_secret' }
  | { value: string; kind: 'legacy_service_role_jwt' };

type SupabaseConfig = {
  url: string;
  writeKey: SupabaseWriteKey;
};

function decodeJwtPayload(key: string): Record<string, unknown> | null {
  const [, payload] = key.split('.');
  if (!payload) return null;

  try {
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    return JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function classifyWriteKey(key: string): SupabaseWriteKey | null {
  if (key.startsWith('sb_publishable_')) {
    console.error('[supabase] publishable key refused for server-side writes', {
      keyPrefix: 'sb_publishable',
    });
    return null;
  }

  if (key.startsWith('sb_secret_')) {
    return { value: key, kind: 'opaque_secret' };
  }

  const payload = decodeJwtPayload(key);
  if (payload?.role === 'service_role') {
    return { value: key, kind: 'legacy_service_role_jwt' };
  }

  if (payload?.role) {
    console.error('[supabase] non-service-role JWT refused for server-side writes', {
      role: payload.role,
    });
    return null;
  }

  console.error('[supabase] unsupported write key format for server-side writes');
  return null;
}

function supabaseHeaders(writeKey: SupabaseWriteKey): Record<string, string> {
  const headers: Record<string, string> = {
    apikey:         writeKey.value,
    'Content-Type': 'application/json',
    Prefer:         'return=representation,resolution=ignore-duplicates',
  };

  if (writeKey.kind === 'legacy_service_role_jwt') {
    headers.Authorization = `Bearer ${writeKey.value}`;
  }

  return headers;
}

/** Shared by the digital order store (digitalDelivery.ts). Logs the function name and status only, never the body. */
export async function callStoryClubRpc<T>(name: string, body: Record<string, unknown>): Promise<{ ok: true; data: T } | { ok: false; reason: string }> {
  const config = resolveConfig();
  if (!config) return { ok: false, reason: 'not_configured' };
  try {
    const response = await fetch(`${config.url}/rest/v1/rpc/${name}`, {
      method: 'POST', headers: supabaseHeaders(config.writeKey), body: JSON.stringify(body),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) {
      console.error('[supabase] Story Club RPC failed', { rpc: name, status: response.status });
      return { ok: false, reason: `api_${response.status}` };
    }
    return { ok: true, data: await response.json() as T };
  } catch (error) {
    const reason = error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network_error';
    console.error('[supabase] Story Club RPC request failed', { rpc: name, reason });
    return { ok: false, reason };
  }
}

/** Persist a privacy-minimal Story Club reservation and return its canonical memo. */
export async function createStoryClubReservation(submissionId: string, group: 'sat-0900' | 'flexible'): Promise<StoryClubReservationResult> {
  const result = await callStoryClubRpc<{ memo?: unknown; created?: unknown }>('create_story_club_reservation', {
    p_submission_id: submissionId, p_group: group,
  });
  if (result.ok === false) return { ok: false, reason: result.reason };
  const memo = result.data?.memo;
  if (typeof memo !== 'string' || !/^SC-[A-Z0-9]{6}$/.test(memo)) return { ok: false, reason: 'invalid_response' };
  return { ok: true, memo, reason: result.data.created === false ? 'duplicate' : 'created' };
}

/** Mark a matching synthetic or real memo paid; database RPC is atomic and idempotent. */
export async function markStoryClubReservationPaid(memo: string): Promise<StoryClubPaidResult> {
  const result = await callStoryClubRpc<{ status?: unknown; paid_at?: unknown }>('mark_story_club_paid', { p_memo: memo });
  if (result.ok === false) return { ok: false, reason: result.reason === 'not_configured' ? 'not_configured' : result.reason === 'network_error' || result.reason === 'timeout' ? 'network_error' : 'api_error' };
  const status = result.data?.status;
  const paidAt = result.data?.paid_at;
  if (status === 'not_found') return { ok: false, reason: 'not_found' };
  if ((status !== 'paid' && status !== 'already_paid') || typeof paidAt !== 'string' || Number.isNaN(Date.parse(paidAt))) {
    return { ok: false, reason: 'invalid_response' };
  }
  return { ok: true, status, paidAt };
}

/**
 * Whether this order already holds a Story Club code. Read-only: nothing is created.
 * The code is derived from the order id the same way create_story_club_reservation (20261029000002) derives it.
 */
export async function hasStoryClubReservation(submissionId: string): Promise<{ ok: true; exists: boolean } | { ok: false; reason: string }> {
  const memo = `SC-${submissionId.replace(/-/g, '').slice(-6).toUpperCase()}`;
  const result = await callStoryClubRpc<{ status?: unknown }>('story_club_payment_status', { p_memo: memo });
  if (result.ok === false) return { ok: false, reason: result.reason };
  const status = result.data?.status;
  if (status !== 'paid' && status !== 'unpaid' && status !== 'not_found') return { ok: false, reason: 'invalid_response' };
  return { ok: true, exists: status !== 'not_found' };
}

/** Read only the payment boolean for a single canonical memo using the server-only key. */
export async function getStoryClubPaymentStatus(memo: string): Promise<StoryClubPaymentStatusResult> {
  // Through a definer RPC: service_role has no table privileges on story_club_reservations (20261029000002),
  // so a direct REST read answers 403. The RPC returns only {status: paid|unpaid|not_found}.
  const result = await callStoryClubRpc<{ status?: unknown }>('story_club_payment_status', { p_memo: memo });
  if (result.ok === false) return { ok: false, reason: result.reason === 'not_configured' ? 'not_configured' : result.reason === 'network_error' || result.reason === 'timeout' ? 'network_error' : 'api_error' };
  const status = result.data?.status;
  if (status !== 'paid' && status !== 'unpaid' && status !== 'not_found') {
    console.error('[supabase] Story Club payment status response invalid');
    return { ok: false, reason: 'invalid_response' };
  }
  return { ok: true, paid: status === 'paid' };
}

function resolveConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_WRITE_KEY?.trim()
    ?? process.env.SUPABASE_SECRET_KEY?.trim()
    ?? process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !key) {
    console.warn('[supabase] env not configured — write skipped', {
      hasUrl: Boolean(url),
      hasWriteKey: Boolean(key),
    });
    return null;
  }

  const writeKey = classifyWriteKey(key);
  if (!writeKey) {
    return null;
  }

  return { url, writeKey };
}

// ─── je_leads (pricing registrations) ────────────────────────────────────────

export async function writeSupabaseLead(
  registration: NormalizedPricingRegistration,
): Promise<SupabaseWriteResult> {
  const config = resolveConfig();
  if (!config) return { ok: false, reason: 'not_configured' };

  const btKey  = normaliseBuyerType(registration.buyerType);
  const maoiKey = normaliseMAOI(registration.interestArea);
  const ctx    = crmMap(btKey, maoiKey);

  const row = {
    registration_id:          registration.submissionId,
    submitted_at:             registration.submittedAt,
    full_name:                registration.fullName,
    work_email:               registration.workEmail,
    role_title:               registration.roleTitle,
    organisation_name:        registration.organizationName,
    country_region:           registration.countryRegion,
    buyer_type:               registration.buyerType,
    interest_area:            registration.interestArea,
    organisation_size:        registration.organizationSize ?? null,
    phone_whatsapp:           registration.phoneWhatsapp ?? null,
    preferred_contact_method: registration.preferredContactMethod ?? null,
    timeline:                 registration.timeline ?? null,
    message:                  registration.message ?? null,
    contact_consent:          registration.contactConsent,
    alignment_status:         ctx.alignment.status,
    service_category:         ctx.maoi.label,
    pricing_range_summary:    ctx.service.rangeSummary,
    recommended_next_step:    ctx.cta,
    lead_status:              'new',
  };

  let res: Response;
  try {
    res = await fetch(`${config.url}/rest/v1/je_leads`, {
      method:  'POST',
      headers: supabaseHeaders(config.writeKey),
      body:    JSON.stringify(row),
    });
  } catch (err) {
    console.error('[supabase] je_leads insert threw (network error)', {
      registrationId: registration.submissionId,
      error: String(err),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_leads', reason: 'network_error', submissionId: registration.submissionId });
    return { ok: false, reason: 'network_error' };
  }

  // 409 Conflict = duplicate registration_id (unique constraint) — safe to skip
  if (res.status === 409) {
    console.info('[supabase] je_leads duplicate — record already exists, skipping', {
      registrationId: registration.submissionId,
    });
    logEvent({ event: 'supabase_write_succeeded', table: 'je_leads', reason: 'duplicate_skipped', submissionId: registration.submissionId });
    return { ok: true, id: '', reason: 'duplicate_skipped' };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '(unreadable)');
    console.error('[supabase] je_leads insert failed', {
      status:         res.status,
      registrationId: registration.submissionId,
      response:       errText.slice(0, 500),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_leads', status: res.status, reason: `api_${res.status}`, submissionId: registration.submissionId });
    return { ok: false, reason: `api_${res.status}` };
  }

  const rows = await res.json() as Array<{ id: string }>;
  const id = rows[0]?.id ?? '';
  console.info('[supabase] je_leads record created', {
    registrationId: registration.submissionId,
    rowId: id,
  });
  logEvent({ event: 'supabase_write_succeeded', table: 'je_leads', reason: 'created', submissionId: registration.submissionId });
  return { ok: true, id, reason: 'created' };
}

// ─── je_get_started_submissions ───────────────────────────────────────────────

export async function writeSupabaseGetStarted(
  submission: NormalizedGetStartedSubmission,
): Promise<SupabaseWriteResult> {
  const config = resolveConfig();
  if (!config) return { ok: false, reason: 'not_configured' };

  const contextNotes = JSON.stringify({
    schema: 'get_started_intake_context_v1',
    source: submission.source ?? null,
    accessRequest: submission.accessRequest ?? null,
    userNotes: submission.notes ?? null,
  });

  const row = {
    submission_id:     submission.submissionId,
    submitted_at:      submission.submittedAt,
    full_name:         submission.fullName,
    work_email:        submission.workEmail,
    organisation_name: submission.organizationName,
    organisation_type: submission.organizationType,
    primary_interest:  submission.primaryInterest,
    challenge:         submission.challenge,
    contact_consent:   submission.contactConsent,
    role_title:        submission.roleTitle ?? null,
    country_region:    submission.countryRegion ?? null,
    age_range:         submission.ageRange ?? null,
    learner_count:     submission.learnerCount ?? null,
    standards_context: submission.standardsContext ?? null,
    timeline:          submission.timeline ?? null,
    decision_stage:    submission.decisionStage ?? null,
    success_definition: submission.successDefinition ?? null,
    notes:             contextNotes,
    newsletter_opt_in: submission.newsletterOptIn,
  };

  let res: Response;
  try {
    res = await fetch(`${config.url}/rest/v1/je_get_started_submissions`, {
      method:  'POST',
      headers: supabaseHeaders(config.writeKey),
      body:    JSON.stringify(row),
    });
  } catch (err) {
    console.error('[supabase] je_get_started_submissions insert threw (network error)', {
      submissionId: submission.submissionId,
      error: String(err),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_get_started_submissions', reason: 'network_error', submissionId: submission.submissionId });
    return { ok: false, reason: 'network_error' };
  }

  if (res.status === 409) {
    console.info('[supabase] je_get_started_submissions duplicate — skipping', {
      submissionId: submission.submissionId,
    });
    logEvent({ event: 'supabase_write_succeeded', table: 'je_get_started_submissions', reason: 'duplicate_skipped', submissionId: submission.submissionId });
    return { ok: true, id: '', reason: 'duplicate_skipped' };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '(unreadable)');
    console.error('[supabase] je_get_started_submissions insert failed', {
      status:       res.status,
      submissionId: submission.submissionId,
      response:     errText.slice(0, 500),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_get_started_submissions', status: res.status, reason: `api_${res.status}`, submissionId: submission.submissionId });
    return { ok: false, reason: `api_${res.status}` };
  }

  const rows = await res.json() as Array<{ id: string }>;
  const id = rows[0]?.id ?? '';
  console.info('[supabase] je_get_started_submissions record created', {
    submissionId: submission.submissionId,
    rowId: id,
  });
  logEvent({ event: 'supabase_write_succeeded', table: 'je_get_started_submissions', reason: 'created', submissionId: submission.submissionId });
  return { ok: true, id, reason: 'created' };
}

// ─── je_pilot_access_requests (internal operator queue) ──────────────────────

export async function writeSupabasePilotAccessRequest(
  submission: NormalizedGetStartedSubmission,
): Promise<SupabaseWriteResult> {
  if (submission.source !== 'pilot-programme' || !submission.accessRequest) {
    return { ok: false, reason: 'not_pilot_access_request' };
  }

  const config = resolveConfig();
  if (!config) return { ok: false, reason: 'not_configured' };

  const operatorNotes = [
    'Intake context',
    `Role/title: ${submission.roleTitle ?? 'Not provided'}`,
    `Country/region: ${submission.countryRegion ?? 'Not provided'}`,
    `Age range: ${submission.ageRange ?? 'Not provided'}`,
    `Learner count: ${submission.learnerCount ?? 'Not provided'}`,
    `Standards context: ${submission.standardsContext ?? 'Not provided'}`,
    `Success definition: ${submission.successDefinition ?? 'Not provided'}`,
    `User notes: ${submission.notes ?? 'Not provided'}`,
  ].join('\n');

  const row = {
    submission_id:       submission.submissionId,
    submitted_at:        submission.submittedAt,
    full_name:           submission.fullName,
    work_email:          submission.workEmail,
    organisation_name:   submission.organizationName,
    organisation_type:   submission.organizationType,
    primary_interest:    submission.primaryInterest,
    source:              submission.source,
    access_request:      submission.accessRequest,
    challenge:           submission.challenge,
    decision_stage:      submission.decisionStage ?? null,
    timeline:            submission.timeline ?? null,
    operator_status:     'submitted',
    consultation_status: submission.accessRequest === 'pilot_consultation' ? 'required' : 'not_required',
    approved_scopes:     [],
    fulfillment_status:  'not_started',
    operator_notes:      operatorNotes,
  };

  let res: Response;
  try {
    res = await fetch(`${config.url}/rest/v1/je_pilot_access_requests`, {
      method:  'POST',
      headers: supabaseHeaders(config.writeKey),
      body:    JSON.stringify(row),
    });
  } catch (err) {
    console.error('[supabase] je_pilot_access_requests insert threw (network error)', {
      submissionId: submission.submissionId,
      error: String(err),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_pilot_access_requests', reason: 'network_error', submissionId: submission.submissionId });
    return { ok: false, reason: 'network_error' };
  }

  if (res.status === 409) {
    console.info('[supabase] je_pilot_access_requests duplicate — skipping', {
      submissionId: submission.submissionId,
    });
    logEvent({ event: 'supabase_write_succeeded', table: 'je_pilot_access_requests', reason: 'duplicate_skipped', submissionId: submission.submissionId });
    return { ok: true, id: '', reason: 'duplicate_skipped' };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '(unreadable)');
    console.error('[supabase] je_pilot_access_requests insert failed', {
      status:       res.status,
      submissionId: submission.submissionId,
      response:     errText.slice(0, 500),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_pilot_access_requests', status: res.status, reason: `api_${res.status}`, submissionId: submission.submissionId });
    return { ok: false, reason: `api_${res.status}` };
  }

  const rows = await res.json() as Array<{ id: string }>;
  const id = rows[0]?.id ?? '';
  console.info('[supabase] je_pilot_access_requests record created', {
    submissionId: submission.submissionId,
    rowId: id,
  });
  logEvent({ event: 'supabase_write_succeeded', table: 'je_pilot_access_requests', reason: 'created', submissionId: submission.submissionId });
  return { ok: true, id, reason: 'created' };
}

// ─── student_academy_registrations (B2C parent/student intake) ───────────────
//
// Writes a registration captured by /book-diagnostic on jurassicenglish.com to
// the `student_academy_registrations` table in Supabase. Schema is documented
// in `docs/database/student_academy_registrations.sql`.
//
// Failure modes follow the same conventions as other writers in this file:
//   • Returns { ok: false, reason: 'not_configured' } if env is missing
//   • Returns { ok: false, reason: 'api_<status>' } on PostgREST error
//   • Never throws; never logs PII (parent_email is omitted from logs)

export async function writeSupabaseStudentAcademyRegistration(
  registration: NormalizedStudentAcademyRegistration,
): Promise<SupabaseWriteResult> {
  const config = resolveConfig();
  if (!config) return { ok: false, reason: 'not_configured' };

  const row = {
    // The Postgres `id` column has a `gen_random_uuid()` default; we still
    // pass our own submissionId to keep an idempotency key in audit logs if
    // the client retries. We DO NOT use it as the primary key — the
    // schema's `id` is generated server-side.
    //
    // `registration_source` is now threaded from the payload (validator
    // defaults to 'student-academy' when omitted). See F-1 finding from the
    // 2026-04-27 QA pass: the form at /book-diagnostic sends
    // 'student-academy-book-diagnostic' so operators can distinguish
    // intake channels in Supabase.
    registration_source:        registration.registrationSource,
    auth_provider:              registration.authProvider,
    parent_full_name:           registration.parentFullName,
    parent_email:               registration.parentEmail,
    phone_contact:              registration.phoneContact,
    preferred_contact_method:   registration.preferredContactMethod,
    country_city:               registration.countryCity,
    student_first_name:         registration.studentFirstName,
    student_age_or_grade:       registration.studentAgeOrGrade,
    current_english_level:      registration.currentEnglishLevel,
    main_goal:                  registration.mainGoal,
    learning_notes:             registration.learningNotes,
    preferred_diagnostic_time:  registration.preferredDiagnosticTime,
    consent_contact:            registration.consentContact,
    canonical_access_url:       'https://jurassicenglish.com/student-academy',
    status:                     'new',
    email_sent:                 false,
    internal_notes:             `submission_id=${registration.submissionId}; submitted_at=${registration.submittedAt}`,
  };

  let res: Response;
  try {
    res = await fetch(`${config.url}/rest/v1/student_academy_registrations`, {
      method:  'POST',
      headers: supabaseHeaders(config.writeKey),
      body:    JSON.stringify(row),
    });
  } catch (err) {
    console.error('[supabase] student_academy_registrations insert threw (network error)', {
      submissionId: registration.submissionId,
      error: String(err),
    });
    logEvent({ event: 'supabase_write_failed', table: 'student_academy_registrations', reason: 'network_error', submissionId: registration.submissionId });
    return { ok: false, reason: 'network_error' };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '(unreadable)');
    console.error('[supabase] student_academy_registrations insert failed', {
      status:       res.status,
      submissionId: registration.submissionId,
      response:     errText.slice(0, 500),
    });
    logEvent({ event: 'supabase_write_failed', table: 'student_academy_registrations', status: res.status, reason: `api_${res.status}`, submissionId: registration.submissionId });
    return { ok: false, reason: `api_${res.status}` };
  }

  const rows = await res.json() as Array<{ id: string }>;
  const id = rows[0]?.id ?? '';
  console.info('[supabase] student_academy_registrations record created', {
    submissionId: registration.submissionId,
    rowId: id,
  });
  logEvent({ event: 'supabase_write_succeeded', table: 'student_academy_registrations', reason: 'created', submissionId: registration.submissionId });
  return { ok: true, id, reason: 'created' };
}

/**
 * Mark a registration as having had its parent confirmation email sent.
 * Best-effort — failure to update this flag is logged but does not block
 * the success path of the API endpoint.
 */
export async function markStudentAcademyRegistrationEmailSent(
  registrationId: string,
): Promise<void> {
  if (!registrationId) return;
  const config = resolveConfig();
  if (!config) return;

  try {
    const res = await fetch(
      `${config.url}/rest/v1/student_academy_registrations?id=eq.${encodeURIComponent(registrationId)}`,
      {
        method: 'PATCH',
        headers: supabaseHeaders(config.writeKey),
        body: JSON.stringify({ email_sent: true, email_sent_at: new Date().toISOString() }),
      },
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => '(unreadable)');
      console.error('[supabase] student_academy_registrations email_sent flag update failed', {
        status:   res.status,
        rowId:    registrationId,
        response: errText.slice(0, 300),
      });
    }
  } catch (err) {
    console.error('[supabase] student_academy_registrations email_sent flag update threw', {
      rowId: registrationId,
      error: String(err),
    });
  }
}

/**
 * Persist a school demo request (unlisted page /schools/demo-request, drafted 29 Nov 2026).
 * Same conventions as the writers above: never throws, never logs the contact's email, phone or message.
 * The table (je_school_demo_requests) comes from a draft migration that is NOT applied until Jay says so;
 * until then PostgREST answers 404 and the caller reports storage_unavailable.
 */
export async function writeSupabaseSchoolDemoRequest(
  request: NormalizedSchoolDemoRequest,
): Promise<SupabaseWriteResult> {
  const config = resolveConfig();
  if (!config) return { ok: false, reason: 'not_configured' };

  const row = {
    submission_id:     request.submissionId,
    submitted_at:      request.submittedAt,
    school_name:       request.schoolName,
    city:              request.city,
    region:            request.region,
    country:           request.country,
    contact_name:      request.contactName,
    contact_role:      request.contactRole,
    contact_email:     request.contactEmail,
    contact_phone:     request.contactPhone,
    student_count:     request.studentCount,
    grade_levels:      request.gradeLevels,
    products_interest: request.productsInterest,
    message:           request.message,
    referrer_code:     request.referrerCode,
    utm_source:        request.utmSource,
    utm_medium:        request.utmMedium,
    utm_campaign:      request.utmCampaign,
    utm_content:       request.utmContent,
    consent_contact:   request.consentContact,
    status:            'new',
  };

  let res: Response;
  try {
    res = await fetch(`${config.url}/rest/v1/je_school_demo_requests`, {
      method:  'POST',
      headers: supabaseHeaders(config.writeKey),
      body:    JSON.stringify(row),
      signal:  AbortSignal.timeout(7_000),
    });
  } catch (err) {
    console.error('[supabase] je_school_demo_requests insert threw (network error)', {
      submissionId: request.submissionId,
      error: String(err),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_school_demo_requests', reason: 'network_error', submissionId: request.submissionId });
    return { ok: false, reason: 'network_error' };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '(unreadable)');
    console.error('[supabase] je_school_demo_requests insert failed', {
      status:       res.status,
      submissionId: request.submissionId,
      response:     errText.slice(0, 300),
    });
    logEvent({ event: 'supabase_write_failed', table: 'je_school_demo_requests', status: res.status, reason: `api_${res.status}`, submissionId: request.submissionId });
    return { ok: false, reason: `api_${res.status}` };
  }

  const rows = await res.json() as Array<{ id: string }>;
  const id = rows[0]?.id ?? '';
  logEvent({ event: 'supabase_write_succeeded', table: 'je_school_demo_requests', reason: 'created', submissionId: request.submissionId });
  return { ok: true, id, reason: 'created' };
}

/**
 * Short-lived signed links for files in a private bucket. `null` when any file cannot be signed, so a buyer never gets half
 * an order. The path and link are never logged.
 */
export async function signPrivateFiles(bucket: string, files: ReadonlyArray<{ path: string; downloadName: string }>, expiresIn: number): Promise<string[] | null> {
  const config = resolveConfig();
  if (!config) return null;
  try {
    return await Promise.all(files.map(async (file) => {
      const response = await fetch(`${config.url}/storage/v1/object/sign/${bucket}/${file.path}`, {
        method: 'POST', headers: supabaseHeaders(config.writeKey), body: JSON.stringify({ expiresIn }), signal: AbortSignal.timeout(5_000),
      });
      if (!response.ok) throw new Error(`sign_${response.status}`);
      const signed = (await response.json() as { signedURL?: unknown }).signedURL;
      if (typeof signed !== 'string' || !signed.startsWith('/object/sign/')) throw new Error('sign_invalid');
      return `${config.url}/storage/v1${signed}&download=${encodeURIComponent(file.downloadName)}`;
    }));
  } catch (error) {
    console.error('[supabase] private file signing failed', { bucket, reason: error instanceof Error && error.message.startsWith('sign_') ? error.message : 'network_error' });
    return null;
  }
}
