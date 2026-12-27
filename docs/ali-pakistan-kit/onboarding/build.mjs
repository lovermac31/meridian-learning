// Builds Ali's onboarding package from questions.json (the single source of truth):
//   ali-onboarding.html           one self-contained file: works offline, saves on the device, exports the answers
//   ali-onboarding-chat-version.txt   numbered questions to answer by message or voice note
//   JAY-DECISION-MAP.md           which question feeds which decision (for Jay, not for Ali)
// Run: node docs/ali-pakistan-kit/onboarding/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, 'questions.json'), 'utf8'));
const { meta, sittings, closing } = data;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const all = [...sittings.flatMap((s) => s.questions), ...closing];
const star = (q) => (q.star ? '<span class="star" title="Needed by ' + esc(meta.deadlineLabel) + '" aria-label="needed first">★</span> ' : '');

function field(q) {
  const id = esc(q.id);
  let control = '';
  if (q.type === 'text') control = `<input type="text" name="${id}" id="f-${id}" autocomplete="off">`;
  else if (q.type === 'long') control = `<textarea name="${id}" id="f-${id}" rows="3"></textarea>`;
  else if (q.type === 'choice')
    control = q.options.map((o, i) => `<label class="opt"><input type="radio" name="${id}" value="${esc(o)}" id="f-${id}-${i}"><span>${esc(o)}</span></label>`).join('');
  else if (q.type === 'multi')
    control = q.options.map((o, i) => `<label class="opt"><input type="checkbox" name="${id}" value="${esc(o)}" id="f-${id}-${i}"><span>${esc(o)}</span></label>`).join('');
  else if (q.type === 'consent')
    control = `<label class="opt"><input type="checkbox" name="${id}" value="Yes" id="f-${id}-0"><span>Yes, I agree</span></label>`;
  const comment = q.comment ? `<label class="sub">Anything to add<input type="text" name="${id}__note" autocomplete="off"></label>` : '';
  const evidence = q.evidence
    ? `<label class="sub">How sure are you?<select name="${id}__evidence"><option value="">Choose</option>${meta.evidenceOptions.map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>`
    : '';
  const why = q.why ? `<p class="why">Why we ask: ${esc(q.why)}</p>` : '';
  const grouped = q.type === 'choice' || q.type === 'multi' || q.type === 'consent';
  const head = grouped
    ? `<div class="qlabel" id="l-${id}">${star(q)}<span class="qid">${id}</span> ${esc(q.q)}</div>`
    : `<label class="qlabel" for="f-${id}">${star(q)}<span class="qid">${id}</span> ${esc(q.q)}</label>`;
  return `<div class="q" data-q="${id}"${grouped ? ` role="group" aria-labelledby="l-${id}"` : ''}>${head}${why}<div class="ctl">${control}</div>${comment}${evidence}</div>`;
}

const sittingHtml = sittings
  .map((s, i) => `<section class="sitting" id="s-${esc(s.id)}" data-sitting="${esc(s.id)}">
<h2><span class="num">${i + 1}</span> ${esc(s.title)} <span class="mins">${s.minutes} min</span> <span class="prog" data-prog="${esc(s.id)}"></span></h2>
<p class="intro">${esc(s.intro)}</p>
${s.questions.map(field).join('\n')}
</section>`)
  .join('\n');

const closingHtml = `<section class="sitting" id="s-H" data-sitting="H"><h2><span class="num">&#10003;</span> Last step <span class="prog" data-prog="H"></span></h2>${closing.map(field).join('\n')}
<div class="send">
<p>When you are ready, press <b>Copy my answers</b>, then paste them into a message to Jay. You can also download a file. You can come back and change anything first. Nothing is sent from this page.</p>
<div class="btns"><button type="button" id="copy" class="primary">Copy my answers</button><button type="button" id="dl-txt">Download as text</button><button type="button" id="dl-json">Download as JSON</button></div>
<p id="status" role="status" class="status"></p>
</div></section>`;

