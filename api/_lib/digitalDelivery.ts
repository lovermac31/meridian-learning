/**
 * Automatic delivery of paid digital products: order record, receipt email, one-time code and stamped files.
 * A file opens only with a code sent to the purchase email; access lasts 24 hours from that email and can be asked for again.
 *
 * Off unless JE_DIGITAL_DELIVERY is '1'; while off, every caller behaves as it did before this file existed.
 * Env (names only): JE_DIGITAL_DELIVERY, SUPABASE_URL + write key, RESEND_API_KEY, GET_STARTED_FROM_EMAIL.
 * Never logs an email address, a name, a key, a code, a token or a link: the order code and the outcome only.
 */
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { callStoryClubRpc, readPrivateFile } from './supabaseWriter.js';
import { codeEmail, receiptHtml, receiptSubject, receiptText, SUPPORT_EMAIL } from './digitalReceipt.js';
import { FILE_PRODUCTS } from './digitalProducts.js';

export type DigitalFile = { label: string; path: string; bucket?: string; downloadName: string };
export type DigitalProduct = { id: string; prefix: string; amount: number; title: string; files: readonly DigitalFile[] };

export const DIGITAL_BUCKET = 'je-digital-orders';
/** Well above the largest pack (16 MB). api/order-file.ts sends the file in parts, because Vercel refuses one body above 4.5 MB. */
const MAX_FILE_BYTES = 30_000_000;
const EMAIL_TIMEOUT_MS = 8_000;
const ALERT_TIMEOUT_MS = 4_000;
const STATUS_TIMEOUT_MS = 5_000;
const UNPAID_BATCH = 40;
const UNPAID_CHECK_MS = 30_000;
const SITE = 'https://jurassiclearning.com';

// Prices repeat PRODUCT_MAP in api/sample-pack.ts; tests/digital-delivery.test.ts fails if the two differ.
export const DIGITAL_PRODUCTS: readonly DigitalProduct[] = [{
  id: 'rr-l1-wind-sun-yellow-coat', prefix: 'PR1B', amount: 49_000, title: 'The Wind, the Sun and the Yellow Coat',
  files: [
    { label: 'Story reader', path: 'rr-l1-wind-sun-yellow-coat/v3/reader.pdf', bucket: 'je-product-masters', downloadName: 'Wind-Sun-Yellow-Coat-Reader.pdf' },
    { label: 'Workbook', path: 'rr-l1-wind-sun-yellow-coat/v3/workbook.pdf', bucket: 'je-product-masters', downloadName: 'Wind-Sun-Yellow-Coat-Workbook.pdf' },
    { label: 'Teacher and parent guide', path: 'rr-l1-wind-sun-yellow-coat/v3/guide.pdf', bucket: 'je-product-masters', downloadName: 'Wind-Sun-Yellow-Coat-Guide.pdf' },
  ],
}, ...FILE_PRODUCTS];

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
export const digitalProduct = (id: string) => DIGITAL_PRODUCTS.find((p) => p.id === id);
export const digitalProductForCode = (code: string) => DIGITAL_PRODUCTS.find((p) => code.startsWith(`${p.prefix}-`));
export const digitalDeliveryOn = (id: string) => process.env.JE_DIGITAL_DELIVERY?.trim() === '1' && Boolean(digitalProduct(id));

/** Saves the order with this browser's key and the receipt email, before the buyer sees a payment code. `refused`: the code is taken. */
export async function registerDigitalOrder(code: string, productId: string, submissionId: string, email: string): Promise<'bound' | 'refused' | 'failed'> {
  const product = digitalProduct(productId);
  if (!product) return 'failed';
  const r = await callStoryClubRpc<{ bound?: unknown }>('register_digital_order', { p_code: code, p_product: product.id, p_amount: product.amount, p_key_hash: sha256(submissionId), p_email: email });
  return !r.ok ? 'failed' : r.data?.bound === true ? 'bound' : 'refused';
}

/**
 * Changes the contact on an order this browser made. It never creates or binds an order. `other_email`: the receipt has gone
 * (or is going) to a different address, which stays. `unchanged`: nothing to save, such as the same address sent again.
 */
