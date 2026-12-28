import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  BookOpen,
  Compass,
  MessageSquare,
  PenTool,
  ScrollText,
  Users,
} from "lucide-react";
import { PathwayExplorer } from "@/components/interactive-demo/PathwayExplorer";
import { TryOneThinkingMove } from "@/components/interactive-demo/TryOneThinkingMove";
import { DiagnosticBridge } from "@/components/interactive-demo/DiagnosticBridge";
import { MobileStickyConvBar } from "@/components/interactive-demo/MobileStickyConvBar";
import { ClosingBand } from "@/components/ClosingBand";
import { JsonLd } from "@/components/JsonLd";
import { HeroColumns, HeroPage } from "@/components/HeroPicture";
import { parentEvidenceItems } from "@/lib/interactiveDemoLevels";

// Sprint 3A — page-level structured data. WebPage describes the
// Interactive Demo and links it back to the Student Academy course as
// the topic.
const INTERACTIVE_DEMO_WEBPAGE_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://jurassiclearning.com/interactive-demo#webpage",
  url: "https://jurassiclearning.com/interactive-demo",
  name: "Interactive Demo: Academy Pathway | Jurassic Learning™",
  description:
    "Preview how a Jurassic Learning™ student moves from first story claims at Level 1 to advanced exam-transfer reasoning at Level 5.",
  isPartOf: { "@id": "https://jurassiclearning.com/#website" },
  about: { "@id": "https://jurassiclearning.com/#student-academy-course" },
  inLanguage: "en",
};

