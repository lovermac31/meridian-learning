'use client';
import { useRef, type MouseEvent } from 'react';
import { ArrowRight, Mail, Maximize2, MessageCircle, X } from 'lucide-react';

/* Real pages a school or a company can read before a call, and the person to ask.
   The academy app keeps a copy of this file (its src/components/SchoolProof.tsx, with 'use client' on top);
   tests/school-proof.test.ts fails if the two differ. Pages come from public/samples and public/adult-samples: they are the
   published samples, already marked SAMPLE. Never put an unpublished page here. */

type Language = 'en' | 'vi';
export type ProofPage = {
  id: string;
  /** Cropped preview in /images/real-pages, without the width and extension. */
  preview: string;
  full: string;
  alt: string;
  label: string;
  title: string;
  body: string;
  open: string;
  /** The words on the page, for people who cannot read the picture. */
  text: readonly { heading: string; lines: readonly string[] }[];
  link: { href: string; label: string };
};
export type Proof = { eyebrow: string; title: string; intro: string; pages: readonly ProofPage[] };

const LESSON_TEXT: ProofPage['text'] = [
  {
    heading: 'The four steps, each tied to a chapter',
    lines: [
      'Analyze (chapter 4): In chapter 4, what evidence helps Pavi identify the cause of the bell? Answer: A. The bell rings when the awning pulls the rope. Clue: The rope pulled tight and the bell rang.',
      'Evaluate (chapter 4): Was it fair to blame Ren before checking? Compare the harm of a quick guess with the value of checking first. Choices: Fair / Not sure / Unfair. Any view supported by a story clue.',
      'Justify (chapter 4): Choose a view and support it with a page clue. Word bank: checked, rope, bell, guess, clue, apology.',
      'Reflect (chapter 6): What could someone do when a first explanation seems likely but the evidence is incomplete? Answers vary: open to the learner’s own experience.',
    ],
  },
  {
    heading: 'Quick path: session 1, Read for evidence (30 min)',
    lines: [
      'Read chapters 1–2 of The Bell That Rang Too Early aloud; learners point to the detail that answers each chapter question.',
      'Ask whose idea appears in chapter 4 and separate what the story states from what a character assumes.',
      'Model: “In chapter __, the story says __. This supports __.”',
      'Accept speech, pointing, drawing or adult scribing; do not score feelings as right or wrong.',
    ],
  },
  {
    heading: 'Session 2, Compare causes and choices (30 min)',
    lines: [
      'Read chapters 3–4; map the cause and consequence shown in chapter 4.',
      'Compare the two explanations offered by characters; ask which detail supports each.',
      'Teach six vocabulary words from their exact story sentences using picture and gesture.',
      'Pairs choose one response and name the page evidence; invite a second supported interpretation.',
    ],
  },
  {
    heading: 'Session 3, Explain and reflect (30 min)',
    lines: [
      'Read chapters 5–6 and retell the outcome in order.',
      'Analyze: find and name the page clue; distinguish observation from inference.',
      'Evaluate and Justify: select a view, then complete a because frame with story evidence.',
      'Reflect: connect the story choice to a new situation without grading personal feelings.',
    ],
  },
  {
    heading: 'Two-week unit plan: five lessons, 150 minutes in all',
    lines: ['Week 1, lesson 1: Guess and evidence, 30 min, Analyze', 'Week 1, lesson 2: Follow the cause, 30 min, Analyze', 'The plan continues on the next page of the teacher book.'],
  },
];

const CHECKLIST_TEXT: ProofPage['text'] = [
  {
    heading: 'How to use it',
    lines: ['Use for every classroom observation, demo lesson and termly check. One observation takes 60–90 minutes including notes.', 'Do not certify a teacher from a single observation; look for a pattern across three.'],
  },
  { heading: 'Header', lines: ['Teacher', 'Centre / school', 'Observer', 'Date', 'Level (L1 to L5)', 'Lesson title', 'Text used', 'Class size', 'Support plans active', 'Duration observed'] },
  {
    heading: 'Lesson stages: seen (yes or no), quality from 1 to 4, notes',
    lines: ['Regulate (calm-down routine)', 'Encounter (meet the text)', 'Analyze', 'Evaluate', 'Justify', 'Reflect', 'Publish (keep the work)', 'Quality: 1 Beginning, 2 Emerging, 3 Secure, 4 Strong'],
  },
  { heading: 'CEIW: yes or no, notes', lines: ['CEIW depth matches the level', 'Sentence frames available and used'] },
];

