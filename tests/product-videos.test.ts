import { DRAFT_HIDDEN_PRODUCT_IDS } from './helpers/draft-hidden-products';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';

// Product films (Jay, 27 Oct 2026): each product's film on its own page, offered above the sample; films 01–03 on /story-club;
// muted, no autoplay, nothing but the poster before play; EN · VI · 中文 picker. Since 28 Dec 2026 the pictures lead the page:
// the film's poster opens the strip beside them, above the sample pages, and jumps to the player.

test('films: every mapped film has its video, poster and one subtitle file per listed language, and nothing else', async () => {
  const { PRODUCTS } = await import('../src/i18n/content/products');
  const { PRODUCT_VIDEOS, STORY_CLUB_VIDEOS } = await import('../src/i18n/content/productVideos');
  for (const p of PRODUCTS.filter((entry) => entry.video)) assert.ok(PRODUCT_VIDEOS[p.video!], `${p.id}: film ${p.video} is in the manifest`);
  for (const slug of STORY_CLUB_VIDEOS) assert.ok(PRODUCT_VIDEOS[slug], `story club film ${slug}`);
  assert.deepEqual(readdirSync('public/videos').filter((f) => !f.startsWith('.')).sort(), Object.keys(PRODUCT_VIDEOS).sort(), 'folders ↔ manifest');
  for (const [slug, film] of Object.entries(PRODUCT_VIDEOS)) {
    const dir = `public/videos/${slug}`;
    const expected = ['poster.webp', 'video.mp4', ...film.langs.map((l) => `${l}.vtt`)].sort();
    assert.deepEqual(readdirSync(dir).filter((f) => !f.startsWith('.')).sort(), expected, `${slug}: files`);
    assert.ok(statSync(`${dir}/video.mp4`).size < 6 * 1024 * 1024, `${slug}: web video under 6 MB`);
    assert.equal(readFileSync(`${dir}/poster.webp`).subarray(8, 12).toString(), 'WEBP', `${slug}: poster is WebP`);
    for (const l of film.langs) assert.match(readFileSync(`${dir}/${l}.vtt`, 'utf8'), /^WEBVTT/, `${slug}/${l}.vtt`);
    assert.deepEqual(film.langs, ['en', 'vi', 'zh'], `${slug}: EN, VI and 中文 subtitles`);
  }
});

test('films: each sales film sits on its own product', async () => {
  const { PRODUCTS } = await import('../src/i18n/content/products');
  const liveProducts = PRODUCTS.filter(p => !DRAFT_HIDDEN_PRODUCT_IDS.includes(p.id));
  const mapped = Object.fromEntries(liveProducts.filter((p) => p.video).map((p) => [p.id, p.video]));
  // Every product has its own film, in public/videos/<product id>/.
  // Except the five Story Workbooks and the IELTS Reading and Listening packs (3 Nov 2026), whose films come later: the
  // card and page show the sample without one.
  // IELTS bundles (5 Nov 2026): no film of their own; the packs inside have theirs.
  // Phonics Books 1 and 2 (15 Nov 2026): a 20 s audio clip and the reader sample; no film yet.
  // The Reading & Reasoning single story (16 Nov 2026) and Thinking Expeditions Level 1 (17 Nov 2026): samples only, no film yet.
  // Starters Practice Tests (27 Nov 2026, D7): a 16 s audio clip and the sample pages; no film (a film follows the first sales evidence).
  const noFilmYet = (id: string) => id.startsWith('story-workbooks-') || id.startsWith('phonics-') || id === 'mango-l2' || id === 'rr-l1-wind-sun-yellow-coat' || id === 'thinking-expeditions-l1' || id === 'thinking-expeditions-l2' || id === 'ielts-reading-ladder' || id === 'ielts-listening-profiler' || id === 'ielts-diagnostic-mock' || id.startsWith('starters-practice-test') || ['ielts-writing-band-up', 'ielts-speaking-band-up', 'ielts-four-skill-kit'].includes(id);
  assert.deepEqual(mapped, Object.fromEntries(liveProducts.filter((p) => !noFilmYet(p.id)).map((p) => [p.id, p.id])));

});

test('films: the picker starts on the page language, and falls back when a film lacks it', async () => {
  const { defaultVideoLang } = await import('../src/i18n/content/productVideos');
  assert.equal(defaultVideoLang('teacher-pack-l1', 'en'), 'en');
  assert.equal(defaultVideoLang('teacher-pack-l1', 'vi'), 'vi');
  assert.equal(defaultVideoLang('no-such-film', 'vi'), 'en');
});

const videoTag = (html: string) => html.match(/<video\b[^>]*>/)?.[0] ?? '';