const css = `:root{--navy:#14284b;--gold:#b8924a;--cream:#fffdf5;--line:#d9cfb8;--red:#a3263a;--ink:#1d2433}
*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--ink);font:17px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
header{background:var(--navy);color:#f6efdc;padding:18px 16px}header .brand{font-weight:800;letter-spacing:.04em;font-size:15px;color:#e5c98a}header h1{margin:6px 0 0;font-size:24px;line-height:1.2}
main{max-width:720px;margin:0 auto;padding:16px}
.card{background:#fbf6e6;border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:14px 0}
.card ul{margin:6px 0 0;padding-left:20px}.card li{margin:4px 0}
.who{display:block;font-weight:700;margin-top:8px}.who input{margin-top:4px}
nav.steps{position:sticky;top:0;z-index:5;background:var(--cream);border-bottom:1px solid var(--line);padding:8px 0;display:flex;gap:6px;overflow-x:auto;flex-wrap:nowrap;-webkit-overflow-scrolling:touch}
nav.steps a{flex:0 0 auto;white-space:nowrap;text-align:center;text-decoration:none;color:var(--navy);border:1px solid var(--line);border-radius:999px;padding:6px 10px;font-size:14px;background:#fffdf5}
nav.steps a.done{background:var(--navy);color:#f6efdc;border-color:var(--navy)}
.sitting{margin:26px 0}.sitting h2{font-size:21px;margin:0 0 4px;color:var(--navy);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.num{display:inline-flex;width:28px;height:28px;border-radius:50%;background:var(--navy);color:#f6efdc;align-items:center;justify-content:center;font-size:15px}
.mins,.prog{font-size:13px;font-weight:600;color:#6b6350}.intro{margin:2px 0 10px;color:#4a4636}
.q{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:12px 0;background:#fffdf5}fieldset.q{min-width:0}
legend,.qlabel{font-weight:700;display:block;padding:0}legend{padding:0 4px}.qid{color:#8a7a52;font-weight:600;font-size:14px}.star{color:var(--red)}
.why{margin:4px 0 8px;font-size:14px;color:#5a5440}.ctl{display:grid;gap:6px}
input[type=text],textarea,select{width:100%;font:inherit;padding:11px 12px;border:1.5px solid #bfb393;border-radius:10px;background:#fffdf5;color:var(--ink);min-height:46px}
textarea{resize:vertical}input:focus,textarea:focus,select:focus,button:focus-visible{outline:3px solid #e5c98a;outline-offset:1px}
.opt{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;min-height:46px;cursor:pointer}
.opt input{margin-top:4px;width:20px;height:20px;flex:none;accent-color:var(--navy)}
.sub{display:block;margin-top:8px;font-size:14px;color:#5a5440}.sub input,.sub select{margin-top:3px}
.send{margin-top:14px;padding:14px;border:2px solid var(--navy);border-radius:14px;background:#fbf6e6}
.btns{display:flex;gap:8px;flex-wrap:wrap}button{font:inherit;padding:12px 16px;border-radius:999px;border:1.5px solid var(--navy);background:#fffdf5;color:var(--navy);font-weight:700;min-height:48px;cursor:pointer}
button.primary{background:var(--navy);color:#f6efdc}.status{min-height:1.4em;font-weight:700;color:#2d6a3e}
footer{max-width:720px;margin:0 auto;padding:8px 16px 40px;font-size:13px;color:#6b6350}
@media print{header{background:#fff;color:#000;border-bottom:2px solid #000}nav.steps,.btns,.send p,.status{display:none}.q{break-inside:avoid;border-color:#999}input[type=text],textarea,select{border:0;border-bottom:1px solid #666;border-radius:0;min-height:30px}textarea{min-height:60px}.opt{border:0;padding:2px 0;min-height:0}.sitting h2{break-after:avoid}body{font-size:10.5pt;background:#fff}.q{margin:6px 0;padding:6px 8px}.why{display:none}}`;

