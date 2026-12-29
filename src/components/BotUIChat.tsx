import { analyticsAllowed } from '../lib/analyticsConsent';
import '@botui/react/default-theme';
import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { track } from '@vercel/analytics';
import { createBot, type BotuiInterface } from 'botui';
import { BotUI, BotUIAction, BotUIMessageList, useBotUIAction } from '@botui/react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageSquareMore, Sparkles, X } from 'lucide-react';
import { contactCopy, channelOrder, channelStyle, channelGlyph, qrFor, qrDimensions, type Channel } from './GlobalContactPanel';
import { getCurrentLocale } from '../i18n/routing';
import {
  getBotUIPublicDestination,
  type BotUIPublicDestinationKey,
} from '../lib/botUiRoutes';

type BotUIChatProps = {
  currentPathname: string;
  onNavigate: (path: string) => void;
};

type BotIntent =
  | 'school'
  | 'methodology'
  | 'parent'
  | 'training'
  | 'contact';

const CHAT_PANEL_ID = 'je-botui-panel';

const INTENT_OPTIONS: Array<{ label: string; value: BotIntent }> = [
  { label: 'I represent a school or training centre', value: 'school' },
  { label: 'I want to understand the curriculum methodology', value: 'methodology' },
  { label: 'I\'m exploring for my child', value: 'parent' },
  { label: 'I want to understand teacher training', value: 'training' },
  { label: 'I want to speak with someone', value: 'contact' },
];


function createPilotBot() {
  return createBot();
}

function sendTelemetry(eventName: string, properties?: Record<string, string | number | boolean | null>) {
  try {
    if (!analyticsAllowed()) return;
    track(eventName, properties);
  } catch {
    // Keep telemetry non-blocking for the pilot.
  }
}

