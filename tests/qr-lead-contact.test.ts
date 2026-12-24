import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import handler from '../api/sample-pack';
import { sellEverything } from './helpers/everything-on-sale';

sellEverything(); // tests of products on sale; the live pause is in paused-products.test.ts

// ADR-20261224-BUILD-LEADCAPTURE: "Get my payment code" stores a "(QR prepared)" lead with no contact details. The contact form
// sent after paying carries the same order reference, so it must complete that lead and email the owner, not be dropped as a duplicate.
// Everything below runs against an in-memory Notion and a fake Resend: no network, no real order.

const TYPES: Record<string, string> = {
  'Lead Name': 'title', Email: 'email', 'Contact (Zalo / Phone)': 'phone_number', 'Preferred Channel': 'select', Source: 'select',
  'UTM / Raw Source': 'rich_text', 'Lifecycle Stage': 'select', 'Child Age Band': 'select', 'Parent Name': 'rich_text', 'Next Action': 'rich_text',
};
type Page = { id: string; properties: Record<string, any> };
type Fail = 'query' | 'patch' | 'email' | null;

/** The shape Notion returns: every property present, text as plain_text runs. */
function stored(properties: Record<string, any>): Record<string, any> {
  return Object.fromEntries(Object.entries(TYPES).map(([name, type]) => {
    const value = properties[name]?.[type];
    const text = type === 'title' || type === 'rich_text';
    return [name, { type, [type]: text ? (value ?? []).map((run: any) => ({ ...run, plain_text: run.plain_text ?? run.text.content })) : value ?? null }];
  }));
}

function world() {
  const pages: Page[] = [];
  const emails: any[] = [];
  const patches: any[] = [];
  const logs: string[] = [];
  const state: { fail: Fail } = { fail: null };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const fakeFetch = (async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    if (url === 'https://api.resend.com/emails') { if (state.fail === 'email') return json({}, 500); emails.push(body); return json({ id: 'mail' }); }
    if (url.endsWith('/query')) {
      if (state.fail === 'query') return json({}, 503);
      const wanted = body.filter.rich_text.contains;
      return json({ results: pages.filter((page) => text(page, 'UTM / Raw Source').includes(wanted)).slice(0, body.page_size) });
    }
    if (url.includes('/databases/')) return json({ properties: Object.fromEntries(Object.entries(TYPES).map(([name, type]) => [name, { type }])) });
    if (url.endsWith('/pages') && init?.method === 'POST') {
      const page = { id: `page-${pages.length + 1}`, properties: stored(body.properties) };
      pages.push(page);
      return json({ id: page.id });
    }
    if (url.includes('/pages/') && init?.method === 'PATCH') {
      if (state.fail === 'patch') return json({ message: 'synthetic outage' }, 503);
      const page = pages.find(({ id }) => url.endsWith(`/pages/${id}`));
      assert.ok(page, 'only an existing page is patched');
      patches.push(body);
      const sent = stored(body.properties);
      for (const name of Object.keys(body.properties)) page.properties[name] = sent[name];
      return json({ id: page.id });
    }
    throw new Error(`Unexpected request ${init?.method} ${url}`);
  }) as typeof fetch;

  const send = async (body: Record<string, unknown>, ip: string) => {
    const env = { NOTION_TOKEN: 'synthetic-token', RESEND_API_KEY: 'synthetic-key', GET_STARTED_NOTIFY_EMAIL: 'owner@example.invalid', NOTION_LEADS_DB_ID: undefined };
    const before = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
    const set = (values: Record<string, string | undefined>) => { for (const [key, value] of Object.entries(values)) if (value === undefined) delete process.env[key]; else process.env[key] = value; };
    const realFetch = globalThis.fetch;
    const realConsole = { info: console.info, warn: console.warn, error: console.error };
    let statusCode = 200;
    let response: any;
    const res = { setHeader() { return this; }, status(code: number) { statusCode = code; return this; }, json(value: unknown) { response = value; return this; } };
    set(env);
    globalThis.fetch = fakeFetch;
    for (const method of ['info', 'warn', 'error'] as const) console[method] = (...args: unknown[]) => { logs.push(JSON.stringify(args)); };
    try {
      await handler({ method: 'POST', headers: { 'x-forwarded-for': ip, 'content-type': 'application/json', 'user-agent': 'Mozilla/5.0 (iPhone)' }, body } as never, res as never);
    } finally {
      globalThis.fetch = realFetch;
      Object.assign(console, realConsole);
      set(before);
    }
    return { statusCode, response };
  };
  return { pages, emails, patches, logs, state, send };
}

