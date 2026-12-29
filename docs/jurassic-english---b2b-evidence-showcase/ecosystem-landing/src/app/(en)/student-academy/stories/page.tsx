import type { Metadata } from "next";
import { LevelStories } from "@/components/student-academy/LevelStories";
import { STORIES_PATH, STORIES_VI_PATH } from "@/lib/academy/levelBooks";

// Story collections for the five Student Academy levels (English). The Vietnamese twin is
// /vi/student-academy/stories; both render src/components/student-academy/LevelStories.tsx.

export const metadata: Metadata = {
  title: "Level stories | Jurassic Learning™ Kids Academy",
  description:
    "Two original Jurassic Learning storybooks for each Kids Academy level, and the next step with Mr. Jay.",
  alternates: { canonical: STORIES_PATH, languages: { en: STORIES_PATH, vi: STORIES_VI_PATH, 'x-default': STORIES_PATH } },
  openGraph: {
    title: "Level stories | Jurassic Learning™ Kids Academy",
    description: "Two original Jurassic Learning storybooks for each Kids Academy level, and the next step with Mr. Jay.",
    type: "website",
    siteName: "Jurassic Learning™",
    locale: "en_US",
    url: STORIES_PATH,
    images: [{ url: "/images/overhaul/hero-story-expedition.webp", width: 1200, height: 630, alt: "Jurassic Learning™ Kids Academy" }],
  },
};

export default function LevelStoriesPage() {
  return <LevelStories locale="en" />;
}
