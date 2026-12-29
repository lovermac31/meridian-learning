"use client";

import { Fragment, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, MessageCircle } from "lucide-react";
import { AtlasArt } from "@/components/AtlasArt";
import { ClosingBand } from "@/components/ClosingBand";
import links from "@/lib/assetLinks.json";
import { BASELINE_ASSESSOR } from "@/lib/teacherFacts";
import { DotLine, LINK_LINE } from "./DotLine";
import { LibraryRow } from "./LibraryRow";
import {
  LEVEL_BOOKS,
  LIBRARY_TOTAL,
  allWorkbooksHref,
  baselineHref,
  bookHref,
  continueHref,
  STORY_HUB_ZALO,
  samplePackHref,
  storyClubHref,
  teacherPackHref,
  COVER_SIZES,
  coverSrc,
  coverSrcSet,
  levelAnchor,
  libraryHref,
  PHONICS_SHOWN,
  phonicsHref,
  placementHref,
  workbooksHref,
  type AcademyLevel,
  type Book,
  type Locale,
} from "@/lib/academy/levelBooks";

// Story collections for the five Student Academy levels, in English (/student-academy/stories) and Vietnamese
// (/vi/student-academy/stories). The stories are the loudest thing on the page (design review, 28 Dec 2026, AR-11): two
// wide covers for each level, then one quiet row of text links. "Continue with Mr. Jay" stands once, in the closing, and
// the Story Club box stands below Level 1, so the first cover is on the first screen of a phone (BK-10).
// Every word, price and age band comes from the repo or the live site. All links come from src/lib/academy/levelBooks.ts
// and src/lib/assetLinks.json. Book titles stay in English. The Vietnamese copy is machine-drafted and needs a native read.
//
// A client component only for the level filter (useState); it renders "All" on the server, so SSR and hydration match.

const FOCUS = "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2";
const LINE = "underline decoration-1 underline-offset-[5px] hover:text-sb-amber-deep hover:decoration-2";
const TEXT_LINK = `inline-flex min-h-11 items-center gap-1.5 font-semibold text-sb-forest ${LINE} ${FOCUS}`;
// The quiet row: a short list with thin lines on a phone, one line of small links from 768 px up.
const ROW_LINK = `flex min-h-12 items-center justify-between gap-3 text-pretty py-2 font-semibold text-sb-forest hover:text-sb-amber-deep md:min-h-11 md:justify-start md:gap-1.5 md:py-0 md:text-sm md:underline md:decoration-1 md:underline-offset-[5px] md:hover:decoration-2 ${FOCUS}`;

