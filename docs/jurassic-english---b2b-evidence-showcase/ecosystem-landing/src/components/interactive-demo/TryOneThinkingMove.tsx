"use client";

// Phase 4 — "Try one thinking move" parent-facing playable micro-demo.
//
// Goals:
//   - Frontend-only. No API. No Supabase. No localStorage.
//   - Multi-step: read passage → choose claim → choose evidence →
//     reveal one possible CEIW response.
//   - No scoring. No correct/incorrect. No timer. No AI-tutor framing.
//   - Premium academic style — deep card, parchment panels, muted-gold
//     step markers, orange CTA. Smooth minimal transitions.
//   - Fully keyboard accessible: native radiogroup semantics via
//     <fieldset>+<legend>+<input type="radio">.
//   - Respects prefers-reduced-motion.
//
// Content note: the mini passage and choices below are original,
// public-domain-style invented text — not real exam material and not
// curriculum-internal text. Same convention used in
// src/lib/interactiveDemoLevels.ts.

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { track } from "@vercel/analytics";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  Quote,
  Sparkles,
} from "lucide-react";

// Reusable token recipes — kept inline so this client component is
// self-contained, matching the pattern used by PathwayExplorer.tsx.
const JE_EYEBROW_LIGHT =
  "atlas-eyebrow mb-3 min-h-0 rounded-none border-0 bg-transparent px-0 py-0 text-sm font-bold text-sb-amber-deep [&>svg]:hidden";
const JE_CTA_PRIMARY_LIGHT =
  "atlas-button";

// ---------------------------------------------------------------------------
// Content: the micro-demo passage and choices.
// ---------------------------------------------------------------------------
const PASSAGE_TEXT =
  "During the long winter, a village librarian quietly carries books home each night and returns them at dawn. She tells no one why. When the snows finally melt, the library shelves are empty for a single morning — but every book is back by lunchtime, dry, intact, and arranged exactly as before.";

type ClaimChoice = {
  id: "claim-a" | "claim-b";
  label: string;
  hint: string;
};

const CLAIM_CHOICES: ClaimChoice[] = [
  {
    id: "claim-a",
    label: "The librarian is careful with her work.",
    hint: "This describes what we can see directly.",
  },
  {
    id: "claim-b",
    label: "The librarian is protecting the books from a quiet danger.",
    hint: "This explains why she may be acting this way.",
  },
];

type EvidenceChoice = {
  id: "evidence-1" | "evidence-2" | "evidence-3";
  label: string;
};

const EVIDENCE_CHOICES: EvidenceChoice[] = [
  {
    id: "evidence-1",
    label: "She tells no one why.",
  },
  {
    id: "evidence-2",
    label:
      "Every book is back by lunchtime, dry, intact, and arranged exactly as before.",
  },
  {
    id: "evidence-3",
    label:
      "She quietly carries books home each night and returns them at dawn.",
  },
];

