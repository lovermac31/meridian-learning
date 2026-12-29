import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { renderRoute } from '../src/entry-server';
import { Footer } from '../src/components/Footer';
import { HomeOverhaul } from '../src/components/HomeOverhaul';
import { setServerLocation } from '../src/lib/ssrLocation';

// Site re-assessment, 26 Oct 2026 (Notion: "Re-assessment — 26 Oct 2026"). The home page is rendered component by
// component: the full "/" route loads the chat widget's .scss, which Node cannot import.
const noop = () => {};
const render = (path: string, component: ComponentType<{ onNavigate: (path: string) => void }>) => {
  setServerLocation(path);
  return renderToStaticMarkup(createElement(component, { onNavigate: noop }));
};

test('the footer has one IELTS door to JurassicIELTS, in the page language, and no IELTS tool or country link', async () => {
  // IELTS migration P10: the calculator and every other IELTS page live on jurassicielts.com; the footer keeps a single tagged door.
  assert.match(render('/', Footer), /href="https:\/\/jurassicielts\.com\/\?utm_source=jurassiclearning&amp;utm_medium=footer&amp;utm_campaign=ielts-move"[^>]*>Preparing for IELTS\? Visit JurassicIELTS\.</);
  assert.match(render('/vi', Footer).replaceAll('\u00a0', ' '), /href="https:\/\/jurassicielts\.com\/vi\/\?utm_source=jurassiclearning&amp;utm_medium=footer&amp;utm_campaign=ielts-move"[^>]*>Đang luyện thi IELTS\? Xem JurassicIELTS\.</);
  // The country pages share the same footer.
  const india = (await renderRoute('/ielts-speaking-online/india')).match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
  assert.match(india, /utm_medium=footer&amp;utm_campaign=ielts-move"[^>]*>Preparing for IELTS\? Visit JurassicIELTS\.</);
  for (const footer of [render('/', Footer), render('/vi', Footer), india]) {
    assert.doesNotMatch(footer, /band-score-calculator|\/ielts-speaking-online|\/insights\/|\/tools\/ielts/);
    assert.equal((footer.match(/jurassicielts\.com\/(?:vi\/)?\?utm/g) ?? []).length, 1, 'one IELTS door');
  }
});

// Design reviews DR-9 and PH-11 (28 Dec 2026): the two long price cards became one price line, the way to the whole price
// list, and one closed row with everything that page does not hold. Nothing of it may leave the page.
test('home pricing shows one starting price and the way to the price list; the rest is folded, closed, and still in the page', () => {
  for (const path of ['/', '/vi']) {
    const money = (vnd: string) => (path === '/' ? vnd : vnd.replaceAll(',', '.'));
    const pricing = render(path, HomeOverhaul).replaceAll('\u00a0', ' ').match(/<section id="pricing-options"[\s\S]*?<\/section>/)?.[0] ?? '';
    const folds = [...pricing.matchAll(/<details([^>]*)>([\s\S]*?)<\/details>/g)];
    assert.equal(folds.length, 1, `${path}: one closed row`);
    assert.equal(folds[0][1], '', `${path}: closed`);
    assert.match(folds[0][2], /^<summary\b/, `${path}: opens with its own line`);
    const visible = pricing.replace(/<details\b[\s\S]*?<\/details>/g, '');
    assert.ok(visible.includes(money('800,000₫')) && !/690[.,]000₫/.test(pricing), path);
    assert.match(visible, new RegExp(`<a href="${path === '/' ? '' : '/vi'}/pricing"`), `${path}: the whole price list is one tap away`);
    // Owner decision (10 Dec 2026): the 6-month and annual plans are not listed publicly.
    for (const gone of ['30.000.000₫', '55.200.000₫', '30,000,000₫', '55,200,000₫']) {
      assert.ok(!pricing.includes(gone), `${path}: ${gone} should not be on the home page`);
    }
    for (const folded of [money('5,600,000₫'), money('700,000₫'), money('2,900,000₫'), money('990,000₫'), ...(path === '/' ? ['Story Quest', '45-min', '35 days'] : ['Story Quest', '45 phút', '35 ngày'])]) {
      const words = visible.replace(/<[^>]*>/g, ' ');
      assert.ok(!words.includes(folded), `${path}: ${folded} should be folded`);
      assert.ok(pricing.includes(folded), `${path}: ${folded} should stay in the page`);
    }
  }
});