test('films: the product page offers the film above the sample and plays it muted, on demand, with the picker on the page language', async () => {
  const { renderRoute } = await import('../src/entry-server');
  for (const [route, lang] of [['/products/teacher-pack-l1', 'en'], ['/vi/products/teacher-pack-l1', 'vi']] as const) {
    const html = await renderRoute(route);
    const tag = videoTag(html);
    assert.match(tag, /\bmuted=""/, `${route}: muted`);
    assert.match(tag, /preload="none"/, `${route}: loads nothing before play`);
    assert.match(tag, /\bcontrols=""/, `${route}: controls`);
    assert.doesNotMatch(tag, /autoplay/i, `${route}: never autoplays`);
    assert.match(tag, /poster="\/videos\/teacher-pack-l1\/poster\.webp"/);
    assert.match(html, /<source src="\/videos\/teacher-pack-l1\/video\.mp4" type="video\/mp4"\/>/);
    assert.match(html, new RegExp(`<track kind="subtitles" srcLang="${lang}" label="[^"]+" src="/videos/teacher-pack-l1/${lang}\\.vtt" default=""/>`), `${route}: ${lang} track is the default`);
    assert.equal((html.match(/default=""/g) ?? []).length, 1, `${route}: one default track`);
    assert.match(html, new RegExp(`<button type="button" lang="${lang}" aria-pressed="true"`), `${route}: picker on ${lang}`);
    assert.match(html, /data-subtitle-lang="en"[\s\S]*data-subtitle-lang="vi"[\s\S]*data-subtitle-lang="zh"[^>]*>中文</, `${route}: EN · VI · 中文 buttons`);
    assert.match(html, /<track kind="subtitles" srcLang="zh" label="中文" src="\/videos\/teacher-pack-l1\/zh\.vtt"\/>/, `${route}: zh track`);
    assert.match(html, /aspect-video/, `${route}: box reserved, no shift`);
    const watch = html.match(/<a class="[^"]*" href="#video" data-watch="teacher-pack-l1">[\s\S]*?<\/a>/);
    assert.ok(watch && watch.index! < html.indexOf('data-sample="teacher-pack-l1"'), `${route}: the film is offered above the sample`);
    assert.match(watch[0], /src="\/videos\/teacher-pack-l1\/poster\.webp"/, `${route}: with its own poster`);
    assert.match(html, /id="video"[^>]*data-product-video="teacher-pack-l1"/, `${route}: #video anchor`);
    assert.equal(html.match(/<video\b/g)?.length, 1, `${route}: one player`);
  }
  // A product film without its own title shows the product's title.
  const baseline = await renderRoute('/vi/products/baseline');
  assert.match(baseline, /data-product-video="baseline"/, 'baseline film on its page');
  assert.match(videoTag(baseline), /aria-label="[^"]+"/, 'product film is labelled');
});

test('films: /products has no player and leads to every film, on its own page; /story-club shows films 01–03', async () => {
  const { renderRoute } = await import('../src/entry-server');
  const { PRODUCTS, IELTS_MOVED_SECTION } = await import('../src/i18n/content/products');
  const { isMovedToJurassicielts } = await import('../src/config/movedToJurassicielts');
  // IELTS migration P6: the IELTS cards left /products; their films stay on the IELTS pages. The Baseline page moved too.
  const withFilm = PRODUCTS.filter((p) => p.live && p.video && p.section !== IELTS_MOVED_SECTION && !isMovedToJurassicielts(`/products/${p.id}`));
  assert.ok(withFilm.length >= 25 && !withFilm.some((p) => p.id === 'baseline'), `${withFilm.length} films`);
  for (const [prefix, label] of [['', 'Watch'], ['/vi', 'Xem video']] as const) {
    const shop = await renderRoute(`${prefix}/products`);
    assert.doesNotMatch(shop, /<video\b/, `${prefix}/products: stays light`);
    // One card, one button (review finding 2, 28 Dec 2026): the Watch link moved from the card to the top of the page the card leads to.
    assert.doesNotMatch(shop, /data-watch=/, `${prefix}/products: no second set of links`);
    for (const p of withFilm) {
      const path = `${prefix}/products/${p.id}`;
      assert.match(shop, new RegExp(`<a href="${path}(?:\\?utm_source=products)?"`), `${path}: its card leads there`);
      const page = await renderRoute(path);
      assert.deepEqual([...page.matchAll(/data-product-video="([^"]+)"/g)].map((m) => m[1]), [p.id], `${path}: its own film, once`);
      const watch = page.match(new RegExp(`<a [^>]*href="#video" data-watch="${p.id}"[^>]*>[\\s\\S]*?</a>`));
      assert.ok(watch && watch.index! < page.indexOf(`data-sample="${p.id}"`), `${path}: the film is offered above the sample`);
      assert.match(watch[0], new RegExp(label), path);
      assert.match(page, new RegExp(`id="video"[^>]*data-product-video="${p.id}"`), `${path}: #video anchor`);
    }
  }
  for (const route of ['/story-club', '/vi/story-club']) {
    const html = await renderRoute(route);
    assert.deepEqual([...html.matchAll(/data-product-video="([^"]+)"/g)].map((m) => m[1]),
      ['je-01-the-one-question', 'je-02-spot-the-clue', 'je-03-why-stories'], route);
  }
  assert.ok(existsSync('src/components/ProductVideo.tsx'));
});