const js = `(function(){
var KEY='je-ali-onboarding-v1',form=document.getElementById('f');
var DATA=${JSON.stringify(all.map((q) => ({ id: q.id, q: q.q, type: q.type, star: !!q.star, evidence: !!q.evidence, comment: !!q.comment })))};
var SIT=${JSON.stringify(sittings.map((s) => ({ id: s.id, title: s.title, ids: s.questions.map((q) => q.id) })).concat([{ id: 'H', title: 'Last step', ids: closing.map((q) => q.id) }]))};
function read(name){var els=form.querySelectorAll('[name="'+name+'"]');var out=[];els.forEach(function(e){if(e.type==='checkbox'||e.type==='radio'){if(e.checked)out.push(e.value)}else if(e.value.trim())out.push(e.value.trim())});return out}
function snapshot(){var o={name:form.elements['who'].value.trim()};DATA.forEach(function(q){var a=read(q.id);o[q.id]=a;if(q.comment)o[q.id+'__note']=read(q.id+'__note');if(q.evidence)o[q.id+'__evidence']=read(q.id+'__evidence')});return o}
function save(){try{localStorage.setItem(KEY,JSON.stringify(snapshot()))}catch(e){}progress()}
function load(){var raw;try{raw=localStorage.getItem(KEY)}catch(e){}if(!raw)return;var o;try{o=JSON.parse(raw)}catch(e){return}
form.elements['who'].value=o.name||'';
Object.keys(o).forEach(function(k){if(k==='name')return;var vals=o[k]||[];form.querySelectorAll('[name="'+k+'"]').forEach(function(e){if(e.type==='checkbox'||e.type==='radio')e.checked=vals.indexOf(e.value)>-1;else e.value=vals[0]||''})})}
function answered(id){return read(id).length>0}
function progress(){var firstUnfinished=null;SIT.forEach(function(s){var n=s.ids.filter(answered).length;var el=document.querySelector('[data-prog="'+s.id+'"]');if(el)el.textContent=n+' of '+s.ids.length+' answered';var a=document.querySelector('nav.steps a[data-go="'+s.id+'"]');if(a)a.classList.toggle('done',n===s.ids.length)});
var stars=DATA.filter(function(q){return q.star});var left=stars.filter(function(q){return !answered(q.id)}).length;document.getElementById('starleft').textContent=left===0?'All starred questions answered. Thank you.':left+' starred question'+(left===1?'':'s')+' still open'}
function asText(){var o=snapshot(),L=[];L.push('ALI ONBOARDING ANSWERS');L.push('Name: '+(o.name||'(not given)'));L.push('Saved: '+new Date().toISOString().slice(0,16).replace('T',' ')+' UTC');L.push('');
SIT.forEach(function(s){L.push('== '+s.title+' ==');s.ids.forEach(function(id){var q=DATA.filter(function(x){return x.id===id})[0];var a=o[id]||[];L.push(id+(q.star?' *':'')+'. '+q.q);L.push('   Answer: '+(a.length?a.join('; '):'(blank)'));if(q.comment&&(o[id+'__note']||[]).length)L.push('   Note: '+o[id+'__note'].join('; '));if(q.evidence&&(o[id+'__evidence']||[]).length)L.push('   How sure: '+o[id+'__evidence'].join('; '));});L.push('')});return L.join('\\n')}
function flash(m){var s=document.getElementById('status');s.textContent=m;setTimeout(function(){s.textContent=''},6000)}
function download(name,type,text){var b=new Blob([text],{type:type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},500)}
document.getElementById('copy').addEventListener('click',function(){var t=asText();if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){flash('Copied. Now paste it into a message to Jay.')},function(){fallback(t)})}else fallback(t)});
function fallback(t){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');flash('Copied. Now paste it into a message to Jay.')}catch(e){flash('Could not copy. Use Download as text instead.')}ta.remove()}
document.getElementById('dl-txt').addEventListener('click',function(){download('ali-onboarding-answers.txt','text/plain',asText());flash('Downloaded.')});
document.getElementById('dl-json').addEventListener('click',function(){download('ali-onboarding-answers.json','application/json',JSON.stringify(snapshot(),null,2));flash('Downloaded.')});
form.addEventListener('input',save);form.addEventListener('change',save);form.addEventListener('submit',function(e){e.preventDefault()});
load();progress();
})();`;