const text = (page: Page, name: string): string => (page.properties[name]?.[TYPES[name]] ?? []).map((run: any) => run.plain_text).join('');
const KEY = '12345678-1234-4234-8234-123456789012';
const PRODUCT = 'mango-l2';
const EMAILED = 'rr-l1-wind-sun-yellow-coat'; // files are sent by email, so the address comes before the code
const prepare = (product = PRODUCT) => ({ ...(product === EMAILED ? { email: 'buyer@example.test', consent: true } : {}), intent: 'prepare_payment', product, submissionKey: KEY, website: '', startedAt: new Date(Date.now() - 20_000).toISOString() });
const contact = (product = PRODUCT, extra: Record<string, unknown> = {}) => ({
  product, submissionKey: KEY, website: '', startedAt: new Date(Date.now() - 20_000).toISOString(), consent: true, teacher: false, locale: 'en', placement: 'home',
  name: 'Synthetic Buyer', phone: '0396085076', email: 'buyer@example.test', location: 'VN', childAge: '', group: '', source: 'fb', utm_source: 'fb', utm_campaign: 'launch', ...extra,
});

test('QR then contact form: the same lead gets the buyer details, the owner is emailed once and there is no second lead', async () => {
  const w = world();
  const code = await w.send(prepare(), '203.0.113.1');
  assert.equal(code.statusCode, 200);
  assert.equal(w.pages.length, 1);
  assert.equal(w.pages[0].properties.Email.email, null, 'the QR step knows no contact details');
  assert.equal(w.emails.length, 0);

  const sent = await w.send(contact(), '203.0.113.1');
  assert.equal(sent.statusCode, 200);
  assert.equal(sent.response.memo, code.response.memo);
  assert.equal(w.pages.length, 1, 'no duplicate lead');
  const lead = w.pages[0];
  assert.equal(lead.properties.Email.email, 'buyer@example.test');
  assert.equal(lead.properties['Contact (Zalo / Phone)'].phone_number, '+84396085076');
  assert.equal(text(lead, 'Lead Name'), 'Synthetic Buyer');
  assert.equal(text(lead, 'Parent Name'), 'Synthetic Buyer');
  assert.equal(lead.properties['Preferred Channel'].select.name, 'Zalo');
  assert.equal(lead.properties.Source.select.name, 'Facebook');
  const notes = text(lead, 'UTM / Raw Source');
  assert.match(notes, new RegExp(`payment memo: ${code.response.memo}`));
  assert.match(notes, /payment amount VND: 49000/);
  assert.match(notes, /utm_campaign: launch/);
  assert.equal(notes.match(/registration_id: /g)?.length, 1);
  assert.equal(w.emails.length, 1, 'owner emailed');
  assert.deepEqual(w.emails[0].to, ['owner@example.invalid']);
  assert.match(w.emails[0].text, /buyer@example\.test/);
  assert.doesNotMatch(w.logs.join('\n'), /buyer@example|396085076|Synthetic Buyer/);
});

test('files sent by email: the address is on the lead before the code, and the contact form completes the same lead', async () => {
  const w = world();
  assert.equal((await w.send(prepare(EMAILED), '203.0.113.9')).statusCode, 200);
  assert.equal(w.pages[0].properties.Email.email, 'buyer@example.test');
  assert.equal(w.emails.length, 0, 'nobody has paid yet');
  assert.equal((await w.send(contact(EMAILED), '203.0.113.9')).statusCode, 200);
  assert.deepEqual([w.pages.length, w.emails.length], [1, 1]);
  assert.equal(text(w.pages[0], 'Lead Name'), 'Synthetic Buyer');
  assert.equal(w.pages[0].properties['Contact (Zalo / Phone)'].phone_number, '+84396085076');
  assert.doesNotMatch(w.logs.join('\n'), /buyer@example|396085076|Synthetic Buyer/);
});

