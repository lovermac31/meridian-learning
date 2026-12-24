import { createHash, timingSafeEqual } from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { checkDigitalOrders } from './_lib/digitalDelivery.js';

// Finds paid orders that were not delivered or not downloaded, repairs what it can and emails the owner about the rest.
// Callers: the five-minute cron in vercel.json (CRON_SECRET) and an outside watchdog, if one is switched on (ORDER_CHECK_KEY).
const digest = (value: string) => createHash('sha256').update(value).digest();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'method_not_allowed' }); }
  const given = digest(req.headers.authorization ?? '');
  const allowed = [process.env.CRON_SECRET, process.env.ORDER_CHECK_KEY].map((k) => k?.trim()).filter((k): k is string => Boolean(k && k.length >= 16));
  if (!allowed.some((k) => timingSafeEqual(given, digest(`Bearer ${k}`)))) return res.status(401).json({ error: 'unauthorized' });
  if (process.env.JE_DIGITAL_DELIVERY?.trim() !== '1') return res.status(200).json({ ok: true, off: true });
  const result = await checkDigitalOrders();
  // Not ok when the store is down, some unpaid orders were not checked, or the alert could not be sent, so the watchdog raises it itself.
  const ok = result.ok && result.alert !== 'failed' && !result.unchecked;
  return res.status(ok ? 200 : 503).json({ ...result, ok });
}
