/**
 * Notion CRM Writer
 * ─────────────────────────────────────────────────────────────────────────────
 * Writes a JE lead record to the Notion "Leads" database (Jurassic Learning B2C RevOps Hub) on every successful
 * Plans & Pricing intake submission. The older "JE Leads" database was retired on 7 Oct 2026 (no rows since 12 Aug);
 * registrations now go to "Leads", mapped field by field to its own properties (27 Oct 2026).
 *
 * Architecture rules:
 *   - Raw fetch only — no Notion SDK; consistent with Resend integration pattern
 *   - Server-side only — never imported by the frontend bundle
 *   - Never throws — all errors caught, logged, and returned as a typed result
 *   - Caller logs the result but never surfaces it to the user-facing response
 *   - Duplicate guard: checks for an existing Registration ID (kept in "UTM / Raw Source") before creating
 *   - Graceful degradation: if NOTION_TOKEN is absent, the write is skipped with a
 *     warning — existing email flow is unaffected
 *
 * Env vars:
 *   NOTION_TOKEN        — Notion internal integration token (secret_...); its integration needs access to "Leads"
 *   NOTION_LEADS_DB_ID  — optional override of the "Leads" database ID (LEADS_DB_ID). NOTION_JE_LEADS_DB_ID (the
 *                         retired database) is no longer read here.
 */

import {
  BT_LABELS,
  normaliseBuyerType,
  normaliseMAOI,
  map as crmMap,
  type AlignmentStatus,
} from './je-crm-mapper.js';
import type { NormalizedPricingRegistration } from '../../src/lib/pricingRegistrationSchema';
import { logEvent } from './observability.js';

// ─── Notion select label maps ─────────────────────────────────────────────────

/** Map alignment-status keys → the "Leads" Alignment Class options (must match the DB exactly). */
const ALIGNMENT_NOTION_LABELS: Record<AlignmentStatus, string> = {
  primary:           'Primary',
  secondary:         'Secondary',
  context_dependent: 'Context-dependent',
  manual_review:     'Manual review',
};

/** The "Leads" database in the Jurassic Learning B2C RevOps Hub (NOTION_LEADS_DB_ID overrides it). */
/** A product order's ID ends in the buyer's private order key, which opens the download: logs get its first eight characters only. */
export const logId = (id: string) => id.replace(/^(JE-PR[A-Z0-9]{2}-[0-9a-f]{8})-[0-9a-f-]{27}$/, '$1');

export const LEADS_DB_ID = 'b5dcf12081844218a5d0d1bd0ea1ce0e';

const PREFERRED_CHANNEL: Partial<Record<string, string>> = { email: 'Email', phone_whatsapp: 'WhatsApp' };

// ─── Constants ────────────────────────────────────────────────────────────────

const NOTION_VERSION = '2022-06-28';
const NOTION_BASE    = 'https://api.notion.com/v1';

// Notion's rich_text block hard limit per property value
const NOTION_TEXT_LIMIT = 2000;

type NotionPropertyType =
  | 'title'
  | 'rich_text'
  | 'email'
  | 'date'
  | 'select'
  | 'status'
  | string;

type NotionDatabaseSchema = Record<string, NotionPropertyType>;

// ─── Result type ──────────────────────────────────────────────────────────────

export type NotionWriteResult =
  | { ok: true;  pageId: string; reason: 'created' | 'updated' | 'duplicate_skipped' }
  | { ok: false; reason: string };

// ─── Internal helpers ─────────────────────────────────────────────────────────

/** Wrap a string in a Notion rich_text array, truncating to the block limit. */
function rt(content: string) {
  return [{ text: { content: (content ?? '').slice(0, NOTION_TEXT_LIMIT) } }];
}

/** Build the auth + version headers required by every Notion API request. */
function notionHeaders(token: string): Record<string, string> {
  return {
    Authorization:    `Bearer ${token}`,
    'Notion-Version': NOTION_VERSION,
    'Content-Type':   'application/json',
  };
}

