import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createArticleJsonLd,
  createPersonJsonLd,
  INSIGHTS_BASE_PATH,
} from '../src/lib/structuredData';
import {
  insightArticles,
  getPublishedInsightArticles,
  getInsightArticleBySlug,
  getInsightRoutePaths,
} from '../src/lib/insightsContent';
import { getExpectedPublicIndexableRoutes, resolveRouteMetadata } from '../src/lib/routeMetadata';

const ORG_ID = 'https://jurassiclearning.com/#organization';

test('createArticleJsonLd emits a valid Article graph tied to the canonical org', () => {
  const ld = createArticleJsonLd({
    headline: 'Why Fluent English Is Not the Same as Academic English',
    description: 'Fluency is not reasoning. Here is the difference and why it matters.',
    slug: 'fluent-vs-academic-english',
    datePublished: '2026-01-15',
    image: '/images/insights/fluent-vs-academic.webp',
    authorName: 'A. Educator',
    section: 'Academic English',
  });
  assert.equal(ld['@context'], 'https://schema.org');
  assert.equal(ld['@type'], 'BlogPosting'); // default subtype
  assert.equal(ld.headline, 'Why Fluent English Is Not the Same as Academic English');
  // dateModified defaults to datePublished
  assert.equal(ld.dateModified, '2026-01-15');
  // image + url are absolutised
  assert.equal(ld.image, 'https://jurassiclearning.com/images/insights/fluent-vs-academic.webp');
  assert.equal(ld.url, 'https://jurassiclearning.com/insights/fluent-vs-academic-english');
  // publisher references the canonical org @id (not a duplicated node)
  assert.deepEqual(ld.publisher, { '@id': ORG_ID });
  // mainEntityOfPage @id matches the article URL
  assert.deepEqual(ld.mainEntityOfPage, {
    '@type': 'WebPage',
    '@id': 'https://jurassiclearning.com/insights/fluent-vs-academic-english',
  });
  // author is a real Person supplied by content (never fabricated by the builder)
  assert.deepEqual(ld.author, { '@type': 'Person', name: 'A. Educator' });
  assert.equal(ld.articleSection, 'Academic English');
  // round-trips as clean JSON (no undefined leaking into required fields)
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(ld)));
});

test('createArticleJsonLd honours subtype + explicit dateModified + author url', () => {
  const ld = createArticleJsonLd({
    headline: 'H', description: 'D', slug: 's',
    datePublished: '2026-02-01', dateModified: '2026-03-02',
    image: 'https://cdn.example.com/x.jpg',
    authorName: 'Author', authorUrl: '/insights/author/author',
    articleType: 'Article',
  });
  assert.equal(ld['@type'], 'Article');
  assert.equal(ld.dateModified, '2026-03-02');
  assert.equal(ld.image, 'https://cdn.example.com/x.jpg'); // already absolute → untouched
  assert.deepEqual(ld.author, {
    '@type': 'Person', name: 'Author',
    url: 'https://jurassiclearning.com/insights/author/author',
  });
});

test('createPersonJsonLd ties the author to the org and omits unset optionals', () => {
  const ld = createPersonJsonLd({ name: 'Author', slug: 'author' });
  assert.equal(ld['@type'], 'Person');
  assert.equal(ld['@id'], 'https://jurassiclearning.com/insights/author/author#person');
  assert.deepEqual(ld.worksFor, { '@id': ORG_ID });
  assert.equal('sameAs' in ld, false); // never invents profiles
  assert.equal('jobTitle' in ld, false);
});

test('published discovery resources have stable routes and no placeholder articles', () => {
  assert.equal(INSIGHTS_BASE_PATH, '/insights');
  const published = insightArticles.filter((article) => article.status === 'published');
  assert.ok(published.length > 0);
  assert.deepEqual(getPublishedInsightArticles(), published);
  assert.deepEqual(getInsightRoutePaths(), [INSIGHTS_BASE_PATH, ...published.map((article) => `${INSIGHTS_BASE_PATH}/${article.slug}`)]);
  assert.equal(new Set(insightArticles.map((article) => article.slug)).size, insightArticles.length, 'article slugs are unique');
  for (const article of insightArticles.filter((article) => article.status === 'draft')) {
    assert.equal(getInsightArticleBySlug(article.slug), undefined);
    assert.ok(!getInsightRoutePaths().includes(`${INSIGHTS_BASE_PATH}/${article.slug}`));
  }
  assert.equal(getInsightArticleBySlug('what-to-fix-first-in-ielts-speaking')?.status, 'published');
  assert.equal(getInsightArticleBySlug('anything'), undefined);
  const routes = getExpectedPublicIndexableRoutes();
  for (const route of getInsightRoutePaths()) assert.ok(routes.includes(route), `${route} is in sitemap routes`);
  assert.ok(routes.includes('/vi/insights'), 'Vietnamese insights hub is listed');
  for (const route of [...getInsightRoutePaths(), '/about/nathaniel-jay-adams']) {
    const metadata = resolveRouteMetadata(route);
    assert.equal(metadata.robots, 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1', `${route} is released for English indexing`);
    assert.equal(metadata.canonical, `https://jurassiclearning.com${route}`);
  }
  assert.equal(resolveRouteMetadata('/vi/insights').robots, 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  assert.equal(resolveRouteMetadata('/vi/about/nathaniel-jay-adams').robots, 'noindex, nofollow');
});

test('profile pages emit ProfilePage.dateModified as an ISO-8601 DateTime', () => {
  const metadata = resolveRouteMetadata('/vi/ve-thay-jay-adams');
  const profile = (metadata.jsonLd ?? []).find(
    (block) => block['@type'] === 'ProfilePage',
  );

  assert.ok(profile, 'Vietnamese founder page emits ProfilePage JSON-LD');
  assert.match(
    String(profile?.dateModified),
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/,
  );
});
