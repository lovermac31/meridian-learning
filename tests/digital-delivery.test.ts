import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import samplePack, { createPaidMemo } from '../api/sample-pack.js';
import sepayWebhook from '../api/sepay-webhook.js';
import orderDownload from '../api/order-download.js';
import { _resetPaymentAlerts } from '../api/_lib/paymentAlert.js';
import { DIGITAL_PRODUCTS } from '../api/_lib/digitalDelivery.js';
import { receiptHtml, receiptText } from '../api/_lib/digitalReceipt.js';
import { paidOffer } from '../src/config/payment';
import { AUTO_DELIVERED_PRODUCTS, readOrder, readOrderToken, saveOrder, takeOrderToken } from '../src/lib/orderDownload';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';
import { isZaloFloatHidden } from '../src/lib/zaloFloat';

// ADR-20261224-BUILD-LEADCAPTURE: a confirmed exact payment gives the buyer the files on the page and by email, with a receipt.
// Synthetic buyer, fake Resend, Notion, storage and payment app; no network. The order store is an in-memory copy of
// supabase/migrations/20261224000001_digital_orders.sql. Set DIGITAL_PG="<psql connection>" to run the same tests on the real SQL.

const PRODUCT = 'rr-l1-wind-sun-yellow-coat';
const EMAIL = 'buyer@example.invalid';
const NAME = 'Synthetic <b>Buyer</b>';
const PG = process.env.DIGITAL_PG;
const sha = (v: string) => createHash('sha256').update(v).digest('hex');
type Row = { code: string; product: string; amount: number; key: string | null; tokens: string[]; email: string | null; name: string | null; paid: string | null; state: 'none' | 'sending' | 'sent'; claimed: number };

function memoryStore() {
  const rows = new Map<string, Row>();
  const fresh = (b: any): Row => ({ code: b.p_code, product: b.p_product, amount: b.p_amount, key: null, tokens: [], email: null, name: null, paid: null, state: 'none', claimed: 0 });
  return (fn: string, b: any): unknown => {
    const row = rows.get(b.p_code);
    switch (fn) {
      case 'register_digital_order': { const r = row ?? fresh(b); r.key ??= b.p_key_hash; rows.set(r.code, r); return { bound: r.key === b.p_key_hash }; }
      case 'set_digital_order_contact': { if (!row || row.key !== b.p_key_hash || row.state !== 'none') return { saved: false }; row.email = b.p_email; row.name = b.p_name; return { saved: true }; }
      case 'record_digital_payment': { const r = row ?? fresh(b); rows.set(r.code, r); if (r.amount !== b.p_amount || r.product !== b.p_product) return { status: 'mismatch' }; if (r.paid) return { status: 'already_paid' }; r.paid = b.p_paid_at; return { status: 'paid' }; }
      case 'get_digital_order': { const r = [...rows.values()].find((x) => b.p_token_hash ? x.tokens.includes(b.p_token_hash) : x.code === b.p_code && x.key === b.p_key_hash); return r ? { code: r.code, product: r.product, amount: r.amount, paid_at: r.paid, has_email: Boolean(r.email), receipt_state: r.state } : null; }
      case 'claim_digital_receipt': { if (!row?.paid || !row.email || !(row.state === 'none' || (row.state === 'sending' && Date.now() - row.claimed > 120_000))) return null; row.state = 'sending'; row.claimed = Date.now(); row.tokens.unshift(b.p_token_hash); return { email: row.email, name: row.name, product: row.product, amount: row.amount, paid_at: row.paid }; }
      case 'finish_digital_receipt': { if (row?.state !== 'sending') return { updated: false }; row.state = b.p_sent ? 'sent' : 'none'; return { updated: true }; }
      default: throw new Error(`unexpected function ${fn}`);
    }
  };
}
const quote = (v: unknown) => v === null || v === undefined ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const pgStore = () => (fn: string, b: any): unknown => {
  const args = Object.entries(b).map(([k, v]) => `${k} => ${quote(v)}`).join(', ');
  const out = execFileSync('psql', [PG!, '-qAtX', '-v', 'ON_ERROR_STOP=1', '-c', 'set role service_role', '-c', `select public.${fn}(${args})`], { encoding: 'utf8' }).trim();
  return out ? JSON.parse(out) : null;
};