async function fetchDatabaseSchema(
  token: string,
  dbId: string,
): Promise<NotionDatabaseSchema | null> {
  try {
    const res = await fetch(`${NOTION_BASE}/databases/${encodeURIComponent(dbId)}`, {
      method: 'GET',
      headers: notionHeaders(token),
    });

    if (!res.ok) {
      console.warn('[notion] schema lookup returned non-OK — continuing without schema gating', {
        status: res.status,
      });
      return null;
    }

    const data = await res.json() as {
      properties?: Record<string, { type?: string }>;
    };

    if (!data.properties || typeof data.properties !== 'object') {
      return null;
    }

    return Object.fromEntries(
      Object.entries(data.properties).map(([name, meta]) => [name, meta?.type ?? 'unknown']),
    );
  } catch (err) {
    console.warn('[notion] schema lookup threw — continuing without schema gating', {
      error: err instanceof Error ? err.name : 'unknown',
    });
    return null;
  }
}

// ─── Property builder ─────────────────────────────────────────────────────────

/**
 * Who is asking, for the new-lead alert: the alert is sent from the "Leads" row, so it can only name an institution if
 * the row says so. A school, CPD lead or partner on the Plans & Pricing form is an institution, never a parent.
 */
export type EnquiryType = 'Institution' | 'Teacher' | 'Parent' | 'Other';

export function registrationEnquiryType(buyerType: string): EnquiryType {
  switch (normaliseBuyerType(buyerType)) {
    case 'school_admin':
    case 'teacher_cpd_lead':
    case 'institutional_partner':
      return 'Institution';
    case 'parent_guardian':
      return 'Parent';
    default:
      return 'Other';
  }
}

/** Written only when the schema was read and has the property: an unknown property would make Notion refuse the lead. */
function enquiryTypeProperty(schema: NotionDatabaseSchema | null, type: EnquiryType): Record<string, unknown> {
  return schema?.['Enquiry Type'] === 'select' ? { 'Enquiry Type': { select: { name: type } } } : {};
}

/** One line per registration field, in the intake email's order: what "Leads" has no property for. */
export function registrationSummary(r: NormalizedPricingRegistration): string {
  const ctx = crmMap(normaliseBuyerType(r.buyerType), normaliseMAOI(r.interestArea));
  return [
    'lead_source: pricing-registration',
    `registration_id: ${r.submissionId}`,
    `submitted: ${r.submittedAt}`,
    `buyer type: ${ctx.buyerType.label}`,
    `organisation: ${r.organizationName}`,
    `role: ${r.roleTitle}`,
    `country: ${r.countryRegion}`,
    r.organizationSize ? `size: ${r.organizationSize}` : null,
    `interest: ${ctx.maoi.label}`,
    `alignment: ${ALIGNMENT_NOTION_LABELS[ctx.alignment.status]}`,
    `pricing: ${ctx.service.rangeSummary}`,
    r.timeline ? `timeline: ${r.timeline}` : null,
    r.preferredContactMethod ? `contact preference: ${r.preferredContactMethod}` : null,
    `consent: ${r.contactConsent ? 'yes' : 'no'}`,
  ].filter(Boolean).join(' · ');
}

/**
 * The "Leads" page properties for a pricing registration, field by field (27 Oct 2026):
 *   Full Name (+ organisation) → Lead Name · Work Email → Email · Phone / WhatsApp → Contact (Zalo / Phone)
 *   Preferred Contact Method → Preferred Channel (email → Email, phone_whatsapp → WhatsApp; "either" left blank)
 *   Alignment Status → Alignment Class · manual review → Human Review Needed · Recommended Next Step → Next Action
 *   Lead Status New → Lifecycle Stage Lead · Buyer Type Parent / Guardian → Parent Name
 *   Registration ID, Submitted At, Buyer Type, Organisation, Role, Country, Size, Interest, Pricing Range, Timeline,
 *   consent → UTM / Raw Source (one line; "Leads" has no properties for them) · Message → the page body.
 * Offer Fit (MAOI) is "Manual review": the B2C options (1:1 Speaking, Small Group, …) do not describe a B2B interest.
 * Source is "Other". Only properties the database has (per its schema) and existing select options are written.
 */
