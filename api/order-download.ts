import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createPaidMemo } from './sample-pack.js';
import { checkRateLimit, logRateLimited } from './_lib/requestSecurity.js';
import { receiptHtml } from './_lib/digitalReceipt.js';
import {
  confirmedByPaymentApp, deliverReceipt, digitalDeliveryOn, digitalProductForCode, downloadLinks, findDigitalOrder, recordDigitalPayment, registerDigitalOrder,
} from './_lib/digitalDelivery.js';

// The buyer's download. POST only, so neither proof ever sits in a URL or an access log:
//   {code, key}  the browser that made the order (its random submission key)
//   {token}      the link in the receipt email
// 200 {status:'waiting'} | {status:'ready', order, files, receipt, email}. A wrong, unknown or expired proof is always the same
// 404, so this is no oracle for codes. The buyer's email address and name are never returned.
const CODE = /^PR[A-Z0-9]{2}-[A-Z0-9]{6}$/;
const KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const limit = await checkRateLimit(req, { key: 'order-download', windowMs: 60_000, max: 20, failMode: 'closed' });
  if (!limit.allowed) {
    logRateLimited(req, 'order-download', limit);
    res.setHeader('Retry-After', String(limit.retryAfterSeconds));
    return res.status(429).json({ error: 'rate_limited' });
  }
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body as Record<string, unknown> : {};
  const notFound = () => res.status(404).json({ error: 'not_found' });
  const unavailable = () => res.status(503).json({ error: 'unavailable' });

  let proof: { code: string; submissionId: string } | { token: string };
  if (typeof body.token === 'string') {
    if (!TOKEN.test(body.token)) return notFound();
    proof = { token: body.token };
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

  const [files, receipt] = await Promise.all([
    downloadLinks(order.product),
    order.hasEmail && order.receiptState === 'none' ? deliverReceipt(order.code) : null,
  ]);
  if (!files) return unavailable();
  return res.status(200).json({
    status: 'ready',
    order: { code: order.code, title: order.product.title },
    files,
    receipt: receiptHtml({ code: order.code, product: order.product, amount: order.amount, paidAt: order.paidAt! }),
    email: !order.hasEmail ? 'needed' : order.receiptState === 'sent' || receipt === 'sent' ? 'sent' : 'pending',
  });
}