let ip = 0;
function world(options: { on?: boolean } = {}) {
  const store = PG ? pgStore() : memoryStore();
  const mails: Array<{ to: string[]; subject: string; html: string; text: string; key: string | null }> = [];
  const logs: string[] = [];
  const calls: string[] = [];
  const state = { mail: 'ok' as 'ok' | 'fail' | 'lost' | 'used' | 'busy', db: true, sign: true, app: 'waiting', notion: true };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const fakeFetch = (async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    calls.push(url);
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    if (url === 'https://api.resend.com/emails') {
      if (body.to[0] === EMAIL) {
        if (state.mail === 'fail') return json({}, 500);
        if (state.mail === 'busy') return json({ name: 'concurrent_idempotent_requests' }, 409);
        if (state.mail === 'used') return json({ name: 'invalid_idempotent_request' }, 409);
        mails.push({ ...body, key: new Headers(init?.headers).get('idempotency-key') });
        if (state.mail === 'lost') throw new Error('synthetic timeout');
      }
      return json({ id: 'mail' });
    }
    if (url.includes('/rest/v1/rpc/')) return state.db ? json(store(url.split('/').pop()!, body)) : json({}, 503);
    if (url.includes('/storage/v1/object/sign/')) return state.sign ? json({ signedURL: `/object/sign/${url.split('/object/sign/')[1]}?token=synthetic` }) : json({}, 400);
    if (url.includes('/ai-speaking/api/pay/status')) return json({ status: state.app });
    if (url.includes('api.notion.com')) return url.endsWith('/query') ? json({ results: [] }) : json({ id: 'page', properties: {} }, state.notion ? 200 : 503);
    throw new Error(`Unexpected request ${url}`);
  }) as typeof fetch;

  const call = async (handler: any, body: unknown, headers: Record<string, string> = {}, method = 'POST') => {
    const env: Record<string, string | undefined> = {
      JE_DIGITAL_DELIVERY: options.on === false ? undefined : '1', SUPABASE_URL: 'http://127.0.0.1:55421', SUPABASE_WRITE_KEY: 'sb_secret_synthetic-write-key', RESEND_API_KEY: 're_synthetic',
      GET_STARTED_FROM_EMAIL: 'orders@example.invalid', GET_STARTED_NOTIFY_EMAIL: 'owner@example.invalid', NOTION_TOKEN: 'synthetic-token', SEPAY_WEBHOOK_KEY: 'synthetic-sepay-webhook-key-32chars', SEPAY_AUTOCONFIRM: '1',
    };
    const before = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
    const set = (values: Record<string, string | undefined>) => { for (const [k, v] of Object.entries(values)) if (v === undefined) delete process.env[k]; else process.env[k] = v; };
    const real = { fetch: globalThis.fetch, info: console.info, warn: console.warn, error: console.error };
    const out = { status: 200, body: undefined as any, headers: {} as Record<string, string> };
    const res = { setHeader(k: string, v: string) { out.headers[k.toLowerCase()] = v; return this; }, status(c: number) { out.status = c; return this; }, json(v: unknown) { out.body = v; return this; } };
    set(env);
    globalThis.fetch = fakeFetch;
    for (const m of ['info', 'warn', 'error'] as const) console[m] = (...a: unknown[]) => { logs.push(JSON.stringify(a)); };
    try { await handler({ method, headers: { 'x-forwarded-for': `198.51.100.${++ip % 250}`, 'content-type': 'application/json', 'content-length': '100', 'user-agent': 'Mozilla/5.0 (iPhone)', ...headers }, body }, res); }
    finally { globalThis.fetch = real.fetch; Object.assign(console, { info: real.info, warn: real.warn, error: real.error }); set(before); }
    return out;
  };
  const key = crypto.randomUUID();
  const code = createPaidMemo(PRODUCT, `JE-PR1B-${key}`);
  const startedAt = () => new Date(Date.now() - 60_000).toISOString();
  return {
    state, mails, logs, calls, key, code,
    prepare: () => call(samplePack, { intent: 'prepare_payment', product: PRODUCT, submissionKey: key, startedAt: startedAt(), website: '' }),
    contact: () => call(samplePack, { name: NAME, phone: '+84912345678', email: EMAIL, location: 'VN', childAge: '', group: '', teacher: false, consent: true, locale: 'en', placement: 'home', source: 'reserve', submissionKey: key, product: PRODUCT, website: '', startedAt: startedAt() }),
    bank: (amount = 49_000, id: number = 5_000 + ++ip) => call(sepayWebhook, { id, transferType: 'in', content: `Payment ${code}`, transferAmount: amount, transactionDate: '2026-12-24 07:37:00' }, { authorization: 'Apikey synthetic-sepay-webhook-key-32chars' }),
    open: (body: unknown = { code, key }, method = 'POST') => call(orderDownload, body, {}, method),
  };
}
const tokenOf = (mail: { text: string }) => /\/my-order#t=([A-Za-z0-9_-]{43})/.exec(mail.text)![1]!;
test.beforeEach(() => _resetPaymentAlerts());

