import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { PGlite } from '@electric-sql/pglite';
import { PDFArray, PDFDocument, PDFRawStream } from 'pdf-lib';
import samplePack, { createPaidMemo } from '../api/sample-pack.js';
import sepayWebhook from '../api/sepay-webhook.js';
import orderDownload from '../api/order-download.js';
import orderFile from '../api/order-file.js';
import orderCheck from '../api/order-check.js';
import digitalOrders from '../api/internal/digital-orders.js';
import { _resetPaymentAlerts } from '../api/_lib/paymentAlert.js';
import { DIGITAL_PRODUCTS } from '../api/_lib/digitalDelivery.js';
import { codeEmail, receiptHtml, receiptText } from '../api/_lib/digitalReceipt.js';
import { addSecondCurrency } from '../src/money/currency';
import { paidOffer } from '../src/config/payment';
import { AUTO_DELIVERED_PRODUCTS, readGrant, readOrder, readOrderToken, saveGrant, saveOrder, takeOrderToken } from '../src/lib/orderDownload';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';
import { isZaloFloatHidden } from '../src/lib/zaloFloat';

// ADR-20261224-BUILD-LEADCAPTURE: a confirmed exact payment gives the buyer a receipt and, after a one-time code sent to the
// purchase email, 24 hours of stamped downloads. Synthetic buyer; fake Resend, Notion, storage and payment app; no network.
// The order store is the real SQL of supabase/migrations/20261224000001_digital_orders.sql, run in PGlite as service_role.

const PRODUCT = 'rr-l1-wind-sun-yellow-coat';
const EMAIL = 'buyer@example.invalid';
const OTHER = 'second@example.invalid';
const NAME = 'Synthetic <b>Buyer</b>';
const sha = (v: string) => createHash('sha256').update(v).digest('hex');

const db = new PGlite();
test.before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role; create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);`);
  await db.exec(readFileSync('supabase/migrations/20261224000001_digital_orders.sql', 'utf8'));
  await db.exec(readFileSync('supabase/migrations/20261224000002_digital_contact_notice.sql', 'utf8'));
});
test.after(() => db.close());
const quote = (v: unknown): string => v === null || v === undefined ? 'null' : Array.isArray(v) ? `array[${v.map(quote).join(',')}]::text[]` : typeof v === 'number' || typeof v === 'boolean' ? String(v) : `'${String(v).replace(/'/g, "''")}'`;
const store = (fn: string, body: Record<string, unknown>) => db.transaction(async (tx) => {
  await tx.exec('set local role service_role');
  const args = Object.entries(body).map(([k, v]) => `${k} => ${quote(v)}`).join(', ');
  return (await tx.query<{ r: unknown }>(`select public.${fn}(${args}) r`)).rows[0]!.r;
});
const events = async (code: string, kind: string) => (await db.query<{ outcome: string }>('select outcome from je_digital_events where code = $1 and kind = $2 order by id', [code, kind])).rows.map((r) => r.outcome);

let masterPdf: Uint8Array;
const largePdf = async () => { const d = await PDFDocument.create(); d.addPage(); await d.attach(randomBytes(6_000_000), 'x.bin'); return d.save(); };
test.before(async () => { const d = await PDFDocument.create(); d.addPage([420, 595]); d.addPage([595, 420]); d.addPage(); masterPdf = await d.save(); });
/** The text drawn on each page (pdf-lib writes it as hex). */
async function pageTexts(bytes: Uint8Array): Promise<string[]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const contents = page.node.Contents();
    const streams = contents instanceof PDFArray ? contents.asArray().map((r) => doc.context.lookup(r)) : [contents];
    const raw = streams.filter((x): x is PDFRawStream => x instanceof PDFRawStream).map((x) => { const b = Buffer.from(x.contents); try { return inflateSync(b).toString('latin1'); } catch { return b.toString('latin1'); } }).join('\n');
    return [...raw.matchAll(/<([0-9A-Fa-f]+)>\s*Tj/g)].map((m) => Buffer.from(m[1]!, 'hex').toString('latin1')).join(' ');
  });
}

const receiptKey = (code: string, email: string) => `je-receipt/${code}/${sha(`${code}:${email}`).slice(0, 16)}`;

