// Give each public film one canonical watch page, even when several products embed it.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { PRODUCT_VIDEOS, VIDEO_LANG_LABELS } from '../src/i18n/content/productVideos.ts';
import { VIDEO_UPLOAD_DATE, isoDuration } from '../src/lib/videoSeo.ts';
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export async function writeWatchPage(root, video) {
  const {slug, name, description, contentUrl, thumbnailUrl, seconds, pageUrl} = video;
  const source = new URL(pageUrl);
  const route = '/watch/' + slug;
  const url = source.origin + route;
  const {langs} = PRODUCT_VIDEOS[slug];
  const transcript = (await readFile(root+'/videos/'+slug+'/en.vtt','utf8')).split(/\r?\n\r?\n/).filter(s=>s.includes('-->')).map(s=>s.split(/\r?\n/).slice(1).join(' ')).join(' ').trim();
  if (!transcript || !seconds) throw Error('Incomplete film '+slug);
  const schema = {'@context':'https://schema.org','@type':'VideoObject',name,description,thumbnailUrl,contentUrl,url,uploadDate:VIDEO_UPLOAD_DATE,duration:isoDuration(seconds),inLanguage:'en',subtitleLanguage:langs,transcript};
  const tracks = langs.map(l=>`<track kind="subtitles" srclang="${l}" label="${VIDEO_LANG_LABELS[l]}" src="/videos/${slug}/${l}.vtt"${l==='en'?' default':''}>`).join('');
  const question = /teacher|curriculum|centre|pilot|assessment/.test(slug)
    ? 'Choose one lesson your team already teaches. Which task in the film would fit that lesson? Decide what a teacher would collect from a learner and how two colleagues could compare the work using the same criteria.'
    : /story-club|^je-/.test(slug)
    ? 'Pick a story your child knows well. Ask what a character might do next and which detail gave them that idea. Take turns offering a different ending. Which ending fits the clues you found together?'
    : slug === 'one-to-one'
    ? 'Think of a recent question your child could answer but found difficult to explain. What would you like a teacher to ask next? Write down an example of the kind of explanation you would like to hear after a lesson.'
    : /parent|student/.test(slug)
    ? 'Choose a page from a story you have at home. Which activity from the film could you try with that page? Give the learner time to answer, then ask them to point to one detail that supports their idea.'
    : 'Choose one activity from the film and imagine using it with a story you know. What would you ask a learner to notice first? Think of a follow-up question that invites them to explain their answer in their own words.';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(name)} | Watch | Jurassic Learning</title>
<link rel="canonical" href="${url}">
<meta name="description" content="${escape(description.startsWith(name) ? description : 'Watch '+name+'. '+description)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-video-preview:-1">
<meta property="og:type" content="video.other"><meta property="og:title" content="${escape(name)}"><meta property="og:image" content="${thumbnailUrl}"><meta property="og:url" content="${url}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<style>*{box-sizing:border-box}body{margin:0;background:#f9f5e9;color:#14243a;font:1.05rem/1.55 system-ui}
header{background:#123c30;color:#ffe4a6}nav,main{width:min(94%,60rem);margin:auto}nav{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.6rem;padding:.85rem 0}a{color:inherit;text-underline-offset:.25em;font-weight:650}
h1{font:700 clamp(1.45rem,4vw,2.4rem)/1.15 Georgia;color:#163e30;margin:1.1rem 0}
video{display:block;width:100%;aspect-ratio:16/9;max-height:65svh;background:#10271f;border-radius:14px}section{max-width:70ch;margin:1rem auto 4rem}summary{cursor:pointer;font-weight:bold;padding:1rem 0}details{border-top:1px solid #beaf92;margin-top:1.5rem}.more{display:inline-block;background:#174636;color:white;border-radius:24px;padding:.65rem 1rem}</style></head>
<body><header><nav><a href="/">Jurassic Learning</a><a href="/site-map">Site map</a></nav></header><main>
<h1>${escape(name)}</h1>
<video controls playsinline preload="metadata" aria-label="${escape(name)}" poster="${thumbnailUrl}" src="${contentUrl}">${tracks}<a href="${contentUrl}">Watch the video</a></video>
<section><p>${escape(description)}</p><a class="more" href="${escape(source.pathname)}">${source.pathname==='/story-club'?'Explore Story Club':'View details and pricing'}</a>
<h2>After watching</h2><p>${question}</p>
<p>To review a detail, open the transcript below or replay the section with subtitles. Use the video player’s captions menu to choose a language.</p>
<details><summary>English transcript</summary><p>${escape(transcript)}</p></details></section></main></body></html>`;
  await mkdir(root+route,{recursive:true});
  await writeFile(root+route+'/index.html',html);
  return url;
}