// Keeps the conversation in sight inside the panel's scroll box (the library's own scrolling moves the whole page):
// the visitor's last answer at the top, what follows it below, and the focused first choice always in sight.
function FollowConversation({ box }: { box: RefObject<HTMLDivElement | null> }) {
  const action = useBotUIAction();
  useEffect(() => {
    // The library puts the new messages and choices on the page one render after the action changes.
    const frame = window.requestAnimationFrame(() => {
      const el = box.current;
      if (!el) return;
      const answer = [...el.querySelectorAll('.botui_message_content.human')].pop();
      const choice = el.querySelector<HTMLElement>('.botui_button');
      // It also reuses the pressed button for the next choices, or drops it: start again at the first one.
      if (answer) choice?.focus({ preventScroll: true });
      const offset = el.scrollTop - el.getBoundingClientRect().top;
      const top = Math.max(
        answer ? answer.getBoundingClientRect().top + offset - 12 : 0,
        choice ? choice.getBoundingClientRect().bottom + offset + 12 - el.clientHeight : 0,
      );
      const smooth = answer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [action, box]);
  return null;
}

export function BotUIChat({ currentPathname, onNavigate }: BotUIChatProps) {
  const [bot, setBot] = useState<BotuiInterface>(() => createPilotBot());
  const [isOpen, setIsOpen] = useState(false);
  // Coordinated widget layout (EXEC-02 C2): the launcher appears, as the compact round icon, once the
  // visitor scrolls past the first screenful, so it never covers hero or card CTAs at first paint (audit F02).
  const [compactLauncher, setCompactLauncher] = useState(false);
  useEffect(() => {
    const sync = () => setCompactLauncher(window.scrollY > 240);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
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
    () => 'Curriculum, methodology, institutional services, the series, and contact routes.',
    [],
  );

  const resetConversation = () => {
    introStartedRef.current = false;
    hasMeaningfulActionRef.current = false;
    firstIntentSelectedRef.current = false;
    setBot(createPilotBot());
  };

  const closePanel = (trackCloseWithoutAction = true) => {
    if (trackCloseWithoutAction && !hasMeaningfulActionRef.current) {
      sendTelemetry('BotUI Closed Without Action', {
        route: currentPathname,
      });
    }

    shouldResetOnCloseRef.current = true;
    setIsOpen(false);
  };

  const handleRouteSelection = (label: string, path: string) => {
    hasMeaningfulActionRef.current = true;
    sendTelemetry('BotUI Route Clicked', {
      route: currentPathname,
      target_label: label,
      target_path: path,
    });
    if (path.startsWith('/go/zalo?')) window.location.assign(path);
    else onNavigate(path);
    closePanel(false);
  };

  const presentRouteChoices = async (
    currentBot: BotuiInterface,
    prompt: string,
    options: Array<{ label: string; path: string }>,
  ) => {
    await currentBot.message.add({ text: prompt });
    const response = await currentBot.action.set(
      {
        options: [
          ...options.map((option) => ({ label: option.label, value: option.path })),
          { label: 'Back to the menu', value: '__menu' },
        ],
      },
      { actionType: 'selectButtons' },
    );

    const selectedValue = response?.selected?.value;

    if (selectedValue === '__menu') {
      await showIntentMenu(currentBot);
      return;
    }

    const selectedRoute = options.find((option) => option.path === selectedValue);

    if (!selectedRoute) {
      await currentBot.message.add({
        text: 'I can keep guiding you through the public site whenever you are ready.',
      });
      return;
    }

    handleRouteSelection(selectedRoute.label, selectedRoute.path);
  };

  const showIntentMenu = async (currentBot: BotuiInterface) => {
    const response = await currentBot.action.set(
      { options: INTENT_OPTIONS },
      { actionType: 'selectButtons' },
    );

    const selectedIntent = response?.selected?.value as BotIntent | undefined;

    if (!selectedIntent) {
      return;
    }

    hasMeaningfulActionRef.current = true;

    if (!firstIntentSelectedRef.current) {
      firstIntentSelectedRef.current = true;
      sendTelemetry('BotUI First Intent Selected', {
        route: currentPathname,
        intent: selectedIntent,
      });
    }

    if (selectedIntent === 'school') {
      await currentBot.message.add({
        text: 'WorldWise Learning and Jurassic Learning™ work with schools and training centres that need structured, standards-aligned curriculum with measurable outcomes.',
      });
      await presentRouteChoices(
        currentBot,
        'What best describes your current priority?',
        [
          getBotUIPublicDestination('auditSprint'),
          getBotUIPublicDestination('discovery'),
          getBotUIPublicDestination('curriculumOverview'),
        ],
      );
      return;
    }

    if (selectedIntent === 'methodology') {
      await currentBot.message.add({
        text: 'The Jurassic Thinking Cycle™ is the core instructional architecture — four stages moving students from text comprehension to moral evaluation to evidence-based argument.',
      });
      await presentRouteChoices(
        currentBot,
        'Choose where to go next.',
        [
          getBotUIPublicDestination('methodology'),
          getBotUIPublicDestination('cefrAlignment'),
          getBotUIPublicDestination('teacherStandards'),
          getBotUIPublicDestination('thinkingCycleCompare'),
        ],
      );
      return;
    }

    if (selectedIntent === 'parent') {
      await currentBot.message.add({
        text: 'Jurassic Learning™ uses authentic literature to develop genuine reasoning skills alongside English fluency — structured progression from pre-A1 through C1.',
      });
      await presentRouteChoices(
        currentBot,
        'Where would you like to start?',
        [
          getBotUIPublicDestination('seriesCompare'),
          getBotUIPublicDestination('thinkingCycleAnalyze'),
          getBotUIPublicDestination('getStarted'),
          getBotUIPublicDestination('curriculumOverview'),
        ],
      );
      return;
    }

    if (selectedIntent === 'training') {
      await currentBot.message.add({
        text: 'Teacher development is central to the framework. Jurassic Learning™ teachers are prepared in the Thinking Cycle, regulation-before-reasoning, and methodology fidelity — not just curriculum delivery.',
      });
      await presentRouteChoices(
        currentBot,
        'Choose the route that fits your next step.',
        [
          getBotUIPublicDestination('teacherStandards'),
          getBotUIPublicDestination('trainingGetStarted'),
          getBotUIPublicDestination('discovery'),
        ],
      );
      return;
    }

    await currentBot.message.add({
      text: 'We can route your enquiry to the right pathway. Choose the option that best matches where you are in your decision process.',
    });
    await presentRouteChoices(
      currentBot,
      'Choose how you would like to connect.',
      [
        getBotUIPublicDestination('discovery'),
        getBotUIPublicDestination('auditSprint'),
        getBotUIPublicDestination('curriculumOverview'),
      ],
    );
  };

  const startConversation = async (currentBot: BotuiInterface) => {
    await currentBot.wait({ waitTime: 220 });
    await currentBot.message.add({
      text: 'Hello. I can help you navigate Jurassic Learning™ and WorldWise Learning.',
    });
    await currentBot.message.add({
      text: 'Select the option that best describes what brings you here.',
    });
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
      return;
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

  // Lets other fixed bottom-right UI (the floating Zalo button) hide while the assistant panel is open.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-je-assistant-open', isOpen);
    return () => document.documentElement.removeAttribute('data-je-assistant-open');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      // While the site menu is open the assistant is out of sight (class below): Escape then belongs to the menu alone.
      if (event.key === 'Escape' && !document.documentElement.hasAttribute('data-je-menu-open')) {
        event.preventDefault();
        closePanel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentPathname]);

  return (
    <div className="je-botui-shell pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-end sm:inset-x-auto sm:right-6 sm:bottom-6 [html[data-je-menu-open]_&]:hidden">
      <AnimatePresence>
        {isOpen ? (
          <motion.section
            id={CHAT_PANEL_ID}
            ref={panelRef}
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-labelledby={headingId}
            aria-describedby={subtitleId}
            className="pointer-events-auto ml-auto mb-3 flex max-h-[calc(100dvh-7rem)] [@media(min-height:37.5rem)]:max-h-[calc(100dvh-11rem)] w-full max-w-[26rem] flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-b from-[#121b26] to-jurassic-dark shadow-[0_30px_70px_rgba(0,0,0,0.45)] backdrop-blur-xl"
          >
            <div className="shrink-0 border-b border-white/8 px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#8e7448]/40 bg-white/5 px-2.5 py-1 text-sm font-semibold text-jurassic-accent">
                    <Sparkles className="h-3.5 w-3.5" />
                    Public Assistant
                  </div>
                  <h2 id={headingId} className="text-lg font-semibold tracking-tight text-white">
                    Jurassic Learning Guide
                  </h2>
                  <p id={subtitleId} className="mt-1 text-sm leading-relaxed text-white/80">
                    {panelSummary}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => closePanel()}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jurassic-accent focus-visible:ring-offset-2 focus-visible:ring-offset-jurassic-dark"
                  aria-label="Close the Jurassic Learning assistant"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* One scroll box for the conversation and the direct channels, so the title and Close stay in sight in any window.
                The panel's height leaves room for the round button and, from 600 px of window height, for the site header. */}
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
              <DirectChannels />
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <button
        ref={launcherRef}
        type="button"
        hidden={!compactLauncher && !isOpen}
        onClick={() => {
          if (isOpen) {
            closePanel();
            return;
          }
          sendTelemetry('BotUI Launcher Open', { route: currentPathname });
          setIsOpen(true);
        }}
        aria-expanded={isOpen}
        aria-controls={CHAT_PANEL_ID}
        aria-haspopup="dialog"
        aria-label={isOpen ? 'Close the assistant' : 'Open the Jurassic Learning assistant'}
        className={`pointer-events-auto ml-auto inline-flex items-center gap-3 rounded-full border border-[#8e7448]/40 bg-jurassic-dark/95 p-2 text-left ${compactLauncher || isOpen ? '' : 'sm:px-4 sm:py-3'} text-white shadow-[0_18px_45px_rgba(0,0,0,0.38)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-jurassic-accent/60 hover:bg-jurassic-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jurassic-accent focus-visible:ring-offset-2 focus-visible:ring-offset-white`}
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-jurassic-accent text-jurassic-dark shadow-[0_12px_24px_rgba(242,100,25,0.25)]">
          {isOpen ? <X className="h-5 w-5" /> : <MessageSquareMore className="h-5 w-5" />}
        </span>
        {/* Compact round launcher below sm so it never covers page CTAs or footer links (overhaul Gate 2). */}
        <span className={`hidden min-w-0 ${compactLauncher || isOpen ? '' : 'sm:block'}`}>
          <span className="block text-sm font-semibold tracking-tight">How can I help you today?</span>
          <span className="block text-xs leading-relaxed text-white/80">Curriculum, methodology, schools, or contact</span>
        </span>
      </button>
    </div>
  );
}

// The direct contact channels (Zalo, WhatsApp, WeChat, Facebook, email), shown under the conversation. This replaced the
// separate floating "Contact" button (owner decision, 11 Oct 2026: one launcher, the assistant). Copy and destinations come
// from GlobalContactPanel's contactCopy, so the links, QR codes and EN/VI wording stay in one place.
function DirectChannels() {
  const t = contactCopy[getCurrentLocale() === 'vi' ? 'vi' : 'en'];
  const [qr, setQr] = useState<Channel | null>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  // The code opens at the end of the scroll box: bring it into sight, and once more when its picture has its height.
  const showCode = () => codeRef.current?.scrollIntoView({ block: 'nearest' });
  useEffect(() => {
    if (qr) showCode();
  }, [qr]);
  const heading = getCurrentLocale() === 'vi' ? 'Nhắn tin trực tiếp cho chúng tôi' : 'Message us directly';
  return (
    <div className="border-t border-white/8 px-5 py-3">
      <p className="text-sm font-semibold text-jurassic-accent">{heading}</p>
      <ul className="mt-2 flex flex-wrap gap-2" aria-label={t.nav}>
        {channelOrder.map((channel) => {
          const detail = t.channels[channel];
          const first = detail.actions[0] as { label: string; href: string; external?: boolean };
          const pill = 'inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 text-xs font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jurassic-accent';
          const glyph = <span aria-hidden="true" className={`grid h-8 w-8 place-items-center rounded-full text-white [&_svg]:h-4 [&_svg]:w-4 ${channelStyle[channel]}`}>{channelGlyph[channel]}</span>;
          return (
            <li key={channel}>
              {qrFor[channel]
                ? <button type="button" className={pill} aria-expanded={qr === channel} aria-controls="je-direct-qr" onClick={() => setQr((c) => (c === channel ? null : channel))}>{glyph}{detail.label}</button>
                : <a className={pill} href={first.href} {...(first.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} aria-label={detail.button}>{glyph}{detail.label}</a>}
            </li>
          );
        })}
      </ul>
      {qr && (
        <div ref={codeRef} id="je-direct-qr" className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-xs leading-5 text-white/70">{t.channels[qr].description}</p>
          <img className="mx-auto mt-2 max-h-48 w-auto rounded-xl bg-white object-contain p-2" src={qrFor[qr]} {...qrDimensions[qr as keyof typeof qrDimensions]} alt={t.qrAlt(t.channels[qr].label)} loading="lazy" onLoad={showCode} />
          <div className="mt-2 flex flex-wrap gap-2">
            {(t.channels[qr].actions as Array<{ label: string; href: string; download?: boolean; external?: boolean }>).map((action) => (
              <a key={action.href + action.label} className="inline-flex min-h-11 items-center rounded-full bg-jurassic-accent px-4 text-xs font-semibold text-jurassic-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                href={action.href} {...(action.download ? { download: '' } : {})} {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{action.label}</a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
