import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

type Redirect = { source: string; destination: string; permanent?: boolean };
const redirects: Redirect[] = JSON.parse(readFileSync('vercel.json', 'utf8')).redirects;

test('each withdrawn stage manual address forwards for good to its stage page, and the paid file stays off the site', () => {
  for (const [n, stage] of ['ANALYZE', 'EVALUATE', 'JUSTIFY', 'REFLECT'].entries()) {
    const rule = redirects.find((r) => r.source === `/thinking-cycle/JE-Stage${n + 1}-${stage}-:who(Student|Teacher)-Manual.docx`);
    assert.ok(rule, stage);
    assert.equal(rule.destination, `/thinking-cycle/${stage.toLowerCase()}`);
    assert.equal(rule.permanent, true);
    for (const who of ['Student', 'Teacher']) assert.equal(existsSync(`public/thinking-cycle/JE-Stage${n + 1}-${stage}-${who}-Manual.docx`), false);
  }
});
