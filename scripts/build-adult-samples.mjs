// Draws one watermarked, view-only page image per adult sample. Needs Google Chrome and cwebp.
// Run: node --import tsx scripts/build-adult-samples.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { adultSamples } from '../src/i18n/content/adultSamples.ts';

const logo = 'data:image/png;base64,' + readFileSync('docs/brand/jurassic-english-shield.png').toString('base64');
const worldwise = 'data:image/webp;base64,' + readFileSync('public/images/worldwise-learning-mark.webp').toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const blockHtml = (b, i) => {
  const talk = b.lines.every((l) => /^[\p{L}. ]{2,14}: /u.test(l));
  if (talk) return `<h2>${esc(b.heading)}</h2><div class="talk">${b.lines.map((l) => { const at = l.indexOf(': '); return `<p><b>${esc(l.slice(0, at))}</b><span>${esc(l.slice(at + 2))}</span></p>`; }).join('')}</div>`;
  if (b.lines.length === 1) return `<div class="note"><h2>${esc(b.heading)}</h2><p>${esc(b.lines[0])}</p></div>`;
  const two = b.lines.length > 3 && b.lines.every((l) => l.length < 48);
  return `<h2>${esc(b.heading)}</h2><div class="list${two ? ' two' : ''}">${b.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>`;
};

const page = (s) => `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:1699px;background:#fffdf9;color:#19382e;font:25px/1.45 Arial,sans-serif;overflow:hidden;position:relative}
header{display:flex;align-items:center;gap:28px;background:#1e4d3b;color:#fff;padding:36px 72px;border-bottom:8px solid #a8440c}
header img{width:148px;height:148px;object-fit:contain}header b{display:block;font:44px Georgia,serif;letter-spacing:1px}header small{display:block;font-size:21px;letter-spacing:3px;text-transform:uppercase;color:#f3c9a8;margin-top:6px}
header span{margin-left:auto;text-align:center;border:2px solid #f3c9a8;border-radius:16px;padding:10px 26px;font:38px Georgia,serif}header span i{display:block;font:700 14px Arial;letter-spacing:3px;color:#f3c9a8}
main{padding:44px 72px 0}
.over{color:#a8440c;font-size:20px;font-weight:700;letter-spacing:3px;text-transform:uppercase}h1{font:400 60px/1.12 Georgia,serif;color:#1e4d3b;margin-top:10px}
.task{margin-top:30px;background:#eef5ef;border-left:10px solid #1e4d3b;border-radius:0 16px 16px 0;padding:28px 34px;font-size:30px}.task small{display:block;font-size:18px;font-weight:700;letter-spacing:3px;color:#a8440c;margin-bottom:10px}
h2{font:700 18px Arial;letter-spacing:3px;text-transform:uppercase;color:#1e4d3b;margin:34px 0 14px;display:flex;align-items:center;gap:18px}h2:after{content:'';flex:1;height:2px;background:#e3dccd}
.list{display:grid;gap:10px}.list p{background:#fff;border:2px solid #e8e1d2;border-radius:12px;padding:11px 24px}
.list.two{grid-template-columns:1fr 1fr}
.talk p{display:grid;grid-template-columns:130px 1fr;gap:12px;padding:9px 0;border-bottom:1px solid #eee8da}.talk b{color:#a8440c;font-size:21px;padding-top:3px}
.note{margin-top:30px;background:#fdf1e4;border-radius:16px;padding:22px 34px 24px}.note h2{margin:0 0 8px;color:#a8440c}.note h2:after{display:none}
footer{position:absolute;left:72px;right:72px;bottom:40px;display:flex;align-items:center;gap:16px;border-top:2px solid #e3dccd;padding-top:22px;font-size:18px;color:#6b6257}
footer img{width:56px;height:56px;object-fit:contain}footer span{margin-left:auto;text-align:right}footer b{color:#1e4d3b}
.mark{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:rotate(-36deg);font:bold 72px Arial;color:rgba(30,30,30,.075);white-space:nowrap}
</style><header><img src="${logo}" alt=""><div><b>JURASSIC LEARNING™</b><small>Business English for adults</small></div><span><i>LEVEL</i>${s.level}</span></header>
<main><p class="over">${esc(s.section[0])} · Speaking sample</p><h1>${esc(s.title[0])}</h1>
<div class="task"><small>${s.id === 'guide' ? 'THE METHOD' : 'SAY IT ALOUD'}</small>${esc(s.task)}</div>
${s.blocks.map(blockHtml).join('')}
</main><footer><img src="${worldwise}" alt="">A WorldWise Learning brand<span>© Jurassic Learning. Sample for preview only. Do not copy or share.<br><b>jurassiclearning.com/business-english</b></span></footer>
<div class="mark">SAMPLE · jurassiclearning.com</div>`;

const browser = await chromium.launch({ channel: 'chrome' });
const tab = await browser.newPage({ viewport: { width: 1200, height: 1699 } });
for (const s of adultSamples) {
  await tab.setContent(page(s), { waitUntil: 'load' });
  // Content must clear the footer, or the page image would silently cut a line off.
  // Long samples shrink evenly until they clear the footer.
  const bottom = await tab.evaluate(() => {
    const main = document.querySelector('main');
    let zoom = 1;
    while (main.getBoundingClientRect().bottom > 1560 && zoom > 0.78) main.style.zoom = String((zoom -= 0.02));
    return main.getBoundingClientRect().bottom;
  });
  if (bottom > 1560) throw new Error(`${s.id}: content runs to ${bottom}px`);
  const png = `public/adult-samples/${s.id}.png`;
  await tab.screenshot({ path: png });
  execFileSync('cwebp', ['-quiet', '-q', '84', png, '-o', `public/adult-samples/${s.id}.webp`]);
  rmSync(png);
  console.log(s.id, Math.round(bottom));
}
await browser.close();