const COPY = {
  en: {
    back: "Back to the 5-level pathway",
    title: "Level stories",
    intro: `Read, listen and do the activities in your browser. Each level starts with two stories, and all ${LIBRARY_TOTAL} stories in the library are free. Reading progress is saved on your device only.`,
    library: "Open the story library",
    filterLabel: "Show one level",
    all: "All levels",
    level: "Level",
    ages: (a: string) => `Ages ${a}`,
    inPreparation: "Stories in preparation · ask Mr. Jay",
    story: "Story",
    startReading: "Start reading",
    openingSoon: "Opening soon",
    preparing: "In preparation",
    cover: (title: string) => `Cover of ${title}`,
    more: (level: number) => `More for Level ${level}`,
    allStories: (count: number, level: number) => `See all ${count} stories in Level\u00a0${level}`,
    workbooks: (level: number) => `Printable story workbooks, Level\u00a0${level}`,
    clubTag: "Story\u00a0Club · waiting list, dates not set yet",
    baselineTag: "Live\u00a0Speaking\u00a0Baseline · 690,000₫ (≈\u00a0US$26)",
    teacherPack: (level: number) => `For teachers: Level ${level} Teacher Pack`,
    clubTitle: "Story Club with Mr. Jay",
    // Story Club is a waiting list: no time, price or start date is shown here while none is set.
    clubForWho: "Ages 5–8. Up to 6 children a group.",
    clubStatus: "Waiting list. The next dates are not set yet.",
    comingSoon: "Coming soon",
    unsure: "Not sure which level fits?",
    // From the /student-academy page description.
    unsureLine: "Start with a 45-minute Reading & Thinking Placement Consultation.",
    consultation: "Request a placement consultation",
    samplePack: "Free sample pack",
    samplePackLine: "One storybook, one activity page and one lesson plan.",
    samplePackCta: "Send me the sample pack",
    continueTitle: "Continue with Mr. Jay",
    continueLine:
      `Story Club is a small story group for ages 5–8, with a personal reply from Mr. Jay. It has a waiting list, and the next dates are not set yet. For older readers, the first step is a Live Speaking Baseline with ${BASELINE_ASSESSOR.en}.`,
    continueCta: "Ask Mr. Jay on Zalo",
    clubList: "Story Club waiting list",
    allWorkbooks: "Printable story workbooks",
    // The Zalo number as the live Story Club page prints it.
    zaloLine: "Zalo / phone: +84 396 085 076",
    // Phonics (15 Nov 2026): one content card inside Level 1, above Story 1.
    phonicsKicker: "Before Level 1",
    phonicsTitle: "Jurassic Learning Phonics, with audio",
    phonicsLine: "Learn to read with Dane and Kate: letters and sounds for ages 4–7.",
  },
  vi: {
    // The 5-level pathway and the library's own front page are in English only, and their links say so.
    back: "Quay lại lộ\u00a0trình 5\u00a0cấp\u00a0độ (tiếng\u00a0Anh)",
    title: "Truyện theo cấp\u00a0độ",
    intro: `Đọc, nghe và làm các hoạt động ngay trên trình duyệt. Mỗi cấp độ bắt đầu bằng hai truyện, và cả ${LIBRARY_TOTAL}\u00a0truyện trong thư viện đều miễn phí. Tiến độ đọc chỉ được lưu trên thiết bị của bạn.`,
    library: "Mở thư viện truyện (tiếng\u00a0Anh)",
    filterLabel: "Chọn một cấp độ",
    all: "Tất cả cấp\u00a0độ",
    level: "Level",
    ages: (a: string) => (a.endsWith("+") ? `Từ ${a.slice(0, -1)} tuổi` : `${a} tuổi`),
    inPreparation: "Truyện đang được chuẩn\u00a0bị · hỏi thầy\u00a0Jay",
    story: "Truyện",
    startReading: "Bắt\u00a0đầu đọc",
    openingSoon: "Sắp ra mắt",
    preparing: "Đang chuẩn bị",
    cover: (title: string) => `Bìa truyện ${title}`,
    more: (level: number) => `Xem thêm cho Level ${level}`,
    allStories: (count: number, level: number) => `Xem cả ${count}\u00a0truyện ở Level\u00a0${level} (tiếng\u00a0Anh)`,
    workbooks: (level: number) => `Sách\u00a0truyện bài\u00a0tập để\u00a0in, Level\u00a0${level}`,
    clubTag: "Câu\u00a0lạc\u00a0bộ\u00a0Truyện · danh\u00a0sách\u00a0chờ, chưa\u00a0có\u00a0lịch",
    baselineTag: "Đánh\u00a0giá\u00a0Nói\u00a0trực\u00a0tiếp · 690.000₫ (≈\u00a0US$26)",
    teacherPack: (level: number) => `Dành cho giáo viên: Bộ tài liệu Giáo viên Level ${level}`,
    clubTitle: "Câu\u00a0lạc\u00a0bộ Truyện cùng thầy\u00a0Jay",
    clubForWho: "Bé 5–8\u00a0tuổi. Tối đa 6\u00a0bé một\u00a0nhóm.",
    clubStatus: "Danh sách chờ. Lịch\u00a0học tiếp\u00a0theo chưa được ấn\u00a0định.",
    comingSoon: "Sắp có",
    unsure: "Chưa chắc cấp\u00a0độ nào phù\u00a0hợp?",
    unsureLine: "Hãy bắt đầu bằng một buổi tư\u00a0vấn xếp\u00a0lớp Đọc\u00a0&\u00a0Tư\u00a0duy 45\u00a0phút.",
    consultation: "Gửi yêu\u00a0cầu tư\u00a0vấn xếp\u00a0lớp",
    samplePack: "Bộ\u00a0mẫu miễn\u00a0phí",
    samplePackLine: "1\u00a0truyện, 1\u00a0trang bài\u00a0tập và 1\u00a0giáo\u00a0án.",
    samplePackCta: "Gửi bộ mẫu cho tôi",
    continueTitle: "Tiếp tục cùng thầy Jay",
    continueLine:
      `Câu lạc bộ Truyện là nhóm nhỏ đọc truyện cho bé 5–8 tuổi, có phản hồi riêng từ thầy Jay. Câu lạc bộ đang nhận đăng ký danh sách chờ, lịch học tiếp theo chưa được ấn định. Với các bạn lớn hơn, bước đầu tiên là buổi Đánh giá Nói trực tiếp với ${BASELINE_ASSESSOR.vi}.`,
    continueCta: "Nhắn thầy Jay qua Zalo",
    clubList: "Danh\u00a0sách\u00a0chờ Câu\u00a0lạc\u00a0bộ Truyện",
    allWorkbooks: "Sách\u00a0truyện bài\u00a0tập để\u00a0in",
    zaloLine: "Zalo / điện thoại: +84 396 085 076",
    phonicsKicker: "Trước Level 1",
    phonicsTitle: "Jurassic Learning Phonics, có âm thanh",
    phonicsLine: "Học đọc cùng Dane và Kate: chữ cái và âm cho bé 4–7 tuổi.",
  },
} as const;

