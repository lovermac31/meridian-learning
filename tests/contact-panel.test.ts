import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ContactChannelLinks } from '../src/components/ContactChannelLinks';
import { GetStartedPortal } from '../src/components/GetStartedPortal';
import { channelOrder, contactCopy } from '../src/components/GlobalContactPanel';

const isImage = (href: string) => /\.(jpe?g|png|webp|svg)$/i.test(href);

for (const [locale, copy] of Object.entries(contactCopy)) {
  test(`contact panel (${locale}): image actions are never labelled as opening an app`, () => {
    for (const [channel, detail] of Object.entries(copy.channels)) {
      for (const action of detail.actions as Array<{ label: string; href: string }>) {
        if (isImage(action.href)) {
          assert.doesNotMatch(action.label, /^(open|mở)\b/i, `${locale}/${channel}: "${action.label}" points at an image`);
          assert.doesNotMatch(action.label, /whatsapp|wechat/i, `${locale}/${channel}: "${action.label}" names an app but points at an image`);
        }
      }
    }
  });

  test(`contact panel (${locale}): app actions use platform destinations`, () => {
    const whatsapp = copy.channels.whatsapp.actions[0];
    assert.equal(whatsapp.href, 'https://wa.me/qr/GGEQLLXJBTWEK1');
    assert.ok(copy.channels.wechat.actions.every((action) => isImage(action.href)), 'WeChat offers QR image actions only');
    assert.match(copy.channels.zalo.actions[0].href, /^(\/go\/zalo|https:\/\/zalo\.me\/)/);
  });
}

test('contact panel: Vietnamese and English expose the same channels and action counts', () => {
  for (const channel of Object.keys(contactCopy.en.channels) as Array<keyof typeof contactCopy.en.channels>) {
    assert.equal(contactCopy.vi.channels[channel].actions.length, contactCopy.en.channels[channel].actions.length, channel);
  }
});

test('contact chooser has localized modal instructions for English and Vietnamese', () => {
  assert.match(contactCopy.en.menuDescription, /QR code/);
  assert.match(contactCopy.vi.menuDescription, /mã QR/);
  assert.notEqual(contactCopy.vi.menuDescription, contactCopy.en.menuDescription);
});

// Independent review, 28 Dec 2026: "Contact" opened a form for schools, and a parent found no way to write.
test('the five ways to write are plain links, and the contact page shows them before the school form', () => {
  for (const lang of ['en', 'vi'] as const) {
    const links = renderToStaticMarkup(createElement(ContactChannelLinks, { lang }));
    assert.equal(links.match(/<a /g)?.length, channelOrder.length, lang);
    for (const channel of channelOrder) assert.ok(links.includes(`>${contactCopy[lang].channels[channel].label}</a>`), `${lang}: ${channel}`);
    assert.equal((links.match(/target="_blank"/g) ?? []).length, (links.match(/rel="noopener noreferrer"/g) ?? []).length, lang);
  }
  const page = renderToStaticMarkup(createElement(GetStartedPortal));
  const ways = page.indexOf('data-contact-ways');
  assert.ok(ways > 0 && ways < page.indexOf('<form'), 'ways to write stand before the form');
});
