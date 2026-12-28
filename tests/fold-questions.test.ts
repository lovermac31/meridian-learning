/**
 * Article questions use the site's one question style (review of 27 Dec 2026, finding 26). The change is only in how
 * they look: every question and every answer stays in the prerendered page, in the same order.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { foldQuestions } from '../src/lib/foldQuestions.ts';
import { seoPages } from '../src/lib/seoPages.ts';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const count = (html: string, part: string) => html.split(part).length - 1;

test('every question an article lists opens and closes, and no word is lost', () => {
  let folded = 0;
  for (const page of seoPages) {
    const questions = (page.faq ?? []).map((item) => item.question);
    const html = foldQuestions(page.html, questions);
    assert.equal(text(html), text(page.html), `${page.path}: the words changed`);
    assert.equal(count(html, '<details><summary><h3>'), questions.length, `${page.path}: some questions stayed plain`);
    // A second list only starts where the article itself starts a new section (three country pages have two).
    const lists = count(html, '<div class="atlas-questions">');
    const sections = [...html.matchAll(/<\/details><\/div>\s*<h2\b[^>]*>[^<]*<\/h2>\s*<div class="atlas-questions">/g)].length;
    assert.equal(lists, questions.length ? 1 + sections : 0, `${page.path}: the questions are split without a heading`);
    folded += questions.length;
  }
  assert.ok(folded > 250, `only ${folded} questions found`);
});

test('a line after the last answer stays outside it', () => {
  const html = foldQuestions('<h2>Questions</h2><h3>Is it free?</h3><p>Yes.</p><p>A note for everyone.</p>', ['Is it free?']);
  assert.equal(html, '<h2>Questions</h2><div class="atlas-questions"><details><summary><h3>Is it free?</h3></summary><p>Yes.</p></details></div><p>A note for everyone.</p>');
});

test('a heading that is not one of the questions is left alone', () => {
  const html = '<h3>What to bring</h3><p>Your ID.</p>';
  assert.equal(foldQuestions(html, ['Is it free?']), html);
});
