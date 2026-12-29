import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { ReactNode } from 'react';
import { LanguageSwitcher } from '../src/components/LanguageSwitcher';
import { getAuditSprintPageContent } from '../src/i18n/content/auditSprint';
import { getCefrAlignmentPageContent } from '../src/i18n/content/cefrAlignment';
import { getDiscoveryPageContent } from '../src/i18n/content/discovery';
import { getMethodologyPageContent } from '../src/i18n/content/methodology';
import { getOverhaulContent } from '../src/i18n/content/overhaul';
import { getPilotProgrammePageContent } from '../src/i18n/content/pilotProgramme';
import { PRODUCTS } from '../src/i18n/content/products';
import { SAMPLE_PAGE_COUNTS } from '../src/i18n/content/samplePages';
import { getLocalizedSeriesLevels } from '../src/i18n/content/series';
import { getTeacherStandardsPageContent } from '../src/i18n/content/teacherStandards';
import { getWorldWisePageContent } from '../src/i18n/content/worldwise';
import { headerCta } from '../src/lib/headerCta';

// The words of the school pages after the design review of 28 Dec 2026 (findings SC-1, SC-7, SC-9 and SC-10).

test('pilot programme: the two public prices are the shop\'s own, in đồng and US dollars', () => {
  const { commercial } = getPilotProgrammePageContent();
  const text = commercial.body.replaceAll('\u00a0', ' ');
  for (const [id, shown] of [['centre-licence', '4,900,000₫ (≈ US$187)'], ['teacher-pack-l1', '690,000₫ (US$27)']] as const) {
    const product = PRODUCTS.find((entry) => entry.id === id)!;
    assert.ok(product.live, `${id} is on sale`);
    assert.ok(text.includes(shown), `${id}: ${shown}`);
    assert.equal(shown.split('₫')[0].replaceAll(',', '.'), product.price.split('₫')[0], `${id}: the same đồng price as the shop`);
  }
  const licence = PRODUCTS.find((entry) => entry.id === 'centre-licence')!;
  assert.match(licence.en.forWho, /Founding price for the first centres\./, 'the shop says who gets the founding price');
  assert.match(text, /per campus, per school year \(founding price for the first centres\)/, 'and the pilot page says it too');
});

test('pilot programme: the page speaks to a school, not to an investor', () => {
  const texts: string[] = [];
  JSON.stringify(getPilotProgrammePageContent(), (_key, value) => (typeof value === 'string' ? (texts.push(value), value) : value));
  assert.deepEqual(texts.filter((text) => /investor|investable/i.test(text)), []);
});

test('school pages: a button that opens Zalo says so (SC-9)', () => {
  const pages = {
    WorldWisePage: getWorldWisePageContent(),
    PilotProgrammePage: getPilotProgrammePageContent(),
    MethodologyPage: getMethodologyPageContent(),
    AuditSprintPage: getAuditSprintPageContent(),
    CefrAlignmentPage: getCefrAlignmentPageContent(),
    DiscoveryPage: getDiscoveryPageContent(),
    TeacherStandardsPage: getTeacherStandardsPageContent(),
  };
  for (const [page, content] of Object.entries(pages)) {
    const source = readFileSync(`src/components/${page}.tsx`, 'utf8');
    const keys = [...source.matchAll(/href="\/go\/zalo\?utm_source=[a-z-]+&utm_content=(?:discovery-call|book-call)"[\s\S]*?\{content\.([\w.]+)\}/g)].map((match) => match[1]);
    assert.ok(keys.length >= 2, `${page}: both call buttons were found`);
    for (const key of keys) {
      const label = key.split('.').reduce<unknown>((part, name) => (part as Record<string, unknown>)[name], content);
      assert.match(String(label), /Zalo/, `${page}: ${key}`);
    }
  }
});

test('series pages: "Demo Material" opens the sample pages of the level\'s Teacher Pack (SC-7)', () => {
  const levels = { en: getLocalizedSeriesLevels('en'), vi: getLocalizedSeriesLevels('vi') };
  assert.equal(levels.en.length, 5);
  levels.en.forEach((level, index) => {
    const id = `teacher-pack-l${level.order}`;
    const pack = PRODUCTS.find((entry) => entry.id === id)!;
    assert.equal(level.demoMaterialPath, `/products/${id}#${id}-sample`);
    assert.equal(levels.vi[index].demoMaterialPath, `/vi/products/${id}#${id}-sample`);
    assert.ok(pack.live && pack.sample && SAMPLE_PAGE_COUNTS[pack.sample] > 0, `${id} is on sale and shows sample pages`);
  });
});

test('header button: companies reach the Business English contact, comparison and syllabus pages the school call', () => {
  const button = (path: string, locale: 'en' | 'vi' = 'en') => headerCta(path, locale, getOverhaulContent(locale).nav);
  const companies = button('/companies');
  assert.deepEqual([companies.kind, companies.label, companies.href], ['school', 'Ask about lessons', '/business-english#be-contact']);
  assert.match(readFileSync('src/components/BusinessEnglish.tsx', 'utf8'), /id="be-contact"/, 'the anchor exists');
  for (const path of ['/series/compare', '/series/level-1-foundation/syllabus', '/methodology', '/knowledge']) {
    assert.deepEqual([button(path).kind, button(path).href], ['school', '/discovery'], path);
  }
  for (const path of ['/thinking-cycle/analyze', '/thinking-cycle/compare']) {
    assert.deepEqual([button(path).kind, button(path).label, button(path).href], ['teacher', 'Teacher packs', '/products?for=teachers'], path);
  }
  assert.equal(button('/series/level-1-foundation').kind, 'lesson', 'a level page still offers the lesson');
  assert.match(button('/discovery').label, /Zalo/, 'on /discovery itself the button opens Zalo and says so');
});

type Pressable = { type?: unknown; props?: { children?: ReactNode; onClick?: () => void } };
const buttonsIn = (node: unknown): Pressable[] => {
  if (Array.isArray(node)) return node.flatMap(buttonsIn);
  if (!node || typeof node !== 'object') return [];
  const element = node as Pressable;
  return [...(element.type === 'button' ? [element] : []), ...buttonsIn(element.props?.children)];
};

test('language switch: /companies shows it, and VI opens the Vietnamese page on the same subject (SC-1)', () => {
  const opens = (currentRoute: string) => {
    const seen: string[] = [];
    buttonsIn(LanguageSwitcher({ currentRoute, onNavigate: (path) => seen.push(path) })).forEach((button) => button.props!.onClick!());
    return seen;
  };
  assert.deepEqual(opens('/companies'), ['/companies', '/vi/business-english']);
  assert.deepEqual(opens('/companies?utm_source=zalo#approach'), ['/companies?utm_source=zalo#approach', '/vi/business-english']);
  assert.deepEqual(opens('/discovery'), ['/discovery', '/vi/products?for=schools'], 'other English-only school pages as before');
  assert.deepEqual(opens('/framework'), ['/framework', '/vi/framework']);
  assert.deepEqual(opens('/my-order'), [], 'a private page still shows no switch');
});
