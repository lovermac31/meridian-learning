import { ArrowRight, ArrowUpRight, Gift, Mail, ShieldCheck } from "lucide-react";
import { AtlasArt, type AtlasArtName } from "@/components/AtlasArt";
import { ClosingBand } from "@/components/ClosingBand";
import { ThinkingCycleMap } from "@/components/ThinkingCycleMap";
import { levelHref } from "@/lib/academy/levelBooks";
import links from "@/lib/assetLinks.json";
import { REWARD, ROUTE as FAMILY_REWARDS_ROUTE } from "@/lib/familyRewards/terms";
import { AskGuideButton } from "./AskGuideButton";
import { DotLine } from "./DotLine";

// Student Academy (human-centered overhaul, revised spec §3 Page B).
// Plain-language copy for parents. Every image is a storybook illustration
// and is labelled as one; the Maya lesson is an illustrative teaching
// example (labelled), never presented as real student work. Under-18 sessions
// are never recorded, so the Growth Portfolio is written evidence only.
// White text only on forest or deep amber; gold is decorative.
// One amber button in the opening and one in the closing (design review, 28 Dec 2026):
// the levels have outline buttons, and every other way on is a quiet text link.

const PATHNAME = "/student-academy";
const REX = "/images/overhaul/w/professor-rex-portrait";
const STORY_QUEST = "https://story-quest.jurassiclearning.com/#home";
const EMAIL = "mailto:info@jurassiclearning.com?subject=Reading%20%26%20Thinking%20Placement%20Consultation";
const ZALO = "https://zalo.me/84396085076";
// Products and prices hub on the main site (P-1, Jay 27 Oct 2026): one quiet link, nothing else added.
const PRODUCTS = "/products?utm_source=academy";

const PRIMARY = "atlas-button";
const SECONDARY = "atlas-button-outline";
const H2 = "text-3xl text-sb-forest";
const INLINE_LINK = "font-semibold text-sb-forest underline decoration-1 underline-offset-4 hover:text-sb-amber-deep hover:decoration-2";

const FACTS = ["Reading & Story Adventures", "Ages 6–14", "Levels 1–5", "Hanoi & live online"];

const STEPS = [
  { title: "Start calm & curious.", body: "A relaxed warm-up and pre-taught story words (Word Fossils), so even shy learners feel safe to share." },
  { title: "Explore a real book together.", body: "Guided by Professor Rex across four illustrated story worlds, students notice character choices, dilemmas and themes." },
  // The routine's own names (Analyze, Evaluate, Justify, Reflect) stand beside this list, in the ThinkingCycleMap.
  { title: "Look closely, weigh the choices, prove it, connect it.", body: "Our 4-step thinking routine turns a quick opinion into a reason backed by the text." },
  { title: "Add to your child’s Growth Portfolio.", body: "Written Word Fossil vocabulary logs, before-and-after paragraph revisions and written teacher observation notes, shared in a plain-language parent update." },
];

const COACHED = [
  { tag: "1. Point", text: "“I think Maya made the right choice...”" },
  { tag: "2. Proof", text: "“...because she fires her last dry flare to warn the lost fishing crew about the reef...”" },
  { tag: "3. Explain", text: "“...which shows she values saving several lives right now over keeping a backup for herself.”" },
];

