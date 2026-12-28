// Access review, 28 Dec 2026: in the frame of every page, people who use the keyboard, a screen reader or a small window
// met a price list that stayed open, a menu without a way out inside it and a chat taller than the window.
// These checks keep the repairs in place on every run; tests/browser/navbar-layout.spec.ts tries them in a real browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GetStartedPortal } from '../src/components/GetStartedPortal';
import { GlobalContactPanel } from '../src/components/GlobalContactPanel';
import { MobilePriceBar } from '../src/components/MobilePriceBar';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('phone menu: named in the page\'s language, with its own Close button inside the window', () => {
  const navbar = read('src/components/Navbar.tsx');
  assert.match(navbar, /MENU_NAME = \{ en: 'Site navigation', vi: 'Menu điều hướng' \}/);
  const menu = navbar.slice(navbar.lastIndexOf('<AnimatePresence>'), navbar.lastIndexOf('</AnimatePresence>'));
  assert.match(menu, /role="dialog"\s+aria-modal="true"\s+aria-label=\{MENU_NAME\[lang\]\}/);
  assert.match(menu, /<MenuClose label=\{getUiString\(locale, 'navbar\.closeMenu'\)\}/);
  // The focus goes back to the round button on closing; with reduced motion a hidden button would refuse it.
  const opener = navbar.slice(navbar.indexOf('ref={triggerRef}'), navbar.indexOf('aria-controls={ROOT_MOBILE_NAV_ID}'));
  assert.doesNotMatch(opener, /\binvisible\b/);
  // Safari's Tab key passes over links and buttons: the menu moves the focus itself, so it never goes to the page behind.
  assert.match(navbar, /if \(e\.key === 'Tab'\) \{[^}]*?e\.preventDefault\(\);\s*const step = e\.shiftKey \? focusables\.length - 1 : 1;/);
  // From 1280 px the menu is not drawn: without this a turned tablet keeps a page that cannot scroll.
  assert.match(navbar, /className="absolute top-full left-0 w-full xl:hidden"/);
  assert.match(navbar, /matchMedia\('\(min-width: 80rem\)'\);\s*const onWide = \(\) => \{ if \(wide\.matches\) setIsMobileMenuOpen\(false\); \};/);
});

test('price list in the header: the keyboard focus leaving it closes it, like a press outside', () => {
  const list = read('src/components/PricingMenu.tsx');
  for (const event of ['mousedown', 'focusin']) for (const change of ['add', 'remove']) {
    assert.ok(list.includes(`document.${change}EventListener('${event}', onElsewhere);`), `${change} ${event}`);
  }
});

test('assistant: no taller than the window, a message list that is read out, and a round button that also closes', () => {
  const chat = read('src/components/BotUIChat.tsx');
  assert.match(chat, /flex max-h-\[calc\(100dvh-[^"]+ flex-col overflow-hidden/, 'the panel never outgrows the window');
  assert.match(chat, /<div className="shrink-0 border-b/, 'its title and Close keep their place');
  assert.match(chat, /ref=\{scrollRef\} className="min-h-0 overflow-y-auto/, 'the conversation scrolls');
  assert.match(chat, /<div role="log" aria-labelledby=\{headingId\}>\s*<BotUIMessageList bringIntoView=\{false\} \/>/);
  assert.match(chat, /<BotUIAction bringIntoView=\{false\} \/>/, 'an answer never moves the page behind');
  assert.match(chat, /if \(isOpen\) \{\s*closePanel\(\);\s*return;\s*\}\s*sendTelemetry\('BotUI Launcher Open'/, 'only opening is counted');
});

test('contact panel: the button stands before its list, so the Tab key goes from one into the other', () => {
  const panel = renderToStaticMarkup(createElement(GlobalContactPanel));
  const button = panel.indexOf('aria-controls="contact-channel-list"');
  assert.ok(button > 0 && button < panel.indexOf('id="contact-channel-list"'));
  assert.match(panel, /<nav[^>]* class="[^"]*\bflex-col-reverse\b/, 'the list still appears above the button');
  // Below 1440 px the channels are in a window outside this nav: a press in it must reach its channel, not take the window away.
  const source = read('src/components/GlobalContactPanel.tsx');
  assert.match(source, /if \(!compactViewport\) document\.addEventListener\('pointerdown', onPointerDown\);/);
  // Escape, a press beside the window and its Close button all close it; the button outside gets the focus back in the next frame
  // (a press takes the focus away after its own handler).
  assert.match(source, /const closeList = \(\) => \{\s*setExpanded\(false\);\s*requestAnimationFrame\(\(\) => toggleRef\.current\?\.focus\(\)\);\s*\};/);
  assert.match(source, /if \(event\.target === event\.currentTarget\) closeList\(\); \}\}>/);
  assert.match(source, /<button type="button" onClick=\{closeList\} className="[^"]*\bmin-h-11 min-w-11\b[^"]*" aria-label=\{t\.close\}>/);
  // Both windows move the focus themselves: Safari's own Tab key passes over buttons and links, to boxes of the page behind.
  assert.match(source, /if \(event\.key === 'Escape'\) closeList\(\);\s*else if \(compactViewport\) keepTabInside\(event, menuDialogRef\.current\);/);
  assert.match(source, /if \(event\.key === 'Escape'\) close\(\); else keepTabInside\(event, dialogRef\.current\);/);
});

test('phone price bar: 56 px is its least height, so three lines of Vietnamese stay inside the window', () => {
  const bar = renderToStaticMarkup(createElement(MobilePriceBar, { lang: 'vi', pathname: '/vi', cta: { label: 'Đăng ký học thử', href: '/vi/private-lessons' } as never }));
  assert.match(bar, / min-h-\[calc\(3\.5rem\+env\(safe-area-inset-bottom\)\)\] /);
  assert.doesNotMatch(bar.slice(0, bar.indexOf('>')), /[" ]h-\[/);
});

test('contact form: autofill for role and country; after a send that fails the focus goes to the fault', () => {
  const form = renderToStaticMarkup(createElement(GetStartedPortal));
  for (const [id, hint] of [['fullName', 'name'], ['workEmail', 'email'], ['organizationName', 'organization'], ['roleTitle', 'organization-title'], ['countryRegion', 'country-name']]) {
    const field = form.match(new RegExp(`<(?:input|select)[^>]* id="${id}"[^>]*>`))?.[0] ?? '';
    assert.match(field, new RegExp(` autocomplete="${hint}"`, 'i'), id);
  }
  const portal = read('src/components/GetStartedPortal.tsx');
  assert.match(portal, /querySelector<HTMLElement>\('\[aria-invalid="true"\]'\) \?\? errorRef\.current/);
  assert.match(portal, /\(error\?\.name === 'Error' && error\.message\) \|\| getUiString/, 'the message in focus is our own sentence, never the browser\'s technical text');
});

test('product pages: the wide main button gives way in a narrow column', () => {
  assert.match(read('src/components/search-insights.css'), /\.story-club-page \.insights-button-primary \{ width: fit-content; min-width: min\(18rem, 100%\); \}/);
});
