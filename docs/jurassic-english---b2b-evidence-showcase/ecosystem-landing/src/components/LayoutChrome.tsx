"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import { BotUIChat } from "./BotUIChat";
import { AcademyFooter } from "./AcademyFooter";
import { isSaBotRouteAllowed } from "@/lib/saBotRoutes";
import { ROUTE as FAMILY_REWARDS_ROUTE } from "@/lib/familyRewards/terms";

// Client-side chrome wrapper: the site footer, in the page's language, and
// the Student Academy bot where the current pathname allows it.
// Lives below `<main>` in the root layout so it remains scoped to the
// app shell without affecting page rendering.

// Pages whose footer may name the Family Rewards programme while it is open.
// The bot stays scoped to /student-academy alone (isSaBotRouteAllowed).
function showsFamilyRewards(pathname: string, familyRewards: boolean) {
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return familyRewards && (path === "/student-academy" || path === FAMILY_REWARDS_ROUTE || path.startsWith(`${FAMILY_REWARDS_ROUTE}/account`));
}

export function LayoutChrome({ familyRewards = false }: { familyRewards?: boolean }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  const isStudentAcademy = isSaBotRouteAllowed(pathname);
  const lang = pathname === "/vi" || pathname.startsWith("/vi/") ? "vi" : "en";

  const handleBotNavigate = useCallback(
    (path: string) => {
      // Same-page anchor navigation should use the browser's hash handling
      // so the page scrolls to the heading instead of forcing a re-render.
      if (path.startsWith("/student-academy#") && pathname === "/student-academy") {
        const hashIndex = path.indexOf("#");
        if (hashIndex !== -1) {
          const hash = path.slice(hashIndex);
          window.location.hash = hash;
          return;
        }
      }
      router.push(path);
    },
    [pathname, router],
  );

  return (
    <>
      <AcademyFooter lang={lang} familyRewards={showsFamilyRewards(pathname, familyRewards)} />
      {isStudentAcademy ? (
        <BotUIChat
          currentPathname={pathname}
          onNavigate={handleBotNavigate}
        />
      ) : null}
    </>
  );
}

export default LayoutChrome;
