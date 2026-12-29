/**
 * The pictures people see when they share a link of the site in Zalo, Facebook or a chat: 1200 x 630 JPEG in public/images/share/.
 * Usage: node --import tsx scripts/atlas/make-share-pictures.mjs [--out dir] [name ...]     (no name: all of them)
 *
 * Everything is drawn from files the site already shows: the atlas scenes, the shop's covers and product pictures, the drawn
 * books, the header's lettering and the colours of src/styles/atlas.css. The only words are that lettering and what is printed
 * on a real cover, so one picture serves every language. src/lib/routeMetadata.ts (`shareImageFor`) chooses the picture of a page.
 * Chat apps often cut the middle square out of a picture: what matters stands inside it.
 *
 * Zalo and Facebook keep the old picture of an old address. A picture that changes later needs a NEW name.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { isHeldPhonicsPage } from '../../src/config/phonicsHold.ts';
import { HOLIDAY_SETS } from '../../src/config/holidaySets.ts';
import { PAGE_PRODUCTS, productPath } from '../../src/i18n/content/productSeo.ts';
import { shopFacts, shopPicture } from '../../src/lib/shopCatalogue.ts';
import { STORY_PICTURES } from '../../src/lib/storyPictures.ts';

const ROOT = resolve(import.meta.dirname, '../..');
const WIDTH = 1200;
const HEIGHT = 630;
/** tests/og-images.test.ts allows 200,000 bytes. */
const MAX_BYTES = 195_000;
/** The middle square, less the 40 px at its head and foot. A piece marked `data-key` must stand inside it. */
const SAFE = { left: (WIDTH - HEIGHT) / 2, top: 40, right: (WIDTH + HEIGHT) / 2, bottom: HEIGHT - 40 };

/* ---- pieces ---- */

const box = ([x, y, w, h]) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
const atlas = (file) => `/images/atlas/${file}.webp`;
const product = (id) => `/images/products/${id}.webp`;
const cut = (at, zoom) => `object-position:${at};transform-origin:${at};transform:scale(${zoom})`;
const LABEL = '<p class="name" data-key><span>Jurassic Learning<sup>™</sup></span></p>';

/** A picture in the atlas frame: card border, brass line. `at` is the part that stays, `zoom` brings it closer. */
const plate = (src, place, { at = '50% 50%', zoom = 1, key = false } = {}) =>
  `<div class="plate"${key ? ' data-key' : ''} style="${box(place)}"><img src="${src}" style="${cut(at, zoom)}"></div>`;

/** The cover of a book as it is printed, bound in the cloth of its level. The front of the shelf hides its foot. */
const printed = (id, level, [x, y, w], key = false) =>
  `<img class="${level ? 'book-bound ' : ''}printed" data-level="${level ?? ''}"${key ? ' data-key="top"' : ''} src="/images/products/covers/${id}.webp" style="left:${x}px;top:${y}px;width:${w}px">`;

const STAR = '<svg class="book-cover-star" viewBox="0 0 24 24"><path d="M12 1l1.11 8.32 2.85-1.28-1.28 2.85L23 12l-8.32 1.11 1.28 2.85-2.85-1.28L12 23l-1.11-8.32-2.85 1.28 1.28-2.85L1 12l8.32-1.11-1.28-2.85 2.85 1.28z"/></svg>';
/** A drawn book of the site (components/catalogue/BookCover.tsx), without its title: the picture and the brass star. */
const drawn = (title, level, [x, y, w], key = false) => {
  const picture = STORY_PICTURES[title];
  if (!picture) throw new Error(`No public picture for "${title}"`);
  return `<span class="book-cover is-untitled"${key ? ' data-key="top"' : ''} data-level="${level}" style="left:${x}px;top:${y}px;width:${w}px"><span class="book-cover-arch"><img src="/images/stories/${picture.id}-400.webp" style="object-position:${picture.focus ?? '50% 50%'}"></span><span class="book-cover-foot">${STAR}</span></span>`;
};
const spine = (level, place) => `<span class="book-spine" data-level="${level}" style="${box(place)}"></span>`;

/* ---- grounds ---- */

