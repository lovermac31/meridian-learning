import { STORY_CLUB_ENROLMENT_OPEN, STORY_CLUB_WAITING } from '../src/config/storyClubOffer';
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/sample-pack';
import { sellEverything } from './helpers/everything-on-sale';

const pauseAgain = sellEverything(); // tests of products on sale; the pause is tested last, below

const schema = {
  'Lead Name': { type: 'title' },
  Email: { type: 'email' },
  'Contact (Zalo / Phone)': { type: 'phone_number' },
  'Preferred Channel': { type: 'select' },
  Source: { type: 'select' },
  'UTM / Raw Source': { type: 'rich_text' },
  'Lifecycle Stage': { type: 'select' },
  'Next Action': { type: 'rich_text' },
};

// `pages` keeps what was stored, because Notion returns the whole page from a query.
type MockNotion = { ids: Set<string>; pages?: Map<string, unknown> };

async function submit(body: Record<string, unknown>, ip: string, options: { notion?: 'up' | 'down' | 'slow' | 'hang'; database?: MockNotion; email?: boolean; reservation?: 'up' | 'down' | 'new'; codes?: Set<string>; userAgent?: string | null } = {}) {
  const originalFetch = globalThis.fetch;
  const originalEnv = {
    token: process.env.NOTION_TOKEN,
    dbId: process.env.NOTION_LEADS_DB_ID,
    resend: process.env.RESEND_API_KEY,
    notify: process.env.GET_STARTED_NOTIFY_EMAIL,
    from: process.env.GET_STARTED_FROM_EMAIL,
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseKey: process.env.SUPABASE_WRITE_KEY,
  };
  const originalConsole = { info: console.info, warn: console.warn, error: console.error };
  const logs: string[] = [];
  const writes: Record<string, unknown>[] = [];
  let emailCalls = 0;
  let reservationCalls = 0;
  const database = options.database ?? { ids: new Set<string>() };
  let statusCode = 200;
  let responseBody: unknown;
  globalThis.fetch = (async (input, init) => {
    const url = String(input);
    if (url === 'https://api.resend.com/emails') {
      emailCalls++;
      return new Response(JSON.stringify({ id: 'mock-email' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    // Read-only lookup: 'up' means the order already holds a code; `codes` keeps rows between two calls.
    if (url.endsWith('/rpc/story_club_payment_status')) {
      if (options.reservation === 'down') return new Response('Synthetic RPC outage', { status: 503 });
      const { p_memo } = JSON.parse(String(init?.body)) as { p_memo: string };
      const held = options.codes ? options.codes.has(p_memo) : options.reservation !== 'new';
      return new Response(JSON.stringify({ status: held ? 'unpaid' : 'not_found' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (url.endsWith('/rpc/create_story_club_reservation')) {
      reservationCalls++;
      if (options.reservation === 'down') return new Response('Synthetic RPC outage', { status: 503 });
      const payload = JSON.parse(String(init?.body)) as { p_submission_id: string };
      const memo = `SC-${payload.p_submission_id.replace(/-/g, '').slice(-6).toUpperCase()}`;
      const created = options.codes ? !options.codes.has(memo) : options.reservation === 'new';
      options.codes?.add(memo);
      return new Response(JSON.stringify({ memo, created }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (url.startsWith('https://api.notion.com/') && options.notion === 'hang') return new Promise<Response>(() => {});
    if (url.startsWith('https://api.notion.com/') && options.notion === 'slow') await new Promise((resolve) => setTimeout(resolve, 50));
    if (url.includes('/databases/') && url.endsWith('/query')) {
      if (options.notion === 'down') return new Response('Synthetic Notion outage', { status: 503 });
      const payload = JSON.parse(String(init?.body)) as { filter?: { property?: string; rich_text?: { contains?: string } } };
      const id = payload.filter?.rich_text?.contains?.replace('registration_id: ', '') ?? '';
      return new Response(JSON.stringify({ results: database.ids.has(id) ? [{ id: 'mock-existing', properties: database.pages?.get(id) }] : [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (url.includes('/databases/')) {
      if (options.notion === 'down') return new Response('Synthetic Notion outage', { status: 503 });
      return new Response(JSON.stringify({ properties: schema }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (url.endsWith('/pages') && init?.method === 'POST') {
      if (options.notion === 'down') return new Response('Synthetic Notion outage', { status: 503 });
      writes.push(JSON.parse(String(init.body)) as Record<string, unknown>);
      const record = writes.at(-1) as { properties?: { 'UTM / Raw Source'?: { rich_text?: Array<{ text?: { content?: string } }> } } };
      const notes = record.properties?.['UTM / Raw Source']?.rich_text?.[0]?.text?.content ?? '';
      const match = notes.match(/registration_id: ([^ ·]+)/);
      if (match) { database.ids.add(match[1]); (database.pages ??= new Map()).set(match[1], record.properties); }
      return new Response(JSON.stringify({ id: 'mock-notion-page' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    throw new Error('Unexpected network request in sample-pack handler test');
  }) as typeof fetch;
  process.env.NOTION_TOKEN = 'unit-test-token-do-not-log';
  delete process.env.NOTION_LEADS_DB_ID;
  delete process.env.RESEND_API_KEY;
  delete process.env.GET_STARTED_NOTIFY_EMAIL;
  delete process.env.GET_STARTED_FROM_EMAIL;
  process.env.SUPABASE_URL = 'http://127.0.0.1:55421';
  process.env.SUPABASE_WRITE_KEY = 'sb_secret_synthetic-reservation-key';
  if (options.email) {
    process.env.RESEND_API_KEY = 'synthetic-resend-key';
    process.env.GET_STARTED_NOTIFY_EMAIL = 'synthetic-notify@example.invalid';
  }
  for (const method of ['info', 'warn', 'error'] as const) {
    console[method] = ((...args: unknown[]) => { logs.push(JSON.stringify(args)); }) as typeof console[typeof method];
  }
  const res = {
    setHeader() { return this; },
    status(code: number) { statusCode = code; return this; },
    json(body: unknown) { responseBody = body; return this; },
  };
  try {
    await handler({
      method: 'POST',
      headers: { 'x-forwarded-for': ip, 'content-type': 'application/json', ...(options.userAgent === null ? {} : { 'user-agent': options.userAgent ?? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1' }) },
      body: { consent: true, locale: 'en', placement: 'home', startedAt: new Date(Date.now() - 31_000).toISOString(), ...(body.product && body.intent !== 'prepare_payment' ? { email: 'parent@example.test', location: 'VN' } : {}), ...body },
    } as never, res as never);
    return { statusCode, responseBody: responseBody as Record<string, unknown> | undefined, writes, logs, database, emailCalls, reservationCalls };
  } finally {
    globalThis.fetch = originalFetch;
    for (const method of ['info', 'warn', 'error'] as const) console[method] = originalConsole[method];
    if (originalEnv.token === undefined) delete process.env.NOTION_TOKEN; else process.env.NOTION_TOKEN = originalEnv.token;
    if (originalEnv.dbId === undefined) delete process.env.NOTION_LEADS_DB_ID; else process.env.NOTION_LEADS_DB_ID = originalEnv.dbId;
    if (originalEnv.resend === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = originalEnv.resend;
    if (originalEnv.notify === undefined) delete process.env.GET_STARTED_NOTIFY_EMAIL; else process.env.GET_STARTED_NOTIFY_EMAIL = originalEnv.notify;
    if (originalEnv.from === undefined) delete process.env.GET_STARTED_FROM_EMAIL; else process.env.GET_STARTED_FROM_EMAIL = originalEnv.from;
    if (originalEnv.supabaseUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = originalEnv.supabaseUrl;
    if (originalEnv.supabaseKey === undefined) delete process.env.SUPABASE_WRITE_KEY; else process.env.SUPABASE_WRITE_KEY = originalEnv.supabaseKey;
  }
}

test('sample-pack API returns a localized 400 when both reply channels are missing', async () => {
  const result = await submit({ consent: true }, '198.51.100.41');
  assert.equal(result.statusCode, 400);
  assert.equal(result.responseBody?.error, 'contact');
  assert.equal(result.responseBody?.message, 'Enter a Zalo number or an email.');
  assert.equal(result.writes.length, 0);
});

test('sample-pack API accepts a phone-only lead and writes normalized +84 to the Notion phone property', async () => {
  const result = await submit({ phone: '0396 085.076' }, '198.51.100.42');
  assert.equal(result.statusCode, 200);
  const properties = result.writes[0].properties as Record<string, Record<string, unknown>>;
  assert.equal((properties['Contact (Zalo / Phone)'].phone_number), '+84396085076');
  assert.equal(properties.Email, undefined);
  assert.equal((properties['Preferred Channel'].select as { name: string }).name, 'Zalo');
});

test('sample-pack API accepts email-only submissions', async () => {
  const result = await submit({ email: 'Parent@Example.com' }, '198.51.100.43');
  assert.equal(result.statusCode, 200);
  const properties = result.writes[0].properties as Record<string, Record<string, unknown>>;
  assert.equal((properties.Email.email), 'parent@example.com');
  assert.equal(properties['Contact (Zalo / Phone)'], undefined);
  assert.equal((properties['Preferred Channel'].select as { name: string }).name, 'Email');
});

test('sample-pack API rejects an invalid phone even when email is also supplied', async () => {
  const result = await submit({ phone: '12345', email: 'parent@example.com' }, '198.51.100.44');
  assert.equal(result.statusCode, 400);
  assert.equal(result.responseBody?.error, 'phone');
  assert.equal(result.responseBody?.message, 'Enter a valid phone number for the selected country.');
  assert.equal(result.writes.length, 0);
});

test('sample-pack API retains the 30-second start-time guard and website honeypot', async () => {
  const tooFast = await submit({ phone: '0396085076', startedAt: new Date(Date.now() - 29_000).toISOString() }, '198.51.100.46');
  assert.equal(tooFast.statusCode, 400);
  assert.equal(tooFast.responseBody?.error, 'Submission could not be accepted.');
  assert.equal(tooFast.writes.length, 0);
  const honeypot = await submit({ phone: '0396085076', website: 'filled' }, '198.51.100.47');
  assert.equal(honeypot.statusCode, 400);
  assert.equal(honeypot.writes.length, 0);
});

test('Story Club reserve accepts a valid short-form lead with product and UTM context', async () => {
  const result = await submit({
    name: 'Synthetic Parent', phone: '0396 085 076', childAge: '7', group: 'sat-0900', product: 'story-club',
    submissionKey: '123e4567-e89b-42d3-a456-426614174000',
    utm_source: 'reserve', utm_content: 'story-club-reserve', utm_medium: 'social', utm_campaign: 'autumn', utm_term: 'story time', startedAt: new Date(Date.now() - 2_000).toISOString(),
  }, '198.51.100.48');
  assert.equal(result.statusCode, 200);
  assert.match(String(result.responseBody?.memo), /^SC-[A-Z0-9]{6}$/);
  const properties = result.writes[0].properties as Record<string, Record<string, any>>;
  const notes = properties['UTM / Raw Source'].rich_text[0].text.content as string;
  assert.match(notes, /product: story-club/);
  assert.match(notes, /utm_source: reserve/);
  assert.match(notes, /utm_content: story-club-reserve/);
  assert.match(notes, /utm_medium: social/);
  assert.match(notes, /utm_campaign: autumn/);
  assert.match(notes, /utm_term: story time/);
  assert.match(notes, /preferred group: sat-0900/);
  assert.equal(result.logs.join('\n').includes('0396 085 076'), false);
});

test('Story Club accepts valid English and Vietnamese submissions through the mocked CRM writer', async () => {
  for (const [locale, ip] of [['en', '198.51.100.61'], ['vi', '198.51.100.62']] as const) {
    const result = await submit({
      locale, name: 'Synthetic Parent', phone: '0396 085 076', childAge: '7', group: 'sat-0900', product: 'story-club',
      submissionKey: locale === 'en' ? '223e4567-e89b-42d3-a456-426614174000' : '323e4567-e89b-42d3-a456-426614174000',
    }, ip);
    assert.equal(result.statusCode, 200, locale);
    assert.equal(result.responseBody?.ok, true, locale);
    assert.equal(result.writes.length, 1, locale);
  }
});

test('Story Club rejects an invalid Zalo number, a filled honeypot and a too-fast submission', async () => {
  const key = '423e4567-e89b-42d3-a456-426614174000';
  const base = { name: 'Synthetic Parent', childAge: '7', group: 'sat-0900', product: 'story-club', submissionKey: key };
  const badZalo = await submit({ ...base, phone: '12345' }, '198.51.100.63');
  assert.equal(badZalo.statusCode, 400);
  assert.equal(badZalo.responseBody?.error, 'phone');
  assert.equal(badZalo.writes.length, 0);

  const honeypot = await submit({ ...base, phone: '0396 085 076', website: 'Synthetic bot' }, '198.51.100.64');
  assert.equal(honeypot.statusCode, 400);
  assert.equal(honeypot.writes.length, 0);

  const tooFast = await submit({ ...base, phone: '0396 085 076', startedAt: new Date().toISOString() }, '198.51.100.65');
  assert.equal(tooFast.statusCode, 400);
  assert.equal(tooFast.responseBody?.error, 'Submission could not be accepted.');
  assert.equal(tooFast.writes.length, 0);
});

test('Notion outage keeps the reserve thank-you response when the mocked email fallback succeeds; logs omit PII', async () => {
  const result = await submit({
    name: 'Synthetic Private Parent', phone: '0396 085 076', childAge: '7', group: 'sat-0900', product: 'story-club',
    submissionKey: '523e4567-e89b-42d3-a456-426614174000',
  }, '198.51.100.66', { notion: 'down', email: true });
  assert.equal(result.statusCode, 200);
  assert.equal(result.responseBody?.ok, true);
  const logs = result.logs.join('\n');
  assert.match(logs, /"notionOk":false/);
  assert.equal(logs.includes('Synthetic Private Parent'), false);
  assert.equal(logs.includes('0396 085 076'), false);
  assert.equal(result.writes.length, 0);
});

test('Story Club duplicate submission reuses its key and does not create a second CRM page or email', async () => {
  const database = { ids: new Set<string>() };
  const body = {
    name: 'Synthetic Parent', phone: '0396 085 076', childAge: '7', group: 'sat-0900', product: 'story-club',
    submissionKey: '623e4567-e89b-42d3-a456-426614174000',
  };
  const first = await submit(body, '198.51.100.67', { database, email: true });
  const second = await submit(body, '198.51.100.67', { database, email: true });
  assert.equal(first.statusCode, 200);
  assert.equal(first.responseBody?.memo, second.responseBody?.memo);
  assert.equal(first.writes.length, 1);
  assert.equal(second.statusCode, 200);
  assert.equal(second.writes.length, 0);
  assert.equal(second.logs.join('\n').includes('duplicate_skipped'), true);
  assert.equal(first.emailCalls, 1);
  assert.equal(second.emailCalls, 0);
});

test('Story Club reservation persistence outage fails closed before CRM/email and exposes no memo', async () => {
  const result = await submit({
    name: 'Synthetic Parent', phone: '0396 085 076', childAge: '7', group: 'sat-0900', product: 'story-club',
    submissionKey: '723e4567-e89b-42d3-a456-426614174000',
  }, '198.51.100.68', { reservation: 'down', email: true });
  assert.equal(result.statusCode, 503);
  assert.equal(result.responseBody?.memo, undefined);
  assert.equal(result.writes.length, 0);
  assert.equal(result.emailCalls, 0);
  assert.equal(result.reservationCalls, STORY_CLUB_ENROLMENT_OPEN ? 1 : 0, 'closed: the read-only lookup fails first');
});

test('Story Club reserve rejects invalid age, group and product at the existing endpoint', async () => {
  const base = { name: 'Synthetic Parent', phone: '0396 085 076', product: 'story-club', startedAt: new Date(Date.now() - 2_000).toISOString() };
  const invalidAge = await submit({ ...base, childAge: '9', group: 'sat-0900' }, '198.51.100.49');
  assert.equal(invalidAge.statusCode, 400);
  assert.equal(invalidAge.writes.length, 0);
  const invalidGroup = await submit({ ...base, childAge: '7', group: 'unknown' }, '198.51.100.50');
  assert.equal(invalidGroup.statusCode, 400);
  const invalidProduct = await submit({ product: 'other', phone: '0396 085 076' }, '198.51.100.51');
  assert.equal(invalidProduct.statusCode, 400);
});

test('sample-pack server logs never contain the submitted or normalized phone number', async () => {
  const result = await submit({ phone: '0396 085.076' }, '198.51.100.45');
  const output = result.logs.join('\n');
  assert.equal(output.includes('0396 085.076'), false);
  assert.equal(output.includes('+84396085076'), false);
});

// Full handler coverage uses only the synthetic Notion/RPC transport above. The nine paused products (audit fix 4,
// 11 Nov 2026) are covered by the rejection test below instead.
for (const [i, product] of ['baseline', 'one-to-one', 'printable-pack', 'parent-pack-l1', 'parent-pack-l2', 'parent-pack-l3', 'holiday-reading-challenge', 'teacher-pack-l1', 'student-workbook-l1', 'mango-l2', 'word-fossil-flashcards-l1', 'thinking-cycle-set', 'thinking-cycle-posters', 'reasoning-assessment-kit', 'centre-licence', 'teacher-training-course', 'pilot-class-kit', 'curriculum-overview', 'ielts-speaking-ladder', 'ielts-one-to-one-starter', 'ielts-cue-card-bank', 'writing-baseline', 'ielts-writing-ladder-task2', 'ielts-writing-task1-method', 'ielts-essay-bank-task2', 'ielts-writing-teacher-pack'].entries()) {
  test(`${product}: only name and Zalo, server memo persisted to CRM, stable retries`, async () => {
    const database = { ids: new Set<string>() };
    const body = {
      product, name: 'Synthetic Parent', phone: '0396085076', consent: true, locale: 'en',
      childAge: '', group: '', submissionKey: '22222222-2222-4222-8222-222222222222',
      startedAt: new Date(Date.now() - 2000).toISOString(),
    };
    const first = await submit(body, `198.51.100.${100 + i}`, { database });
    assert.equal(first.statusCode, 200);
    assert.match(String(first.responseBody?.memo), /^(BL|1T|PR[A-Z0-9]{2})-[A-Z0-9]{6}$/);
    assert.equal(first.reservationCalls, 0, 'non-SC checkout cannot call the Story Club DB');
    const notes = JSON.stringify(first.writes);
    assert.ok(notes.includes(`payment memo: ${first.responseBody?.memo}`));
    assert.match(notes, /payment amount VND: /);
    assert.match(notes, /child age: not given/);
    assert.match(notes, /preferred group: not given/);
    const second = await submit(body, `198.51.100.${100 + i}`, { database });
    assert.equal(second.responseBody?.memo, first.responseBody?.memo);
    assert.equal(second.writes.length, 0);
  });
}

test('Story Club accepts empty optional fields while preserving canonical reservation', async () => {
  const result = await submit({ product: 'story-club', name: 'Synthetic Parent', phone: '0396085076', consent: true,
    submissionKey: '33333333-3333-4333-8333-333333333333', startedAt: new Date(Date.now() - 2000).toISOString(),
  }, '198.51.100.180');
  assert.equal(result.statusCode, 200);
  assert.equal(result.reservationCalls, 1);
  assert.match(JSON.stringify(result.writes), /child age: not given/);
  assert.match(JSON.stringify(result.writes), /preferred group: not given/);
});

test('non-SC checkout fails closed without a stored memo even when email works', async () => {
  const result = await submit({ product: 'baseline', name: 'Synthetic Parent', phone: '0396085076', consent: true,
    submissionKey: '44444444-4444-4444-8444-444444444444', startedAt: new Date(Date.now() - 2000).toISOString(),
  }, '198.51.100.181', { notion: 'down', email: true });
  assert.equal(result.statusCode, 502);
  assert.equal(result.responseBody?.memo, undefined);
  assert.equal(result.reservationCalls, 0);
});

// Jay, 24 Dec 2026: no sale without proven delivery. A paused product gets no payment code, whichever site asks for it.
test('no paused product gets a payment code; the automatically delivered workbook still does', async () => {
  const { PAUSED_PRODUCTS } = await import('../api/sample-pack');
  pauseAgain();
  // Everything else about the request is valid (email and consent included), so a refusal here is the pause itself.
  const ask = (product: string, i: number) => submit({ intent: 'prepare_payment', product, email: 'buyer@example.invalid', consent: true, submissionKey: `66666666-6666-4666-8666-6666666666${String(i).padStart(2, '0')}`, startedAt: new Date(Date.now() - 2000).toISOString(), website: '' }, `198.51.100.${i + 1}`);
  assert.ok(PAUSED_PRODUCTS.size > 40);
  for (const [i, product] of [...PAUSED_PRODUCTS].entries()) {
    const refused = await ask(product, i);
    assert.equal(refused.statusCode, 400, product);
    assert.match(String(refused.responseBody?.error), /product|invalid_order/, `${product}: refused because it is paused`);
    assert.equal(refused.responseBody?.memo, undefined, product);
  }
  const open = await ask('rr-l1-wind-sun-yellow-coat', 90);
  assert.equal(open.statusCode, 200);
  assert.match(String(open.responseBody?.memo), /^PR1B-[A-Z0-9]{6}$/);
  sellEverything();
});

test('audit fix 6: prepare_payment has its own rate-limit key with a higher ceiling; the forms keep 5 per 10 minutes', async () => {
  const { RATE_LIMITS, rateLimitFor } = await import('../api/sample-pack');
  assert.equal(rateLimitFor({ intent: 'prepare_payment' }).key, 'prepare-payment');
  assert.equal(rateLimitFor({ name: 'x' }).key, 'sample-pack');
  assert.equal(rateLimitFor(undefined).key, 'sample-pack');
  assert.ok(RATE_LIMITS.preparePayment.max > RATE_LIMITS.form.max);
  assert.equal(RATE_LIMITS.form.max, 5);
  // One IP: six payment codes in a row still work (the old shared key stopped at five), and they do not use up the
  // free-sample form's allowance.
  const ip = '198.51.100.230';
  for (let n = 0; n < 6; n++) {
    const result = await submit({ intent: 'prepare_payment', product: 'mango-l2', submissionKey: `55555555-5555-4555-8555-55555555555${n}`, website: '' }, ip);
    assert.equal(result.statusCode, 200, `payment code ${n + 1}`);
    assert.match(String(result.responseBody?.memo), /^PR1A-[A-Z0-9]{6}$/);
  }
  const form = await submit({ phone: '0396085076' }, ip);
  assert.equal(form.statusCode, 200, 'the free-sample form still has its own allowance');
});

// Review fix 4 (12 Nov 2026): the amount the server returns for the Story Club QR, with a literal expectation at the list price (the 440000 offer tier was deleted on 30 Nov 2026).
for (const [label, now, expected] of [
  ['list price', '2026-11-28T13:00:01+07:00', 590000],
] as const) {
  test(`prepare_payment returns the Story Club amount for the ${label}: ${expected}`, { skip: STORY_CLUB_ENROLMENT_OPEN ? false : 'Story Club enrolment is closed' }, async () => {
    mock.timers.enable({ apis: ['Date'], now: new Date(now) });
    try {
      const prepare = await submit({ intent: 'prepare_payment', product: 'story-club', submissionKey: '66666666-6666-4666-8666-666666666666', website: '' }, `198.51.100.${expected % 200}`);
      assert.equal(prepare.statusCode, 200);
      assert.equal(prepare.responseBody?.amount, expected);
      assert.match(String(prepare.responseBody?.memo), /^SC-/);
    } finally {
      mock.timers.reset();
    }
  });
}

test('prepare_payment for other products still returns no discounted amount change: Baseline stays 690000', async () => {
  const prepare = await submit({ intent: 'prepare_payment', product: 'baseline', submissionKey: '77777777-7777-4777-8777-777777777777', website: '' }, '198.51.100.77');
  assert.equal(prepare.statusCode, 200);
  assert.equal(prepare.responseBody?.amount, 690000);
});

const SC_KEY = '88888888-8888-4888-8888-88888888888';

test('bot guard: a Story Club payment code is refused for scripts and instant clicks, and no reservation row or Notion lead is made', async () => {
  const cases: Array<[string, Record<string, unknown>, { userAgent?: string | null }]> = [
    ['no User-Agent', {}, { userAgent: null }],
    ['curl', {}, { userAgent: 'curl/8.4.0' }],
    ['headless Chrome', {}, { userAgent: 'Mozilla/5.0 HeadlessChrome/120.0 Safari/537.36' }],
    ['no page-load time', { startedAt: '' }, {}],
    ['garbled page-load time', { startedAt: 'not-a-date' }, {}],
    ['click 200 ms after load', { startedAt: new Date(Date.now() - 200).toISOString() }, {}],
    ['filled honeypot', { website: 'https://spam.example' }, {}],
  ];
  for (const [index, [label, extra, options]] of cases.entries()) {
    const result = await submit({ intent: 'prepare_payment', product: 'story-club', submissionKey: `${SC_KEY}${index}`, website: '', ...extra }, `198.51.100.${150 + index}`, options);
    assert.equal(result.statusCode, 400, label);
    assert.equal(result.reservationCalls, 0, `${label}: no reservation row`);
    assert.equal(result.writes.length, 0, `${label}: no Notion lead`);
  }
});

test('bot guard: a parent on a normal phone gets a Story Club code, including a phone whose clock runs ahead', { skip: STORY_CLUB_ENROLMENT_OPEN ? false : 'Story Club enrolment is closed' }, async () => {
  for (const [index, startedAt] of [new Date(Date.now() - 20_000).toISOString(), new Date(Date.now() + 90_000).toISOString(), new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString()].entries()) {
    const result = await submit({ intent: 'prepare_payment', product: 'story-club', submissionKey: `${SC_KEY}${index}`, website: '', startedAt }, `198.51.100.${170 + index}`);
    assert.equal(result.statusCode, 200);
    assert.match(String(result.responseBody?.memo), /^SC-[A-Z0-9]{6}$/);
    assert.equal(result.reservationCalls, 1);
  }
});

test('bot guard: the guard applies to Story Club only; other products keep their old rules', async () => {
  const result = await submit({ intent: 'prepare_payment', product: 'baseline', submissionKey: '99999999-9999-4999-8999-999999999999', website: '', startedAt: '' }, '198.51.100.180', { userAgent: null });
  assert.equal(result.statusCode, 200);
  assert.equal(result.reservationCalls, 0);
});

test('bot guard: storyClubCodeRefusal is pure and names the reason', async () => {
  const { storyClubCodeRefusal } = await import('../api/sample-pack');
  const ua = { 'user-agent': 'Mozilla/5.0 (Linux; Android 14) Mobile Safari/537.36' };
  const now = Date.parse('2026-12-01T10:00:00Z');
  const ok = { intent: 'prepare_payment', product: 'story-club', startedAt: '2026-12-01T09:59:50Z' };
  assert.equal(storyClubCodeRefusal(ok, ua, 'POST', now), null);
  assert.equal(storyClubCodeRefusal({ ...ok, startedAt: '2026-12-01T09:59:58Z' }, ua, 'POST', now), 'submission_timing');
  assert.equal(storyClubCodeRefusal(ok, {}, 'POST', now), 'automated_client');
  assert.equal(storyClubCodeRefusal({ ...ok, product: 'baseline', startedAt: '' }, {}, 'POST', now), null);
  assert.equal(storyClubCodeRefusal({ ...ok, intent: 'contact' }, {}, 'POST', now), null);
});

// The order lead is the only record of who is about to pay. It used to be written without waiting, so the server could
// stop before the write finished and the order was lost without a trace.
const LEAD_KEY = '99999999-9999-4999-8999-99999999999';

test('prepare_payment waits for the order lead to be saved before it answers', async () => {
  const result = await submit({ intent: 'prepare_payment', product: 'baseline', submissionKey: `${LEAD_KEY}1`, website: '' }, '198.51.100.241', { notion: 'slow' });
  assert.equal(result.statusCode, 200);
  assert.equal(result.writes.length, 1, 'the lead is stored by the time the customer gets the code');
  assert.doesNotMatch(result.logs.join('\n'), /payment_lead_/);
});

for (const [n, notion, reason] of [[2, 'down', 'payment_lead_'], [3, 'hang', 'payment_lead_timeout']] as const) {
  test(`prepare_payment still gives the code when the lead save fails (${notion}), and logs it without personal data`, async () => {
    const started = Date.now();
    const result = await submit({ intent: 'prepare_payment', product: 'baseline', submissionKey: `${LEAD_KEY}${n}`, website: '', name: 'Synthetic Person', phone: '0396085076' }, `198.51.100.24${n}`, { notion });
    assert.equal(result.statusCode, 200);
    assert.equal(result.responseBody?.amount, 690000);
    assert.ok(result.responseBody?.memo);
    assert.equal(result.writes.length, 0);
    assert.ok(Date.now() - started < 6_000, 'the wait stays within the existing 4-second limit');
    const failures = result.logs.filter((line) => line.includes(reason));
    assert.equal(failures.length, 1);
    assert.match(failures[0], /notion_write_failed/);
    assert.match(failures[0], new RegExp(`${LEAD_KEY}${n}`), 'the order reference is there to follow up');
    assert.doesNotMatch(result.logs.join('\n'), /Synthetic Person|396085076|unit-test-token/);
    assert.ok(!result.logs.join('\n').includes(String(result.responseBody?.memo)), 'the transfer code is not logged');
  });
}

test('Story Club enrolment closed: no new payment code, no reservation and nothing stored', { skip: STORY_CLUB_ENROLMENT_OPEN }, async () => {
  const result = await submit({ intent: 'prepare_payment', product: 'story-club', submissionKey: '77777777-7777-4777-8777-777777777777', website: '', startedAt: new Date(Date.now() - 20_000).toISOString() }, '198.51.100.181');
  assert.equal(result.statusCode, 400);
  assert.deepEqual(result.responseBody, { ok: false, error: 'offer_closed' });
  assert.equal(result.reservationCalls, 0);
});

test('Story Club enrolment closed: contact details without an earlier code get no code and are not stored', { skip: STORY_CLUB_ENROLMENT_OPEN }, async () => {
  const body = { name: 'Synthetic Parent', phone: '0900000000', product: 'story-club', submissionKey: '88888888-8888-4888-8888-888888888888', website: '' };
  const fresh = await submit(body, '198.51.100.182', { reservation: 'new' });
  assert.equal(fresh.statusCode, 400);
  assert.equal(fresh.responseBody?.error, 'offer_closed');
  assert.equal(fresh.responseBody?.message, STORY_CLUB_WAITING.en.line);
  assert.equal(fresh.responseBody?.memo, undefined);
  assert.equal(fresh.writes.length, 0);
  assert.equal(fresh.reservationCalls, 0, 'a refused request creates no reservation row');
  const holder = await submit(body, '198.51.100.183');
  assert.equal(holder.statusCode, 200, 'a parent who already holds a code can still send contact details');
});

test('Story Club enrolment closed: sending the same refused form again is still refused', { skip: STORY_CLUB_ENROLMENT_OPEN }, async () => {
  const body = { name: 'Synthetic Parent', phone: '0900000000', product: 'story-club', submissionKey: '99999999-9999-4999-8999-999999999999', website: '' };
  const codes = new Set<string>();
  for (const attempt of ['first', 'second']) {
    const result = await submit(body, '198.51.100.184', { codes, email: true });
    assert.equal(result.statusCode, 400, attempt);
    assert.equal(result.responseBody?.error, 'offer_closed', attempt);
    assert.equal(result.responseBody?.memo, undefined, attempt);
    assert.equal(result.reservationCalls, 0, attempt);
    assert.equal(result.writes.length + result.emailCalls, 0, attempt);
  }
  assert.equal(codes.size, 0, 'no code exists afterwards');
});
