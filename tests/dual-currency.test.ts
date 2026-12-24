import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { addSecondCurrency } from '../src/money/currency';
import { money } from '../src/money/props';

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

test('a price split across JSX children is read as one', () => {
  const props = money('p', { children: [690000, '₫'] }) as { children: string[] };
  assert.equal(plain(props.children[0]), '690000₫ (≈ US$26)');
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
