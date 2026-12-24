import type { VercelRequest, VercelResponse } from '@vercel/node';
import { waitUntil } from '@vercel/functions';
import { createPaidMemo } from './sample-pack.js';
import { checkRateLimit, logRateLimited } from './_lib/requestSecurity.js';
import { receiptHtml } from './_lib/digitalReceipt.js';
import {
  checkAccessCode, confirmedByPaymentApp, deliverReceipt, digitalDeliveryOn, digitalProductForCode, fileTicket, findDigitalOrder, openGrant,
  recordDigitalPayment, registerDigitalOrder, sendAccessCode, type OrderProof,
} from './_lib/digitalDelivery.js';

// The buyer's order page. POST only, so no proof ever sits in a URL or an access log. Proofs:
//   {code, key}    the browser that made the order (its random submission key)
//   {token}        the link in the receipt email
//   {code, email}  order code plus purchase email, for asking for access again
// Actions: none (order status), send_code, check_code, files, ticket. The first three take a proof; the last two take the grant
// that check_code returns. A wrong, unknown or expired proof always gets the same answer, so this is no oracle for codes or
// emails. The buyer's email address and name are never returned.
const CODE = /^PR[A-Z0-9]{2}-[A-Z0-9]{6}$/;
const KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}$/;
const LIMITS: Record<string, { windowMs: number; max: number }> = {
  status: { windowMs: 60_000, max: 20 }, send_code: { windowMs: 600_000, max: 10 }, check_code: { windowMs: 600_000, max: 30 },
  files: { windowMs: 60_000, max: 20 }, ticket: { windowMs: 60_000, max: 20 },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body as Record<string, unknown> : {};
  const notFound = () => res.status(404).json({ error: 'not_found' });
  const unavailable = () => res.status(503).json({ error: 'unavailable' });
  const action = body.action === undefined ? 'status' : String(body.action);
  if (!Object.hasOwn(LIMITS, action)) return notFound();
  const limitKey = action === 'status' ? 'order-download' : `order-download-${action}`;
  const limit = await checkRateLimit(req, { key: limitKey, ...LIMITS[action]!, failMode: 'closed' });
  if (!limit.allowed) {
    logRateLimited(req, limitKey, limit);
    res.setHeader('Retry-After', String(limit.retryAfterSeconds));
    return res.status(429).json({ error: 'rate_limited' });
  }

  if (action === 'files' || action === 'ticket') {
    if (typeof body.grant !== 'string' || !TOKEN.test(body.grant)) return notFound();
    const open = await openGrant(body.grant);
    if (open === undefined) return unavailable();
    if (open === null) return notFound();
    if (!digitalDeliveryOn(open.product.id)) return unavailable();
    if (action === 'files') {
      return res.status(200).json({ status: 'open', order: { code: open.code, title: open.product.title }, files: open.product.files.map((f) => f.label), until: open.until.toISOString() });
    }
    if (typeof body.file !== 'number' || !Number.isInteger(body.file) || !open.product.files[body.file]) return notFound();
    const made = await fileTicket(body.grant, body.file);
    if (made === 'failed') return unavailable();
    if (made === 'not_found') return notFound();
    if (made === 'limited') return res.status(429).json({ error: 'rate_limited' });
    return res.status(200).json({ url: `/api/order-file?ticket=${made.ticket}` });
  }

  let proof: OrderProof;
  if (typeof body.token === 'string') {
    if (!TOKEN.test(body.token)) return notFound();
    proof = { token: body.token };
  } else if (action !== 'status' && typeof body.email === 'string') {
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
    const product = digitalProductForCode(code);
    if (product && !digitalDeliveryOn(product.id)) return unavailable();
    proof = { code: product && CODE.test(code) ? code : '', email: EMAIL.test(body.email.trim()) ? body.email.trim() : '' };
  } else {
    if (typeof body.code !== 'string' || !CODE.test(body.code) || typeof body.key !== 'string' || !KEY.test(body.key)) return notFound();
    const product = digitalProductForCode(body.code);
    if (!product) return notFound();
    if (!digitalDeliveryOn(product.id)) return unavailable();
    const submissionId = `JE-${product.prefix}-${body.key.toLowerCase()}`;
    // The code is derived from the key, so a made-up pair stops here without touching the store.
    if (createPaidMemo(product.id, submissionId) !== body.code) return notFound();
    proof = { code: body.code, submissionId };
  }

  if (action === 'send_code') {
    if ('email' in proof) {
      // Answered before the email is sent, and the same whether or not the order exists, so neither words nor time give it away.
      const work = proof.code && proof.email ? sendAccessCode(proof) : Promise.resolve('not_found');
      waitUntil(work);
      res.status(200).json({ status: 'code_sent' });
      await work;
      return;
    }
    const sent = await sendAccessCode(proof);
    if (sent === 'sent') return res.status(200).json({ status: 'code_sent' });
    return sent === 'limited' ? res.status(429).json({ error: 'rate_limited' }) : sent === 'not_found' ? notFound() : unavailable();
  }
  if (action === 'check_code') {
    const otp = typeof body.otp === 'string' ? body.otp.replace(/\s/g, '') : '';
    if (!/^\d{6}$/.test(otp)) return res.status(400).json({ error: 'code_wrong' });
    const checked = await checkAccessCode(proof, otp);
    if (typeof checked === 'object') return res.status(200).json({ status: 'open', grant: checked.grant });
    if (checked === 'failed') return unavailable();
    // With a typed email, "expired" or "locked" would confirm that the pair is right.
    return res.status(400).json({ error: 'email' in proof || checked === 'not_found' ? 'code_wrong' : `code_${checked}` });
  }
  if ('email' in proof) return notFound();

  let order = await findDigitalOrder(proof);
  if (order === null && 'code' in proof) {
    // The order step could not save the row, or the bank notice made it first: bind it to this browser now.
    if (!await registerDigitalOrder(proof.code, digitalProductForCode(proof.code)!.id, proof.submissionId)) return notFound();
    order = await findDigitalOrder(proof);
  }
  if (order === undefined) return unavailable();
  if (order === null) return notFound();
  if (!digitalDeliveryOn(order.product.id)) return unavailable();

  if (!order.paidAt) {
    if (!await confirmedByPaymentApp(order.code)) return res.status(200).json({ status: 'waiting' });
    const recorded = await recordDigitalPayment(order.code, order.product.id, new Date());
    if (recorded === 'failed' || recorded === 'mismatch') return unavailable();
    order = await findDigitalOrder(proof);
    if (!order?.paidAt) return unavailable();
  }

  const receipt = order.hasEmail && order.receiptState === 'none' ? await deliverReceipt(order.code) : null;
  const sent = order.receiptState === 'sent' || receipt === 'sent';
  return res.status(200).json({
    status: 'ready',
    order: { code: order.code, title: order.product.title },
    receipt: receiptHtml({ code: order.code, product: order.product, amount: order.amount, paidAt: order.paidAt }),
    email: !order.hasEmail ? 'needed' : sent ? 'sent' : 'pending',
    accessEnded: sent && receipt !== 'sent' && !order.accessOpen,
  });
}
