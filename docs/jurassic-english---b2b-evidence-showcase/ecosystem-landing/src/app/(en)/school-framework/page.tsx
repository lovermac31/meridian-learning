import type { Metadata } from "next";
import Link from "next/link";
import {
  EvidenceSafeClaimBox,
  ThisIsForBlock,
  PathwayFooterWarning,
} from "@/components/shared-ui";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSignature,
  GraduationCap,
  Layers,
  PhoneCall,
} from "lucide-react";
import {
  jeThemeCss,
  JE_CTA_PRIMARY_DARK,
  JE_CTA_GLASS_DARK,
  JE_EYEBROW_DARK,
  JE_EYEBROW_LIGHT,
} from "@/lib/jeTheme";
import { JsonLd } from "@/components/JsonLd";
import { ClosingBand } from "@/components/ClosingBand";
import { HeroColumns, HeroPicture } from "@/components/HeroPicture";
import { SchoolProof } from "@/components/SchoolProof";

// Sprint 3A — page-level structured data.
const SCHOOL_FRAMEWORK_WEBPAGE_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://jurassiclearning.com/school-framework#webpage",
  url: "https://jurassiclearning.com/school-framework",
  name: "School Framework | Jurassic Learning™",
  description:
    "A coherent literature-based English curriculum for schools and centers: curriculum alignment, teacher consistency and visible portfolio evidence.",
  isPartOf: { "@id": "https://jurassiclearning.com/#website" },
  about: { "@id": "https://jurassiclearning.com/#organization" },
  audience: {
    "@type": "EducationalAudience",
    educationalRole: "school",
  },
  inLanguage: "en",
};