export async function setDigitalOrderContact(code: string, submissionId: string, email: string, name: string): Promise<'saved' | 'other_email' | 'unchanged' | 'failed'> {
  const r = await callStoryClubRpc<{ saved?: unknown; other_email?: unknown }>('set_digital_order_contact', { p_code: code, p_key_hash: sha256(submissionId), p_email: email, p_name: name });
  return !r.ok ? 'failed' : r.data?.saved === true ? 'saved' : r.data?.other_email === true ? 'other_email' : 'unchanged';
}

export async function recordDigitalPayment(code: string, productId: string, paidAt: Date): Promise<'paid' | 'already_paid' | 'mismatch' | 'failed'> {
  const product = digitalProduct(productId);
  if (!product) return 'mismatch';
  const r = await callStoryClubRpc<{ status?: unknown }>('record_digital_payment', { p_code: code, p_product: product.id, p_amount: product.amount, p_paid_at: paidAt.toISOString() });
  const status = r.ok ? r.data?.status : null;
  return status === 'paid' || status === 'already_paid' || status === 'mismatch' ? status : 'failed';
}

export type DigitalOrder = { code: string; product: DigitalProduct; amount: number; paidAt: Date | null; hasEmail: boolean; receiptState: 'none' | 'sending' | 'sent'; accessOpen: boolean };
/** How a buyer names their order: this browser made it, a link from an email, or order code plus purchase email. */
export type OrderProof = { code: string; submissionId: string } | { token: string } | { code: string; email: string };
const proofArgs = (proof: OrderProof) => ({
  p_code: 'code' in proof ? proof.code : null, p_key_hash: 'submissionId' in proof ? sha256(proof.submissionId) : null,
  p_token_hash: 'token' in proof ? sha256(proof.token) : null, p_email: 'email' in proof ? proof.email : null,
});
const newSecret = () => randomBytes(32).toString('base64url');

/** `undefined`: the store could not be read. `null`: no such order for this proof. */
export async function findDigitalOrder(proof: { code: string; submissionId: string } | { token: string }): Promise<DigitalOrder | null | undefined> {
  const { p_email: _none, ...args } = proofArgs(proof);
  const r = await callStoryClubRpc<Record<string, unknown> | null>('get_digital_order', args);
  if (!r.ok) return undefined;
  if (!r.data) return null;
  const product = typeof r.data.product === 'string' ? digitalProduct(r.data.product) : undefined;
  if (!product || typeof r.data.code !== 'string' || typeof r.data.amount !== 'number') return undefined;
  const paidAt = typeof r.data.paid_at === 'string' ? new Date(r.data.paid_at) : null;
  const state = r.data.receipt_state;
  return { code: r.data.code, product, amount: r.data.amount, paidAt, hasEmail: r.data.has_email === true, receiptState: state === 'sent' || state === 'sending' ? state : 'none', accessOpen: r.data.access_open === true };
}

/**
 * The payment was matched by the AI Speaking app. When its notice has not arrived here yet, ask it directly, so the page is
 * never stuck behind a delayed notice. "received" there means the exact price arrived; anything else is not paid.
 */
export async function confirmedByPaymentApp(code: string): Promise<boolean> {
  try {
    const r = await fetch(`${SITE}/ai-speaking/api/pay/status?code=${encodeURIComponent(code)}`, { redirect: 'error', signal: AbortSignal.timeout(STATUS_TIMEOUT_MS) });
    return r.ok && (await r.json() as { status?: unknown }).status === 'received';
  } catch { return false; }
}

async function sendMail(mail: { to: string; subject: string; html: string; text: string }, idempotencyKey?: string, timeoutMs = EMAIL_TIMEOUT_MS): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.GET_STARTED_FROM_EMAIL?.trim();
  if (!apiKey || !from) { console.error('[digital-order] email_not_configured'); return false; }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(timeoutMs),
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
      body: JSON.stringify({ from, to: [mail.to], reply_to: SUPPORT_EMAIL, subject: mail.subject, html: mail.html, text: mail.text }),
    });
    // Each try carries a new link, so after an answer was lost the provider refuses the second try as "same key, other content".
    // That refusal means the first email went out, and its link still works: every link of the order is kept.
    // The key names the address too (mailKey), so it never stands for an email that went to another address.
    return r.ok || (idempotencyKey !== undefined && r.status === 409 && (await r.json().catch(() => null) as { name?: unknown } | null)?.name === 'invalid_idempotent_request');
  } catch { return false; }
}

