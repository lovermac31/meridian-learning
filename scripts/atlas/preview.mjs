/**
 * The whole new site at one local address, for looking and testing. Nothing leaves this computer.
 *   node scripts/atlas/preview.mjs [port=4180] [academy=http://127.0.0.1:4392]
 * Pages come from dist/, academy pages from the local academy server, redirects and headers from vercel.json.
 * Forms, payments and the AI Speaking app are switched off here: their addresses answer with a note, never with the live service.
 */
import { createServer, request } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const DIST = resolve(ROOT, process.env.DIST ?? 'dist');
const port = Number(process.argv[2] ?? 4180);
const academy = new URL(process.argv[3] ?? 'http://127.0.0.1:4392');
const config = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.vtt': 'text/vtt' };

/** vercel.json path patterns: ":name", ":name*", ":name(regex)", "(regex)" and "{/}?". */
function pattern(source) {
  const names = [];
  let body = '';
  const group = (from) => { // the text of a balanced "( … )" starting at from
    let depth = 0;
    for (let i = from; i < source.length; i += 1) {
      if (source[i] === '\\') { i += 1; continue; }
      if (source[i] === '(') depth += 1;
      if (source[i] === ')' && (depth -= 1) === 0) return source.slice(from, i + 1);
    }
    throw new Error(`unbalanced pattern ${source}`);
  };
  for (let i = 0; i < source.length;) {
    const name = /^:(\w+)/.exec(source.slice(i));
    if (name) {
      i += name[0].length;
      names.push(name[1]);
      if (source[i] === '(') { const g = group(i); body += g; i += g.length; } else if (source[i] === '*') { body = body.replace(/\/$/, ''); body += '(?:/(.*))?'; i += 1; } else body += '([^/]+)';
    } else if (source[i] === '(') { const g = group(i); names.push(String(names.length + 1)); body += g; i += g.length; }
    else if (source.startsWith('{/}?', i)) { body += '/?'; i += 4; }
    else { body += source[i].replace(/[.+*?^$|\\]/g, '\\$&'); i += 1; }
  }
  return { names, regex: new RegExp(`^${body}${source.endsWith('/') ? '' : '/?'}$`) };
}
const fill = (destination, names, match) => {
  let to = destination;
  names.forEach((name, i) => { to = to.replace(new RegExp(`:${name}\\*?(?!\\w)`, 'g'), match[i + 1] ?? ''); });
  return to.replace(/\$(\d)/g, (_, n) => match[Number(n)] ?? '').replace(/([^:])\/{2,}/g, '$1/').replace(/(.)\/$/, '$1');
};
const redirects = config.redirects.filter((r) => !r.has && !r.missing).map((r) => ({ ...r, ...pattern(r.source) }));
const rewrites = config.rewrites.map((r) => ({ ...r, ...pattern(r.source) }));
const headers = config.headers.map((h) => ({ ...h, ...pattern(h.source) }));
const headersFor = (path) => Object.fromEntries(headers.filter((h) => !h.has && h.regex.test(path)).flatMap((h) => h.headers)
  .filter(({ key }) => !/strict-transport-security|cache-control/i.test(key))
  .map(({ key, value }) => [key.toLowerCase(), value.replace(/;?\s*upgrade-insecure-requests/, '')]));
const fileFor = (path) => {
  const base = normalize(join(DIST, path));
  if (!base.startsWith(DIST)) return null;
  return [base, join(base, 'index.html'), `${base}.html`].find((f) => existsSync(f) && statSync(f).isFile()) ?? null;
};
const note = (res, status, text) => { res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(`<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Preview</title><p style="font:18px/1.6 serif;max-width:40rem;margin:4rem auto;padding:0 1rem">${text}</p>`); };

function send(req, res, path, file, status = 200) {
  const size = statSync(file).size;
  const head = { ...headersFor(path), 'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  const data = readFileSync(file);
  if (range && (range[1] || range[2])) {
    const from = range[1] ? Number(range[1]) : size - Number(range[2]);
    const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.writeHead(206, { ...head, 'content-range': `bytes ${from}-${to}/${size}`, 'content-length': to - from + 1 });
    return res.end(req.method === 'HEAD' ? undefined : data.subarray(from, to + 1));
  }
  res.writeHead(status, { ...head, 'content-length': size });
  return res.end(req.method === 'HEAD' ? undefined : data);
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://local');
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { return note(res, 400, 'This address cannot be read.'); }
  for (const rule of redirects) {
    const match = rule.regex.exec(path);
    if (!match) continue;
    const to = fill(rule.destination, rule.names, match);
    res.writeHead(rule.permanent ? 308 : 307, { location: to + (to.includes('?') ? '' : url.search), 'cache-control': 'no-store' });
    return res.end();
  }
  if (/^\/(api|go)\//.test(path)) {
    res.writeHead(503, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    return res.end('{"ok":false,"error":"Local preview: nothing is sent."}');
  }
  const file = fileFor(path);
  if (file) return send(req, res, path, file);
  for (const rule of rewrites) {
    const match = rule.regex.exec(path);
    if (!match) continue;
    if (rule.destination.includes('je-ecosystem-landing-preview')) {
      const up = request({ host: academy.hostname, port: academy.port, method: req.method, path: url.pathname + url.search, headers: { ...req.headers, host: academy.host } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
      up.on('error', () => note(res, 502, 'The local academy server is not running.'));
      return req.pipe(up);
    }
    if (rule.destination.startsWith('http')) return note(res, 200, 'This opens the live AI Speaking app, which is not part of this preview.');
    const local = fileFor(fill(rule.destination, rule.names, match).split('?')[0]);
    if (local) return send(req, res, path, local);
  }
  const missing = fileFor('/404');
  return missing ? send(req, res, path, missing, 404) : note(res, 404, 'Page not found.');
}).listen(port, '127.0.0.1', () => console.log(`Living Story Atlas preview: http://127.0.0.1:${port}/`));
