import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../api/paypal-checkout';

const run = async (req: object) => {
  const out = { code: 0, body: undefined as any };
  await handler(req as any, { status: (code) => ({ json: (body) => { out.code = code; out.body = body; } }) });
  return out;
};

test('off without keys; price is fixed by the server; only a full completed capture counts as paid', async () => {
  delete process.env.PAYPAL_CLIENT_ID;
  assert.equal((await run({ method: 'GET' })).code, 404);
  process.env.PAYPAL_CLIENT_ID = 'test-id';
  process.env.PAYPAL_CLIENT_SECRET = 'test-secret';
  delete process.env.PAYPAL_ENV;
  const sent: { url: string; body: string }[] = [];
  let value = '10.00';
  globalThis.fetch = (async (url: any, init: any) => {
    sent.push({ url: String(url), body: String(init?.body) });
    const u = String(url);
    const data = u.endsWith('/token') ? { access_token: 't' } : u.endsWith('/capture')
      ? { purchase_units: [{ payments: { captures: [{ id: 'CAP1', status: 'COMPLETED', amount: { currency_code: 'USD', value } }] } }] }
      : { id: 'ORDER12345' };
    return new Response(JSON.stringify(data));
  }) as typeof fetch;

  assert.equal((await run({ method: 'POST', body: { action: 'create', amount: '0.01' } })).body.id, 'ORDER12345');
  assert.match(sent[1].url, /^https:\/\/api-m\.sandbox\.paypal\.com\//);
  assert.match(sent[1].body, /"value":"10.00"/);
  assert.equal((await run({ method: 'POST', body: { action: 'capture', orderID: '../x' } })).code, 400);
  assert.equal((await run({ method: 'POST', body: { action: 'capture', orderID: 'ORDER12345' } })).body.paid, true);
  value = '1.00';
  assert.equal((await run({ method: 'POST', body: { action: 'capture', orderID: 'ORDER12345' } })).body.paid, false);
});
