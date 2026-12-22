import { expect, test, type Page } from '@playwright/test';
import { BUSINESS_FORMATS } from '../../src/config/businessEnglish';

// Every payment request is answered here. No order is created and no bank data is read.
const WIDTHS = [320, 360, 375, 390, 430, 768, 1024, 1440];
type Reply = 'ok' | 'fail' | 'wrong-code';

async function mock(page: Page, replies: Reply[] = ['ok']) {
  const calls: Array<Record<string, unknown>> = [];
  // Nothing leaves this machine: a drawn square stands in for the bank QR image.
  await page.route((url) => url.hostname !== '127.0.0.1' || url.pathname.startsWith('/api/'), (route) =>
    route.request().resourceType() === 'image'
      ? route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="320" height="320" fill="#ccc"/><text x="60" y="165" font-size="24">TEST IMAGE</text></svg>' })
      : route.abort());
  await page.route('**/api/sample-pack', async (route) => {
    const body = route.request().postDataJSON() as Record<string, unknown>;
    const reply = replies[Math.min(calls.length, replies.length - 1)];
    calls.push(body);
    const format = BUSINESS_FORMATS.find((item) => item.id === body.product)!;
    if (reply === 'fail') return route.fulfill({ status: 503, json: { error: 'unavailable' } });
    return route.fulfill({ json: { memo: reply === 'ok' ? `${format.prefix}-TEST42` : 'NOPE-1', amount: format.amountVnd } });
  });
  return calls;
}

for (const base of ['', '/vi']) {
  for (const width of WIDTHS) {
    test(`checkout fits ${base || '/en'} at ${width}`, async ({ page }, info) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: 850 });
      const calls = await mock(page);
      await page.goto(`${base}/business-english/checkout?format=4&size=5`, { waitUntil: 'networkidle' });
      await expect(page.locator('[data-count]')).toHaveText('5');
      await expect(page.locator('[data-total]')).toContainText(base ? '1.500.000' : '1,500,000');
      const small = await page.locator('.be-checkout button:visible, .co-actions a:visible, .co-bar a:visible, .co-send:visible').evaluateAll((nodes) =>
        nodes.filter((node) => node.getBoundingClientRect().height < 40).map((node) => node.textContent));
      expect(small).toEqual([]);
      await page.screenshot({ path: info.outputPath('before.png'), fullPage: true });
      await page.locator('.co-agree input').check();
      await page.locator('[data-get-payment-code]').click();
      await expect(page.locator('[data-reference]')).toHaveText(`${BUSINESS_FORMATS[3].prefix}-TEST42`);
      expect(calls).toHaveLength(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      await page.screenshot({ path: info.outputPath('after.png'), fullPage: true });
      expect(errors).toEqual([]);
    });
  }
}

test('each fee button opens its own lesson and price', async ({ page }) => {
  await mock(page);
  for (const [index, format] of BUSINESS_FORMATS.entries()) {
    await page.goto(`/business-english/checkout?format=${index + 1}`, { waitUntil: 'networkidle' });
    await expect(page.locator('input[name="format"]').nth(index)).toBeChecked();
    await expect(page.locator('[data-total]')).toContainText(format.amountVnd.toLocaleString('en-US'));
  }
});

test('terms gate, failed code, retry with the same key, and reset on change', async ({ page }) => {
  const calls = await mock(page, ['fail', 'wrong-code', 'ok']);
  await page.goto('/business-english/checkout', { waitUntil: 'networkidle' });
  const button = page.locator('[data-get-payment-code]');
  await expect(button).toBeDisabled();
  await page.locator('.co-agree input').check();
  await button.click();
  await expect(page.getByRole('alert')).toBeVisible();
  await button.click();
  await expect.poll(() => calls.length).toBe(2);
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('.co-qr')).toHaveCount(0);
  await button.dblclick();
  await expect(page.locator('.co-qr')).toBeVisible();
  expect(calls).toHaveLength(3);
  expect(new Set(calls.map((call) => call.submissionKey)).size).toBe(1);
  await page.locator('input[name="format"]').nth(3).check();
  await expect(page.locator('.co-qr')).toHaveCount(0);
  await expect(page.locator('[data-reference]')).toHaveText('Issued at step 3');
  await expect(button).toBeDisabled();
});

for (const base of ['', '/vi']) {
  test(`receipt message appears only with a code and carries it ${base || '/en'}`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await mock(page, ['fail', 'ok']);
    await page.goto(`${base}/business-english/checkout?format=4`, { waitUntil: 'networkidle' });
    await expect(page.locator('.co-after button')).toHaveCount(0);
    await page.locator('.co-agree input').check();
    await page.locator('[data-get-payment-code]').click();
    await expect(page.getByRole('alert')).toContainText(base ? 'không chuyển khoản khi chưa có mã' : 'Do not transfer money without a code');
    await expect(page.locator('.co-after button')).toHaveCount(0);
    await page.locator('[data-get-payment-code]').click();
    await expect(page.locator('.co-after a')).toHaveCount(0);
    await expect(page.locator('[data-after-submit-zalo]')).toHaveCount(1);
    await page.locator('.co-after button').click();
    await expect(page.locator('.co-after [role="status"]')).toHaveText(base ? 'Đã sao chép' : 'Copied');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain(`${BUSINESS_FORMATS[3].prefix}-TEST42`);
    expect(text).toContain(base ? '1.500.000' : '1,500,000');
    await page.locator('input[name="format"]').nth(0).check();
    await expect(page.locator('.co-after button')).toHaveCount(0);
  });
}
