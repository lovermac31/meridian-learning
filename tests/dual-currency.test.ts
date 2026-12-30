import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { APPROVED, addSecondCurrency } from '../src/money/currency';
import { money } from '../src/money/props';
import { PAYPAL_CARD_COPY } from '../src/lib/productsSource';

const plain = (s: string) => s.replace(/\u00a0/g, ' ');

test('each written form gains the other currency', () => {
  for (const [input, expected] of [
    ['4,900,000₫', '4,900,000₫ (≈ US$187)'],
    ['690k₫', '690k₫ (≈ US$26)'],
    ['690,000越南盾', '690,000越南盾（≈ US$26）'],
    ['VND 4,664,000', 'VND 4,664,000 (≈ US$178)'],
    ['US$55 per lesson', 'US$55 (≈ 1,444,000₫) per lesson'],
    ['199.000₫', '199.000₫ (US$8)'],
  ]) assert.equal(plain(addSecondCurrency(input)), expected);
});

test('an approved pair is used as written, and an existing pair is left alone', () => {
  assert.equal(plain(addSecondCurrency('79,000₫', { productId: 'phonics-b1' })), '79,000₫ (US$7.99)');
  assert.equal(plain(addSecondCurrency('Pay US$7.99 with PayPal', { productId: 'phonics-b1' })), 'Pay US$7.99 (79,000₫) with PayPal');
  assert.equal(addSecondCurrency('249.000₫ / US$10'), '249.000₫ / US$10');
  const once = addSecondCurrency('800.000₫ một buổi');
  assert.equal(addSecondCurrency(once), once);
});

test('the PayPal button writes đồng as its language does: dots in Vietnamese, commas everywhere else (VI-7)', () => {
  for (const [productId, { usd, vnd }] of Object.entries(APPROVED)) {
    const dots = String(vnd).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    assert.equal(plain(addSecondCurrency(PAYPAL_CARD_COPY.vi.pay(usd), { productId })), `Thanh toán US$${usd} (${dots}₫) qua PayPal`, productId);
    assert.equal(plain(addSecondCurrency(PAYPAL_CARD_COPY.en.pay(usd), { productId })), `Pay US$${usd} (${dots.replaceAll('.', ',')}₫) with PayPal`, productId);
  }
  assert.ok(addSecondCurrency('Thanh\u00a0toán US$15 qua PayPal').includes('394.000₫'), 'also with a fixed space between the two words');
  for (const other of ['Práctica de conversación: US$15', 'Prática de conversação à noite: US$15', 'Latihan bertutur: US$15']) {
    assert.ok(addSecondCurrency(other).includes('394,000₫'), other);
  }
});

test('a price split across JSX children is read as one', () => {
  const props = money('p', { children: [690000, '₫'] }) as { children: string[] };
  assert.equal(plain(props.children[0]), '690000₫ (≈ US$26)');
});

// Review finding 4, 28 Dec 2026: Level 1 Story Workbooks read "US$15" as the price, "≈ US$11" on the Buy button and
// US$15 on PayPal. An element that names its product now always shows the figure PayPal charges.
test('a price that names its product shows the approved dollars, wherever it stands', () => {
  const read = (props: Record<string, unknown>) => plain(String((money('a', props) as { children: unknown }).children));
  for (const key of ['data-money-for', 'data-price', 'data-buy-now', 'data-paypal-link']) {
    assert.equal(read({ [key]: 'story-workbooks-l1', children: 'Buy now · 290,000₫' }), 'Buy now · 290,000₫ (US$10)', key);
    assert.equal(read({ [key]: 'story-workbooks-l2', children: 'Buy now · 290,000₫' }), 'Buy now · 290,000₫ (US$10)', key);
  }
  // Five levels cost 290,000₫ and two different dollar prices, so without a product the figure is only an estimate.
  assert.equal(read({ children: 'Buy now · 290,000₫' }), 'Buy now · 290,000₫ (≈ US$11)');
  // The explicit name wins, an empty attribute does not count, and the label of a button follows the same rule.
  assert.equal(read({ 'data-money-for': 'story-workbooks-l1', 'data-buy-now': 'story-workbooks-l2', children: '290,000₫' }), '290,000₫ (US$10)');
  assert.equal(read({ 'data-price': undefined, 'data-buy-now': 'story-workbooks-l1', children: '290,000₫' }), '290,000₫ (US$10)');
  assert.equal(plain(String(money('a', { 'data-buy-now': 'story-workbooks-l1', 'aria-label': 'Buy now: 290,000₫' })['aria-label'])), 'Buy now: 290,000₫ (US$10)');
  // Every approved pair, both number styles.
  for (const [id, { vnd, usd }] of Object.entries(APPROVED)) {
    for (const sep of ['.', ',']) {
      const price = `${String(vnd).replace(/\B(?=(\d{3})+(?!\d))/g, sep)}₫`;
      assert.equal(read({ 'data-money-for': id, children: price }), `${price} (US$${usd})`, `${id} ${price}`);
    }
  }
});