export const metadata: Metadata = {
  title:
    "Interactive Demo: Academy Pathway | Jurassic Learning™",
  description:
    "Preview how a Jurassic Learning™ student moves from first story claims at Level 1 to advanced exam-transfer reasoning at Level 5, in a guided demo.",
  alternates: {
    canonical: "/interactive-demo",
  },
  openGraph: {
    title:
      "Jurassic Learning™ Kids Academy — Interactive Pathway Demo",
    description:
      "Explore how students move from first story claims to evidence-based interpretation, academic writing, and advanced argument across five levels.",
    type: "website",
    siteName: "Jurassic Learning™",
    url: "/interactive-demo",
    images: [
      {
        url: "/images/student-academy-page/student-academy-hero.webp",
        width: 1200,
        height: 630,
        alt: "Jurassic Learning™ Kids Academy Interactive Demo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jurassic Learning™ Kids Academy Interactive Pathway Demo",
    description:
      "Preview the five-level student thinking pathway, from claim-making to academic argument.",
    images: ["/images/student-academy-page/student-academy-hero.webp"],
  },
};

// Reuse the same theme tokens used on /student-academy so the Interactive
// Demo feels like a natural extension of the Student Academy experience
// rather than a separate technical product.
const interactiveDemoThemeCss = `
  .id-theme {
    --background:           #FAF5E9;
    --foreground:           #14243A;
    --primary:              #1E4D3B;
    --primary-foreground:   #FAF5E9;
    --secondary:            #1E4D3B;
    --secondary-foreground: #FAF5E9;
    --accent:               #A54508;
    --accent-foreground:    #FFFDF8;
    --card:                 #FFFDF8;
    --card-foreground:      #14243A;
    --muted:                #F5EFE0;
    --muted-foreground:     #465266;
    --border:               #E3D6B8;
    --input:                #E3D6B8;
    --ring:                 #A54508;
    font-family: Aptos, "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  }
  .id-theme [data-slot="button"] { border-radius: 9999px; }
  .id-theme [data-slot="badge"]  { border-radius: 9999px; }
  .id-theme [data-slot="card"] {
    border-radius: 1rem;
    box-shadow: inset 0 0 0 1px #E3D6B8 !important;
  }
  .id-theme h1, .id-theme h2, .id-theme h3 {
    letter-spacing: -0.01em;
  }
`;

const JE_CTA_PRIMARY_DARK =
  "atlas-button";
const JE_CTA_GLASS_DARK =
  "atlas-button-outline";
const JE_EYEBROW_LIGHT =
  "atlas-eyebrow mb-3 min-h-0 items-baseline justify-start gap-[0.6rem] rounded-none border-0 bg-transparent px-0 py-0 text-sm font-bold text-sb-amber-deep [&>svg]:hidden";
const JE_EYEBROW_DARK =
  "atlas-eyebrow mb-4 min-h-0 items-baseline justify-start gap-[0.6rem] rounded-none border-0 bg-transparent px-0 py-0 text-sm font-bold text-[#ead7a8] [&>svg]:hidden";

const evidenceIconMap = {
  reading: BookOpen,
  speaking: MessageSquare,
  writing: PenTool,
  reasoning: Compass,
} as const;

function InteractiveDemoHero() {
  return (
    <section
      className="relative overflow-hidden bg-primary text-primary-foreground"
      aria-labelledby="interactive-demo-hero-heading"
    >
      <div className="container mx-auto max-w-[calc(1240px+3rem)] px-6 py-16 md:py-20 lg:py-24 relative">
        <HeroColumns
          picture={
            <HeroPage
              name="odd-one-out"
              alt="Workbook page called Odd one out: rows of four pictures with stars, eggs and dinosaurs, and a line under each row that begins the reason with because"
              book="A real page from Thinking Expeditions Level 1"
            />
          }
        >
          <Badge variant="outline" className={JE_EYEBROW_DARK}>
            <Users className="w-3 h-3 mr-1.5" />
            Demo for parents and students
          </Badge>
          <h1
            id="interactive-demo-hero-heading"
            className="text-balance text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] mb-5 text-primary-foreground"
          >
            See how Jurassic Learning
            <span className="ml-0.5 align-super text-base text-accent">™</span>{" "}
            grows student thinking from{" "}
            <span className="whitespace-nowrap">Level 1</span> to{" "}
            <span className="whitespace-nowrap">Level 5.</span>
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-primary-foreground/80 mb-8 max-w-2xl">
            Preview how students move from first story claims to evidence-based
            interpretation, academic writing, and advanced argument.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/book-diagnostic" className={JE_CTA_PRIMARY_DARK}>
              Book a Student Thinking Diagnostic
            </Link>
            <a href="#try-one-thinking-move" className={JE_CTA_GLASS_DARK}>
              Try the demo
            </a>
          </div>
          <p className="mt-4 text-sm text-primary-foreground/80 max-w-xl">
            We do not promise scores. The teacher always has the final word on
            placement and progress.
          </p>
        </HeroColumns>
      </div>
    </section>
  );
}

function ParentEvidencePanel() {
  return (
    <section
      id="parent-evidence"
      aria-labelledby="parent-evidence-heading"
      className="py-16 md:py-20 px-6 bg-background"
    >
      <div className="container mx-auto max-w-[1240px]">
        <div className="mb-8 max-w-3xl">
          <Badge variant="outline" className={JE_EYEBROW_LIGHT}>
            What parents can see
          </Badge>
          <h2
            id="parent-evidence-heading"
            className="text-3xl font-bold text-primary mb-3 leading-[1.2]"
          >
            Visible learning evidence at every level.
          </h2>
          <p className="text-[15px] md:text-base text-muted-foreground max-w-2xl leading-relaxed">
            Jurassic Learning<span className="align-super text-xs text-sb-amber-deep">™</span>{" "}
            does not ask parents to trust vague progress. Each level produces
            visible learning evidence: claim cards, evidence notes,
            interpretation paragraphs, CEIW writing, reflections, and portfolio
            artifacts.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {parentEvidenceItems.map((item) => {
            const Icon = evidenceIconMap[item.key];
            return (
              <Card
                key={item.key}
                className="bg-card border border-primary/10"
              >
                <CardContent className="p-6">
                  <div className="mb-4 inline-flex w-10 h-10 items-center justify-center rounded-lg bg-accent/10 text-sb-amber-deep">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-primary mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.body}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-10 max-w-3xl mx-auto rounded-2xl bg-sb-cream border border-primary/5 p-5 text-center">
          <p className="text-sm md:text-[15px] text-foreground/75 leading-relaxed">
            <ScrollText className="inline-block w-4 h-4 mr-1.5 align-text-bottom text-sb-amber-deep" />
            Portfolio evidence is reviewed and described by your child&rsquo;s
            teacher. Jurassic Learning<span className="align-super text-xs text-sb-amber-deep">™</span>{" "}
            does not replace teacher judgement — it makes student thinking
            easier to see.
          </p>
        </div>
      </div>
    </section>
  );
}

function FinalConversionSection() {
  return (
    <ClosingBand
      art="rex-expedition"
      eyebrow="Ready to take the next step?"
      title="Not sure where your child should begin?"
      body="That is exactly what the Student Thinking Diagnostic is for. The demo shows the pathway; the diagnostic helps identify the right starting point for your child."
      action={
        <Link href="/book-diagnostic" className="atlas-button">
          Book a Student Thinking Diagnostic
        </Link>
      }
      links={
        <Link href="/student-academy" className="atlas-closing-link">
          Return to Kids Academy
        </Link>
      }
      note={
        <>
          No pressure to enroll immediately. Start with a clear, parent-friendly
          next step.
          {/* Visible-progress / portfolio-evidence claims-safety markers */}
          <span className="block">Visible progress · Portfolio evidence</span>
        </>
      }
    />
  );
}

export default function InteractiveDemoPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: interactiveDemoThemeCss }} />
      <JsonLd data={INTERACTIVE_DEMO_WEBPAGE_LD} id="ld-interactive-demo" />
      {/* The footer keeps the room for the MobileStickyConvBar, so the closing stands directly above it. */}
      <div className="id-theme bg-background">
        <InteractiveDemoHero />
        <PathwayExplorer />
        <TryOneThinkingMove />
        <DiagnosticBridge />
        {/* On the page's own left edge, the title beside the words: the form of the last notes on the main site's pages (GscEditorial). */}
        <section className="px-6 py-12 md:py-16">
          <div className="mx-auto grid max-w-[1240px] gap-x-10 md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-x-16">
            <h2 className="mb-4 text-2xl font-semibold">Try the demo as a conversation, then compare the answers</h2>
            <div className="max-w-[68ch] space-y-4 leading-relaxed">
              <p>Choose one thinking move in the demo and ask the learner to answer before reading any suggested wording. If the response is a claim without a reason, ask which detail supports it. Then invite a second attempt. Keep the two versions separate: the useful observation is what the learner changed after a prompt, rather than whether their first sentence sounded polished. This is a way to use the demonstration, not a scored assessment or a report of a real learner’s progress.</p>
              <p>Parents can note three things: what the learner understood independently, what required a question and what remained unclear. Avoid correcting every language error while the learner is trying to explain an idea. A brief explanation in the learner’s own words can reveal more than a long answer supplied by an adult. The pathway explorer shows how the reasoning demands change across levels; a diagnostic conversation serves a different purpose by considering a learner’s needs. Use the demo to prepare a specific question for that conversation, rather than treating one activity as a placement result or an enrolment decision.</p>
            </div>
          </div>
        </section>
        <ParentEvidencePanel />
        <FinalConversionSection />
      </div>
      <MobileStickyConvBar />
    </>
  );
}
