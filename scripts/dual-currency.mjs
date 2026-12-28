// Last build step: the rule for everything that is not rendered by React (static pages, meta tags, text files).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { addSecondCurrency, addSecondCurrencyToHtml } from '../src/money/currency.ts';

// A product page's own search description names that product's price, so it takes the US$ price PayPal charges.
const DESCRIPTION = /<meta (?:name|property)="(?:og:|twitter:)?description" content="[^"]*"/g;
const productHtml = (text, vi, productId) => (productId
  ? text.replace(DESCRIPTION, (tag) => addSecondCurrency(tag, { vi, productId })) : text);
// The catalogue lists each product under its "- ID:" line.
const catalogue = (text, vi) => {
  let productId;
  return text.split('\n').map((line) => {
    if (/^#{1,3} /.test(line)) productId = undefined;
    productId = line.match(/^- ID: `([^`]+)`/)?.[1] ?? productId;
    return addSecondCurrency(line, { vi, productId });
  }).join('\n');
};

let changed = 0;
for (const file of readdirSync('dist', { recursive: true })) {
  const path = join('dist', file);
  const vi = /(^|\/)vi([./]|\/)/.test(file);
  const productId = file.match(/^(?:vi\/)?products\/([^/]+)\/index\.html$/)?.[1];
  let apply;
  if (file.endsWith('.html')) apply = (text) => addSecondCurrencyToHtml(productHtml(text, vi, productId), { vi });
  else if (/(llms[\w-]*\.(md|txt)|\.vtt)$/.test(file)) apply = (text) => catalogue(text, vi);
  // The transcripts beside the view-only sample pages.
  else if (/-text\.json$/.test(file)) apply = (text) => JSON.stringify(JSON.parse(text, (_, v) => (typeof v === 'string' ? addSecondCurrency(v, { vi }) : v)));
  else continue;
  const before = readFileSync(path, 'utf8');
  const after = apply(before);
  if (after !== before) { writeFileSync(path, after); changed += 1; }
}
console.log(JSON.stringify({ event: 'dual_currency', files: changed }));