export function buildProperties(
  r: NormalizedPricingRegistration,
  schema: NotionDatabaseSchema | null,
): Record<string, unknown> {
  const ctx = crmMap(normaliseBuyerType(r.buyerType), normaliseMAOI(r.interestArea));
  const has = (name: string, ...types: string[]) => !schema || types.includes(schema[name]);
  const props: Record<string, unknown> = {
    'Lead Name': { title: rt(r.organizationName ? `${r.fullName} · ${r.organizationName}` : r.fullName) },
    ...enquiryTypeProperty(schema, registrationEnquiryType(r.buyerType)),
  };
  if (r.workEmail && has('Email', 'email')) props['Email'] = { email: r.workEmail };
  if (r.phoneWhatsapp && has('Contact (Zalo / Phone)', 'phone_number')) props['Contact (Zalo / Phone)'] = { phone_number: r.phoneWhatsapp };
  const channel = r.preferredContactMethod ? PREFERRED_CHANNEL[r.preferredContactMethod] : undefined;
  if (channel && has('Preferred Channel', 'select')) props['Preferred Channel'] = { select: { name: channel } };
  if (has('Source', 'select')) props['Source'] = { select: { name: 'Other' } };
  if (has('UTM / Raw Source', 'rich_text', 'text')) props['UTM / Raw Source'] = { rich_text: rt(registrationSummary(r)) };
  if (has('Lifecycle Stage', 'select')) props['Lifecycle Stage'] = { select: { name: 'Lead' } };
  if (has('Alignment Class', 'select')) props['Alignment Class'] = { select: { name: ALIGNMENT_NOTION_LABELS[ctx.alignment.status] } };
  if (has('Offer Fit (MAOI)', 'select')) props['Offer Fit (MAOI)'] = { select: { name: 'Manual review' } };
  if (ctx.alignment.status === 'manual_review' && has('Human Review Needed', 'checkbox')) props['Human Review Needed'] = { checkbox: true };
  if (has('Next Action', 'rich_text', 'text')) props['Next Action'] = { rich_text: rt(ctx.cta) };
  if (normaliseBuyerType(r.buyerType) === 'parent_guardian' && has('Parent Name', 'rich_text', 'text')) props['Parent Name'] = { rich_text: rt(r.fullName) };
  return props;
}

/** The page body: the registration summary and the message, so nothing the old database held is lost. */
export function buildPageBody(r: NormalizedPricingRegistration): unknown[] {
  const paragraph = (text: string) => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: rt(text) } });
  const message = (r.message ?? '').match(/[\s\S]{1,2000}/g) ?? [];
  return [
    { object: 'block', type: 'heading_3', heading_3: { rich_text: rt('Plans & Pricing registration') } },
    paragraph(registrationSummary(r)),
    ...(message.length ? [{ object: 'block', type: 'heading_3', heading_3: { rich_text: rt('Message') } }, ...message.map(paragraph)] : []),
  ];
}

// ─── Duplicate guard ──────────────────────────────────────────────────────────

type ExistingLead = { id: string; properties?: Record<string, NotionPropertyValue | undefined> };
type NotionPropertyValue = {
  title?: NotionTextRun[]; rich_text?: NotionTextRun[]; email?: string | null; phone_number?: string | null; select?: { name?: string } | null;
};
type NotionTextRun = { plain_text?: string; text?: { content?: string } };

