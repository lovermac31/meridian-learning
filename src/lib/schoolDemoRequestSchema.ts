/**
 * School demo request: shared types and server-side validation.
 *
 * For the unlisted school demo request page (Ali's Pakistan schools trip, drafted 29 Nov 2026). Same conventions as
 * studentAcademyRegistrationSchema.ts: closed enums, a normalised submission shape for the Supabase writer, and a
 * validator that never throws and never returns the value of a rejected field. No price appears here: the form asks
 * what the school needs, not what it will pay.
 *
 * No personal data is logged by this module; callers handle redaction.
 */
// Explicit .js extension: the serverless functions run as native ESM (see tests/api-import-extensions.test.ts).
import { normalizeReferralCode } from './referralCode.js';

/** Same rule as cleanUtmValue in utmFirstTouch.ts, copied so the server never loads that React module. */
function cleanUtmValue(value: string | undefined): string | undefined {
  const v = (value ?? '').trim().slice(0, 64);
  return v && /^[\w.\-:%|+]+$/.test(v) ? v : undefined;
}

// ─── Closed enums ────────────────────────────────────────────────────────────

/** Grade bands as a school lists them. The books are Pre A1 to A2, so the youngest bands matter most. */
export const gradeLevelOptions = [
  'nursery_prep',
  'grade_1_2',
  'grade_3_4',
  'grade_5_6',
  'grade_7_8',
  'other',
] as const;

export const productInterestOptions = [
  'coursebooks',
  'phonics',
  'teacher_kit',
  'not_sure',
] as const;

export const contactRoleOptions = [
  'owner',
  'principal',
  'head_of_primary',
  'academic_coordinator',
  'teacher',
  'other',
] as const;

export type GradeLevel = (typeof gradeLevelOptions)[number];
export type ProductInterest = (typeof productInterestOptions)[number];
export type ContactRole = (typeof contactRoleOptions)[number];

export const SCHOOL_DEMO_SOURCE = 'school-demo';

// ─── Normalised submission (server-internal) ─────────────────────────────────

export type NormalizedSchoolDemoRequest = {
  submissionId: string;
  submittedAt: string;
  schoolName: string;
  city: string;
  region: string;
  country: string;
  contactName: string;
  contactRole: ContactRole | null;
  contactEmail: string;
  contactPhone: string | null;
  studentCount: number;
  gradeLevels: GradeLevel[];
  productsInterest: ProductInterest[];
  message: string | null;
  referrerCode: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  consentContact: true;
};

// ─── Validation ──────────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_TEXT = 200;
const MAX_LONG_TEXT = 2_000;
const MAX_STUDENTS = 200_000;
export const MIN_SUBMISSION_DELAY_MS = 1_500;
export const MAX_SUBMISSION_AGE_MS = 1000 * 60 * 60 * 8;

function trim(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
function limited(value: unknown, limit: number): string {
  return trim(value).slice(0, limit);
}
function nullable(value: unknown, limit: number): string | null {
  const v = limited(value, limit);
  return v.length > 0 ? v : null;
}
function pickMany<T extends readonly string[]>(options: T, value: unknown): T[number][] {
  const list = Array.isArray(value) ? value : typeof value === 'string' && value ? value.split(',') : [];
  const wanted = new Set(list.map((item) => trim(item)));
  return options.filter((option) => wanted.has(option)) as T[number][];
}

export type SchoolDemoField =
  | 'schoolName'
  | 'city'
  | 'region'
  | 'country'
  | 'contactName'
  | 'contactEmail'
  | 'studentCount'
  | 'gradeLevels'
  | 'consentContact';

export type SchoolDemoValidation =
  | { ok: true; submission: NormalizedSchoolDemoRequest }
  | { ok: false; reason: string; field?: SchoolDemoField };

/** True when the honeypot is filled, the form has no start time, or it was submitted too fast or too late. */
export function isSchoolDemoSpam(startedAt: unknown, website: unknown, now = Date.now()): boolean {
  if (typeof website === 'string' && website.trim().length > 0) return true;
  if (typeof startedAt !== 'string' || startedAt.length === 0) return true;
  const started = new Date(startedAt).getTime();
  if (Number.isNaN(started)) return true;
  const elapsed = now - started;
  return elapsed < MIN_SUBMISSION_DELAY_MS || elapsed > MAX_SUBMISSION_AGE_MS;
}

export function validateSchoolDemoRequest(
  input: unknown,
  options: { submissionId: string; submittedAt: string },
): SchoolDemoValidation {
  if (!input || typeof input !== 'object') return { ok: false, reason: 'invalid_payload' };
  const raw = input as Record<string, unknown>;

  const schoolName = limited(raw.schoolName, MAX_TEXT);
  if (schoolName.length < 2) return { ok: false, reason: 'invalid_school_name', field: 'schoolName' };

  const city = limited(raw.city, MAX_TEXT);
  if (city.length < 2) return { ok: false, reason: 'invalid_city', field: 'city' };

  const region = limited(raw.region, MAX_TEXT);
  if (region.length < 2) return { ok: false, reason: 'invalid_region', field: 'region' };

  const country = limited(raw.country, MAX_TEXT);
  if (country.length < 2) return { ok: false, reason: 'invalid_country', field: 'country' };

  const contactName = limited(raw.contactName, MAX_TEXT);
  if (contactName.length < 2) return { ok: false, reason: 'invalid_contact_name', field: 'contactName' };

  const contactEmail = limited(raw.contactEmail, 254).toLowerCase();
  if (!EMAIL_RE.test(contactEmail)) return { ok: false, reason: 'invalid_contact_email', field: 'contactEmail' };

  const studentCount = Number.parseInt(trim(raw.studentCount).replace(/[,\s]/g, ''), 10);
  if (!Number.isInteger(studentCount) || studentCount < 1 || studentCount > MAX_STUDENTS) {
    return { ok: false, reason: 'invalid_student_count', field: 'studentCount' };
  }

  const gradeLevels = pickMany(gradeLevelOptions, raw.gradeLevels);
  if (gradeLevels.length === 0) return { ok: false, reason: 'grade_levels_required', field: 'gradeLevels' };

  if (!(raw.consentContact === true || raw.consentContact === 'true')) {
    return { ok: false, reason: 'consent_required', field: 'consentContact' };
  }

  const role = trim(raw.contactRole);
  const contactRole = (contactRoleOptions as readonly string[]).includes(role) ? (role as ContactRole) : null;

  return {
    ok: true,
    submission: {
      submissionId: options.submissionId,
      submittedAt: options.submittedAt,
      schoolName,
      city,
      region,
      country,
      contactName,
      contactRole,
      contactEmail,
      contactPhone: nullable(raw.contactPhone, 40),
      studentCount,
      gradeLevels,
      productsInterest: pickMany(productInterestOptions, raw.productsInterest),
      message: nullable(raw.message, MAX_LONG_TEXT),
      referrerCode: normalizeReferralCode(raw.referrerCode) ?? null,
      utmSource: cleanUtmValue(typeof raw.utmSource === 'string' ? raw.utmSource : undefined) ?? null,
      utmMedium: cleanUtmValue(typeof raw.utmMedium === 'string' ? raw.utmMedium : undefined) ?? null,
      utmCampaign: cleanUtmValue(typeof raw.utmCampaign === 'string' ? raw.utmCampaign : undefined) ?? null,
      utmContent: cleanUtmValue(typeof raw.utmContent === 'string' ? raw.utmContent : undefined) ?? null,
      consentContact: true,
    },
  };
}
