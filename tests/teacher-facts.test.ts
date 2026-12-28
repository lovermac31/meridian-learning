import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LESSON_TEACHER, MR_JAY_QUALIFICATIONS } from '../src/config/teacherFacts.ts';

const pages = JSON.parse(readFileSync(new URL('../src/content/seoPages.json', import.meta.url), 'utf8')) as unknown;
const everyPage = (Array.isArray(pages) ? pages : Object.values(pages as object)) as { path?: string; html?: string; body?: string; bodyHtml?: string }[];
const teacherPage = (path: string) => {
  const page = everyPage.find((p) => p.path === path);
  assert.ok(page, `${path} exists`);
  return JSON.stringify(page);
};

test('every qualification in the shared list stands on the teacher page', () => {
  const en = teacherPage('/about/nathaniel-jay-adams');
  const vi = teacherPage('/vi/ve-thay-jay-adams');
  for (const name of ['CELTA (Cambridge)', 'Advanced TEFL', 'iPGCE', 'University of Warwick']) {
    assert.ok(en.includes(name), `English teacher page names ${name}`);
    assert.ok(vi.includes(name), `Vietnamese teacher page names ${name}`);
    assert.ok(MR_JAY_QUALIFICATIONS.en.includes(name) && MR_JAY_QUALIFICATIONS.vi.includes(name), `the shared list names ${name}`);
  }
});

test('the Warwick certificate is in progress, without a finishing date', () => {
  assert.match(MR_JAY_QUALIFICATIONS.en, /iPGCE in progress/);
  assert.match(MR_JAY_QUALIFICATIONS.vi, /đang học iPGCE/);
  for (const words of Object.values(MR_JAY_QUALIFICATIONS)) assert.doesNotMatch(words, /20\d\d/);
});

test('the private-lessons page says who teaches in the same words', () => {
  const page = readFileSync(new URL('../src/components/PrivateLessonsPage.tsx', import.meta.url), 'utf8');
  for (const words of Object.values(LESSON_TEACHER)) {
    assert.ok(page.includes(words) || page.includes('LESSON_TEACHER'), `private lessons say: ${words}`);
  }
});