const LESSON = { id: 'teacher-pack-l2', preview: 'lesson-plan', full: '/samples/pages/teacher-pack-l2-v2-pg07.webp', text: LESSON_TEXT };
const CHECKLIST = { id: 'teacher-training-course', preview: 'lesson-observation', full: '/samples/pages/teacher-training-course-pg07.webp', text: CHECKLIST_TEXT };

/** `base` is the main site's address when the block is shown by the academy app, which does not own /products. */
export function schoolProof(locale: Language, source: string, base = ''): Proof {
  const card = (id: string) => `${base}${locale === 'vi' ? '/vi' : ''}/products?utm_source=${source}#${id}`;
  return locale === 'vi'
    ? {
        eyebrow: 'Trang tài liệu thật',
        title: 'Xem tài liệu thật trước khi hẹn gặp',
        intro: 'Hai trang lấy từ tài liệu giáo viên của chúng tôi, có đóng dấu SAMPLE (trang mẫu), viết bằng tiếng Anh. Mở từng trang để đọc ở cỡ lớn.',
        pages: [
          {
            ...LESSON,
            alt: 'Trang giáo án của truyện The Bell That Rang Too Early: bốn bước tư duy theo từng chương và ba buổi dạy',
            label: 'Giáo án',
            title: 'Cách dạy truyện The Bell That Rang Too Early',
            body: 'Trích sách giáo viên Cấp độ 2. Một truyện được dạy trong ba buổi 30 phút, hoặc theo kế hoạch hai tuần gồm năm bài học.',
            open: 'Mở giáo án',
            link: { href: card('teacher-pack-l2'), label: 'Bộ tài liệu Giáo viên Level 2' },
          },
          {
            ...CHECKLIST,
            alt: 'Phiếu quan sát tiết học: thông tin chung, bảy bước của bài học và cột chấm từ 1 đến 4',
            label: 'Phiếu dự giờ',
            title: 'Phiếu quan sát tiết học',
            body: 'Trang 37 của Khóa đào tạo giáo viên. Người dự giờ ghi từng bước có hay không và chấm từ 1 (mới bắt đầu) đến 4 (vững vàng).',
            open: 'Mở phiếu dự giờ',
            link: { href: card('teacher-training-course'), label: 'Khóa đào tạo giáo viên' },
          },
        ],
      }
    : {
        eyebrow: 'Real pages',
        title: 'See the real thing before you call',
        intro: 'Two pages from our teacher materials, marked SAMPLE. Open either one to read it at full size.',
        pages: [
          {
            ...LESSON,
            alt: 'Lesson plan page for The Bell That Rang Too Early: four thinking steps tied to chapters, then three teaching sessions',
            label: 'Lesson plan',
            title: 'How to teach The Bell That Rang Too Early',
            body: 'From the Level 2 teacher book. One story is taught in three 30-minute sessions, or as a two-week plan of five lessons.',
            open: 'Open the lesson plan',
            link: { href: card('teacher-pack-l2'), label: 'Level 2 Teacher Pack' },
          },
          {
            ...CHECKLIST,
            alt: 'Lesson observation checklist page: lesson details, seven lesson stages and a quality score from 1 to 4',
            label: 'Observation sheet',
            title: 'Lesson observation checklist',
            body: 'Page 37 of the Teacher Training Course. The observer marks each lesson stage as seen or not seen and scores it from 1 (Beginning) to 4 (Strong).',
            open: 'Open the checklist',
            link: { href: card('teacher-training-course'), label: 'Teacher Training Course' },
          },
        ],
      };
}

const CONTACT = {
  en: {
    title: 'Questions? Ask Mr. Jay',
    body: 'Nathaniel Jay Adams (Mr. Jay) leads the education work of Jurassic Learning and WorldWise Learning.',
    zalo: 'Message on Zalo',
    about: 'Read about Mr. Jay',
    close: 'Close',
    asText: 'Read this page as text',
  },
  vi: {
    title: 'Cần hỏi thêm? Nhắn thầy Jay',
    body: 'Nathaniel Jay Adams (thầy Jay) phụ trách mảng giáo dục của Jurassic Learning và WorldWise Learning.',
    zalo: 'Nhắn qua Zalo',
    about: 'Tìm hiểu về thầy Jay (tiếng Anh)',
    close: 'Đóng',
    asText: 'Đọc trang này dạng chữ (tiếng Anh)',
  },
} as const;

const noMenu = (event: MouseEvent) => event.preventDefault();

