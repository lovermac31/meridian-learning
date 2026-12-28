"use client";

import "@botui/react/default-theme";
import "./BotUIChat.css";
import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { createBot, type BotuiInterface } from "botui";
import { BotUI, BotUIAction, BotUIMessageList, useBotUIAction } from "@botui/react";
import { MessageSquareMore, X } from "lucide-react";
import { track as vercelTrack } from "@vercel/analytics";
import {
  getSaBotIntentResponse,
  SA_BOT_BACK_TO_MENU_LABEL,
  SA_BOT_BACK_TO_MENU_VALUE,
  SA_BOT_INTENT_OPTIONS,
  SA_BOT_INTENT_PROMPT,
  SA_BOT_WELCOME_MESSAGE,
  type SaBotIntent,
} from "@/lib/saBotConversation";
import {
  isSaBotDestinationAllowed,
  type SaBotDestination,
} from "@/lib/saBotRoutes";
import { OPEN_ACADEMY_CHAT } from "@/lib/openAcademyChat";
import { EDGE_TAB, EDGE_TAB_WORD } from "./edgeTab";

type BotUIChatProps = {
  currentPathname: string;
  onNavigate: (path: string) => void;
};

const CHAT_PANEL_ID = "sa-botui-panel";

function createSaBot() {
  return createBot();
}

// Sprint 3C — telemetry now delegates to @vercel/analytics. Wrapped in a
// try/catch so a failed beacon (offline, ad-block, etc.) never blocks
// the conversation. No PII flows through this function — only event
// names + non-identifying labels (intent, destination_label,
// destination_path, route).
function sendTelemetry(
  eventName: string,
  properties?: Record<string, string | number | boolean | null>,
) {
  try {
    vercelTrack(eventName, properties);
  } catch {
    // Telemetry must never block the conversation.
  }
}

