import { Check, Minus } from 'lucide-react';
import type { Locale } from '../i18n/locales';
import { glue } from '../i18n/glue';
import { AssetLinks } from './AssetNextStep';
import { ClosingBand } from './ClosingBand';
import { OtherLanguageLink } from './catalogue/OtherLanguageLink';
import { STORY_CLUB_FREE_STORIES, storyClubContent } from '../i18n/content/storyClub';
import { recordClientEvent } from '../lib/tracker';
import { ToolHero } from './IeltsToolsPage';
import { ProductVideo } from './ProductVideo';
import { STORY_CLUB_FIRST_SESSION, STORY_CLUB_OFFER_TIERS } from '../config/storyClubOffer';
import { privateLessonHref } from '../config/privateLessons';
import { StoryClubLiveLine } from './StoryClubLiveLine';
import { STORY_CLUB_VIDEOS, VIDEO_COPY } from '../i18n/content/productVideos';
import { useFirstTouch, withFirstTouch, type FirstTouch } from '../lib/utmFirstTouch';
import { storyClubTryItContent, STORY_CLUB_WAITING_HREF } from '../i18n/content/storyClubTryIt';
import { PHONICS_SHOWN } from '../config/phonicsHold';
import { StoryClubRefund, StoryClubTryIt } from './StoryClubSummary';

export const STORY_CLUB_PATH = '/story-club';
const STORY_CLUB_VI_PATH = '/vi/story-club';

const STORY_CLUB_ZALO_HREF = '/go/zalo?utm_source=story-club&utm_content=talk-to-jay';

/** While no date and no dated price is set, the page says so once near the top and once at the button. As soon as
    storyClubOffer.ts has one, the session facts and the price card state it by themselves. */
const HAS_DATE = Boolean(STORY_CLUB_FIRST_SESSION);
const HAS_LIVE_LINE = HAS_DATE || STORY_CLUB_OFFER_TIERS.length > 0;

const cardClass = 'ielts-tool-card rounded-2xl bg-white p-6 shadow-sm';

/** How a title or a fact line is drawn: no Vietnamese word is cut in two, and no line on a phone starts with the sign "·". */
const drawn = (text: string) => glue(text).replaceAll(' · ', '\u00a0· ');

/** "Levels 3–5?" stays whole at the end of a line. */
function KeepLevels({ text }: { text: string }) {
  const [before, levels, after] = text.split(/((?:Levels?|Cấp[ \u00a0]độ) \d–\d\??)/);
  return levels ? <>{before}<span className="whitespace-nowrap">{levels}</span>{after}</> : text;
}

/** The one action of this page: join the waiting list on Zalo. */
function WaitingListButton({ label, className, touch }: { label: string; className: string; touch: FirstTouch | null }) {
  return (
    <a
      className={className}
      href={withFirstTouch(STORY_CLUB_WAITING_HREF, touch)}
      target="_blank"
      rel="noopener noreferrer nofollow"
      data-cta="story-club-zalo"
      onClick={() => recordClientEvent({ event: 'checkout_start', product_id: 'story-club' })}
    >
      {label}
    </a>
  );
}

