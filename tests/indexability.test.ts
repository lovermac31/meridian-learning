import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspectHtml } from '../scripts/seo/indexability-check.mjs';
const url = 'https://jurassiclearning.com/example';
const fixture = `<html lang="en"><head><title>Example</title><meta name="description" content="A specific description"><link rel="canonical" href="${url}"></head><body><main><h1>Example</h1><p>${'Useful content '.repeat(100)}</p></main></body></html>`;
test('indexability accepts substantive canonical server HTML', () => {
  assert.deepEqual(inspectHtml(fixture, url).errors, []);
});
test('the approved short notice passes; a placeholder there, or the same length elsewhere, still fails', () => {
  const noticeUrl = 'https://jurassiclearning.com/official-announcement';
  const short = fixture.replace('Useful content '.repeat(100), 'Official notice '.repeat(22));
  const notice = short.replace(url, noticeUrl);
  assert.deepEqual(inspectHtml(notice, noticeUrl).errors, []);
  assert.ok(inspectHtml(notice.replace(/<main>[\s\S]*<\/main>/, '<main><h1>Loading</h1></main>'), noticeUrl).errors.includes('empty-or-placeholder-content'));
  assert.ok(inspectHtml(short, url).errors.includes('empty-or-placeholder-content'));
});
test('indexability rejects wrong canonical, noindex header, hidden shell and missing metadata', () => {
  assert.ok(inspectHtml(fixture.replace(url, url + '/other'), url).errors.includes('non-self-canonical'));
  assert.ok(inspectHtml(fixture, url, 'noindex').errors.includes('noindex'));
  assert.ok(inspectHtml(fixture.replace('</head>', '<meta name="googlebot" content="none"></head>'), url).errors.includes('noindex'));
  assert.ok(inspectHtml(fixture.replace(/<main>[\s\S]*<\/main>/, '<main><h1>Loading</h1></main>'), url).errors.includes('empty-or-placeholder-content'));
  assert.ok(inspectHtml(fixture.replace('<main>', '<main><div hidden>').replace('</main>', '</div></main>'), url).errors.includes('empty-or-placeholder-content'));
  assert.ok(inspectHtml(fixture.replace('name="description"', 'name="other"'), url).errors.includes('missing-description'));
});
test('indexability rejects empty and malformed canonicals, including the home URL', () => {
  assert.ok(inspectHtml(fixture.replace(url, ''), 'https://jurassiclearning.com/').errors.includes('non-self-canonical'));
  assert.ok(inspectHtml(fixture.replace(url, 'https://['), url).errors.includes('non-self-canonical'));
});
test('indexability requires Vietnamese language for Vietnamese routes', () => {
  assert.ok(inspectHtml(fixture, 'https://jurassiclearning.com/vi/example').errors.includes('wrong-html-lang'));
});