/** One scene over the whole width. */
const scene = (file, at = '50% 50%', zoom = 1) => () => `<body><img class="full" src="${atlas(file)}" style="${cut(at, zoom)}">${LABEL}`;
/** Framed pictures on the forest ground of the site. */
const forest = (...pieces) => () => `<body class="forest">${pieces.join('')}${LABEL}`;
/** The brass line and the compass points of the site's map paths: they carry a picture that stands alone. */
const PATH = '<i class="path"></i>';
/** Books on the shop's shelf. */
const SHELF = 500;
const shelf = (...pieces) => () => `<body class="wall">${pieces.join('')}<i class="board"></i>${LABEL}`;

const ONE = [320, 40, 560, 532];
const onePlate = (src, options) => forest(PATH, plate(src, ONE, { key: true, ...options }));
/** A whole scene in the frame: for people who sit so far apart that the middle square would cut one of them away. */
const framed = (file, width = 710) => forest(PATH, plate(atlas(file), [(WIDTH - width) / 2, 40, width, 532]));
const SIDES = [[44, 96, 330, 400], [826, 96, 330, 400]];
/** Three things that come together: the first in front. */
const three = (front, left, right) => forest(plate(left, SIDES[0]), plate(right, SIDES[1]), plate(front, [330, 40, 540, 532], { key: true }));

/** A set as the shop counts it: three of its books face you, and one spine stands for every other book. */
const bookSet = (books, level) => {
  const [front, left, right] = books.filter((title) => STORY_PICTURES[title]);
  const others = books.length - 3;
  const place = { y: 185, w: 44, h: SHELF - 185 };
  const spines = Array.from({ length: others }, (_, index) => {
    const step = Math.floor(index / 2);
    return spine(level, [index % 2 ? 970 + step * 47 : 175 - step * 47, place.y, place.w, place.h + 6]);
  });
  return shelf(...spines, drawn(left, level, [222, 185, 236]), drawn(right, level, [731, 185, 236]), drawn(front, level, [435, 60, 330], true));
};

/* ---- the list ---- */

const LEVEL_SCENES = [
  ['world-mistwood', 'world-mistwood-960', '50% 24%'],
  ['world-whispering', 'world-whispering-760', '50% 92%'],
  ['world-archive', 'world-archive-960', '0% 60%', 1.25],
  ['world-cloudpeak', 'world-cloudpeak-960', '50% 82%'],
  ['teen-explorer', 'teen-explorer-960', '50% 40%'],
];

/** A product shows the picture its page opens with. These need more than that one picture in a frame. */
const OWN_LAYOUTS = {
  // Their page picture carries a name bar in English, so the parts are shown instead.
  'ielts-writing-band-up': three(product('ielts-writing-ladder-task2'), product('ielts-writing-task1-method'), product('ielts-essay-bank-task2')),
  'ielts-speaking-band-up': three(product('ielts-speaking-ladder'), product('ielts-cue-card-bank'), product('ielts-one-to-one-starter')),
  'ielts-four-skill-kit': forest(PATH, ...['ielts-speaking-ladder', 'ielts-writing-ladder-task2', 'ielts-reading-ladder', 'ielts-listening-profiler']
    .map((id, index) => plate(product(id), [[310, 40, 285, 226], [605, 40, 285, 226], [310, 276, 285, 226], [605, 276, 285, 226]][index], { key: true }))),
  'starters-practice-tests-pack': shelf(printed('starters-practice-test-1', null, [170, 150, 262]), printed('starters-practice-test-3', null, [768, 150, 262]), printed('starters-practice-test-2', null, [430, 40, 340], true)),
};

const productPicture = (entry) => {
  if (OWN_LAYOUTS[entry.id]) return OWN_LAYOUTS[entry.id];
  const level = shopFacts(entry.id).levels[0];
  if (entry.books?.length > 1) return bookSet(entry.books, level);
  const { kind, src } = shopPicture(entry);
  if (kind === 'scene') return onePlate(src);
  return shelf(printed(entry.id, level, level ? [395, 40, 388] : [421, 40, 358], true));
};

