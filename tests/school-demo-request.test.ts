import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import handler from '../api/get-started.js';
import {
  captureReferral,
  normalizeReferralCode,
  readReferral,
  referralFromSearch,
  REFERRAL_STORAGE_KEY,
} from '../src/lib/referralCode';
import {
  isSchoolDemoSpam,
  validateSchoolDemoRequest,
} from '../src/lib/schoolDemoRequestSchema';
import { getExpectedPublicIndexableRoutes, getPrerenderRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';
import { resolveLocalizedRoute } from '../src/i18n/routing';
import { isZaloFloatHidden } from '../src/lib/zaloFloat';

// School demo request (Ali's Pakistan schools trip, drafted 29 Nov 2026). Rules: unlisted and noindex, linked from nowhere,
// no price anywhere, a referrer code is attribution only, a form that cannot be spammed, and nothing reaches the school by email.
const PATH = '/schools/demo-request';
const OPTIONS = { submissionId: 'T-1', submittedAt: '2026-11-29T08:00:00.000Z' };

const VALID = {
  schoolName: 'Test Grammar School',
  city: 'Testville',
  region: 'Test Province',
  country: 'Testland',
  contactName: 'Pat Example',
  contactRole: 'principal',
  contactEmail: 'Pat@Example.TEST',
  contactPhone: '+00 000 0000',
  studentCount: '1,250',
  gradeLevels: ['grade_1_2', 'nursery_prep', 'not_a_grade'],
  productsInterest: ['coursebooks', 'bogus'],
  message: 'Please call after school.',
  referrerCode: ' ali-pk1 ',
  utmSource: 'qr',
  consentContact: true,
};

test('referral codes: canonical form, invalid values refused, first valid code wins, storage failure is harmless', () => {
  assert.equal(normalizeReferralCode(' ali-pk1 '), 'ALI-PK1');
  assert.equal(normalizeReferralCode('AB'), undefined, 'too short');
  assert.equal(normalizeReferralCode('A'.repeat(17)), undefined, 'too long');
  for (const bad of ['ALI--PK', '-ALI', 'ALI-', 'AL I', 'ALI_PK', '<script>', 'ALI;DROP', 42, null, undefined]) {
    assert.equal(normalizeReferralCode(bad), undefined, String(bad));
  }
  assert.equal(referralFromSearch('?ref=ali1&utm_source=qr'), 'ALI1');
  assert.equal(referralFromSearch('?referrer=zed9'), 'ZED9');
  assert.equal(referralFromSearch('?ref=%3Cscript%3E'), undefined);

  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  assert.equal(captureReferral('?ref=first1', storage), 'FIRST1');
  assert.equal(captureReferral('?ref=second2', storage), 'FIRST1', 'first valid code wins');
  assert.equal(readReferral(storage), 'FIRST1');
  assert.equal(store.get(REFERRAL_STORAGE_KEY), 'FIRST1');
  assert.equal(captureReferral('?ref=ok123', null), 'OK123', 'no storage: the address value still applies');
  const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  assert.equal(captureReferral('?ref=ok123', blocked), 'OK123');
});

test('validation: a good request is normalised; every required field has its own error', () => {
  const ok = validateSchoolDemoRequest(VALID, OPTIONS);
  assert.ok(ok.ok === true);
  if (ok.ok !== true) return;
  const s = ok.submission;
  assert.equal(s.contactEmail, 'pat@example.test');
  assert.equal(s.studentCount, 1250);
  assert.deepEqual(s.gradeLevels, ['nursery_prep', 'grade_1_2'], 'unknown grade values are dropped, order follows the closed list');
  assert.deepEqual(s.productsInterest, ['coursebooks']);
  assert.equal(s.referrerCode, 'ALI-PK1');
  assert.equal(s.utmSource, 'qr');
  assert.equal(s.contactRole, 'principal');

  const cases: Array<[Record<string, unknown>, string, string]> = [
    [{ schoolName: 'x' }, 'invalid_school_name', 'schoolName'],
    [{ city: '' }, 'invalid_city', 'city'],
    [{ region: ' ' }, 'invalid_region', 'region'],
    [{ country: '' }, 'invalid_country', 'country'],
    [{ contactName: '' }, 'invalid_contact_name', 'contactName'],
    [{ contactEmail: 'not-an-email' }, 'invalid_contact_email', 'contactEmail'],
    [{ studentCount: '0' }, 'invalid_student_count', 'studentCount'],
    [{ studentCount: 'many' }, 'invalid_student_count', 'studentCount'],
    [{ studentCount: '999999999' }, 'invalid_student_count', 'studentCount'],
    [{ gradeLevels: [] }, 'grade_levels_required', 'gradeLevels'],
    [{ gradeLevels: ['bogus'] }, 'grade_levels_required', 'gradeLevels'],
    [{ consentContact: false }, 'consent_required', 'consentContact'],
  ];
  for (const [override, reason, field] of cases) {
    const result = validateSchoolDemoRequest({ ...VALID, ...override }, OPTIONS);
    assert.ok(result.ok === false, reason);
    if (result.ok === false) {
      assert.equal(result.reason, reason);
      assert.equal(result.field, field);
      assert.ok(!JSON.stringify(result).includes('Pat'), 'a rejection never echoes a field value');
    }
  }
  assert.ok(validateSchoolDemoRequest(null, OPTIONS).ok === false);
});

test('validation: a bad referrer code does not block the request, it is simply not kept', () => {
  const r = validateSchoolDemoRequest({ ...VALID, referrerCode: '<b>x</b>' }, OPTIONS);
  assert.ok(r.ok === true);
  if (r.ok === true) assert.equal(r.submission.referrerCode, null);
  const none = validateSchoolDemoRequest({ ...VALID, referrerCode: '' }, OPTIONS);
  assert.ok(none.ok === true);
  if (none.ok === true) assert.equal(none.submission.referrerCode, null);
});

test('anti-spam: honeypot, missing start time, too fast and too old are all spam', () => {
  const now = Date.now();
  const at = (msAgo: number) => new Date(now - msAgo).toISOString();
  assert.equal(isSchoolDemoSpam(at(5_000), '', now), false);
  assert.equal(isSchoolDemoSpam(at(5_000), 'http://spam.test', now), true);
  assert.equal(isSchoolDemoSpam(undefined, '', now), true);
  assert.equal(isSchoolDemoSpam('not a date', '', now), true);
  assert.equal(isSchoolDemoSpam(at(200), '', now), true);
  assert.equal(isSchoolDemoSpam(at(9 * 60 * 60 * 1000), '', now), true);
});

type Call = { url: string; body: Record<string, unknown> };

// Runs the real handler with fetch stubbed and fake, non-secret env values: nothing leaves the process.
async function post(body: Record<string, unknown>, options: {
  ip?: string; supabaseStatus?: number; notify?: boolean; omitStartedAt?: boolean;
} = {}) {
  const calls: Call[] = [];
  let status = 0;
  let payload: Record<string, unknown> = {};
  const headers: Record<string, string> = {};
  const originalFetch = globalThis.fetch;
  const originalLog = console.log;
  const originalErr = console.error;
  const originalWarn = console.warn;
  const originalInfo = console.info;
  const env = { ...process.env };
  process.env.SUPABASE_URL = 'https://example.invalid';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_synthetic_test_value';
  if (options.notify) {
    process.env.RESEND_API_KEY = 're_synthetic_test_value';
    process.env.GET_STARTED_NOTIFY_EMAIL = 'owner@example.invalid';
  } else {
    delete process.env.RESEND_API_KEY;
    delete process.env.GET_STARTED_NOTIFY_EMAIL;
  }
  console.log = () => {};
  console.error = () => {};
  console.warn = () => {};
  console.info = () => {};
  globalThis.fetch = (async (url: unknown, init?: { body?: string }) => {
    calls.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : {} });
    if (String(url).includes('/rest/v1/je_school_demo_requests')) {
      const code = options.supabaseStatus ?? 201;
      return new Response(code >= 400 ? 'missing' : JSON.stringify([{ id: 'row-1' }]), { status: code });
    }
    return new Response('{}', { status: 200 });
  }) as typeof fetch;
  try {
    const startedAt = options.omitStartedAt ? undefined : new Date(Date.now() - 5_000).toISOString();
    await handler({
      method: 'POST',
      headers: { 'x-forwarded-for': options.ip ?? '198.51.100.10', 'user-agent': 'node-test' },
      body: { source: 'school-demo', startedAt, website: '', ...VALID, ...body },
    } as never, {
      setHeader(key: string, value: string) { headers[key] = value; },
      status(value: number) { status = value; return this; },
      send(value: string) { payload = JSON.parse(value); return this; },
      json(value: Record<string, unknown>) { payload = value; return this; },
      end() { return this; },
    } as never);
  } finally {
    globalThis.fetch = originalFetch;
    console.log = originalLog;
    console.error = originalErr;
    console.warn = originalWarn;
    console.info = originalInfo;
    process.env = env;
  }
  return { status, payload, calls, headers };
}

