/**
 * Automatic delivery of paid digital products: order record, receipt email and signed download links.
 *
 * Off unless JE_DIGITAL_DELIVERY is '1'; while off, every caller behaves as it did before this file existed.
 * Env (names only): JE_DIGITAL_DELIVERY, SUPABASE_URL + write key, RESEND_API_KEY, GET_STARTED_FROM_EMAIL.
 * Never logs an email address, a name, a key, a token or a link: the order code and the outcome only.
 */
import { createHash, randomBytes } from 'node:crypto';
import { callStoryClubRpc, signPrivateFiles } from './supabaseWriter.js';
import { receiptHtml, receiptSubject, receiptText, SUPPORT_EMAIL } from './digitalReceipt.js';

export type DigitalFile = { label: string; path: string; downloadName: string };
export type DigitalProduct = { id: string; prefix: string; amount: number; title: string; licence: string; files: readonly DigitalFile[] };

export const DIGITAL_BUCKET = 'je-digital-orders';
export const LINK_SECONDS = 600;
const TOKEN_DAYS = 180;
const EMAIL_TIMEOUT_MS = 8_000;
const STATUS_TIMEOUT_MS = 5_000;
const SITE = 'https://jurassicenglish.com';

// Prices repeat PRODUCT_MAP in api/sample-pack.ts; tests/digital-delivery.test.ts fails if the two differ.
export const DIGITAL_PRODUCTS: readonly DigitalProduct[] = [{
  id: 'rr-l1-wind-sun-yellow-coat', prefix: 'PR1B', amount: 49_000, title: 'The Wind, the Sun and the Yellow Coat',
  licence: 'One-learner licence: print for your own child.',
  files: [
    { label: 'Story reader', path: 'pr1b/2026-11-16b/reader.pdf', downloadName: 'Wind-Sun-Yellow-Coat-Reader.pdf' },
    { label: 'Workbook', path: 'pr1b/2026-11-16b/workbook.pdf', downloadName: 'Wind-Sun-Yellow-Coat-Workbook.pdf' },
    { label: 'Teacher and parent guide', path: 'pr1b/2026-11-16b/guide.pdf', downloadName: 'Wind-Sun-Yellow-Coat-Guide.pdf' },
  ],
}];

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
export const digitalProduct = (id: string) => DIGITAL_PRODUCTS.find((p) => p.id === id);
export const digitalProductForCode = (code: string) => DIGITAL_PRODUCTS.find((p) => code.startsWith(`${p.prefix}-`));
export const digitalDeliveryOn = (id: string) => process.env.JE_DIGITAL_DELIVERY?.trim() === '1' && Boolean(digitalProduct(id));

export async function registerDigitalOrder(code: string, productId: string, submissionId: string): Promise<boolean> {
  const product = digitalProduct(productId);
  if (!product) return false;
  const r = await callStoryClubRpc<{ bound?: unknown }>('register_digital_order', { p_code: code, p_product: product.id, p_amount: product.amount, p_key_hash: sha256(submissionId) });
  return r.ok && r.data?.bound === true;
}

export async function setDigitalOrderContact(code: string, productId: string, submissionId: string, email: string, name: string): Promise<boolean> {
  if (!await registerDigitalOrder(code, productId, submissionId)) return false;
  const r = await callStoryClubRpc<{ saved?: unknown }>('set_digital_order_contact', { p_code: code, p_key_hash: sha256(submissionId), p_email: email, p_name: name });
  return r.ok && r.data?.saved === true;
}

export async function recordDigitalPayment(code: string, productId: string, paidAt: Date): Promise<'paid' | 'already_paid' | 'mismatch' | 'failed'> {
  const product = digitalProduct(productId);
  if (!product) return 'mismatch';
  const r = await callStoryClubRpc<{ status?: unknown }>('record_digital_payment', { p_code: code, p_product: product.id, p_amount: product.amount, p_paid_at: paidAt.toISOString() });
  const status = r.ok ? r.data?.status : null;
  return status === 'paid' || status === 'already_paid' || status === 'mismatch' ? status : 'failed';
}