let ip = 0;
function world(options: { on?: boolean } = {}) {
  const mails: Array<{ to: string[]; subject: string; html: string; text: string; key: string | null }> = [];
  const ownerMails: Array<{ subject: string; text: string }> = []; // the payment alerts
  const logs: string[] = [];
  const calls: string[] = [];
  const state = { mail: 'ok' as 'ok' | 'fail' | 'lost' | 'used' | 'busy', db: true, files: 'ok' as 'ok' | 'missing' | 'huge' | 'large', drop: false, parts: 0, app: 'waiting', notion: true };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const fakeFetch = (async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    calls.push(url);
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    if (url === 'https://api.resend.com/emails') {
      if (body.to[0] === EMAIL || body.to[0] === OTHER || body.subject.startsWith('Action needed')) {
        if (state.mail === 'fail') return json({}, 500);
        if (state.mail === 'busy') return json({ name: 'concurrent_idempotent_requests' }, 409);
        if (state.mail === 'used') return json({ name: 'invalid_idempotent_request' }, 409);
        mails.push({ ...body, key: new Headers(init?.headers).get('idempotency-key') });
        if (state.mail === 'lost') throw new Error('synthetic timeout');
      }
      if (body.subject.startsWith('[Payments]')) ownerMails.push(body);
      return json({ id: 'mail' });
    }
    if (url.includes('/rest/v1/rpc/')) return state.db ? json(await store(url.split('/').pop()!, body)) : json({}, 503);
    if (/\/storage\/v1\/object\/authenticated\/je-(digital-orders|product-masters)\//.test(url)) return state.files === 'ok' ? new Response(masterPdf as BodyInit) : state.files === 'large' ? new Response(await largePdf() as BodyInit) : state.files === 'huge' ? new Response(new Uint8Array(5_000_000) as BodyInit) : json({}, 404);
    if (url.includes('/ai-speaking/api/pay/status')) return json({ status: state.app });
    if (url.includes('api.notion.com')) return url.endsWith('/query') ? json({ results: [] }) : json({ id: 'page', properties: {} }, state.notion ? 200 : 503);
    throw new Error(`Unexpected request ${url}`);
  }) as typeof fetch;

  const call = async (handler: any, body: unknown, headers: Record<string, string> = {}, method = 'POST', query: Record<string, string> = {}) => {
    const env: Record<string, string | undefined> = {
      JE_DIGITAL_DELIVERY: options.on === false ? undefined : '1', SUPABASE_URL: 'http://127.0.0.1:55421', SUPABASE_WRITE_KEY: 'sb_secret_synthetic-write-key', RESEND_API_KEY: 're_synthetic',
      GET_STARTED_FROM_EMAIL: 'orders@example.invalid', GET_STARTED_NOTIFY_EMAIL: 'owner@example.invalid', NOTION_TOKEN: 'synthetic-token', SEPAY_WEBHOOK_KEY: 'synthetic-sepay-webhook-key-32chars', SEPAY_AUTOCONFIRM: '1', CRON_SECRET: 'synthetic-cron-secret-1234', ORDER_CHECK_KEY: 'synthetic-order-check-key-1234', DIGITAL_ORDERS_OPERATOR_KEY: 'synthetic-operator-key-1234567890',
      ORDER_NOTIFY_EMAIL: undefined, OPERATOR_IP_ALLOWLIST: undefined, PRICING_ACCESS_OPERATOR_KEY: undefined,
    };
    const before = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
    const set = (values: Record<string, string | undefined>) => { for (const [k, v] of Object.entries(values)) if (v === undefined) delete process.env[k]; else process.env[k] = v; };
    const real = { fetch: globalThis.fetch, info: console.info, warn: console.warn, error: console.error };
    const out = { status: 200, body: undefined as any, headers: {} as Record<string, string> };
    const parts: Uint8Array[] = [];
    const res = Object.assign(new EventEmitter(), {
      writableFinished: false,
      setHeader(k: string, v: string) { out.headers[k.toLowerCase()] = v; return res; }, status(c: number) { out.status = c; return res; }, json(v: unknown) { out.body = v; return res; },
      write(part: Uint8Array) { parts.push(part); state.parts = parts.length; return true; }, // a file arrives in parts
      end(v?: unknown) { out.body = v ?? Buffer.concat(parts); setImmediate(() => { if (!state.drop) { res.writableFinished = true; res.emit('finish'); } res.emit('close'); }); return res; },
    });
    set(env);
    globalThis.fetch = fakeFetch;
    for (const m of ['info', 'warn', 'error'] as const) console[m] = (...a: unknown[]) => { logs.push(JSON.stringify(a)); };
    try { await handler({ method, headers: { 'x-forwarded-for': `198.51.100.${++ip % 250}`, 'content-type': 'application/json', 'content-length': '100', 'user-agent': 'Mozilla/5.0 (iPhone)', ...headers }, body, query }, res); }
    finally { globalThis.fetch = real.fetch; Object.assign(console, { info: real.info, warn: real.warn, error: real.error }); set(before); }
    return out;
  };
  const key = crypto.randomUUID();
  const code = createPaidMemo(PRODUCT, `JE-PR1B-${key}`);
  const startedAt = () => new Date(Date.now() - 60_000).toISOString();
  return {
    state, mails, ownerMails, logs, calls, key, code,
    prepare: (extra: Record<string, unknown> = {}) => call(samplePack, { intent: 'prepare_payment', product: PRODUCT, submissionKey: key, startedAt: startedAt(), website: '', email: EMAIL, consent: true, ...extra }),
    contact: (email = EMAIL) => call(samplePack, { name: NAME, phone: '+84912345678', email, location: 'VN', childAge: '', group: '', teacher: false, consent: true, locale: 'en', placement: 'home', source: 'reserve', submissionKey: key, product: PRODUCT, website: '', startedAt: startedAt() }),
    bank: (amount = 49_000, id: number = 5_000 + ++ip) => call(sepayWebhook, { id, transferType: 'in', content: `Payment ${code}`, transferAmount: amount, transactionDate: '2026-12-24 07:37:00' }, { authorization: 'Apikey synthetic-sepay-webhook-key-32chars' }),
    open: (body: unknown = { code, key }, method = 'POST') => call(orderDownload, body, {}, method),
    ask: (action: string, extra: Record<string, unknown> = {}, proof: Record<string, unknown> = { code, key }) => call(orderDownload, { ...proof, action, ...extra }),
    file: (url: string, method = 'GET') => call(orderFile, undefined, {}, method, Object.fromEntries(new URL(url, 'https://x.invalid').searchParams)),
    check: (auth = 'Bearer synthetic-order-check-key-1234') => call(orderCheck, undefined, { authorization: auth }, 'GET'),
    log: (auth = 'Bearer synthetic-operator-key-1234567890') => call(digitalOrders, undefined, { authorization: auth }, 'GET'),
    shift: (sql: string) => db.query(`update je_digital_orders set ${sql} where code = $1`, [code]),
    /** Moves this order's code requests back, as if time had passed. */
    wait: (interval: string) => db.query(`update je_digital_events set at = at - interval '${interval}' where code = $1 and kind = 'code_request'`, [code]),
  };
}
type World = ReturnType<typeof world>;
const paidOrder = async () => { const w = world(); await w.prepare(); await w.contact(); await w.bank(); assert.equal(w.mails.length, 1); return w; };
const otpOf = (w: World) => /Your download code is (\d{3}) (\d{3})/.exec(w.mails.at(-1)!.text)!.slice(1).join('');
const grantOf = async (w: World, proof?: Record<string, unknown>): Promise<string> => {
  assert.deepEqual((await w.ask('send_code', {}, proof)).body, { status: 'code_sent' });
  const r = await w.ask('check_code', { otp: otpOf(w) }, proof);
  assert.equal(r.body.status, 'open');
  return r.body.grant;
};
const tokenOf = (mail: { text: string }) => /\/my-order#t=([A-Za-z0-9_-]{43})/.exec(mail.text)![1]!;
test.beforeEach(async () => { _resetPaymentAlerts(); await db.exec('truncate je_digital_orders cascade; truncate je_digital_events'); });

