import type { ReactNode } from 'react';
import { FAQ, PROGRESS, TERMS, TRACKS, WHO } from '../i18n/content/businessGuide';

type Lang = 'en' | 'vi';

export function BusinessTracks({ l }: { l: Lang }): ReactNode {
  return (
    <>
      <section id="be-who"><h2>{WHO.title[l]}</h2><ul className="be-list">{WHO.items.map((item) => <li key={item.lead.en}><strong>{item.lead[l]}</strong> {item.rest[l]}</li>)}</ul></section>
      <section id="be-tracks" className="be-plan"><h2>{TRACKS.title[l]}</h2><div>{TRACKS.items.map((item) => <article key={item.name.en}><h3>{item.name[l]}</h3><p>{item.covers[l]}</p><p><strong>{TRACKS.practise[l]}:</strong> {item.practise[l]}</p></article>)}</div><p>{TRACKS.close[l]}</p><p>{TRACKS.level[l]}</p></section>
    </>
  );
}

export function BusinessDetails({ l }: { l: Lang }): ReactNode {
  return (
    <>
      <section id="be-progress"><h2>{PROGRESS.title[l]}</h2><ul className="be-list">{PROGRESS.items.map((item) => <li key={item.en}>{item[l]}</li>)}</ul></section>
      <section id="be-terms"><h2>{TERMS.title[l]}</h2><ul className="be-list">{TERMS.items.map((item) => <li key={item.en}>{item[l]}</li>)}</ul></section>
      <section id="be-faq"><h2>{FAQ.title[l]}</h2>{FAQ.items.map((item) => <details key={item.q.en}><summary>{item.q[l]}</summary><p>{item.a[l]}</p></details>)}</section>
    </>
  );
}
