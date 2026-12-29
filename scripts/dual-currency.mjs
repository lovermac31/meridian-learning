// Last build step: the rule for everything that is not rendered by React (static pages, meta tags, text files).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { addSecondCurrency, addSecondCurrencyToHtml } from '../src/money/currency.ts';

let changed = 0;
for (const file of readdirSync('dist', { recursive: true })) {
  const path = join('dist', file);
  const vi = /(^|\/)vi([./]|\/)/.test(file);
  // A product's own page, film subtitles and sample texts show the same approved US$ price as the page and PayPal.
  const productId = /(?:^|\/)(?:products|videos)\/([^/]+)\/[^/]+\.(?:html|vtt)$/.exec(file)?.[1] ?? /(?:^|\/)samples\/pages\/([^/]+)-text\.json$/.exec(file)?.[1];
  let apply;
  if (file.endsWith('.html')) apply = (text) => addSecondCurrencyToHtml(text, { vi, productId });
  // The lists for AI assistants name each product on its own "- ID:" line, above its price.
  else if (/(llms[\w-]*\.(md|txt)|\.vtt)$/.test(file)) apply = (text) => {
    let product = productId;
    return text.split('\n').map((line) => {
      if (/^#/.test(line)) product = productId;
      product = /^- ID: `([^`]+)`/.exec(line)?.[1] ?? product;
      return addSecondCurrency(line, { vi, productId: product });
    }).join('\n');
  };
  // The transcripts beside the view-only sample pages.
  else if (/-text\.json$/.test(file)) apply = (text) => JSON.stringify(JSON.parse(text, (_, v) => (typeof v === 'string' ? addSecondCurrency(v, { vi, productId }) : v)));
  else continue;
  const before = readFileSync(path, 'utf8');
  const after = apply(before);
  if (after !== before) { writeFileSync(path, after); changed += 1; }
}
console.log(JSON.stringify({ event: 'dual_currency', files: changed }));