const nav = [...sittings.map((s, i) => `<a href="#s-${s.id}" data-go="${s.id}" title="${esc(s.title)}">${i + 1}</a>`), `<a href="#s-H" data-go="H" title="Send">Send</a>`].join('');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${esc(meta.title)} | Jurassic Learning</title><style>${css}</style></head>
<body><header><div class="brand">JURASSIC LEARNING</div><h1>${esc(meta.title)}</h1></header>
<main>
<div class="card"><b>What this is.</b> Jay needs your answers to build the right kit and write fair terms before you travel. It takes ${esc(meta.minutes)}.
<ul>
<li><b>Short answers are fine.</b> "I do not know" is a good answer. A guess marked as a guess is better than a blank.</li>
<li><b>Stop and come back any time.</b> Your answers save on this device as you type.</li>
<li><b>★ means it is needed first</b>, by ${esc(meta.deadlineLabel)}. <span id="starleft"></span></li>
<li><b>No prices are on this page,</b> and nothing here is an agreement. Prices and terms are Jay's decision after he reads your answers.</li>
<li><b>Nothing is sent from this page.</b> You choose when to copy your answers and send them to Jay.</li>
</ul></div>
<form id="f" autocomplete="off" novalidate>
<label class="who">Your name<input type="text" name="who" autocomplete="name"></label>
<nav class="steps" aria-label="Sittings">${nav}</nav>
${sittingHtml}
${closingHtml}
</form>
</main>
<footer>Saved only in this browser on this device. Clearing the browser's data removes it. Draft ${new Date().toISOString().slice(0, 10)}, prepared for Jay's review before it is sent to anyone.</footer>
<script>${js}</script></body></html>`;

writeFileSync(join(here, 'ali-onboarding.html'), html);

// ---- chat version ----
const lines = [];
lines.push('ALI: YOUR NEEDS AND REQUIREMENTS FOR THE SCHOOLS TRIP');
lines.push('');
lines.push('Answer by text or voice note, one number at a time. Short is fine. "I do not know" is a good answer.');
lines.push('For facts, add how sure you are: SEEN (I saw it myself), TOLD (others told me), GUESS, or ? (I do not know).');
lines.push(`Questions marked * are needed first, by ${meta.deadlineLabel}. There are ${all.filter((q) => q.star).length} of them.`);
lines.push('No prices here, and nothing here is an agreement. Jay decides prices and terms after he reads your answers.');
lines.push('');
for (const s of sittings) {
  lines.push(`--- ${s.title.toUpperCase()} (${s.minutes} min) ---`);
  for (const q of s.questions) {
    lines.push(`${q.id}${q.star ? ' *' : ''}. ${q.q}`);
    if (q.options) lines.push('   Choose: ' + q.options.join(' / '));
    lines.push('');
  }
}
lines.push('--- LAST STEP ---');
for (const q of closing) lines.push(`${q.id}${q.star ? ' *' : ''}. ${q.q}${q.type === 'consent' ? ' (reply YES to agree)' : ''}`);
writeFileSync(join(here, 'ali-onboarding-chat-version.txt'), lines.join('\n') + '\n');

// ---- quick round: the starred questions only ----
const quick = [];
quick.push('ALI: THE 13 QUESTIONS WE NEED FIRST');
quick.push('');
quick.push('A 10-minute first round. Answer by text or voice note, one number at a time. "I do not know" is a good answer.');
quick.push('For facts, add SEEN (I saw it myself), TOLD (others told me), GUESS, or ? (I do not know).');
quick.push(`Needed by ${meta.deadlineLabel}. The full list of ${all.length} questions can wait until after this round.`);
quick.push('No prices here, and nothing here is an agreement.');
quick.push('');
for (const q of all.filter((x) => x.star)) {
  quick.push(`${q.id}. ${q.q}${q.type === 'consent' ? ' (reply YES to agree)' : ''}`);
  if (q.options) quick.push('   Choose: ' + q.options.join(' / '));
  quick.push('');
}
writeFileSync(join(here, 'ali-onboarding-quick-round.txt'), quick.join('\n') + '\n');

// ---- Jay's decision map ----
const dm = [];
dm.push('# What each question decides (for Jay, not for Ali)');
dm.push('');
dm.push(`Generated from \`questions.json\` by \`build.mjs\`. ${all.length} questions, ${all.filter((q) => q.star).length} starred (the ones the critical path waits on). Question numbers in the last column are those in \`../PLAN.md\` section 7 and decisions are D1 to D8 in section 8.`);
dm.push('');
dm.push('| Q | ★ | Question | Decision or plan item it feeds |');
dm.push('|---|---|---|---|');
for (const q of all) dm.push(`| ${q.id} | ${q.star ? '★' : ''} | ${q.q.replace(/\|/g, '/')} | ${q.decides || 'Consent and contact'} |`);
dm.push('');
dm.push('## When Ali sends the answers');
dm.push('');
dm.push('1. Paste the text into a Notion page under the Revenue Decision Log (answers only; no phone numbers or personal details in Notion).');
dm.push('2. Read the starred questions first. They unblock, in order: the quote and payment path (C1, C2, C3), the price figures (B7, C9, D1), the target schools and demo (B1, B3, D1), the schedule (A1, A2) and the terms (F1, F5).');
dm.push('3. Anything marked "I am guessing" or "I do not know" stays UNKNOWN in the plan and goes to Uzma or a school contact for a second source. Do not treat a guess as a fact in the brochure, the quote form or the terms.');
dm.push('4. Re-read D3 in `../PLAN.md` section 8a with B7 and C9 in hand. Choose a price option only on your own typed go.');
dm.push('5. Re-read D4 with F1 to F7. The one-page terms are drafted only after F5 is answered.');
writeFileSync(join(here, 'JAY-DECISION-MAP.md'), dm.join('\n') + '\n');
console.log('built: html', html.length, 'bytes; chat lines', lines.length, '; questions', all.length);