export type DigitalOrder = { code: string; product: DigitalProduct; amount: number; paidAt: Date | null; hasEmail: boolean; receiptState: 'none' | 'sending' | 'sent' };

/** `undefined`: the store could not be read. `null`: no such order for this proof. */
export async function findDigitalOrder(proof: { code: string; submissionId: string } | { token: string }): Promise<DigitalOrder | null | undefined> {
  const r = await callStoryClubRpc<Record<string, unknown> | null>('get_digital_order', 'token' in proof
    ? { p_code: null, p_key_hash: null, p_token_hash: sha256(proof.token) }
    : { p_code: proof.code, p_key_hash: sha256(proof.submissionId), p_token_hash: null });
  if (!r.ok) return undefined;
  if (!r.data) return null;
  const product = typeof r.data.product === 'string' ? digitalProduct(r.data.product) : undefined;
  if (!product || typeof r.data.code !== 'string' || typeof r.data.amount !== 'number') return undefined;
  const paidAt = typeof r.data.paid_at === 'string' ? new Date(r.data.paid_at) : null;
  const state = r.data.receipt_state;
  return { code: r.data.code, product, amount: r.data.amount, paidAt, hasEmail: r.data.has_email === true, receiptState: state === 'sent' || state === 'sending' ? state : 'none' };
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

/** `none`: nothing to send now (not paid, no email yet, already sent, or another request is sending it). */
export async function deliverReceipt(code: string, now = new Date()): Promise<'sent' | 'none' | 'failed'> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.GET_STARTED_FROM_EMAIL?.trim();
  if (!apiKey || !from) { console.error('[digital-order] receipt', { code, outcome: 'email_not_configured' }); return 'failed'; }
  const token = randomBytes(32).toString('base64url');
  const linkUntil = new Date(now.getTime() + TOKEN_DAYS * 86_400_000);
  const claim = await callStoryClubRpc<{ email?: unknown; name?: unknown; product?: unknown; amount?: unknown; paid_at?: unknown } | null>('claim_digital_receipt', { p_code: code, p_token_hash: sha256(token), p_token_expires: linkUntil.toISOString() });
  if (!claim.ok) return 'failed';
  if (!claim.data) return 'none';
  const { email, name, amount, paid_at: paidAt, product: productId } = claim.data;
  const product = typeof productId === 'string' ? digitalProduct(productId) : undefined;
  let sent = false;
  if (typeof email === 'string' && product && typeof amount === 'number' && typeof paidAt === 'string') {
    const data = { code, product, amount, paidAt: new Date(paidAt), name: typeof name === 'string' ? name : null, orderUrl: `${SITE}/my-order#t=${token}`, linkUntil };
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `je-receipt/${code}` },
        body: JSON.stringify({ from, to: [email], reply_to: SUPPORT_EMAIL, subject: receiptSubject(code), html: receiptHtml(data), text: receiptText(data) }),
      });
      // Each try carries a new link, so after an answer was lost the provider refuses the second try as "same key, other content".
      // That refusal means the first email went out, and its link still works: every link of the order is kept.
      sent = r.ok || (r.status === 409 && (await r.json().catch(() => null) as { name?: unknown } | null)?.name === 'invalid_idempotent_request');
    } catch { sent = false; }
  }
  const finished = await callStoryClubRpc('finish_digital_receipt', { p_code: code, p_sent: sent });
  console.info('[digital-order] receipt', { code, outcome: sent ? 'sent' : 'failed', recorded: finished.ok });
  return sent ? 'sent' : 'failed';
}

/** Links that work for ten minutes; the page asks for new ones each time it opens. */
export async function downloadLinks(product: DigitalProduct): Promise<Array<{ label: string; url: string }> | null> {
  const urls = await signPrivateFiles(DIGITAL_BUCKET, product.files, LINK_SECONDS);
  return urls && product.files.map((file, i) => ({ label: file.label, url: urls[i]! }));
}
