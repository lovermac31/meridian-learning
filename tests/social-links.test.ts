import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { SOCIAL_LINKS } from '../src/config/socialLinks';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('both footers link the profiles listed in docs/SAMEAS.json', () => {
  const listed = read('docs/SAMEAS.json');
  const academy = read('docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/components/footerLinks.ts');
  for (const { label, href } of SOCIAL_LINKS) {
    assert.ok(listed.includes(href), `${href} is in docs/SAMEAS.json`);
    assert.ok(academy.includes(`label: "${label}", href: "${href}"`), `the academy footer links ${label}`);
  }
});
