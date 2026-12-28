import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { compileVercelSource, expandVercelDestination, matchVercelSource } from '../src/server/vercelEdgeRouter.js';

test('Vercel wildcard path parameters match both the base path and nested routes', () => {
  const match = (pathname: string) => matchVercelSource('/ai-speaking/:path*', pathname);
  assert.ok(match('/ai-speaking'));
  assert.equal(match('/ai-speaking')?.groups.path, undefined);
  assert.equal(match('/ai-speaking/pricing')?.groups.path, 'pricing');
  assert.equal(match('/ai-speaking/samples/basic')?.groups.path, 'samples/basic');
});

test('wildcard destination expansion does not leave Vercel parameter syntax behind', () => {
  const base = matchVercelSource('/student-academy/:path*', '/student-academy');
  const nested = matchVercelSource('/student-academy/:path*', '/student-academy/pricing');
  assert.ok(base);
  assert.ok(nested);
  assert.equal(expandVercelDestination('https://upstream.example/student-academy/:path*', base), 'https://upstream.example/student-academy/');
  assert.equal(expandVercelDestination('https://upstream.example/student-academy/:path*', nested), 'https://upstream.example/student-academy/pricing');
});

test('Vercel constrained parameters preserve the route path and reject empty matches', () => {
  const { regex } = compileVercelSource('/ai-speaking/:path(.+)/');
  assert.equal(regex.test('/ai-speaking/samples/'), true);
  assert.equal(regex.test('/ai-speaking/'), false);
});

test('Vercel negative-lookahead headers can exclude AI Speaking routes', () => {
  const { regex } = compileVercelSource('/((?!ai-speaking).*)');
  assert.equal(regex.test('/'), true);
  assert.equal(regex.test('/student-academy'), true);
  assert.equal(regex.test('/ai-speaking'), false);
});

const productionConfig = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
  headers: Array<{ source: string }>;
  redirects: Array<{ source: string }>;
  rewrites: Array<{ source: string }>;
};

test('every source in vercel.json compiles', () => {
  for (const { source } of [...productionConfig.headers, ...productionConfig.redirects, ...productionConfig.rewrites]) {
    assert.doesNotThrow(() => compileVercelSource(source), source);
  }
});

test('optional trailing slash and nested lookahead groups match as they do on Vercel', () => {
  const optional = '/ai-speaking/writing/:page(buy|photo){/}?';
  assert.equal(matchVercelSource(optional, '/ai-speaking/writing/buy')?.groups.page, 'buy');
  assert.equal(matchVercelSource(optional, '/ai-speaking/writing/photo/')?.groups.page, 'photo');
  assert.equal(matchVercelSource(optional, '/ai-speaking/writing/other'), null);
  const guarded = '/ai-speaking/:path((?!(?:api|assets)/).+)/';
  assert.equal(matchVercelSource(guarded, '/ai-speaking/pricing/')?.groups.path, 'pricing');
  assert.equal(matchVercelSource(guarded, '/ai-speaking/api/x/'), null);
});

test('every page gets exactly one CSP, and only separately built apps may run inline scripts', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
    headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
  };
  const policies = (pathname: string) => config.headers
    .filter((entry) => compileVercelSource(entry.source).regex.test(pathname))
    .flatMap((entry) => entry.headers.filter((h) => h.key === 'Content-Security-Policy').map((h) => h.value));
  const inlineAllowed = (pathname: string) => {
    const found = policies(pathname);
    assert.equal(found.length, 1, `${pathname}: ${found.length} policies`);
    return /script-src[^;]*'unsafe-inline'/.test(found[0]);
  };
  for (const page of ['/', '/vi', '/pricing', '/vi/products', '/young-learners-speaking', '/challenges/one-change', '/evidence-based', '/vi/student-academy-info']) {
    assert.equal(inlineAllowed(page), false, page);
  }
  for (const page of ['/student-academy', '/student-academy/stories', '/vi/student-academy/stories', '/school-framework', '/interactive-demo', '/evidence', '/evidence/x', '/book-diagnostic', '/ai-speaking', '/ai-speaking/exam']) {
    assert.equal(inlineAllowed(page), true, page);
  }
});

// Removed product page, 28 Dec 2026: the old address forwards to /school-framework in every form, and nothing proxies it.
test('/digital-reasoning-engine forwards to /school-framework, with a slash and with sub-paths', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const old = config.redirects.filter((r: { source: string }) => r.source.startsWith('/digital-reasoning-engine'));
  assert.deepEqual(old, [
    { source: '/digital-reasoning-engine', destination: '/school-framework', permanent: false },
    { source: '/digital-reasoning-engine/:path(.*)', destination: '/school-framework', permanent: false },
  ]);
  const elsewhere = JSON.stringify({ rewrites: config.rewrites, headers: config.headers });
  assert.doesNotMatch(elsewhere, /digital-reasoning-engine/);
});
