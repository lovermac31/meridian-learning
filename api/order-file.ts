import { Readable } from 'node:stream';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { waitUntil } from '@vercel/functions';
import { checkRateLimit, logRateLimited } from './_lib/requestSecurity.js';
import { openTicket } from './_lib/digitalDelivery.js';

const PART_BYTES = 256 * 1024;
function* parts(bytes: Uint8Array) {
  for (let at = 0; at < bytes.length; at += PART_BYTES) yield Buffer.from(bytes.subarray(at, at + PART_BYTES));
}

// One file of a paid order, with the purchase email and order code on every page. The ticket is random, opens this file only,
// ends after five minutes and holds no personal data. GET, because phones and browsers save files from a plain address.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const say = (status: number, text: string) => { res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.status(status).end(text); };
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return say(405, 'Method not allowed.'); }
  const limit = await checkRateLimit(req, { key: 'order-file', windowMs: 60_000, max: 30, failMode: 'closed' });
  if (!limit.allowed) {
    logRateLimited(req, 'order-file', limit);
    res.setHeader('Retry-After', String(limit.retryAfterSeconds));
    return say(429, 'Too many tries. Please wait a minute, go back and press the button again.');
  }
  const ticket = req.query.ticket;
  const file = typeof ticket === 'string' && /^[A-Za-z0-9_-]{43}$/.test(ticket) ? await openTicket(ticket) : null;
  if (file === null) return say(404, 'This download has ended. Please go back to your order page and press the button again.');
  if (!file) return say(503, 'We could not open this file just now. Please go back and try again, or email info@jurassiclearning.com with your order code.');

  // "Completed" means every byte left this server; what the buyer's device did with it cannot be known.
  const sent = new Promise<boolean>((resolve) => { res.once('finish', () => resolve(true)); res.once('close', () => resolve(res.writableFinished)); });
  const logged = sent.then(file.done);
  waitUntil(logged);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${file.name}"`);
  res.setHeader('Content-Length', String(file.bytes.length));
  res.status(200);
  // In parts, not one body: Vercel refuses a single response above 4.5 MB, and some packs are larger.
  Readable.from(parts(file.bytes)).pipe(res);
  await logged;
}
