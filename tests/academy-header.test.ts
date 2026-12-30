import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { PRICING_LABEL, pricingHref } from '../src/lib/catalogue';
import { getOverhaulContent } from '../src/i18n/content/overhaul';
import { getLocalizedHref } from '../src/i18n/localizedHref';
import { headerCta } from '../src/lib/headerCta';
import { VI_SCHOOLS } from '../src/components/LanguageSwitcher';

// The academy app is built on its own, so it keeps a copy of the header's links. A visitor who moves between the two apps
// must see one bar: this test fails when a label, an address, the order or the button's rule differs.
const require = createRequire(import.meta.url);
const academy = require('../docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing/src/components/headerLinks.ts') as {
  getHeaderLinks: (lang: 'en' | 'vi') => { key: string; label: string; desc: string; href: string }[];
  getHeaderCta: (pathname: string, lang: 'en' | 'vi') => { label: string; short: string; href: string };
  getLanguageHrefs: (pathname: string) => { en: string; vi: string };
  HEADER_PRICING: Record<'en' | 'vi', { label: string; href: string }>;
};

for (const lang of ['en', 'vi'] as const) {
  const nav = getOverhaulContent(lang).nav;

  test(`academy header (${lang}): the same doors, words, addresses and order as the main header`, () => {
    const main = (nav.items as readonly { key: string; label: string; desc: string; href: string }[])
      .map(({ key, label, desc, href }) => ({ key, label, desc, href: getLocalizedHref(href, lang) }));
    assert.deepEqual(academy.getHeaderLinks(lang), main);
    assert.deepEqual(academy.HEADER_PRICING[lang], { label: PRICING_LABEL[lang], href: pricingHref(lang) });
  });

  test(`academy header (${lang}): family pages offer the private lesson, school pages a call`, () => {
    const at = (path: string) => (lang === 'vi' ? `/vi${path}` : path);
    const family = headerCta(at('/student-academy'), lang, nav);
    for (const page of ['/student-academy', '/student-academy/stories', '/interactive-demo', '/student-academy/referrals']) {
      assert.deepEqual(academy.getHeaderCta(page, lang), { label: family.label, short: family.mobileLabel, href: family.href }, page);
    }
    const school = headerCta(at('/methodology'), lang, nav);
    for (const page of ['/school-framework', '/evidence']) {
      assert.deepEqual(academy.getHeaderCta(page, lang), { label: school.label, short: school.mobileLabel, href: school.href }, page);
    }
  });
}

test('academy header: VI always opens a page that speaks Vietnamese (design review 28 Dec 2026, BK-8 and SC-1)', () => {
  const stories = { en: '/student-academy/stories', vi: '/vi/student-academy/stories' };
  assert.deepEqual(academy.getLanguageHrefs('/student-academy/stories'), stories);
  assert.deepEqual(academy.getLanguageHrefs('/vi/student-academy/stories'), stories);
  // Family pages without a Vietnamese copy open the Vietnamese stories page, never the home page of the main site.
  const academyPaths = { en: '/student-academy', vi: '/vi/student-academy' };
  for (const page of Object.values(academyPaths)) assert.deepEqual(academy.getLanguageHrefs(page), academyPaths);
  for (const page of ['/student-academy/referrals', '/interactive-demo', '/book-diagnostic']) {
    assert.deepEqual(academy.getLanguageHrefs(page), { en: page, vi: '/vi/student-academy/stories' }, page);
  }
  // School pages open the school packs in Vietnamese, the same page as the main site's switch.
  for (const page of ['/school-framework', '/evidence']) {
    assert.deepEqual(academy.getLanguageHrefs(page), { en: page, vi: VI_SCHOOLS }, page);
  }
});
