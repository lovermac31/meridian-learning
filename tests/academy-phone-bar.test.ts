// Design review, 28 Dec 2026 (AR-10, DR-4, DR-7, AC-4, AC-5, AC-8): on the academy's pages two round buttons floated over the
// text on a phone, and one of them jumped while the page scrolled. A phone now has the main site's calm bar, wider screens
// below 1,440 px have two slim tabs at the edge, and every way to write to us and the assistant can still be reached.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { trafficSource } from '../src/lib/conversionEvents';
import { zaloFloatHref } from '../src/lib/zaloFloat';

const ACADEMY = '../docs/jurassic-english---b2b-evidence-showcase/ecosystem-landing';
const require = createRequire(import.meta.url);
const events = require(`${ACADEMY}/src/lib/siteEvents.ts`) as {
  countingAllowed: () => boolean;
  trafficSource: typeof trafficSource;
  countPricedClick: (offerId: string, lang: string) => void;
  countZaloClick: (content: string) => void;
};
const tabs = require(`${ACADEMY}/src/components/edgeTab.ts`) as { EDGE_TAB: string; EDGE_TAB_WORD: string };
const read = (path: string) => readFileSync(new URL(`${ACADEMY}/src/${path}`, import.meta.url), 'utf8');
const bar = read('components/MobilePriceBar.tsx');
const contact = read('components/GlobalContactPanel.tsx');
const chat = read('components/BotUIChat.tsx');

test('one bar stands on every academy page, in the page\'s language, with the main site\'s prices, next step and Zalo', () => {
  assert.equal(read('components/RootShell.tsx').match(/<MobilePriceBar lang=\{lang\} \/>/g)?.length, 1);
  for (const lang of ['en', 'vi'] as const) {
    const zalo = zaloFloatHref(lang);
    assert.ok(bar.includes(`"${zalo.slice(0, zalo.indexOf('&locale='))}"`), zalo);
    assert.ok(zalo.endsWith(`&locale=${lang}`));
  }
  assert.match(bar, /\$\{ZALO_LINK\}&locale=\$\{lang\}/);
  // The words and addresses of these two are compared with the main header in tests/academy-header.test.ts.
  assert.match(bar, /HEADER_PRICING\[lang\]/);
  assert.match(bar, /getHeaderCta\(pathname, lang\)/);
  assert.match(bar, /\bmd:hidden\b/);
  // No page keeps a second bar on phones: the demo page's own starts at 768 px and gives the phone bar its button.
  assert.match(read('components/interactive-demo/MobileStickyConvBar.tsx'), /"[^"]*\bhidden md:block\b/);
  assert.match(bar, /interactive_demo_mobile_sticky_clicked/);
});

test('the bar covers nothing: it steps aside for the page\'s own buttons and forms, and the footer keeps room for it', () => {
  assert.match(bar, /MAIN_ACTIONS = "main :is\(\.atlas-button, a\.bg-sb-amber-deep, button\[type=submit\]\)"/);
  assert.match(bar, /OTHER_ACTIONS = "main :is\(\.atlas-button-outline, \[data-link\]\)"/);
  assert.match(bar, /matches\("input, select, textarea"\)/);
  assert.match(bar, /away \? "invisible translate-y-\[110%\]"/, 'while it is away nobody can tab to it');
  assert.match(bar, /motion-reduce:transition-none/);
  assert.match(read('components/AcademyFooter.tsx'), /pb-\[calc\(3\.5rem\+env\(safe-area-inset-bottom\)\)\]/);
});

test('no round button on phones; from 768 px two slim tabs that never move while the page scrolls', () => {
  for (const [name, source] of [['contact', contact], ['assistant', chat]]) {
    assert.match(source, /\bmax-md:hidden\b/, name);
    assert.match(source, /\$\{EDGE_TAB\}/, name);
    assert.match(source, /\$\{EDGE_TAB_WORD\} min-\[1440px\]:/, `${name}: the tab carries its word`);
  }
  assert.match(tabs.EDGE_TAB, /max-\[1440px\]:w-6\b/);
  assert.match(tabs.EDGE_TAB_WORD, /writing-mode:vertical-rl/);
  assert.doesNotMatch(contact, /navObstructed|navTopPx|navLeftPx|defaultBottom|elementsFromPoint/, 'the hopping code is gone');
});