function PageCard({ page, close, asText }: { page: ProofPage; close: string; asText: string }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const preview = `/images/real-pages/${page.preview}`;
  return (
    <article className="atlas-card flex flex-col overflow-hidden">
      <button type="button" className="atlas-page-open" onClick={() => viewer.current?.showModal()}>
        <img
          src={`${preview}-800.webp`}
          srcSet={`${preview}-480.webp 480w, ${preview}-800.webp 800w`}
          sizes="(min-width: 1024px) 27rem, (min-width: 768px) 45vw, calc(100vw - 48px)"
          alt={page.alt}
          width={800}
          height={600}
          loading="lazy"
          decoding="async"
          draggable={false}
          onContextMenu={noMenu}
        />
        <span className="atlas-map-hint">
          <Maximize2 aria-hidden="true" className="h-4 w-4" />
          {page.open}
        </span>
      </button>
      <div className="flex grow flex-col p-6 pt-5">
        <p className="text-sm font-bold text-sb-amber-deep">{page.label}</p>
        <h3 className="mt-1 text-xl font-bold leading-snug text-sb-forest">{page.title}</h3>
        <p className="mt-3 text-base leading-relaxed text-sb-slate">{page.body}</p>
        <a href={page.link.href} className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-3 font-bold text-sb-forest underline underline-offset-4 hover:text-sb-amber-deep">
          {page.link.label}
          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
      <dialog
        ref={viewer}
        className="atlas-viewer atlas-viewer-page"
        aria-label={page.title}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <form method="dialog" className="atlas-viewer-bar">
          <b>{page.title}</b>
          <button className="atlas-viewer-close">
            {close}
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </form>
        <div className="atlas-viewer-scroll" role="region" aria-label={page.title} tabIndex={0}>
          <img src={page.full} alt={page.alt} width={1200} height={1699} loading="lazy" decoding="async" draggable={false} onContextMenu={noMenu} />
        </div>
        <details className="mt-4">
          <summary className="min-h-11 cursor-pointer py-2 font-bold text-sb-forest">{asText}</summary>
          <div lang="en" className="space-y-4 pt-2 text-base leading-relaxed">
            {page.text.map((block) => (
              <div key={block.heading}>
                <p className="font-bold">{block.heading}</p>
                <ul className="mt-1 list-disc space-y-1 pl-6">
                  {block.lines.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </dialog>
    </article>
  );
}

/**
 * `width`: give the page's own content width, so the block starts on the same line as the sections below it.
 * `portrait={false}`: for a page that already shows Mr. Jay's photo in its opening.
 */
export function SchoolProof({ locale, source, base = '', width = 'max-w-7xl', proof = schoolProof(locale, source, base), portrait = true }: { locale: Language; source: string; base?: string; width?: string; proof?: Proof; portrait?: boolean }) {
  const contact = CONTACT[locale];
  return (
    <section id="real-pages" aria-labelledby="real-pages-title" className="scroll-mt-24 bg-sb-cream px-6 py-16 sm:py-20">
      <div className={`mx-auto ${width}`}>
        <p className="atlas-eyebrow">{proof.eyebrow}</p>
        <h2 id="real-pages-title" className="mt-2 text-3xl font-bold leading-tight text-sb-forest md:text-4xl">{proof.title}</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-sb-slate">{proof.intro}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-[1fr_1fr_0.85fr]">
          {proof.pages.map((page) => <PageCard key={page.id} page={page} close={contact.close} asText={contact.asText} />)}
          <aside className="atlas-card flex flex-col items-start p-6 md:col-span-2 md:flex-row md:gap-6 lg:col-span-1 lg:flex-col lg:gap-0" aria-label={contact.title}>
            {portrait && <img src="/images/mr-jay-portrait-360.webp" alt="Nathaniel Jay Adams" width={360} height={360} loading="lazy" decoding="async" className="mb-5 h-32 w-32 shrink-0 rounded-2xl object-cover ring-1 ring-sb-amber md:mb-0 lg:mb-5" />}
            <div className="flex grow flex-col items-start">
              <h3 className="text-xl font-bold leading-snug text-sb-forest">{contact.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-sb-slate">{contact.body}</p>
              <a rel="nofollow" href={`${base}/go/zalo?utm_source=${source}&utm_content=real-pages`} className="atlas-button mt-5">
                <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                {contact.zalo}
              </a>
              <p className="mt-2 text-base text-sb-slate">Zalo: 0396 085 076</p>
              <a href="mailto:info@jurassiclearning.com" className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-sb-forest underline underline-offset-4 hover:text-sb-amber-deep">
                <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
                info@jurassiclearning.com
              </a>
              <a href={`${base}/about/nathaniel-jay-adams`} className="inline-flex min-h-11 items-center gap-1.5 font-bold text-sb-forest underline underline-offset-4 hover:text-sb-amber-deep">
                {contact.about}
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
