// Builds the partner contract package from the Markdown sources:
//   <name>.docx   editable Word file with the logo at the top (for the lawyer's mark-up)
//   <name>.pdf    letterhead PDF: logo on page 1, running header and "page x of y" footer, blanks highlighted
//   fill-in-checklist.md   every bracketed blank, decision or proposed value, by document and clause
// Run: node docs/ali-pakistan-kit/legal/build.mjs   (needs pandoc and Chrome; no network)
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../..');
const require = createRequire(join(repo, 'package.json'));
const { chromium } = require('playwright-core');
const logoB64 = readFileSync(join(here, 'assets/je-logo.png')).toString('base64');
const files = readdirSync(here).filter((f) => /^0\d-.*\.md$/.test(f)).sort();

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function frontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = {};
  if (m) for (const line of m[1].split('\n')) { const i = line.indexOf(':'); meta[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  return { meta, body: m ? m[2] : src };
}
/** Top-level [...] spans in a string (bracket-depth aware, so nested [●] stays inside its parent). */
function bracketSpans(text) {
  const out = []; let depth = 0, start = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '[') { if (depth === 0) start = i; depth++; }
    else if (text[i] === ']' && depth > 0) { depth--; if (depth === 0) out.push({ start, end: i + 1, text: text.slice(start, i + 1) }); }
  }
  return out;
}
const classify = (t) => (/^\[(●)\]$/.test(t) ? 'Blank' : /^\[[A-Z][A-Z ,]*:/.test(t) ? 'Decision or note' : /^\[[^A-Za-z]*\d/.test(t) || /^\[\d/.test(t) ? 'Proposed value' : /^\[OPTIONAL/.test(t) ? 'Optional clause' : 'Blank or proposed value');
function highlight(html) {
  // operate on text between tags only
  return html.replace(/(>)([^<]+)(<)/g, (_, a, text, c) => {
    const spans = bracketSpans(text); if (!spans.length) return a + text + c;
    let out = '', pos = 0;
    for (const s of spans) { out += text.slice(pos, s.start) + '<mark>' + text.slice(s.start, s.end) + '</mark>'; pos = s.end; }
    return a + out + text.slice(pos) + c;
  });
}
const css = `@page{size:A4}*{box-sizing:border-box}body{font:10.6pt/1.45 Georgia,"Times New Roman",serif;color:#1d2433;margin:0}
.letterhead{display:flex;align-items:center;gap:16px;border-bottom:3px solid #14284b;padding-bottom:10px;margin-bottom:16px}
.letterhead img{width:84px;height:auto}.letterhead .t{font-family:-apple-system,"Helvetica Neue",Arial,sans-serif}
.letterhead .b{font-weight:800;letter-spacing:.06em;color:#14284b;font-size:11pt}.letterhead h1{font-size:19pt;line-height:1.15;margin:2px 0 0;color:#14284b}
.letterhead .v{font-size:9pt;color:#6b6350;margin-top:2px}
h1{font-size:17pt;color:#14284b;margin:14px 0 8px}h2{font-size:12.6pt;color:#14284b;margin:16px 0 6px;border-bottom:1px solid #d9cfb8;padding-bottom:2px;break-after:avoid}h3{font-size:11pt;margin:12px 0 4px}
p{margin:5px 0;text-align:justify}blockquote{margin:10px 0;padding:8px 12px;border:1.5px solid #a3263a;background:#fbf0ee;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;font-size:9.6pt}blockquote p{margin:3px 0;text-align:left}
table{border-collapse:collapse;width:100%;margin:8px 0;font-size:9.4pt;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;break-inside:auto}th,td{border:1px solid #bfb393;padding:4px 6px;vertical-align:top;text-align:left}th{background:#efe6cc}tr{break-inside:avoid}
mark{background:#fff0a8;padding:0 1px;border-radius:2px}hr{border:0;border-top:1px solid #bfb393;margin:14px 0}li{margin:2px 0}code{font-size:9pt}`;

mkdirSync(join(here, 'out'), { recursive: true });
const checklist = [];
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
const report = [];
for (const f of files) {
  const { meta, body } = frontMatter(readFileSync(join(here, f), 'utf8'));
  const base = f.replace(/\.md$/, '');
  const pretty = `Jurassic-English_${base.replace(/^\d\d-/, '').replace(/\s+/g, '-')}_${(meta.version || '').match(/Draft [\d.]+/)?.[0].replace(' ', '-') || 'Draft'}`;
  // placeholders -> checklist (by nearest heading and clause number)
  let ctx = '', clause = '';
  for (const line of body.split('\n')) {
    const h = line.match(/^#{1,3}\s+(.*)$/); if (h) { ctx = h[1].replace(/\*/g, ''); clause = ''; }
    const c = line.match(/^\*\*(\d+(?:\.\d+)?|[A-Z]\d+)[.\s]/); if (c) clause = c[1];
    for (const s of bracketSpans(line)) checklist.push({ doc: meta.doc, where: [ctx, clause && `clause ${clause}`].filter(Boolean).join(', '), kind: classify(s.text), text: s.text.replace(/\|/g, '/').replace(/\s+/g, ' ') });
  }
  // HTML
  const htmlBody = execFileSync('pandoc', ['-f', 'markdown+pipe_tables', '-t', 'html', '--wrap=none'], { input: body, maxBuffer: 1 << 26 }).toString();
  const letter = `<div class="letterhead"><img src="data:image/png;base64,${logoB64}" alt="Jurassic English"><div class="t"><div class="b">JURASSIC ENGLISH™</div><h1>${esc(meta.title)}</h1><div class="v">${esc(meta.doc)} · ${esc(meta.version)} · Confidential</div></div></div>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(meta.title)}</title><style>${css}</style></head><body>${letter}${highlight(htmlBody).replace(/<h1[^>]*>[^<]*<\/h1>/, '')}</body></html>`;
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: join(here, `out/${pretty}.pdf`), format: 'A4', printBackground: true,
    margin: { top: '20mm', bottom: '17mm', left: '19mm', right: '19mm' }, displayHeaderFooter: true,
    headerTemplate: `<div style="width:100%;font:8px Helvetica,Arial,sans-serif;color:#6b6350;padding:0 19mm;display:flex;align-items:center;justify-content:space-between"><span style="display:flex;align-items:center;gap:6px"><img src="data:image/png;base64,${logoB64}" style="height:16px"> JURASSIC ENGLISH™</span><span>${esc(meta.title)}</span></div>`,
    footerTemplate: `<div style="width:100%;font:8px Helvetica,Arial,sans-serif;color:#6b6350;padding:0 19mm;display:flex;justify-content:space-between"><span>${esc(meta.doc)} · ${esc(meta.version)} · Confidential · Draft for legal review</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  });
  const pages = (await page.evaluate(() => document.documentElement.scrollHeight));
  await page.close();
  // DOCX with logo + title at the top
  const docxSrc = `![Jurassic English](assets/je-logo.png){width=1.0in}\n\n**JURASSIC ENGLISH™**\n\n*${meta.doc} · ${meta.version} · Confidential*\n\n---\n\n${body}`;
  execFileSync('pandoc', ['-f', 'markdown+pipe_tables', '-t', 'docx', '--resource-path', here, '-o', join(here, `out/${pretty}.docx`)], { input: docxSrc, maxBuffer: 1 << 26 });
  report.push(`${pretty}: ${body.split(/\s+/).length} words`);
}
await browser.close();

const byDoc = {};
for (const c of checklist) (byDoc[c.doc] ||= []).push(c);
const cl = ['# Fill-in checklist (generated)', '', 'Every bracketed blank, decision or proposed value in the drafts. **A document may be signed only when every row for it is resolved and every note in square brackets is deleted from the signing copy.** Generated by `build.mjs`; do not edit by hand.', '', `Total: ${checklist.length} items.`, ''];
for (const [doc, rows] of Object.entries(byDoc)) {
  cl.push(`## ${doc} (${rows.length})`, '', '| # | Where | Kind | Text |', '|---|---|---|---|');
  rows.forEach((r, i) => cl.push(`| ${i + 1} | ${r.where || '-'} | ${r.kind} | ${r.text.length > 260 ? r.text.slice(0, 257) + '...' : r.text} |`));
  cl.push('');
}
writeFileSync(join(here, 'fill-in-checklist.md'), cl.join('\n'));
console.log(report.join('\n') + `\nchecklist: ${checklist.length} items`);
