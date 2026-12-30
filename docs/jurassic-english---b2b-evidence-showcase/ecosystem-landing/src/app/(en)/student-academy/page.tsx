import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { StudentAcademyOverhaul } from "@/components/student-academy/StudentAcademyOverhaul";
import { familyRewardsMode } from "@/lib/familyRewards/flag";

// Sprint 3A — page-level structured data.
//
// Course: describes Jurassic Learning™ Student Academy as an educational
// program. No offers, prices, ratings, reviews, accreditation claims, or
// guarantee fields per spec — only public-safe facts already visible on
// the rendered page.
const STUDENT_ACADEMY_COURSE_LD = {
  "@context": "https://schema.org",
  "@type": "Course",
  "@id": "https://jurassiclearning.com/#student-academy-course",
  name: "Jurassic Learning™ Academy",
  description:
    "A five-level literature-based English program for ages 6–14. Students read real storybooks, explain their ideas with Point + Proof + Explain, and build a written Growth Portfolio of vocabulary logs and revised paragraphs.",
  url: "https://jurassiclearning.com/student-academy",
  provider: { "@id": "https://jurassiclearning.com/#organization" },
  educationalLevel:
    "Level 1 to Level 5; CEFR Pre-A1 through C1 reading, speaking, writing, and reasoning.",
  inLanguage: "en",
};

const STUDENT_ACADEMY_WEBPAGE_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": "https://jurassiclearning.com/student-academy#webpage",
  url: "https://jurassiclearning.com/student-academy",
  name: "Academy: Literature-Based English | Jurassic Learning",
  description:
    "Literature-based English for ages 6–14: real storybooks, speaking, evidence-backed writing and a Growth Portfolio. Start with a 45-minute consultation.",
  isPartOf: { "@id": "https://jurassiclearning.com/#website" },
  about: { "@id": "https://jurassiclearning.com/#student-academy-course" },
  inLanguage: "en",
};

// Phase 5 Sprint F — BreadcrumbList JSON-LD: Home → Student Academy.
// Two-level breadcrumb. /student-academy is the program landing page
// itself, so there is no deeper hierarchy to encode here.
const STUDENT_ACADEMY_BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": "https://jurassiclearning.com/student-academy#breadcrumb",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://jurassiclearning.com/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Academy",
      item: "https://jurassiclearning.com/student-academy",
    },
  ],
};

export const metadata: Metadata = {
  title:
    "Academy: Literature-Based English | Jurassic Learning",
  description:
    "Literature-based English for ages 6–14: real storybooks, speaking, evidence-backed writing and a Growth Portfolio. Start with a 45-minute consultation.",
  alternates: {
    canonical: "/student-academy",
    languages: { en: "/student-academy", vi: "/vi/student-academy", "x-default": "/student-academy" },
  },
  openGraph: {
    title:
      "Jurassic Learning™ Academy | Literature-Based English Thinking",
    description:
      "A literature-based English thinking pathway for students who need more than tutoring: fluency, academic reasoning, structured writing, speaking confidence, and visible progress.",
    type: "website",
    siteName: "Jurassic Learning™",
    url: "/student-academy",
    images: [
      {
        url: "/images/overhaul/hero-story-expedition.webp",
        width: 1200,
        height: 630,
        alt: "Jurassic Learning™ Academy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jurassic Learning™ Academy",
    description:
      "Read deeper, speak smarter, write stronger, and defend ideas in English. A five-level literature-based pathway.",
    images: [
      "/images/overhaul/hero-story-expedition.webp",
    ],
  },
};

const studentAcademyThemeCss = `
  .sa-theme {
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
  .sa-theme [data-slot="button"] { border-radius: 9999px; }
  .sa-theme [data-slot="badge"]  { border-radius: 9999px; }
  .sa-theme [data-slot="card"] {
    border-radius: 1rem;
    box-shadow: inset 0 0 0 1px #E3D6B8 !important;
  }
  .sa-theme h1, .sa-theme h2, .sa-theme h3 {
    letter-spacing: -0.01em;
  }
`;

export default function StudentAcademyPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: studentAcademyThemeCss }} />
      <JsonLd data={STUDENT_ACADEMY_COURSE_LD} id="ld-sa-course" />
      <JsonLd data={STUDENT_ACADEMY_WEBPAGE_LD} id="ld-sa-webpage" />
      <JsonLd data={STUDENT_ACADEMY_BREADCRUMB_LD} id="ld-sa-breadcrumb" />
      <div className="sa-theme">
        <StudentAcademyOverhaul familyRewards={familyRewardsMode() !== "off"} />
      </div>
    </>
  );
}