/** The record that already carries this Registration ID, or undefined when there is none. Null means the check failed. */
async function findExistingLead(
  token: string,
  dbId: string,
  submissionId: string,
): Promise<ExistingLead | undefined | null> {
  try {
    const res = await fetch(`${NOTION_BASE}/databases/${encodeURIComponent(dbId)}/query`, {
      method:  'POST',
      headers: notionHeaders(token),
      body:    JSON.stringify({
        filter:    { property: 'UTM / Raw Source', rich_text: { contains: `registration_id: ${submissionId}` } },
        page_size: 1,
      }),
    });

    if (!res.ok) {
      console.warn('[notion] duplicate check returned non-OK', { status: res.status });
      return null;
    }

    const data = await res.json() as { results?: ExistingLead[] };
    return Array.isArray(data.results) ? data.results[0] : undefined;
  } catch (err) {
    console.warn('[notion] duplicate check threw', { error: err instanceof Error ? err.name : 'unknown' });
    return null;
  }
}

// ─── Main export ──────────────────────────────────────────────────────────────

/**
 * Write a JE lead record to the Notion JE Leads database.
 *
 * Safe to call from a serverless handler — never throws. Returns a typed
 * result that the caller should log. Does not affect the user-facing response
 * regardless of outcome.
 */
export async function writeNotionLead(
  registration: NormalizedPricingRegistration,
): Promise<NotionWriteResult> {
  const token = process.env.NOTION_TOKEN?.trim();
  const dbId  = process.env.NOTION_LEADS_DB_ID?.trim() || LEADS_DB_ID;

  // Graceful skip when not configured — does not break email flow
  if (!token) {
    console.warn('[notion] env not configured — write skipped', {
      hasToken: Boolean(token),
      hasDbId:  Boolean(dbId),
    });
    return { ok: false, reason: 'not_configured' };
  }

  return createLeadPage(token, dbId, registration.submissionId, (schema) => buildProperties(registration, schema), {
    duplicateGuard: 'best-effort',
    children: buildPageBody(registration),
  });
}

type LeadPageOptions = {
  duplicateGuard: 'off' | 'best-effort' | 'strict';
  children?: unknown[];
  /** The properties to change on a record that already exists, or null to leave it as it is (the default). */
  update?: (existing: ExistingLead, schema: NotionDatabaseSchema | null) => Record<string, unknown> | null;
};

/** Create one page in the "Leads" database (duplicate-guarded by the registration id unless told not to). Never throws. */
async function createLeadPage(
  token: string,
  dbId: string,
  submissionId: string,
  build: (schema: NotionDatabaseSchema | null) => Record<string, unknown>,
  options: LeadPageOptions = { duplicateGuard: 'best-effort' },
): Promise<NotionWriteResult> {
  const schema = await fetchDatabaseSchema(token, dbId);

  // Duplicate guard (the registration id kept in "UTM / Raw Source") — an existing record is completed or left alone, never doubled
  const existing = options.duplicateGuard !== 'off' ? await findExistingLead(token, dbId, submissionId) : undefined;
  if (existing) {
    const changes = options.update?.(existing, schema);
    if (changes) return updateLeadPage(token, existing.id, submissionId, changes);
    console.info('[notion] duplicate — record already exists, skipping', {
      submissionId: logId(submissionId),
    });
    logEvent({ event: 'notion_write_succeeded', reason: 'duplicate_skipped', submissionId: logId(submissionId) });
    return { ok: true, pageId: '', reason: 'duplicate_skipped' };
  }
  if (existing === null && options.duplicateGuard === 'strict') {
    logEvent({ event: 'notion_write_failed', reason: 'duplicate_check_failed', submissionId: logId(submissionId) });
    return { ok: false, reason: 'duplicate_check_failed' };
  }

  // Build and dispatch the page create request
  let createRes: Response;
  try {
    createRes = await fetch(`${NOTION_BASE}/pages`, {
      method:  'POST',
      headers: notionHeaders(token),
      body:    JSON.stringify({
        parent:     { database_id: dbId },
        properties: build(schema),
        ...(options.children ? { children: options.children } : {}),
      }),
    });
  } catch (err) {
    console.error('[notion] page create request threw (network error)', {
      submissionId: logId(submissionId),
      error: String(err),
    });
    logEvent({ event: 'notion_write_failed', reason: 'network_error', submissionId: logId(submissionId) });
    return { ok: false, reason: 'network_error' };
  }

  if (!createRes.ok) {
    // Notion error payloads may echo submitted fields. Keep logs metadata-only.
    console.error('[notion] page create failed', {
      status:       createRes.status,
    });
    logEvent({ event: 'notion_write_failed', status: createRes.status, reason: `api_${createRes.status}`, submissionId: logId(submissionId) });
    return { ok: false, reason: `api_${createRes.status}` };
  }

  const page = await createRes.json() as { id: string };
  console.info('[notion] lead record created', {
    submissionId: logId(submissionId),
    pageId:       page.id,
  });
  logEvent({ event: 'notion_write_succeeded', reason: 'created', submissionId: logId(submissionId) });
  return { ok: true, pageId: page.id, reason: 'created' };
}

