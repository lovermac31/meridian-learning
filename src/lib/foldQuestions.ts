const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
/** The words of a piece of HTML, for comparing a heading with a question in the page's own list. */
const words = (html: string) => html
  .replace(/<[^>]+>/g, '')
  .replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (whole, dec, hex, name) => dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : entities[name.toLowerCase()] ?? whole)
  .replace(/\s+/g, ' ')
  .trim();

/**
 * Shows the questions of an article in the site's one question style (`.atlas-questions` in src/styles/atlas.css).
 * A question is a heading, or a bold line, that repeats an entry of the page's own `faq` list; its answer is the paragraph
 * that follows. Every word stays in the page, so search engines and "find on page" still read the answers.
 */
export function foldQuestions(html: string, questions: string[]): string {
  if (!questions.length) return html;
  const asked = new Set(questions.map(words));
  const item = /<h3\b[^>]*>((?:(?!<\/h3>)[\s\S])*)<\/h3>\s*(<p\b[^>]*>(?:(?!<\/p>)[\s\S])*<\/p>)|<p>\s*<strong>((?:(?!<\/strong>)[\s\S])*)<\/strong>\s*((?:(?!<\/p>)[\s\S])*)<\/p>/g;
  let out = '';
  let last = 0;
  let open = false;
  for (const match of html.matchAll(item)) {
    const question = match[1] ?? match[3];
    if (!asked.has(words(question))) continue;
    const between = html.slice(last, match.index);
    if (open && between.trim()) { out += '</div>'; open = false; }
    out += between;
    if (!open) { out += '<div class="atlas-questions">'; open = true; }
    out += `<details><summary><h3>${question}</h3></summary>${match[2] ?? `<p>${match[4]}</p>`}</details>`;
    last = match.index + match[0].length;
  }
  return out + (open ? '</div>' : '') + html.slice(last);
}
