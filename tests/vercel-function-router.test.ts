import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { vercelFunctionRoutes } from '../src/server/vercelFunctionRouter.js';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('self-hosted API route table covers every Vercel function exactly once', async () => {
  // Vercel deploys every file under api/ (except _lib) as a function; vercel.json `functions` only tunes some.
  const files = await readdir(path.join(repositoryRoot, 'api'), { recursive: true });
  const expected = files
    .filter((file) => file.endsWith('.ts') && !file.split(path.sep).some((part) => part.startsWith('_')))
    .map((file) => `/api/${file.split(path.sep).join('/').replace(/\.ts$/, '').replace(/\[([^\]]+)\]/g, ':$1')}`)
    .sort();
  const actual = vercelFunctionRoutes.map(({ path: route }) => route).sort();

  assert.deepEqual(actual, expected);
  assert.equal(new Set(actual).size, actual.length, 'route table must not contain duplicates');
});

test('every function that turns Vercel body parsing off also receives the raw stream here', async () => {
  for (const route of vercelFunctionRoutes) {
    const file = path.join(repositoryRoot, `${route.path.slice(1).replace(/:([A-Za-z]\w*)/g, '[$1]')}.ts`);
    const source = await readFile(file, 'utf8');
    assert.equal(route.rawBody === true, /bodyParser:\s*false/.test(source), route.path);
  }
});