export function StoryClubPage({ locale }: { locale: Locale }) {
  const c = storyClubContent[locale];
  // The family private lesson page (ADR-20261223-FAMILY-SITE), not the adult lesson checkout.
  const oneToOne = privateLessonHref(locale);
  // First-touch utm_* (funnel audit fix 2): the reserve and Zalo links carry the visit's campaign after hydration.
  const touch = useFirstTouch();
  const tryIt = storyClubTryItContent[locale];
  const films = VIDEO_COPY[locale];

  return (
    <main id="main-content" tabIndex={-1} className="insights-page ielts-tools-page story-club-page min-h-screen" lang={locale}>
      <ToolHero locale={locale} title={drawn(c.title)} lead={c.lead} eyebrow={drawn(c.eyebrow)} art="story-club-online">
        {/* No payment link anywhere on this page until dates are set (STORY_CLUB_ENROLMENT_OPEN, storyClubOffer.ts). */}
        <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-1">
          <WaitingListButton label={c.join.registerCta} className="insights-button-primary w-full" touch={touch} />
          <a className="insights-hero-link" href="#paid-round">{c.price.heading}</a>
        </div>
        <p className="mt-3 text-sm" data-story-club-schedule>{drawn(tryIt.heroLine)}</p>
      </ToolHero>

      {/* The club first, then the price, then the small print (AR-12, 28 Dec 2026). */}
      <div className="ielts-tool-content mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:space-y-20 lg:py-20">
        <section aria-labelledby="story-week" className="grid gap-x-16 gap-y-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h2 id="story-week" className="text-3xl font-bold">{drawn(c.week.heading)}</h2>
            <ol className="atlas-path mt-7">
              {c.week.steps.map((step) => (
                <li key={step.title}>
                  <h3 className="text-lg font-bold">{drawn(step.title)}</h3>
                  <p className="mt-1.5 max-w-[60ch]">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className={`${cardClass} self-start`} data-story-club-try-it-card>
            <StoryClubTryIt locale={locale} id="story-try-it" narrow showDate={HAS_DATE} />
          </div>
        </section>

        <section aria-labelledby="story-videos" data-story-videos>
          <h2 id="story-videos" className="text-3xl font-bold">{drawn(films.storyClubHeading)}</h2>
          <p className="mt-2 text-sm">{films.muted}</p>
          <div className="story-films mt-2 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {STORY_CLUB_VIDEOS.map((slug) => <ProductVideo key={slug} slug={slug} locale={locale} mutedLine={false} />)}
          </div>
        </section>

        {/* One card, two halves: what it costs and what that includes. */}
        <div className="ielts-tool-card grid rounded-2xl bg-white shadow-sm lg:grid-cols-2">
          <section aria-labelledby="story-paid-round" className="story-price scroll-mt-24 p-6 sm:p-8 lg:p-10" id="paid-round">
            <h2 id="story-paid-round" className="text-2xl font-bold">{drawn(c.price.heading)}</h2>
            <p className="mt-3 text-3xl font-bold sm:text-4xl">{c.price.amount}</p>
            <p className="mt-1 text-lg font-semibold">{c.price.unit}</p>
            <p className="mt-4 font-semibold">{c.price.seats}</p>
            <p className="mt-1" data-story-club-schedule>{drawn(c.price.schedule)}</p>
            {HAS_LIVE_LINE && <p className="mt-1"><StoryClubLiveLine locale={locale} kind="both" /></p>}
            <div className="story-cta mt-5">
              <WaitingListButton label={c.join.registerCta} className="insights-button-primary" touch={touch} />
            </div>
            {!HAS_DATE && <p className="mt-3 text-sm">{c.price.note}</p>}
            <p className="mt-1">
              <a className="inline-flex min-h-11 items-center font-semibold" href={STORY_CLUB_FREE_STORIES[locale]} data-link="story-club-free-stories">{drawn(c.price.tryFree)}</a>
            </p>
          </section>
          <section aria-labelledby="story-parents" className="border-t border-sb-border p-6 sm:p-8 lg:border-s lg:border-t-0 lg:p-10">
            <h2 id="story-parents" className="text-2xl font-bold">{drawn(c.parents.heading)}</h2>
            <ul className="mt-5 space-y-4">
              {c.parents.items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check aria-hidden="true" className="story-check mt-1 h-5 w-5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="story-fit">
          <h2 id="story-fit" className="text-3xl font-bold">{drawn(c.forWho.heading)}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <div className={`${cardClass} flex flex-col`}>
              <h3 className="text-lg font-bold">{drawn(c.forWho.yesLabel)}</h3>
              <ul className="mt-3 space-y-2">
                {c.forWho.yes.map((item) => (
                  <li key={item} className="flex items-start gap-3"><Check aria-hidden="true" className="story-check mt-1 h-5 w-5 shrink-0" /><span>{item}</span></li>
                ))}
              </ul>
              {/* Phonics (15 Nov 2026): the step before Story Club for a child who is not reading yet; utm before the anchor. */}
              {PHONICS_SHOWN ? <p className="mt-auto pt-3"><a className="inline-flex min-h-11 items-center font-semibold" href={`${locale === 'vi' ? '/vi' : ''}/products?utm_source=storyclub#phonics-b1`} data-link="storyclub-phonics">{c.forWho.phonics}</a></p> : null}
            </div>
            <div className={`${cardClass} flex flex-col`}>
              <h3 className="text-lg font-bold">{drawn(c.forWho.noLabel)}</h3>
              <ul className="mt-3 space-y-2">
                {c.forWho.no.map((item) => (
                  <li key={item} className="flex items-start gap-3"><Minus aria-hidden="true" className="story-minus mt-1 h-5 w-5 shrink-0" /><span>{item}</span></li>
                ))}
              </ul>
              <p className="mt-auto pt-3"><a className="inline-flex min-h-11 items-center font-semibold" href={oneToOne}>{c.forWho.link}</a></p>
            </div>
            <section aria-labelledby="story-older" id="older" className={`${cardClass} flex flex-col md:max-lg:col-span-2`}>
              <h3 id="story-older" className="text-lg font-bold"><KeepLevels text={drawn(c.older.heading)} /></h3>
              <p className="mt-3">{c.older.body}</p>
              <p className="mt-auto flex flex-wrap gap-x-6 pt-3">
                <a className="inline-flex min-h-11 items-center font-semibold" href={oneToOne}>{c.older.oneToOne}</a>
                <a
                  className="inline-flex min-h-11 items-center font-semibold"
                  href={withFirstTouch(STORY_CLUB_ZALO_HREF, touch)}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  data-cta="story-club-zalo-older"
                  onClick={() => recordClientEvent({ event: 'checkout_start', product_id: 'story-club' })}
                >
                  {c.older.ask}
                </a>
              </p>
            </section>
          </div>
        </section>

        <section aria-labelledby="story-join">
          <h2 id="story-join" className="text-3xl font-bold">{drawn(c.join.heading)}</h2>
          <ol className="atlas-path atlas-path-across mt-7">
            {c.join.steps.map((step) => (
              <li key={step.title}>
                <h3 className="text-lg font-bold">{drawn(step.title)}</h3>
                <p className="mt-1.5">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className={`${cardClass} self-start lg:sticky lg:top-28 lg:order-last`}>
            <StoryClubRefund locale={locale} id="story-refund" />
          </div>
          <section aria-labelledby="story-faq">
            <h2 id="story-faq" className="text-3xl font-bold">{drawn(c.faq.heading)}</h2>
            <div className="atlas-questions mt-5">
              {c.faq.items.map((item) => (
                <details key={item.q}>
                  <summary>{drawn(item.q)}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>

      <ClosingBand
        art="family-read-together"
        title={drawn(c.closing.heading)}
        body={c.closing.body}
        action={<WaitingListButton label={c.closing.cta} className="atlas-button" touch={touch} />}
        links={<>
          <AssetLinks pathname={locale === 'vi' ? STORY_CLUB_VI_PATH : STORY_CLUB_PATH} />
          <OtherLanguageLink path={STORY_CLUB_PATH} locale={locale} className="atlas-closing-link" />
        </>}
        note={c.join.ctaNote}
      />
    </main>
  );
}
