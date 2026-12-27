import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { OfficialAnnouncementPage } from '../src/components/OfficialAnnouncementPage';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';

const text = renderToStaticMarkup(createElement(OfficialAnnouncementPage)).replaceAll('&#x27;', "'").replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('the announcement shows the approved wording and nothing else', () => {
  assert.equal(
    text,
    "We've moved to Jurassic Learning Our educational platform has transitioned to Jurassic Learning. Our courses, learning resources and educational services continue under our new official website. For your security, please use only our verified website and official communication channels. www.jurassiclearning.com",
  );
});

test('the line about previous addresses stays out until email is sent from the new domain', () => {
  assert.doesNotMatch(text, /no longer authori[sz]ed|previous website/i);
});

test('the page has its own metadata and is listed for search in English only', () => {
  const meta = resolveRouteMetadata('/official-announcement');
  assert.match(meta.title, /We've moved to Jurassic Learning/);
  assert.doesNotMatch(meta.robots, /noindex/);
  assert.deepEqual(getExpectedPublicIndexableRoutes().filter((route) => route.includes('official-announcement')), ['/official-announcement']);
});
