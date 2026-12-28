import type { Metadata } from "next";
import Link from "next/link";
import { ProofRoadmap } from "@/components/shared-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  CheckCircle2,
  LineChart,
  MessageSquare,
  PenTool,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  jeThemeCss,
  JE_EYEBROW_DARK,
  JE_EYEBROW_LIGHT,
} from "@/lib/jeTheme";
import { ClosingBand } from "@/components/ClosingBand";
import { JsonLd } from "@/components/JsonLd";
import { HeroColumns, HeroPage } from "@/components/HeroPicture";

// Sprint 3A — page-level structured data.
const EVIDENCE_WEBPAGE_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://jurassiclearning.com/evidence#webpage",
  url: "https://jurassiclearning.com/evidence",
  name: "Evidence and Responsible Claims | Jurassic Learning™",
  description:
    "How Jurassic Learning™ tracks learning through visible student work, diagnostic evidence, portfolio artifacts, and teacher-reviewed progress.",
  isPartOf: { "@id": "https://jurassiclearning.com/#website" },
  about: { "@id": "https://jurassiclearning.com/#organization" },
  inLanguage: "en",
};

// Page-specific metadata (Sprint 1 — preserved unchanged in Sprint 2).
export const metadata: Metadata = {
  title:
    "Evidence and Responsible Claims | Jurassic Learning™",
  description:
    "How Jurassic Learning™ tracks learning through visible student work, diagnostic evidence, portfolio artifacts, and teacher-reviewed progress.",
  alternates: {
    canonical: "/evidence",
  },
  openGraph: {
    title:
      "Evidence and Responsible Claims | Jurassic Learning™",
    description:
      "Visible student work, diagnostic evidence, portfolio artifacts, and teacher-reviewed progress — the Jurassic Learning™ Claims and Evidence Policy.",
    type: "website",
    siteName: "Jurassic Learning™",
    url: "/evidence",
    images: [
      {
        url: "/images/student-academy-page/student-academy-hero.webp",
        width: 1200,
        height: 630,
        alt: "Jurassic Learning™ Claims and Evidence Policy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Evidence and Responsible Claims | Jurassic Learning™",
    description:
      "How Jurassic Learning™ tracks learning through visible student work, diagnostic evidence, portfolio artifacts, and teacher-reviewed progress.",
    images: ["/images/student-academy-page/student-academy-hero.webp"],
  },
};

const evidenceThemeCss = jeThemeCss("evi-theme");

export default function EvidencePolicy() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: evidenceThemeCss }} />
      <JsonLd data={EVIDENCE_WEBPAGE_LD} id="ld-evidence" />
      <div className="evi-theme bg-background">
        {/* Hero — premium dark pattern matching SA + ID + DRE */}
        <section
          aria-labelledby="evi-hero-heading"
          className="relative overflow-hidden bg-primary text-primary-foreground"
        >
          <div className="container mx-auto max-w-[calc(1240px+3rem)] px-6 py-20 lg:py-24 relative">
            <HeroColumns
              picture={
                <HeroPage
                  name="claim-evidence"
                  alt="Workbook page with a table for the claim, the evidence, the interpretation and the warrant, and lines for the finished paragraph"
                  book="A real page from the Level 2 Student Workbook"
                />
              }
            >
              <Badge variant="outline" className={JE_EYEBROW_DARK}>
                <ShieldCheck className="w-3 h-3" />
                Claims policy
              </Badge>
              <h1
                id="evi-hero-heading"
                className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] mb-5 text-primary-foreground"
              >
                Evidence, student progress, and responsible claims.
              </h1>
              <p className="text-lg md:text-xl leading-relaxed text-primary-foreground/80 max-w-2xl">
                Jurassic Learning<span className="align-super text-xs text-accent">™</span>{" "}
                tracks learning through visible student work, diagnostic
                evidence, portfolio artifacts, and teacher-reviewed progress.
              </p>
              <p className="mt-4 text-sm text-primary-foreground/80 max-w-xl">
                We do not promise scores. The teacher always has the final
                word.
              </p>
            </HeroColumns>
          </div>
        </section>

        {/* Body */}
        <section
          aria-labelledby="evi-body-heading"
          className="py-16 md:py-20 px-6 bg-background"
        >
          <h2 id="evi-body-heading" className="sr-only">
            Evidence policy detail
          </h2>
          <div className="container mx-auto max-w-[1240px] space-y-20 md:space-y-24">
            {/* What We Track */}
            <section aria-labelledby="evi-track-heading">
              <div className="mb-8 max-w-3xl">
                <Badge variant="outline" className={JE_EYEBROW_LIGHT}>
                  Visible learning evidence
                </Badge>
                <h2
                  id="evi-track-heading"
                  className="text-3xl font-bold text-primary leading-[1.2]"
                >
                  What we track.
                </h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { icon: PenTool, text: "Diagnostic writing samples" },
                  { icon: MessageSquare, text: "Speaking samples" },
                  { icon: CheckCircle2, text: "CEIW paragraphs" },
                  { icon: PenTool, text: "Essay revisions" },
                  { icon: LineChart, text: "Growth Portfolio entries" },
                  { icon: BookOpen, text: "Reflection records" },
                  { icon: UserCheck, text: "Teacher rubric notes" },
                  { icon: ShieldCheck, text: "Parent progress reports" },
                ].map((item, i) => (
                  <Card
                    key={`${item.text}-${i}`}
                    className="bg-white border border-primary/10 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgba(16,24,32,0.25)] transition-all"
                  >
                    <CardContent className="p-5 flex flex-col items-center text-center gap-3">
                      <span className="inline-flex w-9 h-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <item.icon className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-medium text-foreground/85 leading-snug">
                        {item.text}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* What We Do Not Claim Yet */}
            <section aria-labelledby="evi-not-claim-heading">
              <Card className="border border-destructive/15 bg-destructive/5">
                <CardContent className="p-7 md:p-9">
                  <div className="flex items-start gap-4 mb-4">
                    <span className="inline-flex w-10 h-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                      <ShieldAlert className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="atlas-eyebrow mb-1">
                        Public denial
                      </p>
                      <h2
                        id="evi-not-claim-heading"
                        className="text-2xl font-bold text-destructive leading-[1.2]"
                      >
                        What we do not claim yet.
                      </h2>
                    </div>
                  </div>
                  <p className="text-[15px] md:text-base text-foreground/85 leading-relaxed font-medium">
                    Until sufficient pilot data has been collected, Jurassic
                    Learning<span className="align-super text-xs text-accent">™</span>{" "}
                    does not claim guaranteed score increases, guaranteed
                    IELTS bands, guaranteed school admission, or
                    statistically proven outcomes.
                  </p>
                </CardContent>
              </Card>
            </section>

            {/* What We Can Responsibly Say */}
            <section aria-labelledby="evi-responsibly-heading">
              <Card className="border border-primary/15 bg-primary/5">
                <CardContent className="p-7 md:p-9">
                  <div className="flex items-start gap-4 mb-4">
                    <span className="inline-flex w-10 h-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <CheckCircle2 className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="atlas-eyebrow mb-1">
                        Responsible position
                      </p>
                      <h2
                        id="evi-responsibly-heading"
                        className="text-2xl font-bold text-primary leading-[1.2]"
                      >
                        What we can responsibly say.
                      </h2>
                    </div>
                  </div>
                  <p className="text-[15px] md:text-base text-foreground/85 leading-relaxed font-medium">
                    Jurassic Learning<span className="align-super text-xs text-accent">™</span>{" "}
                    is designed to develop the underlying skills connected to
                    academic English performance: reading comprehension,
                    evidence use, argument structure, speaking confidence,
                    reflection, and academic vocabulary.
                  </p>
                </CardContent>
              </Card>
            </section>

            {/* Future Evidence Roadmap */}
            <section aria-labelledby="evi-roadmap-heading">
              <div className="mb-8 max-w-3xl">
                <Badge variant="outline" className={JE_EYEBROW_LIGHT}>
                  Roadmap
                </Badge>
                <h2
                  id="evi-roadmap-heading"
                  className="text-3xl font-bold text-primary leading-[1.2]"
                >
                  Future evidence roadmap.
                </h2>
              </div>
              <ProofRoadmap />
            </section>

          </div>
        </section>

        {/* CTA: sample portfolio request */}
        <ClosingBand
          art="world-archive"
          eyebrow="Sample portfolio"
          title="Want to see our progress?"
          body="We are actively building our portfolio of evidence. Reach out to see anonymized samples of student work and cognitive mapping."
          action={
            <Link href="/book-diagnostic" className="atlas-button">
              Request Sample Portfolio Evidence
            </Link>
          }
        />
      </div>
    </>
  );
}