test('API: a valid request is stored once with the referrer code, and no email goes to the school', async () => {
  const r = await post({}, { ip: '198.51.100.11', notify: true });
  assert.equal(r.status, 200);
  assert.equal(r.payload.ok, true);
  const insert = r.calls.filter((c) => c.url.includes('/rest/v1/je_school_demo_requests'));
  assert.equal(insert.length, 1);
  const row = insert[0].body;
  assert.equal(row.school_name, 'Test Grammar School');
  assert.equal(row.city, 'Testville');
  assert.equal(row.region, 'Test Province');
  assert.equal(row.student_count, 1250);
  assert.deepEqual(row.grade_levels, ['nursery_prep', 'grade_1_2']);
  assert.equal(row.referrer_code, 'ALI-PK1');
  assert.equal(row.status, 'new');
  assert.equal(row.consent_contact, true);
  const emails = r.calls.filter((c) => c.url.includes('api.resend.com'));
  assert.equal(emails.length, 1, 'one internal notice');
  assert.deepEqual(emails[0].body.to, ['owner@example.invalid'], 'the notice goes to the owner only, never to the school');
  assert.match(String(emails[0].body.subject), /ref ALI-PK1/);
  assert.equal(r.headers['Cache-Control'], 'no-store');
});

test('API: without mail settings the request is still stored and nothing is emailed', async () => {
  const r = await post({}, { ip: '198.51.100.12' });
  assert.equal(r.status, 200);
  assert.equal(r.calls.filter((c) => c.url.includes('api.resend.com')).length, 0);
});

