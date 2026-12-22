// Draws one watermarked, view-only page image per adult sample. Needs Google Chrome and cwebp.
// Run: node --import tsx scripts/build-adult-samples.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { adultSamples } from '../src/i18n/content/adultSamples.ts';

const logo = 'data:image/png;base64,' + readFileSync('docs/brand/jurassic-english-shield.png').toString('base64');
const worldwise = 'data:image/webp;base64,' + readFileSync('public/images/worldwise-learning-mark.webp').toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const page = (s) => `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:1699px;background:#fffdf9;color:#19382e;font:25px/1.4 Arial,sans-serif;overflow:hidden}
main{padding:64px 80px}header{display:flex;align-items:center;gap:24px;border-bottom:4px solid #1e4d3b;padding-bottom:22px}
header img{width:120px;height:120px;object-fit:contain}header b{font:30px Georgia,serif;color:#1e4d3b}header span{margin-left:auto;font-size:24px;border:2px solid #a8440c;color:#a8440c;border-radius:30px;padding:6px 22px}
.over{margin-top:34px;color:#a8440c;font-size:21px;letter-spacing:2px;text-transform:uppercase}h1{font:54px/1.15 Georgia,serif;color:#1e4d3b;margin-top:8px}
.task{margin-top:28px;background:#1e4d3b;color:#fff;border-radius:18px;padding:30px 36px;font-size:32px}.task small{display:block;font-size:20px;letter-spacing:2px;color:#f3c9a8;margin-bottom:10px}
h2{font:31px Georgia,serif;color:#1e4d3b;margin:32px 0 10px;border-bottom:2px solid #d9cfc0;padding-bottom:6px}p{margin:6px 0}
footer{position:absolute;left:80px;right:80px;bottom:74px;font-size:19px;color:#6b6257;text-align:center}
.mark{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:rotate(-36deg);font:bold 72px Arial;color:rgba(30,30,30,.11);white-space:nowrap}
.pill{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);background:#e0612b;color:#fff;border-radius:22px;padding:7px 28px;font-size:21px;white-space:nowrap}
</style><main><header><img src="${logo}" alt=""><img src="${worldwise}" alt=""><b>Jurassic English</b><span>${s.level}</span></header>
<p class="over">${esc(s.section[0])} · Speaking sample</p><h1>${esc(s.title[0])}</h1>
<div class="task"><small>${s.id === 'guide' ? 'THE METHOD' : 'SAY IT ALOUD'}</small>${esc(s.task)}</div>
${s.blocks.map((b) => `<h2>${esc(b.heading)}</h2>${b.lines.map((l) => `<p>${esc(l)}</p>`).join('')}`).join('')}
</main><footer>© Jurassic English. Copyrighted sample for preview only. Do not copy or share.</footer>
<div class="mark">SAMPLE · jurassicenglish.com</div><div class="pill">SAMPLE · jurassicenglish.com/business-english</div>`;

const browser = await chromium.launch({ channel: 'chrome' });
const tab = await browser.newPage({ viewport: { width: 1200, height: 1699 } });
for (const s of adultSamples) {
  await tab.setContent(page(s), { waitUntil: 'load' });
  // Content must clear the footer, or the page image would silently cut a line off.
  const bottom = await tab.evaluate(() => document.querySelector('main').getBoundingClientRect().bottom - 64);
  if (bottom > 1560) throw new Error(`${s.id}: content runs to ${bottom}px`);
  const png = `public/adult-samples/${s.id}.png`;
  await tab.screenshot({ path: png });
  execFileSync('cwebp', ['-quiet', '-q', '84', png, '-o', `public/adult-samples/${s.id}.webp`]);
  rmSync(png);
  console.log(s.id, Math.round(bottom));
}
await browser.close();
