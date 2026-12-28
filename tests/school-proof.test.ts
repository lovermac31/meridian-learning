import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SchoolProof, schoolProof } from '../src/components/SchoolProof';
import { ThinkingCycleMap } from '../src/components/ThinkingCycleMap';
import { companyProof } from '../src/i18n/content/companies';
import { PRODUCTS } from '../src/i18n/content/products';

const academy = 'docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing';

test('the academy draws the same proof block, the same map and the same frame as the main site', () => {
  for (const name of ['SchoolProof', 'ThinkingCycleMap']) {
    const main = readFileSync(`src/components/${name}.tsx`, 'utf8');
    assert.equal(readFileSync(`${academy}/src/components/${name}.tsx`, 'utf8'), `'use client';\n${main}`, `${name}: copy the main site's file`);
  }
  // The frame has no 'use client' line: its class name FRAMED is a plain string that the academy's server pages read too.
  assert.equal(readFileSync(`${academy}/src/components/PictureFrame.tsx`, 'utf8'), readFileSync('src/components/PictureFrame.tsx', 'utf8'), "PictureFrame: copy the main site's file");
});

test('every picture in the opening of an academy page is in both public folders', () => {
  // On jurassiclearning.com these addresses are answered by the main site; the academy's own copy serves its preview.
  const names = [...readFileSync(`${academy}/src/components/AtlasArt.tsx`, 'utf8').matchAll(/"([a-z-]+)": \{ widths: \[([\d, ]+)\]/g)].map((m) => ['atlas', m[1], m[2]]);
  const pages = [...readFileSync(`${academy}/src/components/HeroPicture.tsx`, 'utf8').matchAll(/"([a-z-]+)": \{ widths: \[([\d, ]+)\]/g)].map((m) => ['real-pages', m[1], m[2]]);
  assert.ok(names.length > 8 && pages.length === 2);
  for (const [folder, name, widths] of [...names, ...pages]) {
    for (const width of widths.split(', ')) {
      const file = `/images/${folder}/${name}-${width}.webp`;
      assert.ok(readFileSync(`${academy}/public${file}`).equals(readFileSync(`public${file}`)), file);
    }
  }
});

test('every real page exists, in the main site and in the academy preview', () => {
  const pages = [...schoolProof('en', 'x').pages, ...companyProof.pages];
  for (const page of pages) {
    const files = [page.full.split('?')[0], `/images/real-pages/${page.preview}-480.webp`, `/images/real-pages/${page.preview}-800.webp`];
    for (const file of files) assert.ok(existsSync(`public${file}`), file);
  }
  for (const page of schoolProof('en', 'x').pages) {
    for (const file of [page.full, `/images/real-pages/${page.preview}-800.webp`]) {
      assert.deepEqual(readFileSync(`${academy}/public${file}`), readFileSync(`public${file}`), file);
    }
  }
});

test('the two school pages link to live products, by name, in both languages', () => {
  for (const locale of ['en', 'vi'] as const) {
    for (const page of schoolProof(locale, 'teacher-standards').pages) {
      const product = PRODUCTS.find((entry) => entry.id === page.id);
      assert.ok(product?.live, `${page.id} is live`);
      assert.ok(product[locale].title.startsWith(page.link.label), `${page.link.label} is the product's own name`);
      assert.equal(page.link.href, `${locale === 'vi' ? '/vi' : ''}/products?utm_source=teacher-standards#${page.id}`);
    }
  }
});

test('the block shows the pages, their words and one person to ask', () => {
  for (const locale of ['en', 'vi'] as const) {
    const html = renderToStaticMarkup(createElement(SchoolProof, { locale, source: 'pilot-programme' }));
    assert.equal(html.match(/<dialog/g)?.length, 2);
    assert.match(html, /Read chapters 1–2 of The Bell That Rang Too Early aloud/);
    assert.match(html, /Do not certify a teacher from a single observation/);
    assert.match(html, /Nathaniel Jay Adams/);
    assert.match(html, /href="\/go\/zalo\?utm_source=pilot-programme&amp;utm_content=real-pages"/);
    assert.match(html, /0396 085 076/);
  }
  const outside = renderToStaticMarkup(createElement(SchoolProof, { locale: 'en', source: 'school-framework', base: 'https://jurassiclearning.com' }));
  assert.doesNotMatch(outside, /href="\/(?!\/)/, 'the academy links to the main site by its full address');
});

test('the map shows the method in three pictures and says its four steps, in the language of the page', () => {
  for (const [locale, words, alt, step] of [
    ['en', ['Read', 'Think', 'Explain'], 'A learner reads an illustrated story', /Look closely.*Weigh the choices.*Prove it.*Connect to your life/s],
    ['vi', ['Đọc', 'Suy nghĩ', 'Giải thích'], 'Học sinh đọc một câu chuyện có tranh minh họa', /Phân tích.*Đánh giá.*Lập luận.*Phản tư/s],
  ] as const) {
    const html = renderToStaticMarkup(createElement(ThinkingCycleMap, { locale }));
    assert.deepEqual([...html.matchAll(/src="\/images\/atlas\/method-([a-z]+)-480\.webp"/g)].map((m) => m[1]), ['read', 'think', 'explain']);
    for (const word of words) assert.match(html, new RegExp(`>${word}</p>`));
    assert.ok(html.includes(`alt="${alt}"`), alt);
    assert.match(html, step);
    // A page whose own opening lists the four steps leaves them out here; the pictures keep their words.
    const short = renderToStaticMarkup(createElement(ThinkingCycleMap, { locale, steps: false }));
    assert.doesNotMatch(short, step);
    for (const word of words) assert.match(short, new RegExp(`>${word}</p>`));
  }
  for (const picture of ['read', 'think', 'explain']) for (const width of [240, 360, 480]) {
    const file = `/images/atlas/method-${picture}-${width}.webp`;
    assert.ok(readFileSync(`${academy}/public${file}`).equals(readFileSync(`public${file}`)), file);
  }
});
