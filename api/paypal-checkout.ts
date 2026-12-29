// PayPal Standard Checkout for the US$10 Live Speaking Check. The price is fixed here, never taken from the browser.
// Off (404) until PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET are set; live money only with PAYPAL_ENV=live.
export const PRICE = { currency_code: 'USD', value: '10.00' };
const ITEM = 'Live Speaking Check - Jurassic Learning';

type Res = { status(code: number): { json(body: unknown): void } };
type Req = { method?: string; body?: { action?: string; orderID?: string } };

export default async function handler(req: Req, res: Res) {
  const id = process.env.PAYPAL_CLIENT_ID, secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) return res.status(404).json({ error: 'not_configured' });
  if (req.method === 'GET') return res.status(200).json({ clientId: id });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const { action, orderID } = req.body || {};
  if (action !== 'create' && !(action === 'capture' && /^[A-Z0-9]{10,32}$/.test(orderID || ''))) {
    return res.status(400).json({ error: 'bad_request' });
  }
  const base = process.env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
  try {
    const auth = await fetch(`${base}/v1/oauth2/token`, {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'grant_type=client_credentials',
      signal: AbortSignal.timeout(10_000),
    });
    const token = ((await auth.json()) as { access_token?: string }).access_token;
    if (!auth.ok || !token) return res.status(502).json({ error: 'paypal' });

    const create = action === 'create';
    const r = await fetch(`${base}/v2/checkout/orders${create ? '' : `/${orderID}/capture`}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: create ? JSON.stringify({ intent: 'CAPTURE', purchase_units: [{ description: ITEM, custom_id: 'live-speaking-check', amount: PRICE }] }) : '{}',
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await r.json()) as any;
    if (!r.ok) return res.status(502).json({ error: 'paypal', issue: data?.details?.[0]?.issue });
    if (create) return res.status(200).json({ id: data.id });

    const capture = data.purchase_units?.[0]?.payments?.captures?.[0];
    const paid = capture?.status === 'COMPLETED' && capture.amount?.value === PRICE.value && capture.amount?.currency_code === PRICE.currency_code;
    return res.status(200).json({ paid, reference: capture?.id });
  } catch {
    return res.status(502).json({ error: 'paypal' });
  }
}