/** Change properties of one existing page. Never throws; a failed change is reported as a failed write. */
async function updateLeadPage(token: string, pageId: string, submissionId: string, properties: Record<string, unknown>): Promise<NotionWriteResult> {
  let reason: string;
  try {
    const res = await fetch(`${NOTION_BASE}/pages/${encodeURIComponent(pageId)}`, {
      method:  'PATCH',
      headers: notionHeaders(token),
      body:    JSON.stringify({ properties }),
    });
    if (res.ok) {
      logEvent({ event: 'notion_write_succeeded', reason: 'updated', submissionId: logId(submissionId) });
      return { ok: true, pageId, reason: 'updated' };
    }
    reason = `api_${res.status}`;
  } catch {
    reason = 'network_error';
  }
  // Metadata only: Notion error payloads may echo submitted fields.
  console.error('[notion] page update failed', { submissionId: logId(submissionId), reason });
  logEvent({ event: 'notion_write_failed', reason, submissionId: logId(submissionId) });
  return { ok: false, reason };
}

// ─── Free sample pack leads (website assessment, 27 Oct 2026) ────────────────

/** A sample-pack sign-up: a Zalo number or an email, consent, and a little context. */
export type SampleLead = {
  submissionId: string;
  submittedAt: string;
  name: string;
  email?: string;
  location?: string;
  zalo?: string;
  teacher: boolean;
  childAge?: string;
  locale: 'en' | 'vi';
  placement: 'home' | 'products';
  source?: string;
  product?: string;
  paymentMemo?: string;
  paymentAmount?: number;
  group?: 'sat-0900' | 'flexible';
  utmSource?: string;
  utmContent?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
};

/**
 * The B2C "Leads" database in the Jurassic Learning B2C RevOps Hub. The older "JE Leads" database (the pricing
 * registrations' NOTION_JE_LEADS_DB_ID) was retired on 7 Oct 2026 and has no rows since 12 Aug; "Leads" is the live
 * one (47 rows since 7 Oct). NOTION_LEADS_DB_ID overrides it.
 */
export const SAMPLE_LEADS_DB_ID = 'b5dcf12081844218a5d0d1bd0ea1ce0e';