test('pressing send again with the same details changes nothing and sends no second email', async () => {
  const w = world();
  await w.send(prepare(), '203.0.113.2');
  await w.send(contact(), '203.0.113.2');
  const again = await w.send(contact(), '203.0.113.2');
  assert.equal(again.statusCode, 200);
  assert.deepEqual([w.pages.length, w.patches.length, w.emails.length], [1, 1, 1]);
});

test('asking for the code again after the details are in never blanks them', async () => {
  const w = world();
  await w.send(prepare(), '203.0.113.3');
  await w.send(contact(), '203.0.113.3');
  await w.send(prepare(), '203.0.113.3');
  assert.equal(w.pages.length, 1);
  assert.equal(w.patches.length, 1);
  assert.equal(w.pages[0].properties.Email.email, 'buyer@example.test');
});

for (const [i, fail] of (['patch', 'query'] as const).entries()) {
  test(`a failed lead update (${fail}) is not shown as success, and a retry completes the lead`, async () => {
    const w = world();
    const ip = `203.0.113.${4 + i}`;
    await w.send(prepare(), ip);
    w.state.fail = fail;
    const failed = await w.send(contact(), ip);
    assert.equal(failed.statusCode, 502);
    assert.equal(failed.response.ok, false);
    assert.equal(w.pages[0].properties.Email.email, null);
    w.state.fail = null;
    const retry = await w.send(contact(), ip);
    assert.equal(retry.statusCode, 200);
    assert.equal(w.pages.length, 1);
    assert.equal(w.pages[0].properties.Email.email, 'buyer@example.test');
  });
}

test('a corrected email replaces the first one and the owner is told', async () => {
  const w = world();
  await w.send(prepare(), '203.0.113.6');
  await w.send(contact(PRODUCT, { email: 'typo@example.test' }), '203.0.113.6');
  await w.send(contact(), '203.0.113.6');
  assert.equal(w.pages.length, 1);
  assert.equal(w.pages[0].properties.Email.email, 'buyer@example.test');
  assert.equal(w.emails.length, 2);
});

test('work the team already did on the lead is kept: name, stage, next action and added notes', async () => {
  const w = world();
  await w.send(prepare(), '203.0.113.7');
  const p = w.pages[0].properties;
  const run = (content: string) => [{ text: { content }, plain_text: content }];
  p['Lead Name'].title = run('Order checked by team');
  p['Lifecycle Stage'].select = { name: 'Enrolled' };
  p['Next Action'].rich_text = run('File sent; ask for feedback');
  p['UTM / Raw Source'].rich_text = [...p['UTM / Raw Source'].rich_text, ...run(' paid by transfer · bank checked 24 Dec')];
  await w.send(contact(), '203.0.113.7');
  const lead = w.pages[0];
  assert.equal(lead.properties.Email.email, 'buyer@example.test');
  assert.equal(text(lead, 'Lead Name'), 'Order checked by team');
  assert.equal(lead.properties['Lifecycle Stage'].select.name, 'Enrolled');
  assert.equal(text(lead, 'Next Action'), 'File sent; ask for feedback');
  assert.match(text(lead, 'UTM / Raw Source'), /paid by transfer · bank checked 24 Dec/);
});

const products = [...readFileSync('api/sample-pack.ts', 'utf8').matchAll(/'([a-z0-9-]+)': \{ prefix: '(?!PR1[GHJK]')([A-Z0-9]+)', amount: \d+ \}/g)].map((m) => m[1]).filter((id) => id !== 'story-club');
test(`every other QR product (${products.length}) keeps the buyer details too`, async () => {
  assert.ok(products.length > 40);
  for (const [i, product] of products.entries()) {
    const w = world();
    const ip = `203.0.114.${i + 1}`;
    assert.equal((await w.send(prepare(product), ip)).statusCode, 200, product);
    assert.equal((await w.send(contact(product), ip)).statusCode, 200, product);
    assert.deepEqual([w.pages.length, w.pages[0].properties.Email.email, w.emails.length], [1, 'buyer@example.test', 1], product);
  }
});
