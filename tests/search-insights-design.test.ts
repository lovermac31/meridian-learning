import test from 'node:test';
import assert from 'node:assert/strict';
import { renderRoute } from '../src/entry-server';
import { seoPages, isInternationalMarketPath } from '../src/lib/seoPages';
import { isMovedToJurassicielts } from '../src/config/movedToJurassicielts';
import pricing from '../src/content/marketPricing.json';

// IELTS migration P7: checkout links go straight to the JI host (src/lib/marketCheckout.ts).
const JI = 'https://jurassicielts.com';
const representative = [...seoPages.map(page => page.path), '/vi/insights', '/insights', '/insights/online-ielts-speaking-coaching'];

test('market, editorial, and profile routes use a solid navbar and dark hero', async () => {
  for (const path of representative) {
    const html = await renderRoute(path);
    assert.match(html, /insights-hero/, path);
    // Human-centered overhaul: one solid light header on every route.
    assert.match(html, /<nav class="fixed top-0 w-full z-50[^"]*bg-sb-cream/, path);
  }
});

test('paired SEO pages render a two-option accessible hero switcher', async () => {
  for (const page of seoPages.filter(item => item.alternatePath !== item.path)) {
    const counterpart = seoPages.find(item => item.path === page.alternatePath);
    if (!counterpart) continue;
    // Moved EN twins redirect to jurassicielts.com, so their pairing is dropped and no switcher is rendered.
    if (isMovedToJurassicielts(counterpart.path)) {
      const moved = await renderRoute(page.path);
      assert.ok(!moved.includes(`href="${counterpart.path}"`), `${page.path} must not link its moved twin`);
      continue;
    }
    const html = await renderRoute(page.path);
    assert.match(html, /role="group" aria-label="[^"]+"/, page.path);
    assert.match(html, /aria-current="true" lang="[^"]+"/, page.path);
    assert.ok(html.includes(`href="${counterpart.path}"`), page.path);
    assert.ok(html.includes(`lang="${counterpart.locale}"`), page.path);
  }
});

test('RTL markets set direction and isolate price and range runs', async () => {
  for (const page of seoPages.filter(item => isInternationalMarketPath(item.path) && ['ar', 'ur'].includes(item.locale))) {
    const html = await renderRoute(page.path);
    assert.match(html, /class="insights-page" lang="(?:ar|ur)" dir="rtl"/, page.path);
    assert.match(html, /<bdi dir="ltr">US\$\d+<\/bdi>/, page.path);
    assert.match(html, /<bdi dir="ltr">15–20<\/bdi>/, page.path);
    assert.match(html, /<a[^>]*dir="ltr"[^>]*><img[^>]*\/><span[^>]*>Jurassic Learning<sup[^>]*>™<\/sup><\/span><\/a>/, page.path);
    assert.match(html, /<bdi dir="ltr">Mr\. Jay Adams \(CELTA\)<\/bdi>/, page.path);
    assert.doesNotMatch(html, /&<bdi[^>]*>amp<\/bdi>;/, page.path);
  }
});

