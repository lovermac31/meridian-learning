import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { firstSentence } from '../src/components/catalogue/shared';
import { fitMetaDescription } from '../src/lib/routeMetadata';
import { addSecondCurrency } from '../src/money/currency';

/**
 * iPhones before iOS 16.4 cannot read a look-behind in a regular expression. One in a script for the browser stops that
 * whole script: the page still shows, but its menu and buttons do nothing. Many families still use such a phone.
 */
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : files(path);
  return /\.(?:tsx?|jsx?|mjs|html)$/.test(entry.name) ? [path] : [];
});

test('no script for the browser uses a look-behind', () => {
  const found = ['src', 'public', 'young-learners-speaking'].flatMap(files)
    .filter((path) => /\(\?<[=!]/.test(readFileSync(path, 'utf8')));
  assert.deepEqual(found, []);
});

test('the same rules hold without it', () => {
  assert.equal(firstSentence('Lessons with Mr. Jay cost US$2.50 a page. Write to us.'), 'Lessons with Mr. Jay cost US$2.50 a page.');
  assert.equal(firstSentence('Lessons with Mr. Jay'), 'Lessons with Mr. Jay');
  const long = `${'Live one-to-one English lessons for young readers, one story at a time, taught online from Hanoi with a written note for parents'} by Mr. Jay Adams and nobody else at all.`;
  assert.ok(!fitMetaDescription(long).endsWith('Mr.'), fitMetaDescription(long));
  // An amount never starts inside a longer number.
  assert.equal(addSecondCurrency('No. 7,.5₫'), 'No. 7,.5₫'.replace('7,.5₫', addSecondCurrency('7,.5₫')));
  assert.equal(addSecondCurrency(',5₫'), ',5₫');
});