// Keeps the conversation in sight inside the panel's scroll box (the library's own scrolling moves the whole page):
// the visitor's last answer at the top, what follows it below, and the focused first choice always in sight.
// The same helper as the main site's src/components/BotUIChat.tsx.
function FollowConversation({ box }: { box: RefObject<HTMLDivElement | null> }) {
  const action = useBotUIAction();
  useEffect(() => {
    // The library puts the new messages and choices on the page one render after the action changes.
    const frame = window.requestAnimationFrame(() => {
      const el = box.current;
      if (!el) return;
      const answer = [...el.querySelectorAll(".botui_message_content.human")].pop();
      const choice = el.querySelector<HTMLElement>(".botui_button");
      // It also reuses the pressed button for the next choices, or drops it: start again at the first one.
      if (answer) choice?.focus({ preventScroll: true });
      const offset = el.scrollTop - el.getBoundingClientRect().top;
      const top = Math.max(
        answer ? answer.getBoundingClientRect().top + offset - 12 : 0,
        choice ? choice.getBoundingClientRect().bottom + offset + 12 - el.clientHeight : 0,
      );
      const smooth = answer && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [action, box]);
  return null;
}

export function BotUIChat({ currentPathname, onNavigate }: BotUIChatProps) {
  const [bot, setBot] = useState<BotuiInterface>(() => createSaBot());
  const [isOpen, setIsOpen] = useState(false);
  // Coordinated widget layout (EXEC-02 C2): the launcher appears, as the compact round icon, once the
  // visitor scrolls past the first screenful, so it never covers hero or card CTAs at first paint (audit F02).
  const [compactLauncher, setCompactLauncher] = useState(false);
  useEffect(() => {
    const sync = () => setCompactLauncher(window.scrollY > 240);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  const introStartedRef = useRef(false);
  const hasMeaningfulActionRef = useRef(false);
  const firstIntentSelectedRef = useRef(false);
  const previousPathnameRef = useRef(currentPathname);
  const shouldResetOnCloseRef = useRef(false);
  const openerRef = useRef<HTMLElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const subtitleId = useId();

  const panelSummary = useMemo(
    () =>
      "Pathway, diagnostic, portfolio evidence, and learner support routes inside the Academy.",
    [],
  );

  const resetConversation = () => {
    introStartedRef.current = false;
    hasMeaningfulActionRef.current = false;
    firstIntentSelectedRef.current = false;
    setBot(createSaBot());
  };

  // The round button and the page's own "Ask our assistant" (AskGuideButton.tsx) open the same panel and count the same.
  const openPanel = () => {
    // Sprint 3C — spec-named open event.
    sendTelemetry("botui_opened");
    setIsOpen(true);
  };

  useEffect(() => {
    window.addEventListener(OPEN_ACADEMY_CHAT, openPanel);
    return () => window.removeEventListener(OPEN_ACADEMY_CHAT, openPanel);
  }, []);

  const closePanel = (trackCloseWithoutAction = true) => {
    if (trackCloseWithoutAction && !hasMeaningfulActionRef.current) {
      sendTelemetry("SA BotUI Closed Without Action", {
        route: currentPathname,
      });
    }

    shouldResetOnCloseRef.current = true;
    setIsOpen(false);
  };

  const handleRouteSelection = (label: string, path: string) => {
    if (!isSaBotDestinationAllowed(path)) {
      // Defence-in-depth: refuse to navigate to anything outside the
      // approved Student Academy destination map, even if a future edit
      // accidentally introduces one.
      return;
    }

    hasMeaningfulActionRef.current = true;
    // Sprint 3C — spec-named event with public-safe properties.
    sendTelemetry("botui_destination_clicked", {
      destination_label: label,
      destination_path: path,
    });
    onNavigate(path);
    closePanel(false);
  };

  const presentRouteChoices = async (
    currentBot: BotuiInterface,
    prompt: string,
    options: SaBotDestination[],
  ) => {
    await currentBot.message.add({ text: prompt });
    const response = await currentBot.action.set(
      {
        options: [
          ...options.map((option) => ({
            label: option.label,
            value: option.path,
          })),
          {
            label: SA_BOT_BACK_TO_MENU_LABEL,
            value: SA_BOT_BACK_TO_MENU_VALUE,
          },
        ],
      },
      { actionType: "selectButtons" },
    );

    const selectedValue = response?.selected?.value;

    if (selectedValue === SA_BOT_BACK_TO_MENU_VALUE) {
      await showIntentMenu(currentBot);
      return;
    }

    const selectedRoute = options.find(
      (option) => option.path === selectedValue,
    );

    if (!selectedRoute) {
      await currentBot.message.add({
        text: "I can keep guiding you through the Academy whenever you are ready.",
      });
      return;
    }

    handleRouteSelection(selectedRoute.label, selectedRoute.path);
  };

  const showIntentMenu = async (currentBot: BotuiInterface) => {
    const response = await currentBot.action.set(
      { options: SA_BOT_INTENT_OPTIONS },
      { actionType: "selectButtons" },
    );

    const selectedIntent = response?.selected?.value as
      | SaBotIntent
      | undefined;

    if (!selectedIntent) {
      return;
    }

    hasMeaningfulActionRef.current = true;

    if (!firstIntentSelectedRef.current) {
      firstIntentSelectedRef.current = true;
      sendTelemetry("SA BotUI First Intent Selected", {
        route: currentPathname,
        intent: selectedIntent,
      });
    }

    const { message, subMenu } = getSaBotIntentResponse(selectedIntent);
    await currentBot.message.add({ text: message });
    await presentRouteChoices(currentBot, subMenu.prompt, subMenu.destinations);
  };

  const startConversation = async (currentBot: BotuiInterface) => {
    await currentBot.wait({ waitTime: 220 });
    await currentBot.message.add({ text: SA_BOT_WELCOME_MESSAGE });
    await currentBot.message.add({ text: SA_BOT_INTENT_PROMPT });
    await showIntentMenu(currentBot);
  };

  useEffect(() => {
    if (!isOpen || introStartedRef.current) {
      return;
    }

    introStartedRef.current = true;
    void startConversation(bot);
  }, [bot, isOpen]);

  useEffect(() => {
    if (isOpen) {
      openerRef.current = document.activeElement as HTMLElement | null;
      window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
      // Lock body scroll while the panel is open so screen-reader users
      // and keyboard users do not lose their place behind the dialog.
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    if (shouldResetOnCloseRef.current) {
      resetConversation();
      shouldResetOnCloseRef.current = false;
    }

    openerRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      previousPathnameRef.current = currentPathname;
      return;
    }

    if (previousPathnameRef.current !== currentPathname) {
      shouldResetOnCloseRef.current = true;
      setIsOpen(false);
    }

    previousPathnameRef.current = currentPathname;
  }, [currentPathname, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    // Phase 8 — focus-trap helper. The panel has aria-modal="true", so
    // keyboard focus must stay inside it while open. Mirrors the working
    // pattern in MobileNav.tsx. We re-query each Tab press because BotUI
    // adds and removes action buttons as the conversation progresses, so
    // the focusable set is dynamic.
    const getFocusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) || [],
      ).filter((el) => !el.hasAttribute("aria-hidden"));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        return;
      }

      if (event.key === "Tab") {
        const focusables = getFocusables();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (launcherRef.current?.contains(target)) return;
      closePanel();
    };

    // Defer the mousedown listener to the next macrotask so the same
    // click that opened the panel cannot accidentally close it. Without
    // this, any synthesized mousedown that arrives in the same tick as
    // the launcher click is treated as a "click outside" by the listener.
    // setTimeout(0) is used (instead of requestAnimationFrame) because
    // rAF callbacks can be throttled or skipped entirely when the tab is
    // not the active foreground tab — making the click-outside handler
    // silently inert in headless / background test environments.
    const timeoutId = window.setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
    }, 0);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, currentPathname]);

  return (
    <div className="je-botui-shell pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[70] flex flex-col items-end sm:inset-x-auto sm:right-6 md:bottom-6 md:max-[1440px]:right-9 [html:has([data-site-menu][open])_&]:hidden">
      {isOpen ? (
        <section
          id={CHAT_PANEL_ID}
          ref={panelRef}
          role="dialog"
          aria-labelledby={headingId}
          aria-describedby={subtitleId}
          aria-modal="true"
          // The height leaves room for the site header and, from 1,440 px, for the round button below the panel.
          // Between 768 and 1,439 px the panel opens beside the two tabs, so it never lies on them.
          // Its colours and the look of the conversation stand in BotUIChat.css.
          className="pointer-events-auto ml-auto flex max-h-[calc(100dvh-7rem)] w-full max-w-[26rem] flex-col overflow-hidden rounded-[24px] border border-sb-forest bg-sb-cream text-sb-ink shadow-[0_28px_64px_-16px_rgba(20,36,58,0.5)] min-[1440px]:mb-3 min-[1440px]:[@media(min-height:37.5rem)]:max-h-[calc(100dvh-11rem)]"
        >
          <div className="shrink-0 bg-sb-forest px-5 py-4 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={headingId} className="text-xl leading-tight text-white max-md:[@media(max-height:40rem)]:mt-2">
                  Kids Academy Assistant
                </h2>
                {/* On a low phone screen the title is enough: the room goes to the conversation. */}
                <p
                  id={subtitleId}
                  className="mt-1.5 text-sm leading-relaxed text-[#f3ecdc] max-md:[@media(max-height:40rem)]:hidden"
                >
                  {panelSummary}
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => closePanel()}
                className="-mr-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3C98F] focus-visible:ring-offset-2 focus-visible:ring-offset-sb-forest"
                aria-label="Close the Kids Academy assistant"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* One scroll box, so the title and Close stay in sight in any window. */}
          <div ref={scrollRef} className="min-h-0 overflow-y-auto overscroll-contain">
            <div className="je-botui-frame">
              <BotUI bot={bot}>
                <FollowConversation box={scrollRef} />
                <div role="log" aria-labelledby={headingId}>
                  <BotUIMessageList bringIntoView={false} />
                </div>
                <BotUIAction bringIntoView={false} />
              </BotUI>
            </div>
          </div>
        </section>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        hidden={!compactLauncher && !isOpen}
        onClick={() => (isOpen ? closePanel() : openPanel())}
        aria-expanded={isOpen}
        aria-controls={CHAT_PANEL_ID}
        aria-haspopup="dialog"
        // Below 1,440 px it is a slim tab in the page margin, under the Contact tab (edgeTab.ts). Below 768 px the phone
        // bar stands here (MobilePriceBar.tsx) and "Ask our assistant" in the page opens the panel.
        className={`pointer-events-auto inline-flex items-center transition max-md:hidden ${EDGE_TAB} max-[1440px]:fixed max-[1440px]:bottom-6 max-[1440px]:right-0 min-[1440px]:ml-auto min-[1440px]:rounded-full min-[1440px]:border min-[1440px]:border-jurassic-accent/40 min-[1440px]:bg-primary min-[1440px]:p-2 min-[1440px]:text-primary-foreground min-[1440px]:shadow-[0_14px_32px_-10px_rgba(20,36,58,0.5)] min-[1440px]:hover:border-jurassic-accent/60 min-[1440px]:hover:bg-primary min-[1440px]:focus-visible:outline-none min-[1440px]:focus-visible:ring-2 min-[1440px]:focus-visible:ring-jurassic-accent min-[1440px]:focus-visible:ring-offset-2 min-[1440px]:focus-visible:ring-offset-background`}
      >
        <span className="inline-flex items-center justify-center min-[1440px]:h-10 min-[1440px]:w-10 min-[1440px]:rounded-full min-[1440px]:bg-jurassic-accent min-[1440px]:text-white">
          {isOpen ? <X aria-hidden="true" className="h-3.5 w-3.5 min-[1440px]:h-5 min-[1440px]:w-5" /> : <MessageSquareMore aria-hidden="true" className="h-3.5 w-3.5 min-[1440px]:h-5 min-[1440px]:w-5" />}
        </span>
        <span aria-hidden="true" className={`${EDGE_TAB_WORD} min-[1440px]:hidden`}>Assistant</span>
        {/* The full name is read out. */}
        <span className="sr-only">
          {isOpen
            ? "Close the Kids Academy assistant"
            : "Open the Kids Academy assistant: pathway, diagnostic, evidence, or learner support"}
        </span>
      </button>
    </div>
  );
}

export default BotUIChat;