const ownerEmail = () => process.env.ORDER_NOTIFY_EMAIL?.trim() || process.env.GET_STARTED_NOTIFY_EMAIL?.trim();
/** Same order and address, same key: a repeat within a day is not sent again. The key carries a hash, never the address. */
const mailKey = (kind: string, code: string, email: string) => `${kind}/${code}/${sha256(`${code}:${email.toLowerCase()}`).slice(0, 16)}`;

/** Tells the owner that a buyer sent another email after the receipt. It is not changed automatically: a person checks who paid. */
export async function alertEmailChange(code: string, email: string): Promise<boolean> {
  const to = ownerEmail();
  const text = [
    `Order ${code}: the buyer sent another email after the receipt had gone.`, `Email they entered now: ${email}`, '',
    'Nothing was sent to that email, and the order still has the first one.',
    'If the first one was a mistake, check with the buyer who paid, then send the files by hand.', '', `Full record: ${SITE}/internal/digital-orders`,
  ].join('\n');
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // The buyer's page waits at most 15 seconds, so two short tries. The same key means a lost answer is not a second email.
  const send = () => sendMail({ to: to!, subject: `Action needed: ${code}, the buyer entered another email after the receipt`, text, html: `<pre style="font:15px/1.5 Arial,sans-serif;white-space:pre-wrap">${escaped}</pre>` }, mailKey('je-email-change', code, email), ALERT_TIMEOUT_MS);
  const sent = Boolean(to) && (await send() || await send());
  console.info('[digital-order] email_change_alert', { code, outcome: sent ? 'sent' : 'failed' });
  return sent;
}

export type ReceiptResult = 'sent' | 'already_sent' | 'sending' | 'no_email' | 'unpaid' | 'failed';
/** Only `sent` and `already_sent` mean the buyer's email went out. `sending`: another request holds the claim and may still fail. */
export async function deliverReceipt(code: string): Promise<ReceiptResult> {
  const token = newSecret();
  const claim = await callStoryClubRpc<{ state?: unknown; email?: unknown; product?: unknown; amount?: unknown; paid_at?: unknown; access_until?: unknown }>('claim_digital_receipt', { p_code: code, p_token_hash: sha256(token) });
  if (!claim.ok) return 'failed';
  const state = claim.data?.state;
  if (state === 'sent') return 'already_sent';
  if (state === 'sending' || state === 'no_email' || state === 'unpaid') return state;
  if (state !== 'claimed') return 'failed';
  const { email, amount, paid_at: paidAt, access_until: until, product: productId } = claim.data;
  const product = typeof productId === 'string' ? digitalProduct(productId) : undefined;
  let sent = false;
  if (typeof email === 'string' && product && typeof amount === 'number' && typeof paidAt === 'string' && typeof until === 'string') {
    const data = { code, product, amount, paidAt: new Date(paidAt), orderUrl: `${SITE}/my-order#t=${token}`, openUntil: new Date(until) };
    sent = await sendMail({ to: email, subject: receiptSubject(code), html: receiptHtml(data), text: receiptText(data) }, mailKey('je-receipt', code, email));
  }
  const finished = await callStoryClubRpc('finish_digital_receipt', { p_code: code, p_sent: sent });
  console.info('[digital-order] receipt', { code, outcome: sent ? 'sent' : 'failed', recorded: finished.ok });
  return sent ? 'sent' : 'failed';
}

const logEvent = (code: string, kind: 'code_email' | 'file', file: number | null, outcome: string) =>
  callStoryClubRpc('log_digital_event', { p_code: code, p_kind: kind, p_file: file, p_outcome: outcome });

