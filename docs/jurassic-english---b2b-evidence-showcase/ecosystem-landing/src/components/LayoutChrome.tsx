"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import { BotUIChat } from "./BotUIChat";
import { StudentAcademyFooter } from "./StudentAcademyFooter";
import { isSaBotRouteAllowed } from "@/lib/saBotRoutes";
import { ROUTE as FAMILY_REWARDS_ROUTE } from "@/lib/familyRewards/terms";

// Client-side chrome wrapper. Decides which footer to render and whether
// the Student Academy bot should mount, based on the current pathname.
// Lives below `<main>` in the root layout so it remains scoped to the
// app shell without affecting page rendering.

function MinimalEcosystemFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="py-12 border-t border-primary/10 bg-primary text-primary-foreground mt-20">
      <div className="container mx-auto px-4 text-center">
        <div className="flex items-center justify-center mb-6 opacity-90">
          <span className="font-sans font-semibold text-2xl tracking-tight text-primary-foreground">
            Jurassic Learning
            <span className="text-xs align-top text-jurassic-accent">™</span>
          </span>
        </div>
        <p className="text-primary-foreground/60 text-sm max-w-xl mx-auto mb-8">
          A five-level literature-based learning ecosystem that helps
          students read deeply, speak clearly, write with evidence, and
          think in English.
        </p>
        <div className="flex justify-center gap-6 text-sm text-primary-foreground/60">
          <Link
            href="/evidence"
            className="hover:text-white transition-colors"
          >
            Claims &amp; Evidence Policy
          </Link>
          <span>© {year} Jurassic Learning™</span>
        </div>
      </div>
    </footer>
  );
}

// Routes that carry the academy footer. The bot stays scoped to
// /student-academy alone (isSaBotRouteAllowed); the Family Rewards page
// shares the footer but not the bot.
function isAcademyFooterRoute(pathname: string, familyRewards: boolean) {
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return path === "/student-academy" || (familyRewards && path === FAMILY_REWARDS_ROUTE) || path.startsWith(`${FAMILY_REWARDS_ROUTE}/account`);
}

export function LayoutChrome({ familyRewards = false }: { familyRewards?: boolean }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();

  const isStudentAcademy = isSaBotRouteAllowed(pathname);
  const academyFooter = isAcademyFooterRoute(pathname, familyRewards);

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
      {academyFooter ? <StudentAcademyFooter familyRewards={familyRewards} /> : <MinimalEcosystemFooter />}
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