// The level names are the same everywhere (src/lib/academy/levelBooks.ts and the main site's level pages).
const LEVELS: { n: number; level: string; world: string; cefr: string; image: AtlasArtName; body: string }[] = [
  { n: 1, level: "Level 1 · Foundation", world: "Mistwood Harbor", cefr: "Pre-A1 / A1", image: "world-mistwood", body: "Picture-rich stories, speaking in full sentences without fear, and linking an opinion to a story detail with a “Because Bridge.”" },
  { n: 2, level: "Level 2 · Development", world: "Whispering Woods", cefr: "A1 / A2", image: "world-whispering", body: "Explaining why characters make tough choices, Word Fossil notebooks, and clear 3–4 sentence story responses." },
  { n: 3, level: "Level 3 · Expansion", world: "The Grand Archive", cefr: "A2 / B1", image: "world-archive", body: "Leading small-group discussions, comparing two viewpoints, and analytical paragraphs backed by quotes." },
  { n: 4, level: "Level 4 · Mastery", world: "Cloudpeak Observatory", cefr: "B1 / B2", image: "world-cloudpeak", body: "Multi-paragraph essays with clear principles, academic vocabulary and seminar-style debate." },
  { n: 5, level: "Level 5 · Advanced", world: "University & Exam Bridge", cefr: "B2 / C1", image: "teen-explorer", body: "Handling counter-arguments and carrying reasoning into IELTS, IB, IGCSE and Cambridge essays and interviews." },
];

const WORLD_SIZES = "(min-width: 1280px) 232px, (min-width: 1024px) calc(20vw - 26px), (min-width: 640px) calc(50vw - 34px), calc(100vw - 42px)";

/** The page's asset-links card (src/lib/assetLinks.json) as one quiet row of links under the levels. The aside and its two
 * hrefs, in order, are what scripts/check-seo-asset-links.mjs verifies on the built page. */
function QuietRow() {
  const card = links.find((entry) => entry.path === PATHNAME);
  if (!card) return null;
  return (
    <aside data-seo-asset-links={PATHNAME} lang={card.locale} aria-label={card.heading} className="mt-8 flex flex-wrap gap-x-8 border-t border-sb-border pt-3">
      {card.links.map((link) => (
        <a key={link.href} href={link.href} className="atlas-closing-link">{link.text}</a>
      ))}
    </aside>
  );
}