test('server, price list and browser agree on what is delivered automatically', () => {
  assert.deepEqual(new Set(DIGITAL_PRODUCTS.map((p) => p.id)), new Set(AUTO_DELIVERED_PRODUCTS));
  for (const p of DIGITAL_PRODUCTS) { const offer = paidOffer(p.id)!; assert.deepEqual([offer.prefix, offer.amount], [p.prefix, p.amount]); }
});

test('details first, then payment: one receipt with a working link, and the files on the page', async () => {
  const w = world();
  const prepared = await w.prepare();
  assert.deepEqual([prepared.status, prepared.body.memo], [200, w.code]);
  assert.deepEqual((await w.open()).body, { status: 'waiting' });
  assert.equal((await w.contact()).status, 200);
  assert.equal(w.mails.length, 0, 'no receipt before the payment');
  assert.equal((await w.bank()).status, 200);
  assert.equal(w.mails.length, 1);
  assert.deepEqual([w.mails[0]!.to, w.mails[0]!.key], [[EMAIL], `je-receipt/${w.code}`]);
  const page = await w.open();
  assert.equal(page.body.status, 'ready');
  assert.deepEqual(page.body.files.map((f: any) => f.label), ['Story reader', 'Workbook', 'Teacher and parent guide']);
  assert.ok(page.body.files.every((f: any) => f.url.includes('/sign/je-digital-orders/pr1b/') && f.url.includes('&download=Wind-Sun')));
  assert.equal(page.body.email, 'sent');
  assert.equal(page.headers['cache-control'], 'no-store, max-age=0');
  const fromMail = await w.open({ token: tokenOf(w.mails[0]!) });
  assert.equal(fromMail.body.order.code, w.code);
});

test('payment first, then details (the 24 December order): the receipt goes as soon as the buyer gives an email', async () => {
  const w = world();
  await w.prepare();
  await w.bank();
  assert.equal(w.mails.length, 0);
  assert.equal((await w.open()).body.email, 'needed');
  w.state.notion = false;
  assert.equal((await w.contact()).status, 200, 'the receipt does not depend on Notion');
  assert.equal(w.mails.length, 1);
  assert.equal((await w.open()).body.email, 'sent');
});

test('the page works when the bank notice has not reached this site: the payment app is asked directly', async () => {
  const w = world();
  await w.prepare();
  w.state.app = 'underpaid';
  assert.deepEqual((await w.open()).body, { status: 'waiting' });
  w.state.app = 'received';
  assert.equal((await w.open()).body.status, 'ready');
});

test('repeated notices, page opens and form sends never send a second receipt', async () => {
  const w = world();
  await w.prepare(); await w.contact();
  await w.bank(); await w.bank(); await w.open(); await w.contact(); await w.open();
  assert.equal(w.mails.length, 1);
});

test('a wrong amount never delivers', async () => {
  for (const amount of [48_999, 49_001, 490_000]) {
    const w = world();
    await w.prepare(); await w.contact();
    assert.equal((await w.bank(amount)).status, 200);
    assert.equal(w.mails.length, 0);
    assert.deepEqual((await w.open()).body, { status: 'waiting' });
  }
});

test('a failed or lost receipt email is asked for again; a refusal that proves the first one went out counts as sent', async () => {
  const w = world();
  await w.prepare(); await w.contact();
  w.state.mail = 'fail';
  assert.equal((await w.bank()).status, 503, 'the bank notice is sent again');
  w.state.mail = 'busy';
  assert.equal((await w.bank()).status, 503);
  w.state.mail = 'lost';
  assert.equal((await w.bank()).status, 503);
  w.state.mail = 'used';
  assert.equal((await w.bank()).status, 200);
  assert.equal((await w.open()).body.email, 'sent');
  assert.equal(w.mails.length, 1);
  assert.equal((await w.open({ token: tokenOf(w.mails[0]!) })).body.status, 'ready', 'the link in the email that did arrive still works');
});

test('someone else gets the same 404 whatever they try, and nobody gets the buyer email or name', async () => {
  const w = world();
  await w.prepare(); await w.contact(); await w.bank();
  for (const body of [{ code: w.code, key: crypto.randomUUID() }, { code: w.code }, { code: 'PR1B-AAAAAA', key: w.key }, { code: 'PR04-AAAAAA', key: w.key }, { token: 'A'.repeat(43) }, { token: 'x' }, {}, null, []]) {
    const r = await w.open(body);
    assert.deepEqual([r.status, r.body], [404, { error: 'not_found' }]);
  }
  assert.equal((await w.open({}, 'GET')).status, 405);
  const answer = JSON.stringify((await w.open()).body);
  assert.ok(!answer.includes(EMAIL) && !answer.includes('Synthetic'));
});