type Copy = (typeof COPY)[Locale];

/** The next step as "name · fact": the waiting list for Level 2, the Baseline with its price for Levels 3 to 5. */
function NextStepTag({ level, c }: { level: number; c: Copy }) {
  return <span className={`min-w-0 overflow-x-clip ${LINK_LINE}`}><DotLine parts={(level === 2 ? c.clubTag : c.baselineTag).split(" · ")} /></span>;
}

/** One story: the cover, the title and one plain line of what happens. The whole card opens the book. */
function StoryItem({ level, book, n, locale, c, first }: { level: AcademyLevel; book: Book; n: 1 | 2; locale: Locale; c: Copy; first: boolean }) {
  const href = bookHref(level, book, locale);
  const cover = coverSrc(level, book);
  const body = (
    <>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} srcSet={coverSrcSet(level, book) ?? undefined} sizes={COVER_SIZES} alt={c.cover(book.title)} width={400} height={267} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" className="aspect-[3/2] w-full object-cover" />
      ) : (
        <div className="flex aspect-[3/2] w-full items-center justify-center bg-sb-cream px-4 text-center font-semibold text-sb-forest">
          <BookOpen aria-hidden="true" className="mr-2 h-5 w-5 flex-none" />
          <span lang="en">{book.title}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-sm font-semibold text-sb-amber-deep">
          {c.story} {n}
        </p>
        <h3 className="mt-1 text-2xl text-sb-forest" lang="en">{book.title}</h3>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <p className="min-w-0 flex-[1_1_15rem] text-pretty text-sb-slate">{locale === "vi" ? book.lineVi : book.line}</p>
          <span className={`inline-flex flex-none items-center gap-1.5 font-semibold ${href ? "text-sb-forest group-hover:text-sb-amber-deep" : "text-sb-slate"}`}>
            {href ? c.startReading : level.accepted ? c.openingSoon : c.preparing}
            {href ? <ArrowRight aria-hidden="true" className="h-4 w-4" /> : null}
          </span>
        </div>
      </div>
    </>
  );
  return (
    <li className={`atlas-card flex overflow-hidden ${href ? "atlas-card-link focus-within:border-sb-forest" : ""}`}>
      {href ? (
        <a href={href} className="group flex w-full flex-col rounded-[17px] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-sb-forest">
          {body}
        </a>
      ) : (
        <div className="flex w-full flex-col">{body}</div>
      )}
    </li>
  );
}

/** Everything else for the level, as text links: more free stories, the workbooks to print, the next step, the teacher pack. */
function LevelLinks({ level, locale, c }: { level: AcademyLevel; locale: Locale; c: Copy }) {
  const library = libraryHref(level, locale);
  const workbooks = workbooksHref(level, locale);
  const [who, pack] = c.teacherPack(level.level).split(": ");
  const arrow = <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none md:hidden" />;
  return (
    <ul aria-label={c.more(level.level)} className="mt-5 divide-y divide-sb-border border-y border-sb-border md:mt-3 md:flex md:flex-wrap md:gap-x-7 md:divide-y-0 md:border-0">
      {library ? (
        <li>
          <a href={library} className={ROW_LINK} data-link={`story-hub-library-l${level.level}`}>
            {c.allStories(level.library, level.level)} {arrow}
          </a>
        </li>
      ) : null}
      {/* A level without this product has no address here, and so no link. */}
      {workbooks ? (
        <li>
          <a href={workbooks} className={ROW_LINK} data-link={`story-hub-workbooks-l${level.level}`}>
            {c.workbooks(level.level)} {arrow}
          </a>
        </li>
      ) : null}
      {/* Story Club for Levels 1 and 2, the Baseline for Levels 3 to 5. Below Level 1 stands the Story Club box itself. */}
      {level.level > 1 ? (
        <li>
          <a href={continueHref(level.level, locale)} className={ROW_LINK} {...(level.level === 2 ? {} : { "data-money-for": "baseline" })}>
            <NextStepTag level={level.level} c={c} /> {arrow}
          </a>
        </li>
      ) : null}
      <li className="xl:ml-auto">
        <a href={teacherPackHref(level.level, locale)} className={ROW_LINK} data-link={`story-hub-teacher-pack-l${level.level}`}>
          <span>{who}: <span className="max-md:inline-block">{pack}</span></span> {arrow}
        </a>
      </li>
    </ul>
  );
}