test('server, price list and browser agree on what is delivered automatically', () => {
  assert.deepEqual(new Set(DIGITAL_PRODUCTS.map((p) => p.id)), new Set(AUTO_DELIVERED_PRODUCTS));
  for (const p of DIGITAL_PRODUCTS) { const offer = paidOffer(p.id)!; assert.deepEqual([offer.prefix, offer.amount], [p.prefix, p.amount]); }
});

test('details first, then payment: one receipt with a working link, and no file before the code', async () => {
  const w = world();
  const prepared = await w.prepare();
  assert.deepEqual([prepared.status, prepared.body.memo], [200, w.code]);
  assert.deepEqual((await w.open()).body, { status: 'waiting' });
  assert.equal((await w.contact()).status, 200);
  assert.equal(w.mails.length, 0, 'no receipt before the payment');
  assert.equal((await w.bank()).status, 200);
  assert.equal(w.mails.length, 1);
  assert.deepEqual([w.mails[0]!.to, w.mails[0]!.key], [[EMAIL], receiptKey(w.code, EMAIL)]);
  const page = await w.open();
  assert.equal(page.body.status, 'ready');
  assert.deepEqual(Object.keys(page.body).sort(), ['accessEnded', 'email', 'order', 'receipt', 'status'], 'no file address before the code');
  assert.equal(page.body.accessEnded, false);
  assert.equal(page.body.email, 'sent');
  assert.equal(page.headers['cache-control'], 'no-store, max-age=0');
  const fromMail = await w.open({ token: tokenOf(w.mails[0]!) });
  assert.equal(fromMail.body.order.code, w.code);
});

const register = (code: string, key: string, email = 'thief@example.invalid') => store('register_digital_order', { p_code: code, p_product: PRODUCT, p_amount: 49_000, p_key_hash: sha(key), p_email: email });
const saved = async (code: string) => (await db.query<{ key_hash: string | null; buyer_email: string | null }>('select key_hash, buyer_email from je_digital_orders where code = $1', [code])).rows[0];

test('no payment code without a valid email and consent, whether delivery is on or off', async () => {
  for (const on of [true, false]) {
    const w = world({ on });
    for (const [extra, field] of [[{ email: '' }, 'email'], [{ email: 'not-an-email' }, 'email'], [{ email: undefined }, 'email'], [{ consent: false }, 'consent'], [{ consent: undefined }, 'consent']] as const) {
      const r = await w.prepare(extra);
      assert.deepEqual([r.status, r.body.error, r.body.memo, r.body.amount], [400, field, undefined, undefined]);
    }
    assert.equal(await saved(w.code), undefined);
    assert.equal(w.calls.filter((url) => url.includes('api.notion.com')).length, 0, 'nothing saved for a refused request');
  }
});

test('the email given before the code is enough: payment alone sends the receipt, with no contact form', async () => {
  const w = world();
  assert.equal((await w.prepare({ email: `  ${EMAIL.toUpperCase()} ` })).body.memo, w.code);
  assert.equal((await saved(w.code))!.buyer_email, EMAIL);
  const told = await w.bank();
  assert.deepEqual([told.status, told.body], [200, { success: true, delivery: 'sent' }]);
  assert.deepEqual(w.mails.map((m) => m.to), [[EMAIL]]);
  assert.deepEqual((await w.bank()).body, { success: true, delivery: 'sent' }, 'a repeat says the same');
  assert.equal(w.mails.length, 1);
  assert.equal((await w.open()).body.email, 'sent');
});

test('a paid order without a buyer email is never called delivered, and the owner is told at once', async () => {
  const w = world();
  const told = await w.bank();
  assert.deepEqual([told.status, told.body], [200, { success: true, delivery: 'no_email' }]);
  assert.deepEqual([w.mails.length, w.ownerMails.length], [0, 1]);
  assert.match(w.ownerMails[0]!.subject + w.ownerMails[0]!.text, /PAID, NOTHING SENT[\s\S]*ACT NOW/);
  assert.ok(w.ownerMails[0]!.text.includes(w.code));
});

test('a receipt that is still being sent, or failed, is a retry and never a success', async () => {
  const w = world();
  await w.prepare();
  w.state.mail = 'fail';
  const failed = await w.bank();
  assert.deepEqual([failed.status, failed.body], [503, { success: false }]);
  w.state.mail = 'ok';
  assert.deepEqual((await w.bank()).body, { success: true, delivery: 'sent' });
  const busy = world();
  await busy.prepare();
  await store('record_digital_payment', { p_code: busy.code, p_product: PRODUCT, p_amount: 49_000, p_paid_at: new Date().toISOString() });
  assert.equal(((await store('claim_digital_receipt', { p_code: busy.code, p_token_hash: sha('other request') })) as { state: string }).state, 'claimed');
  const waiting = await busy.bank();
  assert.deepEqual([waiting.status, waiting.body], [503, { success: false }]);
  assert.equal(busy.mails.length, 0);
});

