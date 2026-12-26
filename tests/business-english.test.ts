import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {BusinessEnglish, stages} from '../src/components/BusinessEnglish';
import {catalogueOffer,offerPrice} from '../src/lib/catalogue';
import {PricingPage} from '../src/components/PricingPage';
for(const locale of ['en','vi'] as const) test('business English '+locale+' enquiry and menu',()=>{
 const html=renderToStaticMarkup(createElement(BusinessEnglish,{locale}));
 const pricing=renderToStaticMarkup(createElement(PricingPage,{locale}));
 assert.ok(pricing.includes(locale==='vi'?'/vi/business-english':'/business-english'));
 assert.ok(html.includes(offerPrice(catalogueOffer('lesson-single-adult'),locale)));
 assert.ok(html.includes('mailto:info@jurassiclearning.com'));
 assert.ok(!html.includes('ai-speaking'));
 assert.deepEqual(stages.map(row=>row[0]),['A1','A2','B1','B2','C1','C2']);
 for (const row of stages) assert.equal(row[locale==='vi'?7:6].split(' • ').length,4);
});
import {isZaloFloatHidden} from '../src/lib/zaloFloat';
test('Business English shows the Zalo button; its checkout keeps Zalo inline, clear of the QR',()=>{
 for (const path of ['/business-english','/vi/business-english']) assert.equal(isZaloFloatHidden(path),false);
 for (const path of ['/business-english/checkout','/vi/business-english/checkout']) assert.equal(isZaloFloatHidden(path),true);
});
import {existsSync} from 'node:fs';
import {adultSamples} from '../src/i18n/content/adultSamples';
for(const locale of ['en','vi'] as const) test('adult sample previews '+locale,()=>{
 const html=renderToStaticMarkup(createElement(BusinessEnglish,{locale}));
 assert.deepEqual(adultSamples.map(a=>a.id),['guide','office','business','travel']);
 for (const a of adultSamples) {
  assert.ok(html.includes('/adult-samples/'+a.id+'.webp'));
  assert.ok(html.includes(a.section[locale==='vi'?1:0]));
  assert.ok(existsSync('public/adult-samples/'+a.id+'.webp'));
 }
 assert.ok(!/\.pdf|download=/.test(html));
});
