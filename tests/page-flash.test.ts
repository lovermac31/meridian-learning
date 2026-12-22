import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 22 Dec 2026: on slow phones every code-split page showed its prerendered content, went blank while its code
// downloaded, then came back. An urgent state update above <Suspense> right after load makes React discard the
// prerendered markup; a transition keeps it on screen until the page code is ready.
test('the after-load update in App is a transition, so prerendered pages never go blank', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /useEffect\(\(\) => startTransition\(\(\) => setHydrated\(true\)\), \[\]\);/);
  assert.equal((app.match(/setHydrated\(/g) ?? []).length, 1, 'no second, urgent setHydrated call');
});
