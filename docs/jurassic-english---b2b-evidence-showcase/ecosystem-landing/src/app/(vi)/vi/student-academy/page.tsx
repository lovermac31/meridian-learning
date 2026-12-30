import type { Metadata } from "next";
import { StudentAcademyOverhaul } from "@/components/student-academy/StudentAcademyOverhaul";
import { familyRewardsMode } from "@/lib/familyRewards/flag";

// Vietnamese teaching copy awaits native review.
export const metadata: Metadata = {
  title: "Học viện Jurassic Learning | Tiếng Anh qua truyện",
  description: "Năm cấp độ đọc hiểu, luyện nói và viết tiếng Anh cùng thầy Jay cho trẻ 6–14 tuổi tại Hà Nội và trực tuyến.",
  alternates: { canonical: "/vi/student-academy", languages: { en: "/student-academy", vi: "/vi/student-academy", "x-default": "/student-academy" }, },
};

export default function AcademyVietnamese() {
  return <StudentAcademyOverhaul vi familyRewards={familyRewardsMode() !== "off"} />;
}