export function sampleLeadNotes(l: SampleLead): string {
  return [
    l.product ? `registration_id: ${l.submissionId}` : null,
    `lead_source: ${l.product ? `${l.product}-reserve` : 'sample-pack'}`,
    `role: ${l.teacher ? 'teacher' : 'parent'}`,
    `page: ${l.placement} (${l.locale})`,
    l.utmSource ? `utm_source: ${l.utmSource}` : l.source ? `utm_source: ${l.source}` : 'utm_source: none',
    l.utmContent ? `utm_content: ${l.utmContent}` : null,
    l.utmMedium ? `utm_medium: ${l.utmMedium}` : null,
    l.utmCampaign ? `utm_campaign: ${l.utmCampaign}` : null,
    l.utmTerm ? `utm_term: ${l.utmTerm}` : null,
    l.product ? `product: ${l.product}` : null,
    l.location ? `buyer location: ${l.location}` : null,
    l.product ? `preferred group: ${l.group || 'not given'}` : null,
    l.childAge ? `child age: ${l.childAge}` : l.product ? 'child age: not given' : null,
    l.paymentMemo ? `payment memo: ${l.paymentMemo}` : null,
    l.paymentAmount ? `payment amount VND: ${l.paymentAmount}` : null,
    l.product ? 'consent: reply to reserve request' : 'consent: sample + occasional updates',
  ].filter(Boolean).join(' · ');
}

const ageBand = (age?: string) => {
  const n = Number(age);
  if (!age || Number.isNaN(n)) return null;
  return n >= 9 && n <= 10 ? '9–11' : n >= 11 && n <= 14 ? '11–14' : n >= 15 && n <= 18 ? '15–18' : null;
};

/**
 * The "Leads" page properties for a sample-pack lead, by that database's own names and existing select options (the
 * Notion API does not add options): Lead Name, Email or Contact (Zalo / Phone), Preferred Channel, Source (Facebook /
 * Zalo from the utm, else Other), UTM / Raw Source (lead source, role, page, utm, age, consent), Lifecycle Stage Lead,
 * Child Age Band when the age fits a band, Parent Name for a parent, and Next Action. A property the database does not
 * have (per its schema) is left out.
 */
export function sampleLeadProperties(l: SampleLead, schema: NotionDatabaseSchema | null): Record<string, unknown> {
  const has = (name: string, type: string) => !schema || schema[name] === type;
  const props: Record<string, unknown> = {
    'Lead Name': { title: rt(l.name || (l.teacher ? 'Sample pack request (teacher)' : 'Sample pack request')) },
    ...enquiryTypeProperty(schema, l.teacher ? 'Teacher' : 'Parent'),
  };
  if (l.email && has('Email', 'email')) props['Email'] = { email: l.email };
  if (l.zalo && has('Contact (Zalo / Phone)', 'phone_number')) props['Contact (Zalo / Phone)'] = { phone_number: l.zalo };
  if (has('Preferred Channel', 'select')) props['Preferred Channel'] = { select: { name: l.zalo ? 'Zalo' : 'Email' } };
  if (has('Source', 'select')) props['Source'] = { select: { name: /^fb/.test(l.source ?? '') ? 'Facebook' : /^zalo/.test(l.source ?? '') ? 'Zalo' : 'Other' } };
  if (has('UTM / Raw Source', 'text') || has('UTM / Raw Source', 'rich_text')) props['UTM / Raw Source'] = { rich_text: rt(sampleLeadNotes(l)) };
  if (has('Lifecycle Stage', 'select')) props['Lifecycle Stage'] = { select: { name: 'Lead' } };
  const band = ageBand(l.childAge);
  if (band && has('Child Age Band', 'select')) props['Child Age Band'] = { select: { name: band } };
  if (l.name && !l.teacher && (has('Parent Name', 'text') || has('Parent Name', 'rich_text'))) props['Parent Name'] = { rich_text: rt(l.name) };
  if (has('Next Action', 'text') || has('Next Action', 'rich_text')) {
    props['Next Action'] = { rich_text: rt(l.product
      ? `Reply to the ${l.product} reserve request by ${l.zalo ? 'Zalo' : 'email'} (${l.submissionId}).`
      : `Send the free sample pack by ${l.zalo ? 'Zalo' : 'email'} and follow up within 24 hours (${l.submissionId}).`) };
  }
  return props;
}

const plainText = (runs?: NotionTextRun[]) => (runs ?? []).map((run) => run.plain_text ?? run.text?.content ?? '').join('');

