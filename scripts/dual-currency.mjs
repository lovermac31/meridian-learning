// Last build step: the rule for everything that is not rendered by React (static pages, meta tags, text files).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { addSecondCurrency, addSecondCurrencyToHtml } from '../src/money/currency.ts';

let changed = 0;
for (const file of readdirSync('dist', { recursive: true })) {
  const path = join('dist', file);
  const vi = /(^|\/)vi([./]|\/)/.test(file);
  let apply;
  if (file.endsWith('.html')) apply = (text) => addSecondCurrencyToHtml(text, { vi });
  else if (/(llms[\w-]*\.(md|txt)|\.vtt)$/.test(file)) apply = (text) => text.split('\n').map((line) => addSecondCurrency(line, { vi })).join('\n');
  // The transcripts beside the view-only sample pages.
  else if (/-text\.json$/.test(file)) apply = (text) => JSON.stringify(JSON.parse(text, (_, v) => (typeof v === 'string' ? addSecondCurrency(v, { vi }) : v)));
  else continue;
  const before = readFileSync(path, 'utf8');
  const after = apply(before);
  if (after !== before) { writeFileSync(path, after); changed += 1; }
}
console.log(JSON.stringify({ event: 'dual_currency', files: changed }));