export function StudentAcademyOverhaul({ familyRewards = false }: { familyRewards?: boolean }) {
  return (
    <div className="bg-sb-cream text-sb-ink">
      {/* Hero */}
      <section className="px-5 pb-12 pt-10 sm:px-6 lg:pb-16">
        {/* The words get a little more than half, so the title keeps to four lines on a wide screen. */}
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="atlas-eyebrow text-balance">
              {/* Each fact stays in one piece, so a line never ends in the middle of "6–14". */}
              <span className="min-w-0 overflow-x-clip"><DotLine parts={FACTS.map((fact) => <span key={fact} className="whitespace-nowrap">{fact}</span>)} /></span>
            </p>
            <h1 className="mt-4 text-sb-forest">
              Great stories turn quiet readers into confident thinkers, speakers, and writers.
            </h1>
            <p className="mt-4 max-w-xl leading-relaxed text-sb-slate sm:text-lg">
              Most English classes stop at vocabulary lists and fill-in-the-blank worksheets. Here, your child reads
              real storybooks, talks through big questions with peers, and builds a written Growth Portfolio you can
              read every month.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#diagnostic" className={PRIMARY}>
                Request a Reading Placement Consultation <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
              </a>
              <a href={STORY_QUEST} target="_blank" rel="noopener" className={SECONDARY}>
                Play the Free Story Quest (ages 6–12) <ArrowUpRight aria-hidden="true" className="h-4 w-4 flex-none" />
              </a>
            </div>
            <p className="mt-5 flex items-start gap-2 text-sm font-semibold text-sb-forest">
              <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none" />
              Sessions with learners under 18 are never recorded.
            </p>
          </div>
          <figure className="relative">
            <AtlasArt
              name="rex-expedition"
              alt="Professor Rex, a green dinosaur in an explorer hat, points at a fossil while three children look closely, draw it and wonder"
              sizes="(min-width: 1280px) 580px, (min-width: 1024px) calc(50vw - 60px), (min-width: 640px) calc(100vw - 48px), calc(100vw - 40px)"
              className="aspect-[3/2] w-full rounded-[24px] border border-sb-border object-cover object-[30%_50%] lg:aspect-[4/3]"
              eager
            />
            <figcaption className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-sb-forest">Illustration</figcaption>
          </figure>
        </div>
      </section>

      {/* How every lesson works + thinking map */}
      <section className="border-y border-sb-border bg-white px-5 py-14 sm:px-6 lg:py-20" aria-labelledby="lesson-heading">
        <div className="mx-auto max-w-7xl">
          <h2 id="lesson-heading" className={H2}>How every lesson works, for confident and shy learners</h2>
          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <ol className="space-y-6">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-sb-forest font-heading font-semibold text-sb-card">{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="pt-1 text-xl text-sb-forest">{step.title}</h3>
                    <p className="mt-1.5 text-pretty leading-relaxed text-sb-slate">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ThinkingCycleMap locale="en" />
          </div>
        </div>
      </section>

      {/* Illustrative teaching example */}
      <section className="px-5 py-14 sm:px-6 lg:py-20" aria-labelledby="example-heading">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16">
          <div>
            <p className="atlas-eyebrow">Illustrative Teaching Example</p>
            <h2 id="example-heading" className={`${H2} mt-3`}>From a one-line opinion to a supported explanation</h2>
            <blockquote className="mt-5 border-l-2 border-sb-amber pl-5 text-pretty italic leading-relaxed text-sb-slate">
              “As the storm rose, Maya looked at her last dry flare. She could save it to signal the rescue boat for
              herself, or fire it now so the lost fishing crew could see the reef.”
            </blockquote>
          </div>
          {/* Before on parchment, after on the card: the short answer and the full one look as different as they are. */}
          <div className="atlas-card grid overflow-hidden md:grid-cols-[2fr_3fr]">
            <div className="bg-sb-cream p-5 sm:p-6">
              <h3 className="text-xl text-sb-forest">Typical uncoached answer</h3>
              <p className="mt-3 text-pretty italic leading-relaxed text-sb-slate">“Yes, I think Maya made a good choice because she is very brave and kind to other people.”</p>
            </div>
            <div className="border-t border-sb-border p-5 sm:p-6 md:border-l md:border-t-0">
              <h3 className="text-xl text-sb-forest">Coached: <span className="whitespace-nowrap">Point + Proof + Explain</span></h3>
              <ul className="mt-3 space-y-3">
                {COACHED.map((part) => (
                  <li key={part.tag}>
                    <p className="text-sm font-semibold text-sb-amber-deep">{part.tag}</p>
                    <p className="mt-0.5 text-pretty italic leading-relaxed text-sb-ink">{part.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Five-level pathway */}
      <section className="border-y border-sb-border bg-white px-5 py-14 sm:px-6 lg:py-20" aria-labelledby="levels-heading">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-4">
            {/* The home page's round portrait: the whole site shows one Professor Rex. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${REX}-160.webp`} srcSet={`${REX}-160.webp 160w, ${REX}-320.webp 320w`} sizes="72px" alt="Professor Rex, the storybook dinosaur guide of Jurassic Learning Story Quest (illustration)" width={160} height={160} loading="lazy" decoding="async" className="h-[4.5rem] w-[4.5rem] flex-none rounded-full border-4 border-white bg-sb-cream object-cover ring-1 ring-sb-amber" />
            <h2 id="levels-heading" className={`${H2} scroll-mt-24`}>The 5-level pathway, placed by readiness, not just age</h2>
          </div>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-y-0">
            {LEVELS.map((lv) => (
              // On a wide screen the five cards share their rows, so names, texts and buttons stand in line. On a tablet
              // (two columns) the fifth card takes the whole last row, with its picture beside the words.
              <li key={lv.level} className="flex flex-col overflow-hidden rounded-[18px] border border-sb-border bg-sb-cream sm:max-lg:last:col-span-2 sm:max-lg:last:grid sm:max-lg:last:grid-cols-2 lg:row-span-5 lg:grid lg:grid-rows-subgrid">
                <AtlasArt name={lv.image} sizes={WORLD_SIZES} alt={lv.n === 5 ? "Storybook illustration of a teenager writing notes beside an open illustrated book" : `Storybook illustration of ${lv.world} with Professor Rex`} className={`aspect-[3/2] w-full object-cover ${lv.n === 5 ? "sm:max-lg:h-full" : ""}`} />
                <div className="flex flex-1 flex-col p-5 lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:p-4 xl:p-5">
                  <p className="flex flex-wrap justify-between gap-x-4 text-sm font-semibold text-sb-amber-deep lg:block">
                    <span className="overflow-x-clip lg:block"><DotLine parts={lv.level.split(" · ")} /></span>{" "}
                    <span className="text-sb-slate lg:block">{lv.cefr}</span>
                  </p>
                  <h3 className="mt-2 text-xl text-sb-forest">{lv.world}</h3>
                  <p className="mb-5 mt-2 text-pretty leading-relaxed text-sb-slate lg:text-sm xl:text-base">{lv.body}</p>
                  <a href={levelHref(lv.n)} className={`${SECONDARY} mt-auto lg:self-end lg:max-xl:gap-1.5 lg:max-xl:px-2`}>
                    Open Level {lv.n} <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <QuietRow />
        </div>
      </section>

      {/* Family Rewards: deliberately compact (the page has a 575-word
          ceiling in scripts/verify-overhaul.mjs). All terms live on the
          referrals page. Rendered only while the release gate is open. */}
      {familyRewards ? (
        <section className="px-5 py-10 sm:px-6 lg:py-14" aria-labelledby="family-rewards-heading">
          <div className="atlas-card mx-auto flex w-full max-w-7xl flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <Gift aria-hidden="true" className="mt-1 h-5 w-5 flex-none text-sb-amber-deep" />
              <div>
                <h2 id="family-rewards-heading" className="text-xl text-sb-forest">Family Rewards</h2>
                <p className="mt-1 text-sb-slate">Introduce a new family; earn {REWARD} tuition credit.</p>
              </div>
            </div>
            <a href={FAMILY_REWARDS_ROUTE} className={`${SECONDARY} flex-none`}>
              How it works <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
            </a>
          </div>
        </section>
      ) : null}

      {/* Placement consultation: the page's closing. The hero button and the stories pages lead here. */}
      <div id="diagnostic" className="scroll-mt-24">
        <ClosingBand
          art="family-read-together"
          title={<>Start with a <span className="whitespace-nowrap">friendly 45-minute</span> <span className="whitespace-nowrap">Reading &amp; Thinking</span> Placement Consultation</>}
          body={
            <>
              <span className="mb-2 block font-semibold text-sb-forest">No test stress. No pass or fail. Just a clear picture of how your child reads, speaks, and thinks.</span>
              We review a short reading and writing sample with your child, then send a written placement note with their
              recommended Level (1–5) and class options for your time zone.
            </>
          }
          action={
            <a href={EMAIL} className={PRIMARY}>
              <Mail aria-hidden="true" className="h-4 w-4 flex-none" /> Request by email
            </a>
          }
          links={
            <>
              <a href={ZALO} target="_blank" rel="noopener" className="atlas-closing-link">Message on Zalo (+84 396 085 076)</a>
              <a href={STORY_QUEST} target="_blank" rel="noopener" className="atlas-closing-link">Play the free 10-minute Story Quest</a>
              <a href={PRODUCTS} className="atlas-closing-link" data-link="academy-products">See all products and prices</a>
              <AskGuideButton />
            </>
          }
          note={
            <>
              Confident reader, but quiet out loud?{" "}
              <a href="https://jurassicielts.com/young-learners-speaking/" className={INLINE_LINK}>See Speaking Confidence &amp; Teen IELTS</a>.
            </>
          }
        />
      </div>
    </div>
  );
}