/** The Story Club box: the page's asset-links card (src/lib/assetLinks.json). The aside and its two hrefs, in order, are
 * what scripts/check-seo-asset-links.mjs verifies on the built page. */
function StoryClubBox({ pathname, c }: { pathname: string; c: Copy }) {
  const card = links.find((entry) => entry.path === pathname);
  if (!card) return null;
  return (
    <aside data-seo-asset-links={pathname} lang={card.locale} className="atlas-card mt-10 grid gap-5 p-5 sm:p-6 md:grid-cols-[12rem_minmax(0,1fr)] md:items-center md:gap-x-8 lg:grid-cols-[12rem_minmax(0,1fr)_auto]">
      <AtlasArt name="story-club-online" alt="" sizes="192px" className="hidden aspect-[4/3] w-full rounded-xl object-cover md:block" />
      <div>
        <p className="atlas-eyebrow">{card.heading}</p>
        <h2 className="mt-2 text-2xl text-sb-forest">{c.clubTitle}</h2>
        <p className="mt-2 text-pretty text-sb-slate">
          {c.clubForWho} <span className="block text-pretty font-semibold text-sb-forest">{c.clubStatus}</span>
        </p>
      </div>
      <div className="flex flex-col items-start gap-2 md:col-span-2 lg:col-span-1 lg:items-end">
        <a className="atlas-button w-full sm:w-auto" href={card.links[0].href}>
          {card.links[0].text}
        </a>
        <a className={`${TEXT_LINK} text-balance`} href={card.links[1].href}>
          {card.links[1].text}
        </a>
      </div>
    </aside>
  );
}

function LevelFilter({ active, onChange, c }: { active: number; onChange: (level: number) => void; c: Copy }) {
  const pill = (on: boolean) =>
    `inline-flex min-h-11 flex-none items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2 ${
      on ? "border-sb-forest bg-sb-forest text-sb-card" : "border-sb-field bg-white text-sb-forest hover:border-sb-forest"
    }`;
  return (
    <div role="group" aria-label={c.filterLabel} className="-mx-(--page-side) mt-5 flex gap-2 overflow-x-auto px-(--page-side) py-1 sm:-mx-1 sm:flex-wrap sm:px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button type="button" aria-pressed={active === 0} onClick={() => onChange(0)} className={pill(active === 0)}>
        {c.all}
      </button>
      {LEVEL_BOOKS.map((level) => (
        <button key={level.level} type="button" aria-pressed={active === level.level} onClick={() => onChange(level.level)} className={pill(active === level.level)}>
          {c.level} {level.level} · {c.ages(level.ages)}
        </button>
      ))}
    </div>
  );
}