// ---------------------------------------------------------------------------
// Step marker — small muted-gold pill that lights up as the parent moves
// through the four steps. Visual only; the actual control is the radios
// and the reveal button.
// ---------------------------------------------------------------------------
function StepMarkers({ active }: { active: 1 | 2 | 3 | 4 }) {
  const labels: Array<{ n: 1 | 2 | 3 | 4; text: string }> = [
    { n: 1, text: "Read" },
    { n: 2, text: "Claim" },
    { n: 3, text: "Evidence" },
    { n: 4, text: "Reveal" },
  ];
  return (
    <ol
      role="presentation"
      aria-hidden="true"
      className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6"
    >
      {labels.map((s, i) => {
        const reached = active >= s.n;
        return (
          <li key={s.n} className="flex items-center gap-2 sm:gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-300 ${
                reached
                  ? "bg-sb-amber/15 text-sb-amber-deep border border-sb-amber/30"
                  : "bg-foreground/[0.04] text-foreground/75 border border-foreground/10"
              }`}
            >
              <span
                className={`inline-flex w-4 h-4 items-center justify-center rounded-full text-xs font-bold ${
                  reached
                    ? "bg-sb-amber text-sb-ink"
                    : "bg-foreground/10 text-foreground/75"
                }`}
              >
                {s.n}
              </span>
              {s.text}
            </span>
            {i < labels.length - 1 ? (
              <span
                className={`h-px w-3 sm:w-5 ${
                  active > s.n ? "bg-sb-amber/50" : "bg-foreground/15"
                }`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Choice card — wraps a native <input type="radio"> + <label>. Native
// semantics give us free arrow-key navigation, focus management, and
// SR announcements. We only style the visual chrome.
// ---------------------------------------------------------------------------
function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  primaryText,
  secondaryText,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (v: string) => void;
  primaryText: string;
  secondaryText?: string;
}) {
  const inputId = `${name}-${value}`;
  return (
    <label
      htmlFor={inputId}
      className={`group relative block cursor-pointer rounded-xl border p-5 sm:p-6 transition-colors duration-200 ${
        checked
          ? "border-accent/60 bg-accent/[0.04]"
          : "border-foreground/10 bg-white hover:border-foreground/25 hover:bg-foreground/[0.02]"
      } focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1`}
    >
      <input
        id={inputId}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        // Position the native input off-screen but keep it in tab/arrow
        // flow. We keep the label fully clickable.
        className="sr-only"
      />
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className={`mt-1 inline-flex w-4 h-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
            checked
              ? "border-accent bg-sb-amber-deep"
              : "border-foreground/30 bg-white group-hover:border-foreground/60"
          }`}
        >
          {checked ? (
            <span className="block w-1.5 h-1.5 rounded-full bg-white" />
          ) : null}
        </span>
        <span className="flex-1">
          <span className="block text-[14.5px] sm:text-[15.5px] text-foreground leading-snug">
            {primaryText}
          </span>
          {secondaryText ? (
            <span className="mt-1.5 block text-[12.5px] text-muted-foreground leading-relaxed">
              {secondaryText}
            </span>
          ) : null}
        </span>
      </div>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Main component.
// ---------------------------------------------------------------------------
export function TryOneThinkingMove() {
  const headingId = useId();
  // Step-2 / step-3 heading ids let us mark the radiogroup containers with
  // `aria-labelledby` while keeping the headings as ordinary block elements
  // inside the white card. The previous markup used <fieldset>+<legend>,
  // but browsers render <legend> floating ON the fieldset's top border —
  // outside the padding box — which made the Step 2 heading appear to sit
  // ABOVE the white card instead of inside it. Switching to a labelled
  // <div role="group"> preserves SR semantics (radios already share a
  // `name`, and aria-labelledby points to the heading) while putting the
  // heading in normal block flow with the rest of the card content.
  const claimGroupHeadingId = `${headingId}-step-2-heading`;
  const evidenceGroupHeadingId = `${headingId}-step-3-heading`;
  const reduceMotion = useReducedMotion();

  const [claim, setClaim] = useState<ClaimChoice["id"] | null>(null);
  const [evidence, setEvidence] = useState<EvidenceChoice["id"] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const startedRef = useRef(false);
  const revealRef = useRef<HTMLDivElement | null>(null);

  // Compute active step for the muted-gold step markers — purely visual.
  const active: 1 | 2 | 3 | 4 = revealed
    ? 4
    : evidence
    ? 3
    : claim
    ? 2
    : 1;

  // Sprint 3C convention — fire a single "started" event the first time
  // the parent makes any selection. No PII; payload only carries the
  // step name.
  function handleClaim(value: string) {
    setClaim(value as ClaimChoice["id"]);
    if (!startedRef.current) {
      startedRef.current = true;
      track("interactive_demo_micro_demo_started", { step: "claim" });
    }
    // Re-hide the reveal if the parent revisits earlier steps so the
    // reveal stays an intentional final action.
    if (revealed) setRevealed(false);
  }

  function handleEvidence(value: string) {
    setEvidence(value as EvidenceChoice["id"]);
    if (!startedRef.current) {
      startedRef.current = true;
      track("interactive_demo_micro_demo_started", { step: "evidence" });
    }
    if (revealed) setRevealed(false);
  }

  function handleReveal() {
    setRevealed(true);
    track("interactive_demo_micro_demo_revealed");
  }

  // Move focus to the reveal panel when it appears so SR + keyboard
  // users land on the new content directly. Skipped if reduced motion is
  // requested AND we're on a small screen, to avoid jarring jumps.
  useEffect(() => {
    if (revealed && revealRef.current) {
      revealRef.current.focus();
    }
  }, [revealed]);

  const canReveal = claim !== null && evidence !== null;

  return (
    <section
      id="try-one-thinking-move"
      aria-labelledby={headingId}
      className="py-16 md:py-20 px-6 bg-primary text-primary-foreground"
    >
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-8">
          <Badge
            variant="outline"
            className="bg-white/5 border border-white/10 text-white/85 mb-4 min-h-7 px-3 py-1 text-sm font-semibold"
          >
            <Sparkles className="w-3 h-3 mr-1.5" />
            Try one thinking move
          </Badge>
          <h2
            id={headingId}
            className="text-3xl font-bold leading-[1.2] mb-3"
          >
            Compare your reasoning to one possible response.
          </h2>
          <p className="text-base md:text-[17px] text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
            Read a short passage, choose a claim that feels stronger, pick the
            line that supports it, then reveal one way a Jurassic Learning
            <span className="align-super text-xs text-sb-amber-deep">™</span> student
            might reason. There is no score and no grading.
          </p>
        </div>

        {/* Parchment card holds the playable steps — keeps the academic
            "page" feel against the deep outer section. */}
        <div className="rounded-2xl bg-sb-cream text-foreground p-5 sm:p-7 md:p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]">
          <StepMarkers active={active} />

          {/* Step blocks — consistent vertical rhythm via space-y-7 so each
              step has a clean separation from the next. Step 3 only mounts
              after a claim is set; Step 4 + reveal panel are siblings of
              Steps 1–3 so the same gap applies. */}
          <div className="space-y-7">
            {/* Step 1 — passage */}
            <article className="rounded-xl bg-white border border-foreground/10 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground/75">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                Step 1 — Read the passage
              </div>
              <Quote
                aria-hidden="true"
                className="w-5 h-5 text-accent mt-3 mb-2"
              />
              <p className="text-[15px] sm:text-[16px] text-foreground leading-relaxed font-serif italic">
                {PASSAGE_TEXT}
              </p>
            </article>

            {/* Step 2 — claim choice */}
            <div
              role="group"
              aria-labelledby={claimGroupHeadingId}
              className="rounded-xl bg-white border border-foreground/10 p-5 sm:p-7"
            >
              <div
                id={claimGroupHeadingId}
                className="text-sm font-semibold text-foreground/75 inline-flex items-center gap-2"
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                Step 2 — Choose a claim
              </div>
              <p className="mt-3 mb-5 text-sm text-foreground/75 leading-relaxed">
                Both claims are valid. Choose the one that gives you more to
                think about.
              </p>
              <div className="grid gap-3">
                {CLAIM_CHOICES.map((c) => (
                  <ChoiceCard
                    key={c.id}
                    name="micro-demo-claim"
                    value={c.id}
                    checked={claim === c.id}
                    onChange={handleClaim}
                    primaryText={c.label}
                    secondaryText={c.hint}
                  />
                ))}
              </div>
            </div>

            {/* Step 3 — evidence choice. Mounted only after claim is set so
                Step 2 and Step 3 cannot visually overlap or look ghosted.
                Smooth, minimal entrance via framer-motion; respects
                prefers-reduced-motion. */}
            {claim ? (
              <motion.div
                key="micro-demo-step-3"
                role="group"
                aria-labelledby={evidenceGroupHeadingId}
                initial={
                  reduceMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 0.4, ease: "easeOut" }
                }
                className="rounded-xl bg-white border border-foreground/10 p-5 sm:p-7"
              >
                <div
                  id={evidenceGroupHeadingId}
                  className="text-sm font-semibold text-foreground/75 inline-flex items-center gap-2"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Step 3 — Choose evidence
                </div>
                <p className="mt-3 mb-5 text-sm text-foreground/75 leading-relaxed">
                  Pick the line that best supports the claim you selected.
                </p>
                <div className="grid gap-3">
                  {EVIDENCE_CHOICES.map((e) => (
                    <ChoiceCard
                      key={e.id}
                      name="micro-demo-evidence"
                      value={e.id}
                      checked={evidence === e.id}
                      onChange={handleEvidence}
                      primaryText={e.label}
                    />
                  ))}
                </div>
              </motion.div>
            ) : null}

            {/* Step 4 — reveal */}
            <div className="text-center">
              <button
                type="button"
                onClick={handleReveal}
                disabled={!canReveal}
                aria-controls="micro-demo-reveal-panel"
                aria-expanded={revealed}
                className="atlas-button"
              >
                <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0" />
                Reveal one possible response
              </button>
              {!canReveal ? (
                <p className="mt-3 text-[12.5px] text-foreground/75 leading-relaxed">
                  Choose a claim and a line above to reveal a model response.
                </p>
              ) : null}
            </div>

            {/* Reveal panel — animated entrance, aria-live polite */}
            {revealed ? (
              <motion.div
                id="micro-demo-reveal-panel"
                ref={revealRef}
                tabIndex={-1}
                role="region"
                aria-live="polite"
                aria-atomic="true"
                initial={
                  reduceMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 0.35, ease: "easeOut" }
                }
                className="rounded-xl bg-foreground text-background p-5 sm:p-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-background/70">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sb-amber-deep" />
                  One possible Jurassic Learning
                  <span className="align-super text-xs text-sb-amber-deep">™</span>{" "}
                  response
                </div>
                <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed">
                  <strong className="text-sb-amber-deep">Claim.</strong> The
                  librarian is protecting the books from a quiet danger.{" "}
                  <strong className="text-sb-amber-deep">Evidence.</strong> Every
                  book is back by lunchtime, dry, intact, and arranged
                  exactly as before.{" "}
                  <strong className="text-sb-amber-deep">Interpretation.</strong>{" "}
                  This suggests her nightly rounds were not routine but
                  deliberate care during a season she could not name.{" "}
                  <strong className="text-sb-amber-deep">Warrant.</strong> The story
                  shows that protection sometimes looks like ordinary work
                  done in silence.
                </p>
                <p className="mt-4 text-sm text-background/80 leading-relaxed">
                  There is no single correct answer here. This is a thinking
                  move, not a grade. This is the kind of thinking the
                  diagnostic helps place.
                </p>
              </motion.div>
            ) : null}
          </div>
        </div>

        {/* Final CTA bar */}
        <div className="mt-8 text-center">
          <p className="text-[15px] md:text-base text-primary-foreground/85 mb-4 max-w-xl mx-auto leading-relaxed">
            Want to know your child&rsquo;s starting level?
          </p>
          <Link href="/book-diagnostic" className={JE_CTA_PRIMARY_LIGHT}>
            Book a Student Thinking Diagnostic
            <ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
          </Link>
          <p className="mt-4 text-sm text-primary-foreground/80 max-w-md mx-auto">
            We do not promise scores. The teacher always has the final word on
            placement and progress.
          </p>
        </div>
      </div>
    </section>
  );
}