const PICTURES = {
  home: forest(plate(atlas('world-mistwood-960'), SIDES[0], { at: '46% 40%' }), plate(atlas('world-cloudpeak-960'), SIDES[1], { at: '52% 40%' }), plate(atlas('home-hero-mobile-720'), [310, 40, 580, 532], { at: '50% 62%', key: true })),
  shop: shelf(
    printed('story-workbooks-l1', 1, [22, 220, 240]), printed('story-workbooks-l5', 5, [918, 220, 240]),
    printed('story-workbooks-l2', 2, [196, 150, 300]), printed('story-workbooks-l4', 4, [684, 150, 300]),
    printed('story-workbooks-l3', 3, [404, 66, 370], true),
  ),
  ...Object.fromEntries(LEVEL_SCENES.map(([name, ...rest]) => [name, scene(...rest)])),
  levels: () => `<body class="strip">${LEVEL_SCENES.map(([, file], index) => `<span><img src="${atlas(file)}" style="${cut(`${['51%', '47%', '23%', '48%', '40%'][index]} 50%`, 1.05)}"></span>`).join('')}${LABEL}`,
  method: forest(plate(atlas('method-read-480'), SIDES[0]), plate(atlas('method-explain-480'), SIDES[1]), plate(atlas('method-think-480'), [310, 40, 580, 532], { at: '50% 30%', key: true })),
  'mr-jay': onePlate('/images/mr-jay-portrait.webp', { at: '50% 20%' }),
  'family-read-together': framed('family-read-together-960'),
  'story-club-online': framed('story-club-online-960'),
  'small-reading-circle': framed('small-reading-circle-900'),
  'teacher-guided-dialogue': framed('teacher-guided-dialogue-960'),
  'teacher-resource-desk': framed('teacher-resource-desk-960'),
  'rex-expedition': framed('rex-expedition-1280', 798),
  // For the free library (books.jurassiclearning.com) and the academy's story page: one book of each level; all five stand on both.
  library: shelf(
    drawn('The Missing Column', 4, [48, 230, 206]), drawn('The Map Beneath the Map', 5, [946, 230, 206]),
    drawn('The Bell That Rang Too Early', 2, [222, 158, 260]), drawn('The Last Seat on the Night Ferry', 3, [718, 158, 260]),
    drawn('Mina and the Midnight Drum', 1, [435, 60, 330], true),
  ),
  ...Object.fromEntries(PAGE_PRODUCTS.filter((entry) => !isHeldPhonicsPage(productPath(entry.id))).map((entry) => [`product-${entry.id}`, productPicture(entry)])),
  ...Object.fromEntries(HOLIDAY_SETS.map(({ id, components: [a, b, c] }) => [`product-${id}`, three(product(b), product(a), product(c))])),
};

/* ---- the browser ---- */

const CSS = `
@font-face { font-family: 'Neuland-Inline'; src: url(/fonts/neuland-inline.woff2) format('woff2'); }
:root { --font-display: Georgia, serif; --card: #FFFDF8; --border: #E3D6B8; --forest: #1E4D3B; --brass: #C6A15B; --shade: rgb(8 20 16 / .6); }
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #FAF5E9; }
body > * { position: absolute; }
.full { inset: 0; width: 100%; height: 100%; object-fit: cover; }

.forest { background: url(/images/atlas/contours-forest.svg) 50% 50% / 600px, url(/images/atlas/contours-forest.svg) 50% 50% / 600px, radial-gradient(70% 95% at 50% 46%, #2B6650, var(--forest) 62%, #173D2F); }
.path { inset: 305px 0 auto; height: 2px; background: rgb(198 161 91 / .7); }
.path::before, .path::after { content: ''; position: absolute; top: -21px; width: 44px; height: 44px; background: var(--brass); clip-path: polygon(50% 0, 64% 36%, 100% 50%, 64% 64%, 50% 100%, 36% 64%, 0 50%, 36% 36%); }
.path::before { left: 138px; }
.path::after { right: 138px; }
.plate { overflow: hidden; border: 9px solid var(--card); border-radius: 26px; background: var(--card); box-shadow: 0 0 0 1px var(--border), 0 26px 44px -18px var(--shade); }
.plate img { display: block; width: 100%; height: 100%; object-fit: cover; }
.plate::after { content: ''; position: absolute; inset: 7px; border: 1.5px solid rgb(198 161 91 / .85); border-radius: 13px; }

.wall { background: url(/images/atlas/contours.svg) 50% 50% / 600px, #F4ECD9; }
.wall::before { content: ''; position: absolute; inset: 0; background: radial-gradient(75% 100% at 50% 45%, rgb(250 243 228 / .82) 40%, rgb(244 236 217 / .93)); }
.board { inset: ${SHELF}px 0 0; background: linear-gradient(#EBDFC3, #DECEA5 60%, #D3C092); border-top: 2px solid #F7EFDC; box-shadow: 0 -10px 18px -8px rgb(20 36 58 / .35); }
.printed { height: auto; border-radius: 3px 5px 5px 3px; box-shadow: 0 1px 2px rgb(20 36 58 / .3), 0 16px 28px -8px rgb(20 36 58 / .55); }
.book-bound { --spine: 22px; --head: 26px; }
.book-cover { position: absolute; isolation: isolate; }
.book-spine { position: absolute; background-color: var(--cloth); box-shadow: 0 1px 2px rgb(20 36 58 / .3), 0 10px 18px -6px rgb(20 36 58 / .5); }
.book-spine::before, .book-spine::after { height: 7px; }
.book-spine::before { top: 34px; }
.book-spine::after { bottom: 40px; }

.strip { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; background: var(--card); }
.strip > span { position: relative; overflow: hidden; }
.strip img { display: block; width: 100%; height: 100%; object-fit: cover; }

/* The header's lettering (Navbar.tsx, .font-wordmark) on a card label with a brass line. */
.name { left: 50%; bottom: 40px; translate: -50%; padding: 21px 32px 20px; border-radius: 14px; background: var(--card); box-shadow: 0 0 0 1px var(--border), 0 14px 26px -10px var(--shade); white-space: nowrap; font: 400 41px/1 'Neuland-Inline'; text-transform: uppercase; letter-spacing: .01em; color: var(--forest); -webkit-font-smoothing: antialiased; }
.name::after { content: ''; position: absolute; inset: 6px; border: 1.5px solid rgb(198 161 91 / .85); border-radius: 9px; }
.name sup { position: relative; top: -.55em; margin-left: 1px; font-size: .5em; font-weight: 600; line-height: 0; vertical-align: baseline; color: #A54508; }
`;

