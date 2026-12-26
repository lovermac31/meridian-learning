import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const htmlPath = new URL('../young-learners-speaking/index.html', import.meta.url);
const promoPath = new URL('../src/yl/PromoVideoModal.tsx', import.meta.url);
const viPath = new URL('../src/yl/i18n.vi.json', import.meta.url);
const zhPath = new URL('../src/yl/i18n.zh-CN.json', import.meta.url);

test('Young Learners books the Live Speaking Baseline and keeps relevant internal paths', async () => {
  const html = await readFile(htmlPath, 'utf8');

  assert.match(html, /class="brand" href="\/" aria-label="Jurassic Learning™ home"/);
  assert.match(
    html,
    /href="\/student-academy" data-route-progression="student-academy"/,
  );
  assert.match(
    html,
    // Overhaul: reading placement is a consultation request on the Student Academy page.
    /href="\/student-academy#diagnostic" data-route-progression="book-diagnostic"/,
  );
  assert.match(html, /data-baseline-link href="\/ai-speaking\/baseline\?for=child#book"/);
  assert.doesNotMatch(html, /script\.google\.com/);
  assert.match(html, /<div id="yl-promo-root"><\/div>/);
});

test('promo video requires an explicit visitor action and does not eager-load', async () => {
  const source = await readFile(promoPath, 'utf8');

  assert.match(source, /createPortal\(trigger, triggerTarget\)/);
  assert.match(source, /onClick=\{show\}/);
  assert.match(source, /const \[open, setOpen\] = useState\(false\)/);
  assert.match(source, /preload="none"/);
  assert.doesNotMatch(source, /requestIdleCallback/);
  assert.doesNotMatch(source, /sessionStorage/);
  assert.doesNotMatch(source, /autoPlay/);
});

test('new continuation and video controls are localized', async () => {
  const dictionaries = [
    JSON.parse(await readFile(viPath, 'utf8')) as Record<string, string>,
    JSON.parse(await readFile(zhPath, 'utf8')) as Record<string, string>,
  ];
  const requiredKeys = [
    'hero.academyPrompt',
    'hero.ctaAcademy',
    'book.diagnosticPrompt',
    'book.diagnosticCta',
    'promo.watch',
    'promo.title',
    'promo.play',
    'promo.sound',
    'promo.close',
  ];

  for (const dictionary of dictionaries) {
    for (const key of requiredKeys) {
      assert.equal(typeof dictionary[key], 'string', `${key} must be localized`);
      assert.ok(dictionary[key].trim().length > 0, `${key} must not be empty`);
    }
  }
});
