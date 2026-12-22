import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// Jay locked this design on 22 Dec 2026. See docs/adult-template-standard.md before changing it.
const read = (p: string) => readFileSync(p, 'utf8');
const need = (file: string, parts: string[]) => {
  const source = read(file);
  for (const part of parts) assert.ok(source.includes(part), `${file} lost template part: ${part}`);
};

test('adult checkout keeps the locked template', () => {
  need('src/components/BusinessCheckout.tsx', ['className="co-hero"', '/adult-samples/shield.webp', 'className="co-grid"',
    'id="co-1"', 'id="co-2"', 'id="co-3"', 'className="co-qr"', 'data-total', 'data-reference',
    'className="co-ticket"', 'className="co-after"', 'className="co-bar"']);
  need('src/styles/business-english.css', ['.co-hero{background:#1e4d3b', '.co-step h2 i{', '.co-ticket{', '[data-mobile-price-bar]{display:none}', '#a8440c']);
});

test('adult sample pages keep the locked template', () => {
  need('scripts/build-adult-samples.mjs', ['jurassic-english-shield.png', 'worldwise-learning-mark.webp',
    'A WorldWise Learning brand', '#1e4d3b', '#a8440c', 'LEVEL</i>', 'class="task"', 'class="mark"']);
  assert.ok(existsSync('public/adult-samples/shield.webp'));
});
