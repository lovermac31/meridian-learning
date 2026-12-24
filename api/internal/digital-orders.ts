import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireOperatorAccess } from '../_lib/operatorSecurity.js';
import { digitalOrderLog, DIGITAL_PRODUCTS } from '../_lib/digitalDelivery.js';

// The owner's record of paid digital orders: receipts, access requests, code checks and downloads. No buyer details.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ ok: false, error: 'method_not_allowed' }); }
  const access = requireOperatorAccess(req, res, { endpoint: '/api/internal/digital-orders', action: 'read', scopedKeyEnv: 'DIGITAL_ORDERS_OPERATOR_KEY' });
  if (!access.ok) return;
  const orders = await digitalOrderLog();
  if (!orders) return res.status(503).json({ ok: false, error: 'The order record could not be read. Please try again.' });
  return res.status(200).json({ ok: true, orders, products: DIGITAL_PRODUCTS.map((p) => ({ id: p.id, title: p.title, files: p.files.map((f) => f.label) })) });
}
