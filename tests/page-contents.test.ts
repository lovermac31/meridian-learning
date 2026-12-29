import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const PAGES = ['PilotProgrammePage', 'TeacherStandardsPage', 'CefrAlignmentPage', 'MethodologyPage', 'AuditSprintPage', 'DiscoveryPage', 'CompaniesPage', 'FrameworkExperience'];
const read = (name: string) => readFileSync(new URL(`../src/components/${name}.tsx`, import.meta.url), 'utf8');

test('every long school page lists its parts, in page order, and every link has one target', () => {
  for (const name of PAGES) {
    const source = read(name);
    const list = source.slice(source.indexOf('<PageContents'), source.indexOf('/>', source.indexOf('<PageContents')));
    const ids = [...list.matchAll(/\['([a-z-]+)', /g)].map((m) => m[1]).filter((id) => id !== 'real-pages');
    // The last part is the closing of the page: ClosingBand puts `eyebrowId` on its label as the id (checked below).
    const targets = [...source.matchAll(/ (?:id|eyebrowId)="([a-z-]+)"/g)].map((m) => m[1]);
    assert.ok(ids.length >= 4, `${name}: a list of parts`);
    assert.deepEqual(targets.filter((id) => ids.includes(id)), ids, `${name}: targets follow the list's order, once each`);
    assert.equal(list.includes("'real-pages'"), source.includes('<SchoolProof'), `${name}: "Real pages" is listed only where it is shown`);
  }
});

test('the list is a named navigation with ordinary links and the labels the page already uses', () => {
  const source = read('PageContents');
  assert.match(source, /<nav aria-label=\{title\}/);
  assert.match(source, /'Trong trang này' : 'On this page'/);
  assert.match(source, /href=\{`#\$\{id\}`\}/);
  assert.match(read('SchoolProof'), /id="real-pages"/);
  assert.match(read('ClosingBand'), /<p id=\{eyebrowId\}/);
});