const TYPES = { '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.css': 'text/css' };
/** An address that exists nowhere: every file comes from the working copy, nothing from the network. */
const BASE = 'http://share.invalid';

async function draw(names, out) {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--disable-gpu', '--font-render-hinting=none', '--disable-lcd-text'] });
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    const missing = [];
    await page.route('**/*', (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname.startsWith('/draw/')) {
        const body = `<!doctype html><link rel="stylesheet" href="/src/styles/book-cover.css"><style>${CSS}</style>${PICTURES[pathname.slice('/draw/'.length)]()}`;
        return route.fulfill({ contentType: 'text/html; charset=utf-8', body });
      }
      try {
        const file = join(ROOT, pathname.startsWith('/src/') ? '' : 'public', decodeURIComponent(pathname));
        return route.fulfill({ contentType: TYPES[extname(file)], body: readFileSync(file) });
      } catch {
        missing.push(pathname);
        return route.abort();
      }
    });
    for (const name of names) {
      await page.goto(`${BASE}/draw/${name}`);
      const outside = await page.evaluate(async (safe) => {
        await document.fonts.load("41px 'Neuland-Inline'");
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => image.decode()));
        // The foot of a book stands behind the front of the shelf ("top"): only its head and its sides count.
        return [...document.querySelectorAll('[data-key]')].map((element) => ({ rect: element.getBoundingClientRect(), key: element.dataset.key }))
          .filter(({ rect, key }) => rect.left < safe.left || rect.right > safe.right || rect.top < safe.top || (key !== 'top' && rect.bottom > safe.bottom + 0.5))
          .map(({ rect }) => [rect.left, rect.top, rect.right, rect.bottom].map(Math.round).join(' '));
      }, SAFE);
      if (missing.length) throw new Error(`${name}: missing ${missing.join(', ')}`);
      if (outside.length) throw new Error(`${name}: outside the middle square: ${outside.join(' | ')}`);
      let quality = 86;
      let jpeg = await page.screenshot({ type: 'jpeg', quality });
      while (jpeg.length > MAX_BYTES && quality > 60) {
        quality -= 2;
        jpeg = await page.screenshot({ type: 'jpeg', quality });
      }
      if (jpeg.length > MAX_BYTES) throw new Error(`${name}: ${jpeg.length} bytes`);
      writeFileSync(join(out, `${name}.jpg`), jpeg);
      console.log(`${name}.jpg ${jpeg.length} bytes, quality ${quality}`);
    }
  } finally {
    await browser.close();
  }
}

const args = process.argv.slice(2);
const at = args.indexOf('--out');
const out = resolve(ROOT, at < 0 ? 'public/images/share' : args.splice(at, 2)[1]);
const unknown = args.filter((name) => !PICTURES[name]);
if (unknown.length) throw new Error(`No picture with this name: ${unknown.join(', ')}`);
await draw(args.length ? args : Object.keys(PICTURES), out);
