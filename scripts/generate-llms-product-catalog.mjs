/** Generate a machine-readable catalogue from the website's product source. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { IELTS_MOVED_SECTION, PRODUCTS } from '../src/i18n/content/products.ts';
import { PRODUCT_SEO } from '../src/i18n/content/productSeo.ts';
import { isMovedToJurassicielts } from '../src/config/movedToJurassicielts.ts';
import { isStartersVietnameseHeld } from '../src/i18n/content/startersFlags.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = 'https://jurassiclearning.com';
// IELTS migration P6: IELTS products moved to jurassicielts.com; their JE pages redirect there.
// P10c: a product whose page address now redirects to jurassicielts.com (the Live Speaking Baseline) is not listed as a live page here.
const products = PRODUCTS.filter((product) => product.live && PRODUCT_SEO[product.id] && product.section !== IELTS_MOVED_SECTION && !isMovedToJurassicielts(`/products/${product.id}`));
const lines = [
  '# Jurassic Learning product catalogue', '',
  '> Machine-readable index of live product pages. Names, descriptions, prices and availability are generated from the website source.', '',
  '## Purchase notes', '',
  '- Vietnam buyers: the page shows the VND price and VietQR/Zalo ordering instructions.',
  '- International buyers: products marked PayPal can be paid for in USD; digital files are delivered after payment is matched.',
  '- Services such as Baseline and one-to-one lessons use their own booking or enquiry route.',
  '- IELTS products, practice, guides and coaching are not sold here: they are on https://jurassicielts.com, a sister brand of World Wise Learning.',
  '- Jurassic Learning is independent and is not affiliated with IELTS, Cambridge University Press & Assessment, the British Council or IDP.', '',
  '## Products', '',
];
for (const product of products) {
  const seo = PRODUCT_SEO[product.id].en;
  const vi = PRODUCT_SEO[product.id].vi;
  lines.push(`### ${product.en.title}`);
  lines.push(`- ID: \`${product.id}\``);
  lines.push(`- English: ${site}/products/${product.id}`);
  // The Starters Vietnamese pages are held until a native read (startersFlags.ts): no Vietnamese URL or title is listed.
  const viHeld = isStartersVietnameseHeld(`/products/${product.id}`);
  if (!viHeld) lines.push(`- Vietnamese: ${site}/vi/products/${product.id}`);
  lines.push(`- English description: ${seo.description}`);
  if (!viHeld) lines.push(`- Vietnamese title: ${vi.title}`);
  lines.push(`- VND price: ${product.price.replace(/₫/g, ' VND')}`);
  // Paused products (audit fix 4, 11 Nov 2026) keep their page but are not for sale.
  if (product.paused) lines.push('- Availability: paused, not for sale; being rewritten onto original Jurassic Learning stories (waitlist on Zalo)');
  lines.push(`- PayPal USD: ${product.paypal && !product.paused ? 'available on the product page' : 'not listed'}`);
  lines.push(`- Sample: ${product.sample ? 'view-only pages on the product page' : 'none listed'}`, '');
}
await fs.writeFile(path.join(root, 'public/llms-products.md'), `${lines.join('\n')}\n`, 'utf8');
