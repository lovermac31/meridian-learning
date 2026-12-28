'use client';
import { PictureFrame } from './PictureFrame';

const PANELS = ['read', 'think', 'explain'] as const;
const CORNERS = ['rounded-tl-[15px]', '', 'rounded-tr-[15px]'];
/** The shared dark bands say which ink reads on them (--btn-ink), so the words follow the ground on forest and on paper. */
const INK = 'text-[color:var(--btn-ink,var(--color-sb-ink))]';
const LABEL = 'text-[color:var(--atlas-label,var(--color-sb-amber-deep))]';
/** By name, because `font-display` is the logo's font in the academy app. */
const SERIF = "font-['Noto_Serif',Georgia,serif] font-semibold";

const COPY = {
  en: {
    title: 'The 4-Step Thinking Cycle',
    label: 'Illustration',
    panels: [
      ['Read', 'A learner reads an illustrated story'],
      ['Think', 'The learner pauses to think about an idea'],
      ['Explain', 'The learner explains an idea to an adult'],
    ],
    steps: [
      ['Look closely', 'Analyze'],
      ['Weigh the choices', 'Evaluate'],
      ['Prove it', 'Justify'],
      ['Connect to your life', 'Reflect'],
    ],
  },
  vi: {
    title: 'Chu trình Tư duy 4 bước',
    label: 'Hình minh họa',
    panels: [
      ['Đọc', 'Học sinh đọc một câu chuyện có tranh minh họa'],
      ['Suy nghĩ', 'Học sinh dừng lại để suy nghĩ về một ý tưởng'],
      ['Giải thích', 'Học sinh giải thích ý tưởng cho người lớn'],
    ],
    steps: [
      ['Quan sát thật kỹ', 'Phân tích'],
      ['Cân nhắc các lựa chọn', 'Đánh giá'],
      ['Chứng minh', 'Lập luận'],
      ['Liên hệ với cuộc sống', 'Phản tư'],
    ],
  },
} as const;

/**
 * The method in three pictures (one child reads, thinks, explains), with the four steps of the Thinking Cycle as text below.
 * `steps={false}` leaves the four steps out, for a page whose own opening already lists them.
 * Plain <img> tags, because the academy app keeps a copy of this file (its src/components/ThinkingCycleMap.tsx) and has its
 * own picture component; tests/school-proof.test.ts fails if the two files differ.
 */
export function ThinkingCycleMap({ locale, className = '', steps = true }: { locale: string; className?: string; steps?: boolean }) {
  const copy = COPY[locale === 'vi' ? 'vi' : 'en'];
  return (
    <figure className={`min-w-0 ${INK} ${className}`} aria-label={copy.title}>
      <PictureFrame>
        <ol className="grid grid-cols-3 gap-1.5">
          {copy.panels.map(([word, alt], i) => (
            <li key={word}>
              <img
                src={`/images/atlas/method-${PANELS[i]}-480.webp`}
                srcSet={[240, 360, 480].map((w) => `/images/atlas/method-${PANELS[i]}-${w}.webp ${w}w`).join(', ')}
                sizes="(min-width: 1280px) 14rem, (min-width: 1024px) 11rem, 30vw"
                alt={alt}
                width={480}
                height={600}
                loading="lazy"
                decoding="async"
                className={`block h-auto w-full rounded-md ${CORNERS[i]}`}
              />
              <p className={`px-1 pb-1.5 pt-2.5 text-center text-base leading-snug sm:text-xl ${SERIF} ${LABEL}`}>{word}</p>
            </li>
          ))}
        </ol>
      </PictureFrame>
      {steps && (
        <figcaption className="mt-5">
          <p className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className={`text-lg ${SERIF}`}>{copy.title}</span>
            <span className="text-sm opacity-85">{copy.label}</span>
          </p>
          <ol className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:max-xl:grid-cols-1">
            {copy.steps.map(([plain, name], i) => (
              <li key={name} className="flex gap-2.5">
                <span aria-hidden="true" className={`w-3 shrink-0 ${SERIF} ${LABEL}`}>{i + 1}</span>
                <span>
                  {plain} <span className="opacity-85">({name})</span>
                </span>
              </li>
            ))}
          </ol>
        </figcaption>
      )}
    </figure>
  );
}
