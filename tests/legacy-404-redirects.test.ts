import test from 'node:test';
import assert from 'node:assert/strict';
import vercel from '../vercel.json';

// Old jurassiclearning.com addresses that Google still requested and that returned 404 after the IELTS pages moved to
// jurassicielts.com. Each now sends a permanent redirect (308) to the nearest live JurassicIELTS page, with and without
// the trailing slash. Destinations were confirmed live (HTTP 200) before this was written.
const LEGACY: ReadonlyArray<readonly [string, string]> = [
  ['/solutions', 'https://jurassicielts.com/solutions/'],
  ['/vi/solutions', 'https://jurassicielts.com/vi/solutions/'],
  ['/baseline', 'https://jurassicielts.com/solutions/speaking-baseline/'],
  ['/writing/sample', 'https://jurassicielts.com/writing/'],
  ['/writing/practice', 'https://jurassicielts.com/writing/'],
  ['/vi/writing/sample', 'https://jurassicielts.com/vi/writing/'],
  ['/vi/exam', 'https://jurassicielts.com/ai-speaking/vi/exam'],
  ['/vi/writing/practice', 'https://jurassicielts.com/vi/writing/'],
  ['/exam', 'https://jurassicielts.com/ai-speaking/exam'],
];

type Rule = { source: string; destination: string; permanent?: boolean; has?: unknown[] };
const rules = ((vercel as { redirects?: Rule[] }).redirects ?? []);

test('each legacy address redirects permanently to its JurassicIELTS page, with and without a trailing slash', () => {
  for (const [path, destination] of LEGACY) {
    for (const source of [path, `${path}/`]) {
      const matches = rules.filter((rule) => rule.source === source);
      assert.equal(matches.length, 1, `${source}: exactly one rule`);
      assert.equal(matches[0].destination, destination, `${source}: destination`);
      assert.equal(matches[0].permanent, true, `${source}: permanent (308)`);
    }
  }
});

test('no two unconditional redirect rules share a source, so the first match is never ambiguous', () => {
  // Rules with a `has` condition (for example ?lang=vi on /live-speaking-check) may repeat a source on purpose.
  const seen = new Map<string, number>();
  for (const rule of rules.filter((r) => !r.has)) seen.set(rule.source, (seen.get(rule.source) ?? 0) + 1);
  const duplicated = [...seen].filter(([, count]) => count > 1).map(([source]) => source);
  assert.deepEqual(duplicated, []);
});