/** Emails a six-digit code to the purchase email, never to an address the visitor typed. */
export async function sendAccessCode(proof: OrderProof): Promise<'sent' | 'limited' | 'not_found' | 'failed'> {
  const otp = String(randomInt(1_000_000)).padStart(6, '0');
  const r = await callStoryClubRpc<{ limited?: unknown; email?: unknown; code?: unknown; access_until?: unknown } | null>('request_digital_code', { ...proofArgs(proof), p_otp_hash: sha256(otp) });
  if (!r.ok) return 'failed';
  if (!r.data) return 'not_found';
  if (r.data.limited === true) return 'limited';
  const { email, code, access_until: until } = r.data;
  if (typeof email !== 'string' || typeof code !== 'string' || typeof until !== 'string') return 'failed';
  const sent = await sendMail({ to: email, ...codeEmail(code, otp, new Date(until)) });
  await logEvent(code, 'code_email', null, sent ? 'sent' : 'failed');
  console.info('[digital-order] access code', { code, outcome: sent ? 'sent' : 'failed' });
  return sent ? 'sent' : 'failed';
}

export async function checkAccessCode(proof: OrderProof, otp: string): Promise<{ grant: string } | 'wrong' | 'expired' | 'locked' | 'not_found' | 'failed'> {
  const grant = newSecret();
  const r = await callStoryClubRpc<{ result?: unknown } | null>('check_digital_code', { ...proofArgs(proof), p_otp_hash: sha256(otp), p_grant_hash: sha256(grant) });
  if (!r.ok) return 'failed';
  if (!r.data) return 'not_found';
  const result = r.data.result;
  return result === 'ok' ? { grant } : result === 'wrong' || result === 'expired' || result === 'locked' ? result : 'failed';
}

export async function openGrant(grant: string): Promise<{ code: string; product: DigitalProduct; amount: number; paidAt: Date; until: Date } | null | undefined> {
  const r = await callStoryClubRpc<Record<string, unknown> | null>('open_digital_grant', { p_grant_hash: sha256(grant) });
  if (!r.ok) return undefined;
  if (!r.data) return null;
  const product = typeof r.data.product === 'string' ? digitalProduct(r.data.product) : undefined;
  if (!product || typeof r.data.code !== 'string' || typeof r.data.amount !== 'number' || typeof r.data.paid_at !== 'string' || typeof r.data.until !== 'string') return undefined;
  return { code: r.data.code, product, amount: r.data.amount, paidAt: new Date(r.data.paid_at), until: new Date(r.data.until) };
}

/** A pass for one file: five minutes, no personal data in it. */
export async function fileTicket(grant: string, file: number): Promise<{ ticket: string } | 'limited' | 'not_found' | 'failed'> {
  const ticket = newSecret();
  const r = await callStoryClubRpc<{ created?: unknown; limited?: unknown } | null>('create_digital_ticket', { p_grant_hash: sha256(grant), p_file: file, p_ticket_hash: sha256(ticket) });
  if (!r.ok) return 'failed';
  if (!r.data) return 'not_found';
  return r.data.created === true ? { ticket } : r.data.limited === true ? 'limited' : 'failed';
}

/** The buyer's own copy of one file. `done` records whether every byte left this server. */
export async function openTicket(ticket: string): Promise<{ name: string; bytes: Uint8Array; done: (completed: boolean) => Promise<unknown> } | null | undefined> {
  const r = await callStoryClubRpc<{ code?: unknown; product?: unknown; file?: unknown; email?: unknown } | null>('use_digital_ticket', { p_ticket_hash: sha256(ticket) });
  if (!r.ok) return undefined;
  if (!r.data) return null;
  const { code, product: productId, file: index, email } = r.data;
  if (typeof code !== 'string' || typeof index !== 'number' || typeof email !== 'string') return undefined;
  const file = typeof productId === 'string' ? digitalProduct(productId)?.files[index] : undefined;
  const done = async (completed: boolean) => {
    console.info('[digital-order] file', { code, file: index, outcome: completed ? 'completed' : 'failed' });
    return logEvent(code, 'file', index, completed ? 'completed' : 'failed');
  };
  try {
    const master = file && await readPrivateFile(file.bucket ?? DIGITAL_BUCKET, file.path);
    const bytes = master && await (await import('./stampPdf.js')).stampPdf(master, email, code);
    if (file && bytes && bytes.length <= MAX_FILE_BYTES) return { name: file.downloadName, bytes, done };
  } catch { /* an unreadable PDF: recorded as failed below */ }
  await done(false);
  return undefined;
}

/**
 * Finds paid orders that were not delivered. First repairs what it can (a payment notice that never came, a receipt that was
 * not sent), then emails the owner once about the rest. Called every five minutes (vercel.json).
 */