/** The new notes, plus every part of the stored notes the site did not write itself. The amount stays the one shown on the buyer's QR. */
function mergeLeadNotes(stored: string, fresh: string): string {
  const key = (part: string) => part.split(': ')[0];
  const parts = stored.split(' · ').filter(Boolean);
  const amount = parts.find((part) => /^payment amount VND: \d+$/.test(part));
  const next = fresh.split(' · ').map((part) => (amount && key(part) === key(amount) ? amount : part));
  const written = new Set(next.map(key));
  // "consent" is the last part the site writes, so text typed straight after the notes sits in it.
  const typedInto = (part: string) => part.includes('\n') || (key(part) === 'consent' && !next.includes(part));
  return [...next, ...parts.filter((part) => !written.has(key(part)) || typedInto(part))].join(' · ');
}

/**
 * An order's lead is first stored when the buyer asks for the payment code ("(QR prepared)", no contact details). When the
 * contact form follows with the same order reference, this returns what to change on that lead. Null (leave it alone) when
 * this step has no contact details, or the lead already holds the same ones (a second click). What the team changed by hand is
 * kept: the lifecycle stage is never touched, and the name, parent name, source and next action only replace the site's own text.
 */
export function sampleLeadUpdate(l: SampleLead, existing: ExistingLead, schema: NotionDatabaseSchema | null): Record<string, unknown> | null {
  if (!l.email && !l.zalo) return null;
  const held = existing.properties ?? {};
  const name = plainText(held['Lead Name']?.title);
  const isPlaceholder = (value: string) => !value || value.startsWith('(QR prepared)');
  const placeholder = isPlaceholder(name);
  const sameEmail = !l.email || held['Email']?.email?.toLowerCase() === l.email;
  const samePhone = !l.zalo || held['Contact (Zalo / Phone)']?.phone_number === l.zalo;
  if (!placeholder && sameEmail && samePhone) return null;

  const props = sampleLeadProperties(l, schema);
  delete props['Lifecycle Stage'];
  if (!placeholder) delete props['Lead Name'];
  if (!isPlaceholder(plainText(held['Parent Name']?.rich_text))) delete props['Parent Name'];
  const enquiry = held['Enquiry Type']?.select?.name;
  if (enquiry && enquiry !== 'Parent') delete props['Enquiry Type'];
  const source = held['Source']?.select?.name;
  if (source && source !== 'Other') delete props['Source'];
  const nextAction = plainText(held['Next Action']?.rich_text);
  if (nextAction && !nextAction.startsWith(`Reply to the ${l.product} reserve request`)) delete props['Next Action'];
  if (props['UTM / Raw Source']) {
    const notes = mergeLeadNotes(plainText(held['UTM / Raw Source']?.rich_text), sampleLeadNotes(l));
    props['UTM / Raw Source'] = { rich_text: (notes.match(/[\s\S]{1,2000}/g) ?? []).flatMap(rt) };
  }
  return props;
}

/**
 * Write a sample-pack lead to the "Leads" database (master, 27 Oct 2026: no Supabase change; Notion + an email to Jay).
 * Uses the site's NOTION_TOKEN, so that integration needs access to "Leads". Never throws.
 */
export async function writeNotionSampleLead(lead: SampleLead): Promise<NotionWriteResult> {
  const token = process.env.NOTION_TOKEN?.trim();
  const dbId  = process.env.NOTION_LEADS_DB_ID?.trim() || SAMPLE_LEADS_DB_ID;
  if (!token) {
    console.warn('[notion] env not configured — sample lead write skipped', { hasToken: false });
    return { ok: false, reason: 'not_configured' };
  }
  return createLeadPage(token, dbId, lead.submissionId, (schema) => sampleLeadProperties(lead, schema), {
    duplicateGuard: lead.product ? 'strict' : 'off',
    update: (existing, schema) => sampleLeadUpdate(lead, existing, schema),
  });
}
