import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// The academy app is built on its own, so it keeps its own copy of the shared button and card styles.
test('the main site and the academy share one set of button and card styles', () => {
  const main = readFileSync('src/styles/atlas-shared.css', 'utf8');
  const academy = readFileSync('docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/app/atlas-shared.css', 'utf8');
  assert.equal(academy, main);
  assert.match(main, /\.atlas-button, \.insights-button-primary \{ background-color: var\(--color-sb-amber-deep\)/);
});