test('outages: the order step still gives a code, the bank notice is retried, and no half order is shown', async () => {
  const w = world();
  w.state.db = false;
  assert.equal((await w.prepare()).body.memo, w.code);
  assert.equal((await w.bank()).status, 503);
  assert.equal((await w.open()).status, 503);
  w.state.db = true;
  assert.equal((await w.bank()).status, 200);
  assert.equal((await w.open()).body.status, 'ready', 'a row made by the bank notice is bound to the browser that made the order');
  w.state.sign = false;
  assert.equal((await w.open()).status, 503);
});

test('switched off: no order record, no receipt, and the bank notice is answered as before', async () => {
  const w = world({ on: false });
  assert.equal((await w.prepare()).body.memo, w.code);
  await w.contact();
  assert.deepEqual([(await w.bank()).status, (await w.open()).status], [200, 503]);
  assert.equal(w.mails.length, 0);
  assert.ok(!w.calls.some((url) => /digital|object\/sign/.test(url)));
});

test('logs and request addresses carry no email, name, key, token or signed link', async () => {
  const w = world();
  await w.prepare(); await w.contact();
  assert.ok(!w.logs.join('\n').includes(w.code), 'the checkout step does not log the payment code');
  await w.bank(); await w.open();
  const token = tokenOf(w.mails[0]!);
  for (const secret of [EMAIL, 'Synthetic', w.key, token, sha(token), 'token=synthetic']) {
    assert.deepEqual(w.logs.filter((line) => line.includes(secret)), []);
    assert.ok(!w.calls.join('\n').includes(secret), `address: ${secret}`);
  }
});

test('receipt: items, amount, Vietnam date, code, button, support; escaped name; no VAT claim', async () => {
  const data = { code: 'PR1B-SAMPLE', product: DIGITAL_PRODUCTS[0]!, amount: 49_000, paidAt: new Date('2026-12-23T18:30:00Z'), name: `${NAME}\r\nBcc: x`, orderUrl: 'https://jurassicenglish.com/my-order#t=x', linkUntil: new Date('2027-06-22T00:00:00Z') };
  for (const out of [receiptHtml(data), receiptText(data)]) {
    for (const part of ['PR1B-SAMPLE', '49,000₫', '24 December 2026, 01:30 (Vietnam time)', 'The Wind, the Sun and the Yellow Coat', 'Story reader', 'Workbook', 'Teacher and parent guide', '/my-order#t=x', '22 June 2027', 'info@jurassicenglish.com', 'not a VAT invoice']) assert.ok(out.includes(part), part);
  }
  assert.ok(!receiptHtml(data).includes('<b>Buyer'));
  assert.ok(!/\nBcc/.test(receiptText(data)));
  const saved = receiptHtml({ ...data, orderUrl: undefined });
  assert.ok(!saved.includes('Download your files') && !saved.includes('/my-order'));
});

test('browser: the email link token leaves the address bar, and a reload keeps the order', () => {
  const map = new Map<string, string>();
  const sessionStorage = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) };
  const token = 'B'.repeat(43);
  const seen: string[] = [];
  const win = { location: { pathname: '/my-order', search: '', hash: `#t=${token}` }, history: { replaceState: (_: unknown, __: string, url: string) => { seen.push(url); win.location.hash = ''; } }, sessionStorage };
  takeOrderToken({ ...win, location: { ...win.location, pathname: '/products' } } as never);
  assert.equal(seen.length, 0);
  takeOrderToken(win as never);
  assert.deepEqual([seen, readOrderToken(win)], [['/my-order'], token]);
  saveOrder(sessionStorage, PRODUCT, { key: 'k', memo: 'PR1B-ABC123', amount: 49_000 });
  assert.equal(readOrder(sessionStorage, PRODUCT, 'PR1B')?.memo, 'PR1B-ABC123');
  assert.equal(readOrder(sessionStorage, PRODUCT, 'PR04'), null);
});

test('/my-order is noindex, outside the public list, and has no floating chat button', () => {
  assert.equal(resolveRouteMetadata('/my-order').robots, 'noindex, nofollow');
  assert.ok(!getExpectedPublicIndexableRoutes().includes('/my-order'));
  assert.equal(isZaloFloatHidden('/my-order', ''), true);
});