// Page-specific metadata (Sprint 1 — preserved unchanged in Sprint 2).
export const metadata: Metadata = {
  title: "School Framework | Jurassic Learning™",
  description:
    "A coherent literature-based English curriculum for schools and centers: curriculum alignment, teacher consistency and visible portfolio evidence.",
  alternates: {
    canonical: "/school-framework",
  },
  openGraph: {
    title: "School Framework | Jurassic Learning™",
    description:
      "Curriculum coherence, teacher consistency, visible portfolio evidence, and a premium academic English pathway for schools and centers.",
    type: "website",
    siteName: "Jurassic Learning™",
    url: "/school-framework",
    images: [
      {
        url: "/images/student-academy-page/student-academy-hero.webp",
        width: 1200,
        height: 630,
        alt: "Jurassic Learning™ School Framework",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "School Framework | Jurassic Learning™",
    description:
      "Curriculum coherence, teacher consistency, visible portfolio evidence, and a premium academic English pathway for schools and centers.",
    images: ["/images/student-academy-page/student-academy-hero.webp"],
  },
};

const sfThemeCss = jeThemeCss("sf-theme");

export default function SchoolFramework() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: sfThemeCss }} />
      <JsonLd data={SCHOOL_FRAMEWORK_WEBPAGE_LD} id="ld-school-framework" />
      <div className="sf-theme bg-background">
        {/* Hero — premium dark pattern matching SA + ID + DRE + Evidence */}
        <section
          aria-labelledby="sf-hero-heading"
          className="relative overflow-hidden bg-primary text-primary-foreground"
        >
          <div className="container mx-auto max-w-[calc(1240px+3rem)] px-6 py-20 lg:py-24 relative">
            <HeroColumns
              picture={
                <HeroPicture
                  name="small-reading-circle"
                  alt="Drawing of a small reading circle: a teacher and five children sit on a rug with open picture books while one child explains an idea"
                />
              }
            >
              <Badge variant="outline" className={JE_EYEBROW_DARK}>
                <Building2 className="w-3 h-3" />
                Schools &amp; centers
              </Badge>
              <h1
                id="sf-hero-heading"
                className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] mb-5 text-primary-foreground"
              >
                Jurassic Learning
                <span className="ml-0.5 align-super text-base text-accent">™</span>{" "}
                School Framework
                <span className="mt-3 block text-[length:var(--title-card)] font-normal leading-snug text-accent">
                  A coherent literature-based{" "}
                  <br className="sm:hidden" />
                  English curriculum.
                </span>
              </h1>
              <p className="text-lg md:text-xl leading-relaxed text-primary-foreground/80 mb-2 max-w-2xl">
                For schools that want one clear plan, steady teaching and progress they can see. The goal is a strong path in academic English.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="https://jurassiclearning.com/discovery" className={JE_CTA_PRIMARY_DARK}>
                  Book a Discovery Call
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
                <a href="#real-pages" className={JE_CTA_GLASS_DARK}>
                  See a real lesson plan
                </a>
              </div>
            </HeroColumns>
          </div>
        </section>

        <SchoolProof locale="en" source="school-framework" base="https://jurassiclearning.com" width="max-w-[1240px]" />

        {/* Body */}
        <section
          aria-labelledby="sf-body-heading"
          className="py-16 md:py-20 px-6 bg-background"
        >
          <h2 id="sf-body-heading" className="sr-only">
            School framework detail
          </h2>
          <div className="container mx-auto max-w-[1240px] space-y-20 md:space-y-24">
            {/* The Institutional Problem */}
            <section aria-labelledby="sf-problem-heading">
              <div className="mb-8 max-w-3xl">
                <Badge variant="outline" className={JE_EYEBROW_LIGHT}>
                  Why schools come to us
                </Badge>
                <h2
                  id="sf-problem-heading"
                  className="text-3xl font-bold text-primary leading-[1.2]"
                >
                  The institutional problem.
                </h2>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  {
                    title: "Fragmented curriculum",
                    desc: "No clear progression between levels or disjointed materials.",
                  },
                  {
                    title: "Inconsistent delivery",
                    desc: "Too much depends on each teacher, so quality varies.",
                  },
                  {
                    title: "Unclear evidence",
                    desc: "Parents demand proof of progress, but centers lack visible artifacts.",
                  },
                ].map((item) => (
                  <Card
                    key={item.title}
                    className="border border-destructive/15 bg-destructive/5"
                  >
                    <CardContent className="p-6">
                      <span className="inline-flex w-9 h-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive mb-4">
                        <AlertTriangle className="w-4 h-4" />
                      </span>
                      <h3 className="font-bold text-destructive mb-2 text-lg">
                        {item.title}
                      </h3>
                      <p className="text-sm text-foreground/75 leading-relaxed">
                        {item.desc}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="mt-8">
                <ThisIsForBlock
                  isFor="Schools and centers that want one clear plan and support for their teachers."
                  isNotFor="A single-student tutoring package."
                />
              </div>
            </section>

            {/* What the Framework Provides */}
            <section
              id="overview"
              aria-labelledby="sf-overview-heading"
            >
              <div className="rounded-2xl bg-primary text-primary-foreground p-8 md:p-12">
                <div className="mb-8 max-w-3xl">
                  <Badge variant="outline" className={JE_EYEBROW_DARK}>
                    What you get
                  </Badge>
                  <h2
                    id="sf-overview-heading"
                    className="text-3xl font-bold leading-[1.2] text-primary-foreground"
                  >
                    What the framework provides.
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 gap-x-12 gap-y-4 max-w-3xl">
                  {[
                    "Level 1–5 curriculum map",
                    "Teacher training",
                    "Assessment rubrics",
                    "Parent reporting",
                    "Neuroinclusive learning support",
                    "Implementation review",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                      <span className="font-medium text-base text-primary-foreground/90 leading-snug">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Center & School Benefits */}
            <section aria-labelledby="sf-benefits-heading">
              <div className="mb-8 max-w-3xl">
                <Badge variant="outline" className={JE_EYEBROW_LIGHT}>
                  Two audiences
                </Badge>
                <h2
                  id="sf-benefits-heading"
                  className="text-3xl font-bold text-primary leading-[1.2]"
                >
                  Center and school benefits.
                </h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-white border border-primary/10">
                  <CardContent className="p-7 md:p-8">
                    <div className="flex items-center gap-3 mb-5">
                      <span className="inline-flex w-10 h-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <Building2 className="w-5 h-5" />
                      </span>
                      <h3 className="text-2xl font-bold text-primary">
                        Center benefits
                      </h3>
                    </div>
                    <ul className="space-y-3">
                      {[
                        "Differentiation from generic English centers",
                        "Higher-value academic positioning",
                        "Scalable cohort model",
                        "Clearer parent communication",
                        "Teacher delivery consistency",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          />
                          <span className="text-[15px] text-foreground/85 leading-snug">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-white border border-primary/10">
                  <CardContent className="p-7 md:p-8">
                    <div className="flex items-center gap-3 mb-5">
                      <span className="inline-flex w-10 h-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <GraduationCap className="w-5 h-5" />
                      </span>
                      <h3 className="text-2xl font-bold text-primary">
                        School benefits
                      </h3>
                    </div>
                    <ul className="space-y-3">
                      {[
                        "Standards-informed progression",
                        "Academic English pathway",
                        "Teacher calibration",
                        "Visible portfolio evidence",
                        "Stronger curriculum identity",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          />
                          <span className="text-[15px] text-foreground/85 leading-snug">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Proof — claims-safe statement box */}
            <section aria-labelledby="sf-proof-heading">
              <h2 id="sf-proof-heading" className="sr-only">
                Claims and Evidence
              </h2>
              <EvidenceSafeClaimBox
                approvedClaim="The framework is designed to generate visible learning evidence through student portfolios, writing samples, classroom discussion records, and teacher assessment rubrics."
                unsupportedClaimToAvoid="Our program guarantees higher exam scores."
                evidenceType={[
                  "Portfolios",
                  "Writing Samples",
                  "Discussion Records",
                  "Teacher Rubrics",
                ]}
              />
            </section>

            <PathwayFooterWarning
              text="Looking for individual student support instead?"
              linkText="Explore Jurassic Learning™ Kids Academy"
              href="/student-academy"
            />
          </div>
        </section>

        {/*
          Phase 14 — Institutional service ladder. /school-framework was
          the sole entry point for school-side visitors but only linked
          deeper into the parent funnel (/student-academy, /evidence).
          This block surfaces the existing institutional routes
          (/audit-sprint, /discovery, /methodology, /framework, /get-started)
          so school leaders can see and reach the full service ladder
          from this page. All targets are real public routes — no new
          rewrites or routes were added. Cards are real <Link> anchors
          with focus-visible rings; icons are decorative (aria-hidden).
        */}
        <section
          aria-labelledby="sf-institutional-pathway-heading"
          className="py-16 md:py-20 px-6 bg-background"
        >
          <div className="container mx-auto max-w-[1240px]">
            <div className="mb-8 max-w-3xl">
              <Badge variant="outline" className={JE_EYEBROW_LIGHT}>
                Institutional pathway
              </Badge>
              <h2
                id="sf-institutional-pathway-heading"
                className="text-3xl font-bold text-primary leading-[1.2]"
              >
                Where to go next.
              </h2>
              <p className="mt-3 text-base text-foreground/75 max-w-2xl leading-relaxed">
                For school leaders, academic directors and centre owners. See how the lessons fit your school, how we teach, and how licensing works.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                {
                  href: "/audit-sprint",
                  icon: ClipboardCheck,
                  title: "Curriculum Coherence Audit Sprint",
                  desc: "A focused review of curriculum, materials, and teacher practice with an implementation roadmap.",
                },
                {
                  href: "/discovery",
                  icon: PhoneCall,
                  title: "Discovery Call",
                  desc: "A structured consultation for curriculum alignment, teacher training, or licensing.",
                },
                {
                  href: "/methodology",
                  icon: Layers,
                  title: "Methodology",
                  desc: "The Jurassic Thinking Cycle™ — the four-stage reasoning architecture behind every lesson.",
                },
                {
                  href: "/framework",
                  icon: BookOpen,
                  title: "Framework",
                  desc: "How the curriculum integrates the Thinking Cycle, CEFR progression, and ecocentric pedagogy.",
                },
                {
                  href: "/get-started?interest=school_licensing",
                  icon: FileSignature,
                  title: "School Licensing",
                  desc: "Licensing pathways for schools, academies, and institutional programmes.",
                },
                {
                  href: "/get-started?interest=curriculum_review",
                  icon: Compass,
                  title: "Curriculum Review",
                  desc: "Review of progression, standards fit, text selection, and assessment architecture.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col rounded-xl border border-primary/10 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_14px_28px_-14px_rgba(16,24,32,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <span className="inline-flex w-9 h-9 items-center justify-center rounded-lg bg-accent/10 text-accent mb-4">
                      <Icon aria-hidden="true" className="w-4 h-4" />
                    </span>
                    <span className="font-heading text-lg md:text-xl font-semibold text-primary leading-snug mb-2">
                      {item.title}
                    </span>
                    <span className="text-sm text-foreground/75 leading-snug">
                      {item.desc}
                    </span>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sb-amber-deep">
                      Open
                      <ArrowRight aria-hidden="true" className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* The closing. Its words and both addresses are the Sprint 1 school block's, unchanged. */}
        <ClosingBand
          art="teacher-resource-desk"
          eyebrow="Ready to take the next step?"
          title="Want to explore this framework for your school?"
          body={
            <>
              Review the framework, then contact Jurassic Learning<span className="align-super text-xs">™</span>{" "}
              to discuss curriculum alignment, teacher training, or a school pilot.
            </>
          }
          action={
            <a href="https://jurassiclearning.com/get-started" className="atlas-button">
              Get Started
              <ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
            </a>
          }
          links={<Link href="/evidence" className="atlas-closing-link">View the Evidence Policy</Link>}
        />
      </div>
    </>
  );
}