test('a paid order nobody registered can never be taken over by someone who knows the code', async () => {
  const w = world();
  await w.bank();
  assert.deepEqual(await register(w.code, crypto.randomUUID()), { bound: false });
  assert.equal((await w.open()).status, 404, 'not even the key that made the code binds it afterwards');
  const late = await w.prepare();
  assert.deepEqual([late.status, late.body.error, late.body.memo], [409, 'code_taken', undefined]);
  assert.equal((await w.contact()).status, 200, 'the contact form still saves the lead');
  assert.deepEqual(await saved(w.code), { key_hash: null, buyer_email: null });
  assert.equal(w.mails.length, 0);
});

test('another key can neither take an order nor change its email, before or after payment; the buyer can correct it before paying', async () => {
  const w = world();
  await w.prepare({ email: 'typo@example.invalid' });
  assert.deepEqual(await register(w.code, crypto.randomUUID()), { bound: false });
  assert.equal((await saved(w.code))!.buyer_email, 'typo@example.invalid');
  await w.prepare();
  assert.equal((await saved(w.code))!.buyer_email, EMAIL);
  await w.bank();
  assert.deepEqual(await register(w.code, crypto.randomUUID()), { bound: false });
  await w.prepare({ email: 'later@example.invalid' });
  assert.equal((await saved(w.code))!.buyer_email, EMAIL, 'fixed once paid');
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

test('another email after the receipt has gone: the buyer is told it did not change, and the owner is told once', async () => {
  const w = await paidOrder();
  const told = await w.contact(OTHER);
  assert.deepEqual([told.status, told.body.emailUnchanged], [200, true]);
  assert.equal((await saved(w.code))!.buyer_email, EMAIL);
  const alerts = w.mails.slice(1);
  assert.deepEqual(alerts.map((m) => m.to), [['owner@example.invalid']], 'nothing goes to the new address');
  assert.match(alerts[0]!.subject, /^Action needed: .*another email/);
  assert.ok(alerts[0]!.text.includes(w.code) && alerts[0]!.text.includes(OTHER));
  await w.contact(OTHER);
  assert.equal(new Set(w.mails.slice(1).map((m) => m.key)).size, 1, 'a repeat has the same key and text, so the provider sends it once');
  assert.equal(new Set(w.mails.slice(1).map((m) => m.text)).size, 1);
  assert.ok(!w.logs.join(' ').includes(OTHER));
});

test('the same email after the receipt, in any letter case, is no change: no notice and no alert', async () => {
  const w = await paidOrder();
  for (const email of [EMAIL, EMAIL.toUpperCase()]) {
    const r = await w.contact(email);
    assert.deepEqual([r.status, r.body.emailUnchanged], [200, undefined]);
  }
  assert.equal(w.mails.length, 1);
});

test('another email while the receipt is being sent is refused and said so; before the receipt it is simply saved', async () => {
  const w = world();
  await w.prepare();
  assert.equal((await w.contact(OTHER)).body.emailUnchanged, undefined);
  assert.equal((await saved(w.code))!.buyer_email, OTHER);
  await store('record_digital_payment', { p_code: w.code, p_product: PRODUCT, p_amount: 49_000, p_paid_at: new Date().toISOString() });
  await store('claim_digital_receipt', { p_code: w.code, p_token_hash: sha('other request') });
  assert.equal((await w.contact()).body.emailUnchanged, true);
  assert.equal((await saved(w.code))!.buyer_email, OTHER);
});

test('another email: the buyer is told even when the owner email fails; without Notion or the owner email nothing is called stored', async () => {
  const w = await paidOrder();
  w.state.mail = 'fail';
  assert.deepEqual([(await w.contact(OTHER)).body.emailUnchanged], [true]);
  assert.ok(w.logs.some((l) => l.includes('email_change_alert') && l.includes('failed')));
  w.state.notion = false;
  assert.equal((await w.contact(OTHER)).status, 502);
  w.state.mail = 'ok';
  assert.deepEqual((({ status, body }) => [status, body.emailUnchanged])(await w.contact(OTHER)), [200, true], 'the owner has the address');
});

test('the order store is down while details are sent: the buyer is asked to try again, not thanked', async () => {
  const w = await paidOrder();
  w.state.db = false;
  assert.deepEqual((({ status, body }) => [status, body.error])(await w.contact(OTHER)), [502, 'not_stored']);
  w.state.db = true;
  assert.equal((await w.contact(OTHER)).body.emailUnchanged, true);
});

test('only the browser that made the order learns that the email differs', async () => {
  const w = await paidOrder();
  const ask = (key: string) => store('set_digital_order_contact', { p_code: w.code, p_key_hash: sha(key), p_email: OTHER, p_name: '' });
  assert.deepEqual(await ask(crypto.randomUUID()), { saved: false, other_email: false });
  assert.deepEqual(await ask(`JE-PR1B-${w.key}`), { saved: false, other_email: true });
});

test('until the database change is applied, the new code answers as before', async () => {
  const down = readFileSync('supabase/migrations/20261224000002_digital_contact_notice_down.sql', 'utf8');
  const up = readFileSync('supabase/migrations/20261224000002_digital_contact_notice.sql', 'utf8');
  await db.exec(down);
  try {
    const w = await paidOrder();
    const r = await w.contact(OTHER);
    assert.deepEqual([r.status, r.body.emailUnchanged, w.mails.length], [200, undefined, 1]);
  } finally { await db.exec(up); }
});

test('a receipt whose answer was lost, then a corrected email: the new address gets its own receipt', async () => {
  const w = world();
  await w.prepare({ email: OTHER });
  w.state.mail = 'lost';
  assert.equal((await w.bank()).status, 503);
  w.state.mail = 'ok';
  assert.equal((await w.contact()).status, 200);
  assert.deepEqual(w.mails.map((m) => [m.to[0], m.key]), [[OTHER, receiptKey(w.code, OTHER)], [EMAIL, receiptKey(w.code, EMAIL)]]);
  assert.equal((await w.open()).body.email, 'sent');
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

test('outages: no payment code while the order cannot be saved, the bank notice is retried, and no half order is shown', async () => {
  const w = world();
  w.state.db = false;
  const refused = await w.prepare();
  assert.deepEqual([refused.status, refused.body.memo], [503, undefined]);
  assert.equal((await w.bank()).status, 503);
  assert.equal((await w.open()).status, 503);
  w.state.db = true;
  assert.equal((await w.prepare()).body.memo, w.code);
  assert.equal((await w.bank()).status, 200);
  assert.equal((await w.open()).body.status, 'ready');
});

test('switched off: no order record, no receipt, and the bank notice is answered as before', async () => {
  const w = world({ on: false });
  assert.equal((await w.prepare()).body.memo, w.code);
  await w.contact();
  const told = await w.bank();
  assert.deepEqual([told.status, told.body.delivery, (await w.open()).status], [200, undefined, 503]);
  assert.equal(w.mails.length, 0);
  assert.ok(!w.calls.some((url) => /digital|storage/.test(url)));
});

test('one-time code, then stamped files: the whole way, and every step in the record', async () => {
  const w = await paidOrder();
  const token = tokenOf(w.mails[0]!);
  const grant = await grantOf(w, { token });
  assert.deepEqual(w.mails.at(-1)!.to, [EMAIL], 'the code goes to the purchase email');
  const files = await w.open({ action: 'files', grant });
  assert.deepEqual(files.body.files, ['Story reader', 'Workbook', 'Teacher and parent guide']);
  const left = new Date(files.body.until).getTime() - Date.now();
  assert.ok(left > 23.9 * 3_600_000 && left <= 24 * 3_600_000, 'open for 24 hours from the receipt');
  for (const file of [0, 1, 2]) {
    const { url } = (await w.open({ action: 'ticket', grant, file })).body;
    assert.match(url, /^\/api\/order-file\?ticket=[A-Za-z0-9_-]{43}$/);
    const got = await w.file(url);
    assert.equal(got.status, 200);
    assert.equal(got.headers['content-type'], 'application/pdf');
    assert.match(got.headers['content-disposition']!, /^attachment; filename="[A-Za-z0-9._-]+\.pdf"$/);
    assert.equal(got.headers['content-length'], String(got.body.length));
    const pages = await pageTexts(got.body);
    assert.equal(pages.length, 3);
    for (const text of pages) assert.ok(text.includes(EMAIL) && text.includes(w.code), text);
  }
  assert.deepEqual(await events(w.code, 'file'), ['started', 'completed', 'started', 'completed', 'started', 'completed']);
  const record = await w.log();
  assert.equal(record.status, 200);
  assert.deepEqual(record.body.orders[0].events.map((e: any) => `${e.kind}:${e.outcome}`).reverse().slice(0, 4), ['receipt:sent', 'code_request:accepted', 'code_email:sent', 'code_check:ok']);
  assert.ok(!JSON.stringify(record.body).includes(EMAIL) && !JSON.stringify(record.body).includes('Synthetic'), 'the record shows no buyer details');
  assert.equal((await w.log('Bearer wrong-key-wrong-key-wrong-key')).status === 200, false);
});

test('code: single use, five tries, ten minutes, and only the newest one works', async () => {
  const w = await paidOrder();
  await w.ask('send_code');
  const first = otpOf(w);
  const wrong = first === '000000' ? '111111' : '000000';
  assert.equal((await w.ask('check_code', { otp: wrong })).body.error, 'code_wrong');
  assert.equal((await w.ask('check_code', { otp: 'abc' })).body.error, 'code_wrong');
  assert.equal((await w.ask('check_code', { otp: first })).body.status, 'open');
  assert.equal((await w.ask('check_code', { otp: first })).body.error, 'code_expired', 'a used code is dead');
  await w.wait('1 minute');
  await w.ask('send_code');
  const second = otpOf(w);
  for (let n = 0; n < 5; n++) assert.equal((await w.ask('check_code', { otp: second === '000000' ? '111111' : '000000' })).body.error, 'code_wrong');
  assert.equal((await w.ask('check_code', { otp: second })).body.error, 'code_locked', 'the right code no longer helps after five wrong tries');
  await w.wait('1 minute');
  await w.ask('send_code');
  await w.shift("otp_expires = now() - interval '1 second'");
  assert.equal((await w.ask('check_code', { otp: otpOf(w) })).body.error, 'code_expired');
});

test('code requests: 45 seconds apart, five an hour, ten a day', async () => {
  const w = await paidOrder();
  assert.equal((await w.ask('send_code')).status, 200);
  assert.equal((await w.ask('send_code')).status, 429);
  for (let n = 1; n < 5; n++) { await w.wait('1 minute'); assert.equal((await w.ask('send_code')).status, 200); }
  await w.wait('1 minute');
  assert.equal((await w.ask('send_code')).status, 429, 'sixth in an hour');
  await w.wait('1 hour');
  for (let n = 0; n < 5; n++) { assert.equal((await w.ask('send_code')).status, 200); await w.wait('1 minute'); }
  await w.wait('1 hour');
  assert.equal((await w.ask('send_code')).status, 429, 'eleventh in a day');
  await w.wait('1 day');
  assert.equal((await w.ask('send_code')).status, 200);
});

test('after 24 hours the pass and tickets stop; the buyer renews alone, by code to the same email', async () => {
  const w = await paidOrder();
  const token = tokenOf(w.mails[0]!);
  const grant = await grantOf(w);
  const { url } = (await w.open({ action: 'ticket', grant, file: 0 })).body;
  await w.shift("access_until = now() - interval '1 second'");
  await db.query("update je_digital_grants set expires = now() - interval '1 second' where code = $1", [w.code]);
  await db.query("update je_digital_tickets set expires = now() - interval '1 second' where code = $1", [w.code]);
  assert.equal((await w.open({ action: 'files', grant })).status, 404);
  assert.equal((await w.open({ action: 'ticket', grant, file: 0 })).status, 404);
  assert.equal((await w.file(url)).status, 404);
  assert.equal((await w.open({ token })).body.accessEnded, true, 'the old link still opens the page, not the files');
  await w.wait('1 minute');
  const again = await grantOf(w, { code: w.code, email: ` ${EMAIL.toUpperCase()} ` });
  assert.deepEqual(w.mails.at(-1)!.to, [EMAIL]);
  const until = new Date((await w.open({ action: 'files', grant: again })).body.until).getTime();
  assert.ok(until > Date.now() + 23.9 * 3_600_000);
});

test('order code plus email: a wrong email, an unknown order and an unpaid order look the same, and only real pairs get mail', async () => {
  const w = await paidOrder();
  const unpaid = world();
  await unpaid.prepare(); await unpaid.contact();
  for (const proof of [{ code: w.code, email: 'thief@example.invalid' }, { code: 'PR1B-AAAAAA', email: EMAIL }, { code: 'nonsense', email: 'x' }, { code: unpaid.code, email: EMAIL }]) {
    const sent = await w.ask('send_code', {}, proof);
    assert.deepEqual([sent.status, sent.body], [200, { status: 'code_sent' }]);
    const tried = await w.ask('check_code', { otp: '123456' }, proof);
    assert.deepEqual([tried.status, tried.body], [400, { error: 'code_wrong' }]);
    assert.equal((await w.open(proof)).status, 404, 'the pair alone never shows the order or receipt');
  }
  assert.equal(w.mails.length, 1);
  assert.deepEqual(await events(w.code, 'code_request'), ['wrong_email']);
  // A stranger cannot fill the record: ten refusals of one kind a day are kept.
  for (let i = 0; i < 14; i += 1) await w.ask('send_code', {}, { code: w.code, email: `thief${i}@example.invalid` });
  assert.equal((await events(w.code, 'code_request')).filter((o) => o === 'wrong_email').length, 10);
});

test('one order opens only itself: a code or pass from another order does nothing here', async () => {
  const a = await paidOrder(); const b = await paidOrder();
  await a.ask('send_code');
  assert.notEqual((await b.ask('check_code', { otp: otpOf(a) })).body.status, 'open');
  for (const grant of ['C'.repeat(43), 'x', 5, null]) assert.equal((await a.open({ action: 'files', grant })).status, 404);
  const grant = (await a.ask('check_code', { otp: otpOf(a) })).body.grant;
  assert.equal((await a.open({ action: 'files', grant })).body.order.code, a.code);
  for (const file of [3, -1, 0.5, '0', null]) assert.equal((await a.open({ action: 'ticket', grant, file })).status, 404);
  assert.equal((await a.open({ action: 'other' })).status, 404);
});

test('a file over the host limit of 4.5 MB arrives whole, in parts', async () => {
  const w = await paidOrder();
  const grant = await grantOf(w);
  w.state.files = 'large';
  const got = await w.file((await w.open({ action: 'ticket', grant, file: 0 })).body.url as string);
  assert.equal(got.status, 200);
  assert.ok(got.body.length > 4_500_000 && w.state.parts > 1);
  assert.equal(Number(got.headers['content-length']), got.body.length);
  assert.equal((await PDFDocument.load(got.body)).getPageCount(), 1);
  assert.equal((await events(w.code, 'file')).at(-1), 'completed');
});

test('every product with a payment code is delivered as files or named here as sent another way', () => {
  const byHand = ['baseline', 'centre-licence', 'ielts-mock-report', 'live-speaking-check', 'one-to-one', 'starters-practice-test-1', 'starters-practice-test-2', 'starters-practice-test-3', 'starters-practice-tests-pack', 'story-club', 'writing-baseline'];
  const sold = [...readFileSync('api/sample-pack.ts', 'utf8').matchAll(/'([a-z0-9-]+)': \{ prefix: '[A-Z0-9]+', amount: \d+ \}/g)].map((m) => m[1]);
  assert.deepEqual([...sold].sort(), [...DIGITAL_PRODUCTS.map((p) => p.id), ...byHand].sort());
  assert.deepEqual([...AUTO_DELIVERED_PRODUCTS].sort(), DIGITAL_PRODUCTS.map((p) => p.id).sort());
  for (const p of DIGITAL_PRODUCTS) {
    assert.ok(p.files.length >= 1 && p.files.length <= 12, p.id);
    for (const key of ['label', 'path', 'downloadName'] as const) assert.equal(new Set(p.files.map((f) => f[key])).size, p.files.length, `${p.id} ${key}`);
  }
});

test('ticket: three uses, sixty a day, five minutes; a cut-off or missing file is recorded and never "completed"', async () => {
  const w = await paidOrder();
  const grant = await grantOf(w);
  const make = async () => (await w.open({ action: 'ticket', grant, file: 0 })).body.url as string;
  const url = await make();
  for (let n = 0; n < 3; n++) assert.equal((await w.file(url)).status, 200);
  assert.equal((await w.file(url)).status, 404);
  assert.equal((await w.file('/api/order-file?ticket=x')).status, 404);
  assert.equal((await w.file(url, 'POST')).status, 405);
  const count = (await events(w.code, 'file')).length;
  w.state.drop = true;
  await w.file(await make());
  w.state.drop = false;
  w.state.files = 'missing';
  assert.equal((await w.file(await make())).status, 503);
  w.state.files = 'huge';
  assert.equal((await w.file(await make())).status, 503);
  assert.deepEqual((await events(w.code, 'file')).slice(count), ['started', 'failed', 'started', 'failed', 'started', 'failed']);
  w.state.files = 'ok';
  const late = await make();
  await db.query("update je_digital_tickets set expires = now() - interval '1 second'");
  assert.equal((await w.file(late)).status, 404);
  await db.query("insert into je_digital_tickets (ticket_hash, code, file, expires) select encode(sha256(n::text::bytea), 'hex'), $1, 0, now() from generate_series(1, 60) n", [w.code]);
  assert.equal((await w.open({ action: 'ticket', grant, file: 0 })).status, 429);
});

test('watchdog: repairs what it can, reports the rest once, and closes to strangers', async () => {
  const w = world();
  assert.equal((await w.check('Bearer nope')).status, 401);
  assert.equal((await w.check('')).status, 401);
  assert.deepEqual((await w.check('Bearer synthetic-cron-secret-1234')).body, { ok: true, repaired: 0, unchecked: false, noReceipt: [], notDownloaded: [], alert: 'none' });
  // The bank notice never arrived, but the payment app has the money.
  await w.prepare(); await w.contact();
  w.state.app = 'received';
  assert.equal((await w.check()).body.repaired, 1);
  assert.equal(w.mails.length, 1);
  // Paid, no email left: five minutes later a person must look.
  const silent = world();
  await silent.bank();
  await silent.shift('paid_at = now()');
  assert.deepEqual((await silent.check()).body.noReceipt, [], 'not yet five minutes');
  await silent.shift("paid_at = now() - interval '6 minutes'");
  const told = await silent.check();
  assert.deepEqual([told.body.noReceipt, told.body.alert], [[`${silent.code} (the buyer left no email)`], 'sent']);
  assert.ok(silent.mails[0]!.text.includes(silent.code) && !silent.mails[0]!.text.includes('@example'));
  assert.equal((await silent.check()).body.alert, 'none', 'once for each reason');
  // Receipt sent, nothing downloaded for 24 hours.
  await w.shift("receipt_sent_at = now() - interval '25 hours'");
  assert.deepEqual((await w.check()).body.notDownloaded, [w.code]);
  assert.deepEqual((await w.check()).body.notDownloaded, []);
  // A finished download is not reported.
  const done = await paidOrder();
  await done.file((await done.open({ action: 'ticket', grant: await grantOf(done), file: 1 })).body.url);
  await done.shift("receipt_sent_at = now() - interval '25 hours'");
  assert.deepEqual((await done.check()).body.notDownloaded, []);
  done.state.db = false;
  assert.equal((await done.check()).status, 503, 'a broken store is not "all well"');
});

test('watchdog: the schedule runs it every five minutes', () => {
  const { crons } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { crons: Array<{ path: string; schedule: string }> };
  assert.deepEqual(crons.filter((c) => c.path === '/api/order-check').map((c) => c.schedule), ['*/5 * * * *']);
});

test('watchdog: every unpaid order is checked, not only the newest', async () => {
  const w = world();
  await w.prepare();
  await w.shift("created_at = now() - interval '30 hours'");
  await db.exec(`insert into je_digital_orders (code, product, amount_vnd, key_hash, buyer_email) select 'PR1B-' || lpad(to_hex(n), 6, 'A'), '${PRODUCT}', 49000, repeat('a', 64), 'other@example.invalid' from generate_series(1, 95) n`.replace("lpad(to_hex(n), 6, 'A')", "upper(lpad(to_hex(n), 6, 'A'))"));
  const checked = await w.check();
  assert.equal(w.calls.filter((url) => url.includes('/pay/status')).length, 96);
  assert.equal(checked.status, 200);
  w.state.app = 'received';
  await w.shift("checked_at = now() - interval '11 minutes'");
  assert.equal((await w.check()).body.repaired, 1);
  assert.deepEqual(w.mails.map((m) => m.to), [[EMAIL]]);
});

test('watchdog: an alert whose answer was lost, or two checks at once, use one mail key, so the owner gets it once', async () => {
  const w = world();
  await w.bank();
  await w.shift("paid_at = now() - interval '6 minutes'");
  w.state.mail = 'lost';
  assert.equal((await w.check()).body.alert, 'failed');
  await w.check();
  w.state.mail = 'ok';
  assert.equal((await w.check()).body.alert, 'sent');
  assert.equal(w.mails.length, 3);
  assert.ok(w.mails[0]!.key?.startsWith('je-order-alert/'));
  assert.deepEqual([new Set(w.mails.map((m) => m.key)).size, new Set(w.mails.map((m) => m.text)).size], [1, 1]);
  assert.equal((await w.check()).body.alert, 'none');
});

test('another email: a first alert that fails is tried once more with the same key', async () => {
  const w = await paidOrder();
  w.state.mail = 'lost';
  assert.equal((await w.contact(OTHER)).body.emailUnchanged, true);
  assert.deepEqual([w.mails.length, new Set(w.mails.slice(1).map((m) => m.key)).size], [3, 1]);
});

test('watchdog: a failed receipt is sent again, and an alert that could not be emailed is not marked as told', async () => {
  const w = world();
  await w.prepare(); await w.contact();
  w.state.mail = 'fail';
  await w.bank();
  await w.shift("paid_at = now() - interval '6 minutes'");
  const bad = await w.check();
  assert.deepEqual([bad.status, bad.body.alert, bad.body.noReceipt], [503, 'failed', [w.code]]);
  w.state.mail = 'ok';
  assert.deepEqual([(await w.check()).body.repaired, w.mails.length], [1, 1]);
});

test('the database refuses the browser roles', async () => {
  for (const role of ['anon', 'authenticated']) for (const sql of ['select public.digital_orders_due()', 'select * from public.je_digital_orders', 'select * from public.je_digital_events']) {
    await assert.rejects(db.transaction(async (tx) => { await tx.exec(`set local role ${role}`); await tx.query(sql); }), /permission denied/);
  }
});

test('logs and request addresses carry no email, name, key, code, pass or ticket', async () => {
  const w = world();
  await w.prepare(); await w.contact();
  assert.ok(!w.logs.join('\n').includes(w.code), 'the checkout step does not log the payment code');
  await w.bank(); await w.open();
  const token = tokenOf(w.mails[0]!);
  const grant = await grantOf(w, { token });
  const otp = otpOf(w);
  const { url } = (await w.open({ action: 'ticket', grant, file: 0 })).body;
  await w.file(url);
  const ticket = url.split('=')[1];
  for (const secret of [EMAIL, 'Synthetic', w.key, token, sha(token), grant, sha(grant), ticket, sha(ticket), otp]) {
    assert.deepEqual(w.logs.filter((line) => line.includes(secret)), []);
    assert.ok(!w.calls.join('\n').includes(secret), `address: ${secret}`);
  }
  const held = JSON.stringify((await db.query('select * from je_digital_orders, je_digital_grants, je_digital_tickets')).rows);
  for (const secret of [token, grant, ticket, `"${otp}"`]) assert.ok(!held.includes(secret), 'the database holds hashes only');
});

test('receipt: every product shows VND and the same US$ figure as its page', () => {
  for (const product of DIGITAL_PRODUCTS) {
    const data = { code: `${product.prefix}-SAMPLE`, product, amount: product.amount, paidAt: new Date('2026-12-23T18:30:00Z') };
    const want = addSecondCurrency(`${product.amount.toLocaleString('en-US')}₫`, { vi: false, productId: product.id }).replace(/\u00a0/g, ' ');
    assert.match(want, /₫ \((≈ )?US\$\d+\)$/, product.id);
    for (const out of [receiptText(data), receiptHtml(data)]) assert.ok(out.includes(want), `${product.id}: ${want}`);
  }
  const other = { code: 'PR1B-SAMPLE', product: DIGITAL_PRODUCTS[0]!, amount: 105_000, paidAt: new Date('2026-12-23T18:30:00Z') };
  assert.ok(receiptText(other).includes('105,000₫ (≈ US$4)'), 'an amount off the list price is only a marked conversion');
});

test('receipt and code email: what was bought, amount, Vietnam time, code, button and support; no name, no VAT claim', () => {
  const data = { code: 'PR1B-SAMPLE', product: DIGITAL_PRODUCTS[0]!, amount: 49_000, paidAt: new Date('2026-12-23T18:30:00Z'), orderUrl: 'https://jurassiclearning.com/my-order#t=x', openUntil: new Date('2026-12-24T18:31:00Z') };
  for (const out of [receiptHtml(data), receiptText(data)]) {
    for (const part of ['PR1B-SAMPLE', '49,000₫', '24 December 2026', '25 December 2026, 01:31 (Vietnam time)', 'The Wind, the Sun and the Yellow Coat', '/my-order#t=x']) assert.ok(out.includes(part), part);
    assert.match(out, /not a VAT invoice/i);
    assert.ok(!/drive\.google|undefined|null|NaN/.test(out));
  }
  const saved = receiptHtml({ ...data, orderUrl: undefined, openUntil: undefined });
  assert.ok(!saved.includes('/my-order'));
  for (const out of [saved, receiptText(data)]) assert.ok(out.includes('info@jurassiclearning.com'), 'the email itself says "reply", and replies go to this address');
  const mail = codeEmail('PR1B-SAMPLE', '012345', data.openUntil);
  assert.ok(mail.html.includes('012 345') && mail.text.includes('012 345') && !mail.subject.includes('012'));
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

test('browser: the pass is kept for its own order only', () => {
  const map = new Map<string, string>();
  const tab = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) };
  saveGrant(tab, 'order-a', 'G');
  assert.deepEqual([readGrant(tab, 'order-a'), readGrant(tab, 'order-b')], ['G', null]);
});

test('/my-order is noindex, outside the public list, and has no floating chat button', () => {
  assert.equal(resolveRouteMetadata('/my-order').robots, 'noindex, nofollow');
  assert.ok(!getExpectedPublicIndexableRoutes().includes('/my-order'));
  assert.equal(isZaloFloatHidden('/my-order', ''), true);
});

test('/internal/digital-orders is noindex and private', () => {
  assert.equal(resolveRouteMetadata('/internal/digital-orders').robots, 'noindex, nofollow');
  assert.ok(!getExpectedPublicIndexableRoutes().includes('/internal/digital-orders'));
});