test('API: honeypot is answered like a success but writes nothing', async () => {
  const r = await post({ website: 'http://spam.test' }, { ip: '198.51.100.13' });
  assert.equal(r.status, 200);
  assert.equal(r.payload.submissionId, 'spam-rejected');
  assert.equal(r.calls.length, 0);
});

test('API: a request with no start time is treated as spam', async () => {
  const r = await post({}, { ip: '198.51.100.14', omitStartedAt: true });
  assert.equal(r.payload.submissionId, 'spam-rejected');
  assert.equal(r.calls.length, 0);
});

test('API: validation errors name the field and write nothing', async () => {
  const r = await post({ contactEmail: 'nope' }, { ip: '198.51.100.15' });
  assert.equal(r.status, 400);
  assert.equal(r.payload.field, 'contactEmail');
  assert.equal(r.calls.length, 0);
});

test('API: while the table does not exist (draft migration not applied) the answer is storage_unavailable, not a success', async () => {
  const r = await post({}, { ip: '198.51.100.16', supabaseStatus: 404 });
  assert.equal(r.status, 502);
  assert.equal(r.payload.error, 'storage_unavailable');
});

test('API: the sixth request from one address in five minutes is refused', async () => {
  const ip = '198.51.100.17';
  const statuses: number[] = [];
  for (let i = 0; i < 7; i += 1) statuses.push((await post({}, { ip })).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 200, 429]);
});

test('API: other get-started sources are untouched (the school branch only answers source "school-demo")', () => {
  const source = readFileSync('api/get-started.ts', 'utf8');
  assert.match(source, /source === 'student-academy'/);
  assert.match(source, /source === 'school-demo'/);
});

test('the page is unlisted: noindex, no canonical or alternates, out of the sitemap, English only, header rule present', () => {
  assert.equal(resolveLocalizedRoute(PATH).pathname, PATH);
  assert.ok(!getExpectedPublicIndexableRoutes().includes(PATH));
  const m = resolveRouteMetadata(PATH);
  assert.equal(m.robots, 'noindex, nofollow');
  assert.equal(m.canonical, undefined);
  assert.equal(m.alternates, undefined);
  assert.doesNotMatch(m.description, /₫|US\$|\$\d|\d{3}[.,]\d{3}/, 'no price in the description');
  assert.ok(getPrerenderRoutes().includes(PATH), 'prerendered so the noindex tag is in the HTML');
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const rule = vercel.headers.find((h: { source: string }) => h.source === '/schools/(.*)');
  assert.ok(rule?.headers.some((h: { key: string; value: string }) => h.key === 'X-Robots-Tag' && h.value.includes('noindex')));
  assert.doesNotMatch(readFileSync('public/robots.txt', 'utf8'), /schools/, 'robots.txt must not name the unlisted URL');
});

test('the Zalo chat button is off on this page', () => {
  assert.equal(isZaloFloatHidden(PATH), true);
});

test('nothing on the site links to the page', () => {
  const allowed = new Set([
    'src/App.tsx',
    'src/i18n/routing.ts',
    'src/lib/routeMetadata.ts',
    'src/lib/zaloFloat.ts',
    'src/components/SchoolDemoRequestPage.tsx',
  ]);
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
  for (const file of walk('src')) {
    if (allowed.has(file) || !/\.(tsx?|json|html|css)$/.test(file)) continue;
    assert.ok(!readFileSync(file, 'utf8').includes('schools/demo-request'), `${file} must not link the unlisted page`);
  }
});

test('the page: one form, a visible referrer field, a honeypot, a consent box, and no price or exam claim', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const html = await renderRoute(PATH);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>') + 7);
  for (const name of ['schoolName', 'city', 'region', 'country', 'studentCount', 'gradeLevels', 'contactEmail', 'referrerCode', 'consentContact', 'website']) {
    assert.ok(main.includes(`name="${name}"`), `field ${name}`);
  }
  assert.match(main, /<form[^>]*method="post"/);
  assert.doesNotMatch(main, /₫|US\$|\$\s?\d|\bUSD\b|\bPKR\b|\bRs\.?\s?\d/i, 'no price or currency amount');
  assert.doesNotMatch(main, /cambridge|guarantee|certified|approved/i, 'no exam or outcome claim on a form page');
  assert.doesNotMatch(html, /<footer/i, 'site chrome is off');
});
