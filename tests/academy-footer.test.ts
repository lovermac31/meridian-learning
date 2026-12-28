import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRequire } from 'node:module';
import { Footer } from '../src/components/Footer';
import { getUiString } from '../src/i18n/ui';
import { setServerLocation } from '../src/lib/ssrLocation';

// The academy app is built on its own, so it keeps a copy of the footer's words and links. A visitor who moves between the
// two apps must see one footer: this test reads the main footer as it is really drawn and compares every link and notice.
const require = createRequire(import.meta.url);
type Link = { label: string; href: string };
const academy = require('../docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/components/footerLinks.ts') as {
  FOOTER: Record<'en' | 'vi', Record<'explore' | 'schools' | 'practice' | 'more' | 'utility', readonly Link[]> & Record<string, string>>;
};
const decode = (text: string) => text.replace(/<span class="sr-only">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim();

for (const lang of ['en', 'vi'] as const) {
  test(`academy footer (${lang}): the same links, words and order as the main footer`, () => {
    setServerLocation(lang === 'vi' ? '/vi' : '/');
    const html = renderToStaticMarkup(createElement(Footer, { onNavigate: () => {} }));
    setServerLocation('/');
    const main = [...html.matchAll(/<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, label]) => ({ label: decode(label), href: decode(href) }));
    const c = academy.FOOTER[lang];
    const copy = [...c.explore, ...c.schools, ...c.practice, ...c.more, ...c.utility];
    assert.deepEqual(copy.map(({ label, href }) => ({ label, href })), main.slice(0, copy.length));
    assert.equal(c.opensInNewTab, getUiString(lang, 'common.opensInNewTab'));
    const words = decode(html);
    for (const key of ['body', 'exploreLabel', 'schoolsLabel', 'practiceLabel', 'moreLabel', 'institutionalLead', 'notice', 'legalLabel', 'copyright', 'trademark']) {
      assert.ok(words.includes(c[key]), `${key}: "${c[key]}"`);
    }
  });
}