export async function checkDigitalOrders(): Promise<{ ok: boolean; repaired: number; unchecked: boolean; noReceipt: string[]; notDownloaded: string[]; alert: 'none' | 'sent' | 'failed' }> {
  const failed = { ok: false, repaired: 0, unchecked: true, noReceipt: [], notDownloaded: [], alert: 'none' as const };
  const due = () => callStoryClubRpc<{ no_receipt: Array<{ code: string; has_email: boolean }>; not_downloaded: Array<{ code: string }> }>('digital_orders_due', {});
  const first = await due();
  if (!first.ok) return failed;
  const repaired = await Promise.all(first.data.no_receipt.filter((o) => o.has_email).map(async (o) => await deliverReceipt(o.code) === 'sent'));
  // Every unpaid order of the last 48 hours, in batches, until none is left or the time is up.
  const stopAt = Date.now() + UNPAID_CHECK_MS;
  let unchecked = true;
  while (Date.now() < stopAt) {
    const batch = await callStoryClubRpc<Array<{ code: string; product: string }>>('take_unpaid_digital_orders', { p_limit: UNPAID_BATCH });
    if (!batch.ok || !Array.isArray(batch.data)) break;
    if (!batch.data.length) { unchecked = false; break; }
    repaired.push(...await Promise.all(batch.data.map(async (o) => {
      if (!await confirmedByPaymentApp(o.code)) return false;
      const recorded = await recordDigitalPayment(o.code, o.product, new Date());
      return (recorded === 'paid' || recorded === 'already_paid') && await deliverReceipt(o.code) === 'sent';
    })));
  }
  if (unchecked) console.error('[digital-order] unpaid_check_incomplete');
  const left = await due();
  if (!left.ok) return failed;
  const noReceipt = left.data.no_receipt.map((o) => `${o.code}${o.has_email ? '' : ' (the buyer left no email)'}`).sort();
  const notDownloaded = left.data.not_downloaded.map((o) => o.code).sort();
  const result = { ok: true, repaired: repaired.filter(Boolean).length, unchecked, noReceipt, notDownloaded };
  if (!noReceipt.length && !notDownloaded.length) return { ...result, alert: 'none' };
  const to = ownerEmail();
  const text = [
    ...(noReceipt.length ? ['PAID, RECEIPT NOT SENT', ...noReceipt.map((c) => `- ${c}`), 'Find the order in the reservations list and contact the buyer.', ''] : []),
    ...(notDownloaded.length ? ['PAID, NOT DOWNLOADED 24 HOURS AFTER THE RECEIPT', ...notDownloaded.map((c) => `- ${c}`), 'Ask the buyer if they need help. They can ask for new access themselves on the order page.', ''] : []),
    `Full record: ${SITE}/internal/digital-orders`, 'Each order is reported once for each reason.',
  ].join('\n');
  const sent = Boolean(to) && await sendMail({ to: to!, subject: `Action needed: ${noReceipt.length + notDownloaded.length} paid order(s) not delivered or not downloaded`, text, html: `<pre style="font:15px/1.5 Arial,sans-serif;white-space:pre-wrap">${text}</pre>` },
    `je-order-alert/${sha256(text).slice(0, 32)}`); // the same orders, the same key: a lost answer or two checks at once is one email
  if (sent) await Promise.all(([['no_receipt', left.data.no_receipt], ['not_downloaded', left.data.not_downloaded]] as const)
    .filter(([, rows]) => rows.length).map(([reason, rows]) => callStoryClubRpc('mark_digital_alert', { p_reason: reason, p_codes: rows.map((o) => o.code) })));
  console.info('[digital-order] check', { repaired: result.repaired, noReceipt: noReceipt.length, notDownloaded: notDownloaded.length, alert: sent ? 'sent' : 'failed' });
  return { ...result, alert: sent ? 'sent' : 'failed' };
}

/** Every paid order with what happened to it. Order codes only, no buyer details. */
export async function digitalOrderLog(): Promise<unknown[] | null> {
  const r = await callStoryClubRpc<unknown[]>('digital_order_log', { p_limit: 200 });
  return r.ok && Array.isArray(r.data) ? r.data : null;
}
