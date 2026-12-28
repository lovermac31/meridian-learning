import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, BookOpen, Compass, Target } from "lucide-react";

// Phase 12 Task C — Diagnostic bridge.
//
// Purpose: a compact conversion bridge that sits BETWEEN the interactive
// PathwayExplorer and the ParentEvidencePanel. The page already gives a
// parent the "what" of the pathway; this block answers the "where do I
// start?" question explicitly and pushes them toward /book-diagnostic.
//
// Design: light parchment card, 2-column desktop / stacked mobile, three
// small proof points (what the diagnostic will look at) and a clear
// primary CTA. No claims-risk language. Server-rendered (no client state).

const JE_CTA_PRIMARY_LIGHT =
  "atlas-button";
const JE_CTA_OUTLINE_LIGHT =
  "atlas-button-outline";
const JE_EYEBROW_LIGHT =
  "atlas-eyebrow mb-3 min-h-0 items-baseline justify-start gap-[0.6rem] rounded-none border-0 bg-transparent px-0 py-0 text-sm font-bold text-sb-amber-deep [&>svg]:hidden";

const proofPoints = [
  {
    icon: BookOpen,
    label: "Current English level",
  },
  {
    icon: Compass,
    label: "Reasoning and writing needs",
  },
  {
    icon: Target,
    label: "Recommended pathway level",
  },
] as const;

export function DiagnosticBridge() {
  return (
    <section
      aria-labelledby="diagnostic-bridge-heading"
      className="py-14 md:py-16 px-6 bg-background"
    >
      <div className="container mx-auto max-w-[1240px]">
        <Card className="bg-white border border-primary/10 overflow-hidden">
          <CardContent className="p-6 md:p-10">
            <div className="grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-10 items-center">
              {/* Left column — copy + CTAs */}
              <div>
                <Badge variant="outline" className={JE_EYEBROW_LIGHT}>
                  Bridge to your next step
                </Badge>
                <h2
                  id="diagnostic-bridge-heading"
                  className="text-3xl font-bold text-primary leading-[1.2] mb-4"
                >
                  The demo shows the pathway. The diagnostic finds the starting
                  point.
                </h2>
                <p className="text-[15px] md:text-base text-foreground/75 leading-relaxed mb-6">
                  Every learner enters the pathway differently. The Student
                  Thinking Diagnostic helps us understand your child&rsquo;s
                  current reading, reasoning, speaking, and writing needs
                  before recommending a starting level.
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:[&>a]:whitespace-nowrap gap-3">
                  <Link
                    href="/book-diagnostic"
                    className={JE_CTA_PRIMARY_LIGHT}
                  >
                    Book a Student Thinking Diagnostic
                  </Link>
                  <Link href="/student-academy" className={JE_CTA_OUTLINE_LIGHT}>
                    Back to Kids Academy
                  </Link>
                </div>
              </div>

              {/* Right column — proof points */}
              <div className="rounded-2xl bg-sb-cream border border-primary/5 p-5 md:p-6">
                <p className="text-sm font-semibold text-foreground/75 mb-4">
                  What the diagnostic looks at
                </p>
                <ul className="space-y-3">
                  {proofPoints.map((point) => {
                    const Icon = point.icon;
                    return (
                      <li
                        key={point.label}
                        className="flex items-start gap-3"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-primary/10 text-primary"
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-sm md:text-[15px] font-medium text-foreground/85 leading-snug">
                          {point.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-5 inline-flex items-center gap-1.5 text-sm text-foreground/75">
                  <ArrowRight className="w-3 h-3" />
                  Reviewed by your child&rsquo;s teacher.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default DiagnosticBridge;