const dist = join(import.meta.dirname, '..', 'dist');
test('no built page or text file shows a price in only one currency', { skip: !existsSync(dist) && 'run npm run build first' }, () => {
  const money = /(?:\d[\d.,]*\s?(?:k|M|triệu|万)?\s?(?:₫|越南盾|VND\b|VNĐ)|(?:₫|VND\s)\s?\d[\d.,]*|US\$\s?\d[\d,.]*|\d[\d.,]* USD\b)/g;
  const alone: string[] = [];
  for (const file of readdirSync(dist, { recursive: true }) as string[]) {
    if (!/\.(html|md|vtt)$|llms[\w-]*\.txt$|-text\.json$/.test(file)) continue;
    const text = readFileSync(join(dist, file), 'utf8').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
    for (const m of text.matchAll(money)) {
      const around = text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
      const other = /₫|越南盾|VND|VNĐ/.test(m[0]) ? /US\$|USD|~\$/ : /₫|越南盾|VND|VNĐ/; // "~$" is the approved PayPal figure
      if (!other.test(around)) alone.push(`${file}: ${m[0]}`);
    }
  }
  assert.deepEqual(alone, []);
});

test('a PayPal product never shows an estimate beside its own price', () => {
  for (const [id, { vnd, usd }] of Object.entries(APPROVED)) {
    const amount = vnd.toLocaleString('en-US') + '₫';
    for (const key of ['data-price', 'data-paypal-link', 'data-buy-now', 'data-audience-price', 'data-audience-also']) {
      assert.equal(plain(money('a', { [key]: id, children: `Buy now · ${amount}` }).children as string), `Buy now · ${amount} (US$${usd})`, `${id} ${key}`);
    }
  }
  // The same 690,000₫ without a PayPal product stays an estimate: the Baseline is paid by bank transfer only.
  assert.equal(plain(money('a', { 'data-buy-now': 'baseline', children: '690,000₫' }).children as string), '690,000₫ (≈ US$26)');
});

test('built product descriptions and the catalogue state the US$ price PayPal charges', { skip: !existsSync('dist/products') }, () => {
  const wrong: string[] = [];
  const check = (where: string, id: string, text: string) => {
    for (const m of plain(text).matchAll(/([\d.,]+)₫ \((≈ )?US\$([\d.]+)\)/g)) {
      if (Number(m[1].replace(/[.,]/g, '')) === APPROVED[id].vnd && `${m[2] ?? ''}${m[3]}` !== String(APPROVED[id].usd)) wrong.push(`${where} ${id}: ${m[0]}`);
    }
  };
  const blocks = readFileSync('dist/llms-products.md', 'utf8').split(/^### /m);
  for (const id of Object.keys(APPROVED)) {
    for (const dir of ['', 'vi/']) {
      const file = `dist/${dir}products/${id}/index.html`;
      if (!existsSync(file)) continue;
      for (const [tag] of readFileSync(file, 'utf8').matchAll(/<meta (?:name|property)="(?:og:|twitter:)?description" content="[^"]*"/g)) check(file, id, tag);
    }
    for (const block of blocks) if (block.includes(`- ID: \`${id}\``)) check('llms-products.md', id, block);
  }
  assert.deepEqual(wrong, []);
});