test('nothing is lost on a phone: the assistant opens from the page, and the menu holds all five ways to write to us', () => {
  const landing = read('components/student-academy/StudentAcademyOverhaul.tsx');
  assert.equal(landing.match(/<AskGuideButton \/>/g)?.length, 1);
  assert.match(read('components/student-academy/AskGuideButton.tsx'), /openAcademyChat\(\)/);
  assert.match(chat, /addEventListener\(OPEN_ACADEMY_CHAT, openPanel\)/);
  assert.match(read('components/ProductionStyleHeader.tsx'), /<ContactChannelLinks\b/);
  assert.match(read('components/ContactChannelLinks.tsx'), /channelOrder\.map/);
  assert.match(read('components/HeaderMenuDismiss.tsx'), /addEventListener\("focusin"/, 'the menu closes when the focus leaves it');
});

test('the contact windows keep the main site\'s words and channels', () => {
  const words = (source: string) => source.slice(source.indexOf('export const contactCopy'), source.indexOf('} satisfies', source.indexOf('export const contactCopy')));
  const main = readFileSync(new URL('../src/components/GlobalContactPanel.tsx', import.meta.url), 'utf8');
  assert.ok(words(main).length > 2000, 'the main site\'s words were found');
  assert.equal(words(contact), words(main));
});

test('a press on a channel in the centred contact window opens that channel', () => {
  // The window stands outside the <nav>, so the "press outside closes the list" rule closed it before the click arrived.
  assert.match(contact, /if \(!compactViewport && navRef\.current && !navRef\.current\.contains\(event\.target as Node\)\) setExpanded\(false\);/);
});

test('the assistant: new messages are read out, and its look is the site\'s own', () => {
  assert.match(chat, /role="log"/);
  assert.match(chat, /import "\.\/BotUIChat\.css";/);
  const styles = read('components/BotUIChat.css');
  assert.doesNotMatch(styles, /!important|#(?:e8651b|c96a12|f97316|d97706)/i);
  for (const selector of styles.replace(/\/\*[\s\S]*?\*\//g, '').match(/^[^{}\n]+(?=\{)/gm) ?? []) assert.match(selector, /^#sa-botui-panel /, selector);
});

test('the diagnostic form: after a refused or failed send the focus goes to the wrong box or to the message', () => {
  const form = read('components/student-academy/RegistrationForm.tsx');
  assert.match(form, /querySelector<HTMLElement>\('\[aria-invalid="true"\]'\) \?\? errorRef\.current/);
  assert.match(form, /target\?\.focus\(\{ preventScroll: true \}\);\s*target\?\.scrollIntoView\(\{ block: "center" \}\);/);
  assert.match(form, /ref=\{errorRef\}\s+tabIndex=\{-1\}/);
  assert.match(form, /ref=\{receivedRef\}\s+tabIndex=\{-1\}/);
});

test('the bar\'s clicks carry the main site\'s names and fields, and respect the visitor\'s choice', () => {
  for (const [search, referrer] of [['', ''], ['?utm_source=Home Hero', ''], ['?utm_source=%20', 'https://www.google.com/'], ['', 'https://jurassiclearning.com/products'], ['', 'https://books.jurassiclearning.com/'], ['', 'not an address'], ['?utm_source=---', '']]) {
    assert.equal(events.trafficSource(search, referrer, 'jurassiclearning.com'), trafficSource(search, referrer, 'jurassiclearning.com'), `${search} ${referrer}`);
  }
  const before = { window: Object.getOwnPropertyDescriptor(globalThis, 'window'), document: Object.getOwnPropertyDescriptor(globalThis, 'document'), navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator') };
  const give = (key: string, value: unknown) => Object.defineProperty(globalThis, key, { value, configurable: true });
  const counted: { name: string; data?: Record<string, string> }[] = [];
  const stored: Record<string, string> = {};
  give('window', { location: { pathname: '/student-academy', search: '?utm_source=zalo', hostname: 'jurassiclearning.com' }, va: (_: string, event: (typeof counted)[number]) => counted.push(event), localStorage: { getItem: (key: string) => stored[key] ?? null } });
  give('document', { referrer: '' });
  const allow = (doNotTrack: string, globalPrivacyControl: boolean) => give('navigator', { doNotTrack, globalPrivacyControl });
  const press = () => { counted.length = 0; events.countPricedClick('lesson-single-family', 'en'); events.countZaloClick('zalo-float'); return counted.map((event) => event.name); };
  try {
    allow('0', false);
    assert.deepEqual(press(), ['priced_click', 'zalo_click']);
    assert.deepEqual(counted.map((event) => event.data), [{ offer_id: 'lesson-single-family', lang: 'en', source: 'zalo' }, { page: '/student-academy', link_content: 'zalo-float' }]);
    stored['je-analytics-consent-v1'] = '{"version":1,"choice":"rejected"}';
    assert.deepEqual(press(), [], 'rejected');
    stored['je-analytics-consent-v1'] = '{"version":1,"choice":"accepted"}';
    assert.deepEqual(press(), ['priced_click', 'zalo_click']);
    stored['je-ignore-analytics'] = '1';
    assert.deepEqual(press(), [], 'a staff browser');
    delete stored['je-ignore-analytics'];
    allow('1', false); assert.deepEqual(press(), [], 'Do Not Track');
    allow('0', true); assert.deepEqual(press(), [], 'Global Privacy Control');
  } finally {
    for (const [key, descriptor] of Object.entries(before)) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else Reflect.deleteProperty(globalThis, key);
  }
});

test('no academy page brings the round phone buttons back', () => {
  const names = readdirSync(new URL(`${ACADEMY}/src/components`, import.meta.url), { recursive: true }).map(String).filter((name) => name.endsWith('.tsx'));
  // Two old files that no page uses (AssetNextStep, StudentAcademyMobileStickyCTA) and the wide-screen demo bar may be fixed to the lower edge.
  const known = /(?:MobilePriceBar|StudentAcademyMobileStickyCTA|MobileStickyConvBar|MobileNav|GlobalContactPanel|BotUIChat|AssetNextStep|demo-ui|sections)\.tsx$/;
  for (const name of names) if (!known.test(name)) assert.doesNotMatch(read(`components/${name}`), /className="[^"]*\bfixed\b[^"]*\bbottom-/, name);
});