export function LevelStories({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const pathname = locale === "vi" ? "/vi/student-academy/stories" : "/student-academy/stories";
  const [active, setActive] = useState(0);
  const inPreparation = LEVEL_BOOKS.filter((level) => !level.accepted);
  const library = libraryHref(null, locale);
  const placement = placementHref(locale);
  return (
    <div className="bg-sb-cream text-sb-ink" lang={locale}>
      <div className="px-(--page-side) pb-14 pt-6 sm:pt-8 lg:pb-20">
        <div className="mx-auto max-w-7xl">
          {/* The 5-level pathway and the consultation form are on the English page only. */}
          <a href="/student-academy#levels-heading" className={`${TEXT_LINK} text-sm`}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4 flex-none" /> {c.back}
          </a>
          <h1 className="mt-2 text-sb-forest">{c.title}</h1>
          <p className="mt-3 max-w-3xl leading-relaxed text-sb-slate">{c.intro}</p>
          {library ? (
            <a href={library} className={`${TEXT_LINK} mt-1`} data-link="story-hub-library">
              {c.library} <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
            </a>
          ) : null}

          <LevelFilter active={active} onChange={setActive} c={c} />

          {LEVEL_BOOKS.map((level, index) => (
            <Fragment key={level.level}>
              <section
                id={levelAnchor(level.level)}
                aria-labelledby={`${levelAnchor(level.level)}-h`}
                hidden={active !== 0 && active !== level.level}
                className={`scroll-mt-24 ${index === 0 || active !== 0 ? "mt-8 lg:mt-10" : "mt-14 lg:mt-20"}`}
              >
                <p className="atlas-eyebrow">
                  {locale === "vi" ? level.nameVi : level.name} · {c.ages(level.ages)} · {level.cefr}
                </p>
                <h2 id={`${levelAnchor(level.level)}-h`} className="mt-2 overflow-x-clip text-3xl text-sb-forest">
                  <DotLine parts={[<>{c.level}&nbsp;{level.level}</>, locale === "vi" && level.worldVi ? level.worldVi : <span lang="en">{level.world}</span>]} />
                </h2>
                {!level.accepted ? <p className="mt-2 text-sm font-semibold text-sb-amber-deep">{c.inPreparation}</p> : null}
                {PHONICS_SHOWN && level.level === 1 ? (
                  <a href={phonicsHref(locale)} className="atlas-card atlas-card-link mt-5 flex items-center justify-between gap-3 p-5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-sb-forest" data-link="story-hub-phonics">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-sb-amber-deep">{c.phonicsKicker}</span>
                      <span className="mt-1 block font-heading text-xl font-semibold text-sb-forest">{c.phonicsTitle}</span>
                      <span className="mt-1 block text-sb-slate">{c.phonicsLine}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="h-5 w-5 flex-none text-sb-forest" />
                  </a>
                ) : null}
                <ol className="mt-5 grid gap-6 md:grid-cols-2">
                  <StoryItem level={level} book={level.stories[0]} n={1} locale={locale} c={c} first={index === 0} />
                  <StoryItem level={level} book={level.stories[1]} n={2} locale={locale} c={c} first={false} />
                </ol>
                <LibraryRow level={level.level} locale={locale} />
                <LevelLinks level={level} locale={locale} c={c} />
              </section>
              {level.level === 1 && active <= 1 ? <StoryClubBox pathname={pathname} c={c} /> : null}
            </Fragment>
          ))}

          {/* Only while a level's stories are still in preparation (levelBooks `accepted`); today every level is accepted. */}
          {inPreparation.length ? (
            <div className="atlas-card mt-14 p-6">
              <p className="atlas-eyebrow">{c.comingSoon}</p>
              <ul className="mt-2 text-sb-slate">
                {inPreparation.map((level) => (
                  <li key={level.level}>
                    {c.level} {level.level} · <span lang="en">{level.stories.map((b) => b.title).join(", ")}</span> · {c.preparing}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:mt-20">
            <section className="atlas-card flex flex-col items-start p-6 sm:p-8">
              <h2 className="text-2xl text-sb-forest">{c.unsure}</h2>
              <p className="mt-2 text-pretty text-sb-slate">{c.unsureLine}</p>
              <div className="mt-auto w-full pt-5">
                <a href={placement} {...(placement.startsWith("/go/") ? { rel: "nofollow" } : {})} className="atlas-button-outline w-full max-sm:px-3 sm:w-auto">
                  <MessageCircle aria-hidden="true" className="h-4 w-4 flex-none max-sm:hidden" /> {c.consultation}
                </a>
              </div>
            </section>
            {/* The free sample pack (website assessment, 27 Oct 2026): the form lives on the main site's home page. */}
            <section className="atlas-card flex flex-col items-start p-6 sm:p-8" data-sample-pack-link="">
              <h2 className="text-2xl text-sb-forest">{c.samplePack}</h2>
              <p className="mt-2 text-pretty text-sb-slate">{c.samplePackLine}</p>
              <div className="mt-auto w-full pt-5">
                <a href={samplePackHref(locale)} className="atlas-button-outline w-full sm:w-auto">
                  {c.samplePackCta} <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none" />
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Straight to Zalo (website assessment, 27 Oct 2026, fix 10): one click instead of three via Story Club. Zalo links
          cannot carry a message, so the link carries utm_source=story-hub. */}
      <ClosingBand
        art="private-lesson-online" // a child at a laptop: no picture of another teacher beside Mr. Jay's name (DR-3)
        title={c.continueTitle}
        body={c.continueLine}
        action={
          <a href={STORY_HUB_ZALO} target="_blank" rel="noopener" className="atlas-button">
            <MessageCircle aria-hidden="true" className="h-4 w-4 flex-none" /> {c.continueCta}
          </a>
        }
        links={
          <div className="flex basis-full flex-wrap gap-x-7 max-sm:flex-col max-sm:items-start">
            <a href={storyClubHref(locale)} className="atlas-closing-link">{c.clubList}</a>
            <a href={baselineHref(locale)} className="atlas-closing-link" data-money-for="baseline"><NextStepTag level={3} c={c} /></a>
            <a href={allWorkbooksHref(locale)} className="atlas-closing-link" data-link="story-hub-workbooks">{c.allWorkbooks}</a>
          </div>
        }
        note={c.zaloLine}
      />
    </div>
  );
}
