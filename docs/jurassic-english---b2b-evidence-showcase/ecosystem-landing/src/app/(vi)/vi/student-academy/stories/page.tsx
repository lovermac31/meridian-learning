import type { Metadata } from "next";
import { LevelStories } from "@/components/student-academy/LevelStories";
import { STORIES_PATH, STORIES_VI_PATH } from "@/lib/academy/levelBooks";

// Vietnamese story collections (W-1, Jay 27 Oct 2026): the same structure as /student-academy/stories. Served on
// jurassiclearning.com through the /vi/student-academy/stories rewrite in the main site's vercel.json.
// Copy is machine-drafted: native read needed.

export const metadata: Metadata = {
  title: "Truyện theo cấp độ | Học viện Jurassic Learning™",
  description: "Hai truyện tranh gốc của Jurassic Learning cho mỗi cấp độ của Học viện, và bước tiếp theo cùng thầy Jay.",
  alternates: { canonical: STORIES_VI_PATH, languages: { en: STORIES_PATH, vi: STORIES_VI_PATH, 'x-default': STORIES_PATH } },
  openGraph: {
    title: "Truyện theo cấp độ | Học viện Jurassic Learning™",
    description: "Hai truyện tranh gốc của Jurassic Learning cho mỗi cấp độ của Học viện, và bước tiếp theo cùng thầy Jay.",
    type: "website",
    siteName: "Jurassic Learning™",
    locale: "vi_VN",
    url: STORIES_VI_PATH,
    images: [{ url: "/images/overhaul/hero-story-expedition.webp", width: 1200, height: 630, alt: "Học viện Jurassic Learning™" }],
  },
};

export default function LevelStoriesViPage() {
  return <LevelStories locale="vi" />;
}