test('every market CTA uses its approved tier and localized chrome', async () => {
  for (const page of seoPages.filter(item => isInternationalMarketPath(item.path))) {
    const market = page.path.split('/').at(-1) === 'ielts-speaking-online' ? undefined : page.path.split('/').at(-1) === 'brasil' ? 'brazil' : page.path.split('/').at(-1);
    const tier = market ? pricing.markets[market as keyof typeof pricing.markets] : 1;
    const prices = pricing.tiers[String(tier) as keyof typeof pricing.tiers];
    const html = await renderRoute(page.path);
    // Website assessment, 27 Oct 2026, fix 7: on a PayPal market the buttons are the live checkout at the country's US$
    // price; Pakistan, Bangladesh (no PayPal for residents) and the hubs (no single price) keep the email request.
    const hero = html.match(/<div class="insights-teacher">[\s\S]*?<\/header>/)?.[0] ?? '';
    const ctaHrefs = [...hero.matchAll(/class="insights-button-(?:primary|secondary)" href="([^"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&'));
    assert.equal(ctaHrefs.length, 2, page.path);
    if (market && market !== 'pakistan' && market !== 'bangladesh') {
      assert.deepEqual(ctaHrefs, [`${JI}/ai-speaking/baseline?market=${market}`, `${JI}/ai-speaking/lessons?pack=lesson_single&market=${market}`], page.path);
      assert.match(hero, /class="insights-cta-note"/, page.path);
      assert.doesNotMatch(hero, /mailto:/, page.path);
      if (page.locale === 'en') assert.match(hero, new RegExp(`>Book a Speaking Baseline · US\\$${prices.baseline_usd}<`), page.path);
    } else {
      for (const href of ctaHrefs) assert.match(href, /^mailto:info@jurassiclearning\.com\?subject=/, page.path);
      assert.match(hero, /class="insights-cta-note"[^>]*>[\s\S]*info@jurassiclearning\.com/, page.path);
    }
    assert.ok(html.includes(`US$${prices.baseline_usd}`), page.path);
    assert.ok(html.includes(`US$${prices.lesson_usd}`), page.path);
    if (!market) assert.ok(html.includes(`from US$${prices.baseline_usd}`) || !['en'].includes(page.locale), page.path);
    if (page.locale !== 'en') assert.doesNotMatch(html.match(/<nav aria-label="Breadcrumb">[\s\S]*?<\/nav>/)?.[0] ?? '', /Learning resources/, page.path);
  }
});

test('market key facts have one space after labels and one time comparison', () => {
  for (const page of seoPages.filter(item => isInternationalMarketPath(item.path))) {
    const aside = page.html.match(/<aside\b[\s\S]*?<\/aside>/)?.[0];
    if (!aside) continue;
    assert.doesNotMatch(aside, /<\/strong>(?! [^ ])/u, page.path);
    if (['india', 'philippines', 'indonesia', 'malaysia', 'singapore', 'thailand', 'uae', 'saudi-arabia'].some(key => page.path === `/ielts-speaking-online/${key}`)) {
      const time = aside.match(/<strong>Time:<\/strong> ([\s\S]*?)<\/li>/)?.[1] ?? '';
      assert.doesNotMatch(time, /Hanoi.*(?:ahead|behind|later|UTC\+7)/, page.path);
    }
  }
});

test('market fact asides have no emerald source classes', async () => {
  const html = await renderRoute('/ar/ielts-speaking-online/uae');
  const aside = html.match(/<aside\b[\s\S]*?<\/aside>/)?.[0];
  assert.ok(aside);
  assert.doesNotMatch(aside, /emerald/);
  assert.match(aside, /Key facts/);
});

test('non-Latin market pages render without Google Fonts requests', async () => {
  for (const page of seoPages.filter(item => ['ar', 'ur', 'th', 'bn'].includes(item.locale))) {
    const html = await renderRoute(page.path);
    assert.doesNotMatch(html, /fonts\.googleapis\.com/, page.path);
    assert.match(html, new RegExp(`class="insights-page" lang="${page.locale}"`), page.path);
  }
});

test('market closing band offers the booking request, AI Speaking and a free tool', async () => {
  for (const page of seoPages.filter(item => isInternationalMarketPath(item.path))) {
    const html = await renderRoute(page.path);
    const closing = html.match(/<section class="atlas-closing"[\s\S]*?<\/main>/)?.[0] ?? '';
    // One amber button, then two quiet links; the page's own two next steps follow in their marked box.
    const band = closing.split('<aside data-seo-asset-links')[0];
    const hrefs = [...band.matchAll(/class="atlas-(?:button|closing-link)" href="([^"]+)"/g)].map(match => match[1]);
    assert.equal(hrefs.length, 3, page.path);
    assert.equal([...closing.matchAll(/class="atlas-button"/g)].length, 1, page.path);
    const slug = page.path.split('/').at(-1)!;
    const market = slug === 'ielts-speaking-online' ? undefined : slug === 'brasil' ? 'brazil' : slug;
    if (market && market !== 'pakistan' && market !== 'bangladesh') assert.equal(hrefs[0], `${JI}/ai-speaking/baseline?market=${market}`, page.path);
    else assert.match(hrefs[0], /^mailto:info@jurassiclearning\.com\?subject=Speaking%20Baseline/, page.path);
    assert.equal(hrefs[1], '/ai-speaking', page.path); // SearchInsightsPage.tsx still links the JE address (not a P7-JE owned file; it redirects to JI)
    assert.equal(hrefs[2], page.locale === 'vi' ? 'https://jurassicielts.com/vi/practice/tools/band-score-calculator/' : 'https://jurassicielts.com/practice/tools/band-score-calculator/', page.path);
    if (page.locale !== 'en') assert.doesNotMatch(closing, /See how AI Speaking|Free IELTS band/, page.path);
  }
});

test("Mr. Jay's own page ends in the shared closing with its own words, one amber button and nothing repeated above it", async () => {
  for (const [path, title, button] of [
    ['/about/nathaniel-jay-adams', 'Start with evidence, not a promise.', 'https://jurassicielts.com/ai-speaking/baseline'],
    ['/vi/ve-thay-jay-adams', 'Muốn biết điều gì đang giữ band Speaking của bạn lại?', 'https://jurassicielts.com/ai-speaking/vi/baseline'],
  ]) {
    // A fixed space between the parts of a Vietnamese word (src/i18n/glue.ts) reads as a space.
    const html = (await renderRoute(path)).replace(/\u00a0/g, ' ');
    const closing = html.match(/<section class="atlas-closing"[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.ok(closing.includes(`<h2>${title}</h2>`), path);
    assert.ok(closing.includes(`<a class="atlas-button" href="${button}">`), path);
    assert.equal(html.split(title).length - 1, 1, `${path}: the words stand once`);
    assert.equal([...closing.matchAll(/<a /g)].length, 2, path);
  }
});

test('PayPal panel shows the approved tier and opens the order-first checkout with ?market= on every PayPal market; off Pakistan, Bangladesh and hubs', async () => {
  for (const page of seoPages.filter(item => isInternationalMarketPath(item.path))) {
    const slug = page.path.split('/').at(-1)!;
    const market = slug === 'ielts-speaking-online' ? undefined : slug === 'brasil' ? 'brazil' : slug;
    const html = await renderRoute(page.path);
    const panel = html.match(/<section id="pay" class="insights-paypal"[\s\S]*?<\/section>/)?.[0];
    if (!market || market === 'pakistan' || market === 'bangladesh') {
      assert.equal(panel, undefined, page.path);
      assert.doesNotMatch(html, /paypal\.com/, page.path);
      continue;
    }
    assert.ok(panel, page.path);
    const prices = pricing.tiers[String(pricing.markets[market as keyof typeof pricing.markets]) as keyof typeof pricing.tiers];
    // 21 Oct 2026: automated PayPal in the AI Speaking checkout; ?market= makes it charge this tier's listed price.
    const hrefs = [...panel.matchAll(/class="insights-paypal-option" href="([^"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&'));
    assert.deepEqual(hrefs, [
      `${JI}/ai-speaking/baseline?market=${market}`,
      `${JI}/ai-speaking/lessons?pack=lesson_single&market=${market}`,
      `${JI}/ai-speaking/lessons?pack=lesson_month&market=${market}`,
    ], page.path);
    const shown = [...panel.matchAll(/<strong><bdi dir="ltr">US\$(?:<!-- -->)?(\d+)<\/bdi><\/strong>/g)].map(match => Number(match[1]));
    assert.deepEqual(shown, [prices.baseline_usd, prices.lesson_usd, prices.pack8_usd], page.path);
    assert.doesNotMatch(panel, /cgi-bin\/webscr|_xclick/, page.path);
    assert.match(panel, /confirm|confirma|dikonfirmasi|disahkan|ยืนยัน|تأكيد/i, page.path);
    assert.match(panel, /<img src="https:\/\/www\.paypalobjects\.com\/[^"]+" width="101" height="32" alt="PayPal"/, page.path);
    // The hero buttons are the checkout itself (fix 7), so the hero note is the checkout note, not a jump to #pay.
    assert.doesNotMatch(html, /insights-paypal-link/, page.path);
    // The panel follows the key-facts box.
    assert.ok(html.indexOf('</aside>') < html.indexOf('id="pay"'), page.path);
  }
});
