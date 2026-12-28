import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// REVENUE-P1-20261222: age limits removed from sales and booking copy.
// Category (a) stays (recording policy, consent, the AI app's own 18+ rule, legal terms): those counts are pinned too,
// so a silent removal or a silent return both fail.
const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const count = (text: string, needle: string) => text.split(needle).length - 1;

const removed: Record<string, string[]> = {
  'src/content/seoPages.json': [
    'Our lessons are for adults', 'two free attempts, adults 18+', 'US$10, adults 18+', 'AI Speaking (adults 18+)',
    'for adults (18+)', 'Practise with AI (adults 18+)', 'for adults aged 18 and over', 'for adults 18+', 'Adults 18+',
    'Adults aged 18 and over', 'available to adults 18+', 'para adultos 18+', 'berusia 18+', 'berumur 18+',
    'للبالغين (18+)', '18+ سال', 'dành cho người lớn từ 18 tuổi', 'do phụ huynh hoặc người giám hộ đặt lịch',
    'cho người lớn (18+)', 'Speaking (18+)', 'người lớn từ 18 tuổi):', 'dành cho người từ 18 tuổi)',
    'Các bài học của chúng tôi dành cho người từ 18', 'Adults 18+, outside Vietnam',
    'mayores de 18 años', 'adultos a partir de 18 anos', 'adultos elegibles', 'ผู้ใหญ่อายุ 18 ปีขึ้นไป',
    '18 বছর বা তার বেশি',
  ],
  'src/content/seoPagesMeta.json': [
    'Adults 18+, outside Vietnam', 'mayores de 18 años', 'adultos a partir de 18 anos', 'adultos elegibles',
  ],
  'src/yl/i18n.zh-CN.json': ['未满 18 岁：须由家长预约'],
  'src/i18n/content/zhPreview.ts': ['（仅限 18 岁及以上）', '（限 18 歲以上）'],
  'public/llms.txt': ['adults 18+'],
  'src/yl/i18n.ts': ['Under 18: booked by a parent'],
  'src/yl/i18n.vi.json': ['Dưới 18 tuổi: phụ huynh đặt lịch'],
  'src/components/OneChangeInvitation.tsx': ['For adults 18+', 'Dành cho người học từ 18 tuổi'],
  'public/challenges/one-change/index.html': ['For adult learners (18+)', 'Dành cho người học từ 18 tuổi'],
  'src/components/LiveSpeakingCheckPage.tsx': ['adults aged 18 and over', 'Dành cho người từ 18 tuổi'],
  'src/components/SearchInsightsPage.tsx': ['(18+', 'aged 18+'],
};

test('REVENUE-P1: age limits are gone from sales and booking copy', () => {
  for (const [file, needles] of Object.entries(removed)) {
    const text = read(file);
    for (const needle of needles) assert.equal(count(text, needle), 0, `${file}: "${needle}"`);
  }
});

// Jay, 22 Dec 2026: 'NO "ADULTS 18+" on any of the websites! that is an order'. Labels and AI-app 18+ lines are gone.
test('no 18+ label and no "app is 18 and over" line on the site', () => {
  const gone = ['Adults 18+', 'Người lớn 18+', 'for adults 18 and over', 'Under 18? Jurassic', 'người từ 18 tuổi', 'không dành cho học sinh dưới 18', 'Học sinh dưới 18 tuổi có dùng được'];
  for (const file of ['src/i18n/content/overhaul.ts', 'src/content/seoPages.json', 'src/content/seoPagesMeta.json', 'src/components/IeltsAppEntrance.tsx', 'src/components/ProductsPage.tsx', 'src/components/catalogue/shopCopy.ts', 'src/components/catalogue/ShopCard.tsx', 'src/components/catalogue/ShopFinder.tsx', 'src/lib/shopCatalogue.ts', 'src/i18n/content/levelFamily.ts', 'src/components/series/LevelFamily.tsx']) {
    for (const needle of gone) assert.equal(count(read(file), needle), 0, `${file}: "${needle}"`);
  }
});

test('REVENUE-P1: category (a) recording, consent and AI-app rule lines are kept, counted', () => {
  const pins: [string, string, number][] = [
    ['src/yl/i18n.ts', 'Sessions with learners under 18 are never recorded.', 2],
    ['src/content/seoPages.json', 'Nếu người học dưới 18 tuổi, phụ huynh hoặc người giám hộ đặt lịch và đồng ý cho con tham gia.', 1],
    ['src/content/seoPages.json', 'candidates under 18 need written parental consent', 1],
    ['src/components/PricingPage.tsx', 'Sessions with children are never recorded.', 1],
    ['src/components/PricingPage.tsx', 'Buổi học với trẻ em không bao giờ được ghi âm, ghi hình.', 1],
  ];
  for (const [file, needle, n] of pins) assert.equal(count(read(file), needle), n, `${file}: "${needle}"`);
});

// Pass 9 (Adrian, 22 Dec): the first greps covered English and Vietnamese only, and es/pt/th/bn/zh lines survived.
// This scan covers en, vi, es, pt, th, bn, zh, ar, ur, id and ms. Every remaining hit was read and is category (a)
// (AI-app 18+ rule, never-recorded policy, parental consent) or Young Learners 9-18 targeting; the totals are pinned
// so any new age line in any of these locales fails until it is reviewed.
const AGE =
  /18\s?\+|\b18 (and|or) (over|older)|aged 18|under 18|adults? 18|18 tuổi|18 años|mayores de edad|18 anos|maiores de 18|18\s?ปี|18\s?বছর|১৮|18\s?岁|18\s?歲|١٨|18\s?(عام|سنة|سال)|18 tahun|adultos elegibles/gi;

test('REVENUE-P1: all-locale age scan, pinned totals per file', () => {
  const totals: [string, number][] = [
    ['public/llms.txt', 0],
    ['src/content/seoPages.json', 6],
    ['src/content/seoPagesMeta.json', 1],
    ['src/i18n/content/overhaul.ts', 0],
    ['src/i18n/content/zhPreview.ts', 1], // the file's own header comment ("Rules: adults 18+"), not rendered
    ['src/yl/i18n.ts', 2],
    ['src/yl/i18n.vi.json', 14],
    ['src/yl/i18n.zh-CN.json', 13],
  ];
  for (const [file, n] of totals) assert.equal((read(file).match(AGE) ?? []).length, n, file);
});

test('terms carry no 18+ eligibility condition and keep the supervision rule for minors', async () => {
  const { readFile } = await import('node:fs/promises');
  const en = await readFile('src/lib/legalContent.ts', 'utf8');
  const vi = await readFile('src/i18n/content/legal.ts', 'utf8');
  assert.doesNotMatch(en, /aged 18 or over/);
  assert.doesNotMatch(vi, /từ 18 tuổi trở lên/);
  assert.match(en, /minors \(persons under 18\) must be supervised/);
  assert.match(vi, /người chưa thành niên \(dưới 18 tuổi\) phải được giám sát/);
});
