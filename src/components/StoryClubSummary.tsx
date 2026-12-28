import type { ReactNode } from 'react';
import type { Locale } from '../i18n/locales';
import { storyClubTryItContent } from '../i18n/content/storyClubTryIt';
import { StoryClubLiveLine } from './StoryClubLiveLine';

type Heading = 'h2' | 'h3';

/** A short list of labelled facts (what, when, who, rules). Plain text, readable without JavaScript. `narrow` fits a side card. */
function Facts({ facts, locale, narrow = false }: { facts: ReadonlyArray<{ label: string; value: string; live?: 'offer' | 'schedule'; suffix?: string }>; locale: Locale; narrow?: boolean }) {
  return (
    <dl className={narrow ? 'mt-4 divide-y divide-sb-border border-t border-sb-border' : 'mt-3 space-y-2'}>
      {facts.map((fact) => (
        <div key={fact.label} className={narrow ? 'py-3 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-3' : 'sm:grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-3'}>
          <dt className="font-bold">{fact.label}</dt>
          <dd>{fact.live ? <><StoryClubLiveLine locale={locale} kind={fact.live} />{fact.suffix}</> : fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The facts of one session. `children` carries the registration action (a Zalo link); `showDate` is off where the page already says that no date is set. */
export function StoryClubTryIt({ locale, as: H = 'h2', id, narrow, showDate = true, children }: { locale: Locale; as?: Heading; id: string; narrow?: boolean; showDate?: boolean; children?: ReactNode }) {
  const c = storyClubTryItContent[locale].tryIt;
  return (
    <section aria-labelledby={id} data-story-club-try-it>
      <H id={id} className={H === 'h2' ? 'text-2xl font-bold' : 'text-xl font-bold'}>{c.heading}</H>
      <Facts facts={showDate ? c.facts : c.facts.filter((fact) => fact.live !== 'schedule')} locale={locale} narrow={narrow} />
      {children}
    </section>
  );
}

/** The paid 4-week round, stated plainly with the price and the cap. */
export function StoryClubPaidRound({ locale, as: H = 'h2', id }: { locale: Locale; as?: Heading; id: string }) {
  const c = storyClubTryItContent[locale].paid;
  return (
    <section aria-labelledby={id} data-story-club-paid-round>
      <H id={id} className={H === 'h2' ? 'text-2xl font-bold' : 'text-xl font-bold'}>{c.heading}</H>
      <Facts facts={c.facts} locale={locale} />
    </section>
  );
}

/** The refund rule and the make-up rule, in the same words wherever they appear. */
export function StoryClubRefund({ locale, as: H = 'h2', id }: { locale: Locale; as?: Heading; id: string }) {
  const c = storyClubTryItContent[locale].refund;
  return (
    <section aria-labelledby={id} data-story-club-refund>
      <H id={id} className={H === 'h2' ? 'text-2xl font-bold' : 'text-xl font-bold'}>{c.heading}</H>
      <ul className="mt-3 list-disc space-y-2 ps-6">
        {c.points.map((point) => <li key={point}>{point}</li>)}
      </ul>
    </section>
  );
}
