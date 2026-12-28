'use client';

/* The main site's Contact button for this app: the same words and channels as src/components/GlobalContactPanel.tsx
 * there (tests/academy-phone-bar.test.ts compares them). Mounted in the root layout, so every ecosystem page
 * (Student Academy, School Framework, ...) has it. The look is the calm one of the design review of 28 Dec 2026:
 * a slim tab at the edge below 1,440 px (edgeTab.ts), and both windows like the assistant's. */
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, Mail, MessageCircle, X } from 'lucide-react';
import { EDGE_TAB, EDGE_TAB_WORD } from './edgeTab';

// The language comes from the route (usePathname), which is the same on the server and in the browser. Reading
// window.location here rendered English on the server and Vietnamese in the browser on /vi pages: React error #418.
const contactLocale = (pathname: string): 'vi' | 'en' => (/^\/vi(\/|$)/.test(pathname) ? 'vi' : 'en');

const WhatsAppIcon = () => <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0 11.7 11.7 0 0 0 2 17.4L.4 23.6l6.4-1.6A11.8 11.8 0 0 0 12.1 24h.1A11.8 11.8 0 0 0 24 12.2a11.7 11.7 0 0 0-3.5-8.7Z"/><path d="M8.5 6.7c.2-.4.4-.4.8-.4h.6c.2 0 .5.1.6.5l.8 2c.1.3.1.5-.1.8l-.5.7c-.2.2-.2.4 0 .7.3.5 1 1.5 2.1 2.4 1.2 1 2.2 1.3 2.5 1.4.3.1.5 0 .7-.2l.8-.9c.2-.2.4-.3.7-.2l2.1 1c.3.1.4.3.3.6-.1.4-.4 1.4-.9 1.8-.5.5-1.2.7-2 .7-.5 0-1.2-.1-2-.4-1.5-.5-2.9-1.4-4.1-2.6-1.2-1.1-2.2-2.4-2.8-3.7-.5-1-.7-1.8-.7-2.4 0-.8.3-1.5.7-2.2Z"/></svg>;
const WeChatIcon = () => <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor"><path d="M10.1 4.2c-4.2 0-7.6 2.8-7.6 6.3 0 2 1.1 3.8 3 4.9l-.8 2.9 3.1-1.6c.7.2 1.5.3 2.3.3.3 0 .6 0 .9-.1-.1-.4-.2-.8-.2-1.2 0-3.2 3-5.8 6.8-5.8.3 0 .6 0 .9.1-.9-3.3-4.3-5.8-8.4-5.8Zm-3.2 5.1a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm5.8 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z"/><path d="M17.6 11.2c-3.3 0-6 2-6 4.6s2.7 4.6 6 4.6c.7 0 1.4-.1 2-.3l2.4 1.2-.6-2.2c1.4-.9 2.2-2 2.2-3.3 0-2.6-2.7-4.6-6-4.6Zm-2.2 4.1a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4Zm4.4 0a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4Z"/></svg>;

export type Channel = 'zalo' | 'whatsapp' | 'wechat' | 'facebook' | 'email';
type Action = { label: string; href: string; download?: boolean; external?: boolean };

const WHATSAPP_QR = '/images/whatsapp-qr.jpg';
const WECHAT_QR = '/images/wechat-qr.jpg';

// Platform destinations. wa.me/qr/… is the link encoded in the WhatsApp QR image itself.
// WeChat's QR link (u.wechat.com) only works when scanned inside the WeChat app, so WeChat offers image actions only.
const WHATSAPP_LINK = 'https://wa.me/qr/GGEQLLXJBTWEK1';
const ZALO_LINK = 'https://zalo.me/84396085076';
const FACEBOOK_LINK = 'https://www.facebook.com/profile.php?id=61570824718837';
const EMAIL_LINK = 'mailto:info@jurassiclearning.com?subject=Jurassic%20English%20enquiry';

export const contactCopy = {
  en: {
    launcher: 'Contact',
    openList: 'Show contact channels',
    closeList: 'Hide contact channels',
    nav: 'Contact channels',
    kicker: 'Contact Jurassic Learning',
    close: 'Close contact dialog',
    menuDescription: 'Choose a channel to view its contact details or QR code.',
    qrAlt: (label: string) => `${label} contact QR code`,
    channels: {
      zalo: { label: 'Zalo', button: 'Contact us on Zalo', description: 'Open Zalo in a new tab to start a conversation.', actions: [{ label: 'Continue to Zalo', href: ZALO_LINK, external: true }] },
      whatsapp: { label: 'WhatsApp', button: 'Contact us on WhatsApp', description: 'Scan this QR code with WhatsApp on another device, or use Open WhatsApp. If this page is on your phone, open the QR on a second screen to scan it.', actions: [{ label: 'Open WhatsApp', href: WHATSAPP_LINK, external: true }, { label: 'Download QR', href: WHATSAPP_QR, download: true }] },
      wechat: { label: 'WeChat', button: 'Contact us on WeChat', description: 'Scan this QR code with WeChat (WeChat → + → Scan). If this page is on your phone, open the QR on a second screen to scan it.', actions: [{ label: 'Download QR', href: WECHAT_QR, download: true }, { label: 'View QR image', href: WECHAT_QR, external: true }] },
      facebook: { label: 'Facebook', button: 'Visit our Facebook page', description: 'Open our Facebook page in a new tab.', actions: [{ label: 'Continue to Facebook', href: FACEBOOK_LINK, external: true }] },
      email: { label: 'Email', button: 'Email Jurassic Learning', description: 'Open your email app with a new enquiry addressed to us.', actions: [{ label: 'Write an email', href: EMAIL_LINK }] },
    },
  },
  vi: {
    launcher: 'Liên hệ',
    openList: 'Hiện các kênh liên hệ',
    closeList: 'Ẩn các kênh liên hệ',
    nav: 'Kênh liên hệ',
    kicker: 'Liên hệ Jurassic Learning',
    close: 'Đóng hộp thoại liên hệ',
    menuDescription: 'Chọn kênh để xem thông tin liên hệ hoặc mã QR.',
    qrAlt: (label: string) => `Mã QR liên hệ qua ${label}`,
    channels: {
      zalo: { label: 'Zalo', button: 'Liên hệ qua Zalo', description: 'Mở Zalo trong thẻ mới để bắt đầu trò chuyện với chúng tôi.', actions: [{ label: 'Tiếp tục đến Zalo', href: ZALO_LINK, external: true }] },
      whatsapp: { label: 'WhatsApp', button: 'Liên hệ qua WhatsApp', description: 'Quét mã QR này bằng WhatsApp trên thiết bị khác hoặc chọn Mở WhatsApp. Nếu đang xem trang trên điện thoại, hãy mở mã QR trên màn hình thứ hai để quét.', actions: [{ label: 'Mở WhatsApp', href: WHATSAPP_LINK, external: true }, { label: 'Tải mã QR', href: WHATSAPP_QR, download: true }] },
      wechat: { label: 'WeChat', button: 'Liên hệ qua WeChat', description: 'Quét mã QR này bằng WeChat (WeChat → + → Quét). Nếu đang xem trang trên điện thoại, hãy mở mã QR trên màn hình thứ hai để quét.', actions: [{ label: 'Tải mã QR', href: WECHAT_QR, download: true }, { label: 'Xem ảnh mã QR', href: WECHAT_QR, external: true }] },
      facebook: { label: 'Facebook', button: 'Truy cập trang Facebook của chúng tôi', description: 'Mở trang Facebook của chúng tôi trong thẻ mới.', actions: [{ label: 'Tiếp tục đến Facebook', href: FACEBOOK_LINK, external: true }] },
      email: { label: 'Email', button: 'Gửi email cho Jurassic Learning', description: 'Mở ứng dụng email với một thư mới gửi đến chúng tôi.', actions: [{ label: 'Viết email', href: EMAIL_LINK }] },
    },
  },
} satisfies Record<'en' | 'vi', unknown>;

export const qrFor: Partial<Record<Channel, string>> = { whatsapp: WHATSAPP_QR, wechat: WECHAT_QR };
export const channelOrder: Channel[] = ['zalo', 'whatsapp', 'wechat', 'facebook', 'email'];
export const channelStyle: Record<Channel, string> = {
  zalo: 'bg-[#2f66e8] text-[20px] font-bold leading-none',
  whatsapp: 'bg-[#168a42]',
  wechat: 'bg-[#008f4b]',
  facebook: 'bg-[#1877f2] text-[25px] font-bold leading-none',
  email: 'bg-jurassic-dark',
};
export const channelGlyph: Record<Channel, ReactNode> = {
  zalo: 'Z',
  whatsapp: <WhatsAppIcon />,
  wechat: <WeChatIcon />,
  facebook: 'f',
  email: <Mail aria-hidden="true" className="h-4 w-4" />,
};
const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3C98F] focus-visible:ring-offset-2 focus-visible:ring-offset-sb-forest';

// Both windows look like the assistant's (BotUIChat.tsx): a forest title band over a parchment page.
const WINDOW = 'max-h-[calc(100dvh-2rem)] w-full overflow-auto overscroll-contain rounded-[24px] border border-sb-forest bg-sb-cream text-sb-ink shadow-[0_28px_64px_-16px_rgba(20,36,58,0.5)]';

const WindowTitle = ({ id, kicker, title, closeLabel, onClose }: { id: string; kicker: string; title: string; closeLabel: string; onClose: () => void }) => (
  <div className="flex items-start justify-between gap-4 bg-sb-forest px-5 py-4 text-white">
    <div className="min-w-0">
      <p className="text-sm font-semibold text-[#ead7a8]">{kicker}</p>
      <h2 id={id} className="mt-1 text-2xl leading-tight text-white">{title}</h2>
    </div>
    <button type="button" data-autofocus="" onClick={onClose} className={`-mr-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-sb-forest ${focusRing}`} aria-label={closeLabel}><X aria-hidden="true" className="h-4 w-4" /></button>
  </div>
);

export const GlobalContactPanel = () => {
  const t = contactCopy[contactLocale(usePathname() ?? '/')];
  const [active, setActive] = useState<Channel | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [compactViewport, setCompactViewport] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const menuDialogRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  const close = () => {
    setActive(null);
    // Return focus to the control that opened the dialog.
    requestAnimationFrame(() => {
      const preferred = triggerRef.current?.isConnected && !triggerRef.current.closest('[hidden]') ? triggerRef.current : null;
      const target = preferred ?? toggleRef.current;
      // The launcher may be hidden near the top of the page; reveal it for the focus return.
      if (target && navRef.current?.contains(target) && navRef.current.hidden) {
        navRef.current.hidden = false;
        setRevealed(true);
      }
      target?.focus();
    });
  };

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1439.98px)');
    const sync = () => setCompactViewport(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = previous; };
  }, [active]);

  // The contact rail expands in place on the left; it does not take over the
  // page or lock scrolling. Escape and outside click return to the launcher.
  useEffect(() => {
    if (!expanded || active) return;
    const previousOverflow = document.body.style.overflow;
    if (compactViewport) {
      document.body.style.overflow = 'hidden';
      menuDialogRef.current?.querySelector<HTMLElement>('[data-contact-first]')?.focus();
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpanded(false);
        requestAnimationFrame(() => toggleRef.current?.focus());
      } else if (compactViewport && event.key === 'Tab' && menuDialogRef.current) {
        const stops = [...menuDialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')];
        if (event.shiftKey && document.activeElement === stops[0]) { event.preventDefault(); stops.at(-1)?.focus(); }
        else if (!event.shiftKey && document.activeElement === stops.at(-1)) { event.preventDefault(); stops[0]?.focus(); }
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      // The centred window stands outside the nav and closes with its own backdrop. Closing it here, at the press,
      // would take a channel away before the click arrives.
      if (!compactViewport && navRef.current && !navRef.current.contains(event.target as Node)) setExpanded(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointerDown); };
  }, [expanded, active, compactViewport]);

  // The control stays at one fixed place (no search for a free spot, so it never jumps while scrolling) and appears
  // once the visitor scrolls past the first screenful, so the opening stays calm. The same rule as the main site.
  // Below 1,440 px it is a slim tab in the page margin (edgeTab.ts). Below 768 px it stays away: the phone bar
  // (MobilePriceBar) holds the main actions and Zalo, and the menu lists all five ways to write (ContactChannelLinks).
  useEffect(() => {
    const sync = () => setRevealed(window.scrollY > 240);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, []);

  const trapFocusWithin = (event: ReactKeyboardEvent<HTMLElement>, container: HTMLElement | null) => {
    if (event.key !== 'Tab' || !container) return;
    const focusable = [...container.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const trapFocus = (event: ReactKeyboardEvent<HTMLElement>) => trapFocusWithin(event, dialogRef.current);

  const closeMenu = () => {
    setExpanded(false);
    requestAnimationFrame(() => toggleRef.current?.focus());
  };

  const launch = (channel: Channel, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setActive(channel);
    setExpanded(false);
  };

  const detail = active ? t.channels[active] : null;
  const qr = active ? qrFor[active] : undefined;

  return <>
    {/* From 1,440 px the launcher at the left opens the stack in place; below that it opens the dialog further down. */}
    {/* The button comes before its list, so the Tab key goes from the button into the list; the column is reversed to
        keep the list above the button. */}
    <nav ref={navRef} hidden={!revealed && !expanded && !active} data-contact-panel="" className="fixed z-[80] flex flex-col-reverse items-center gap-2 max-md:hidden max-[1440px]:bottom-6 max-[1440px]:right-0 max-[1440px]:[html:has(.je-botui-shell)_&]:bottom-34 max-[1440px]:[html:has([data-site-menu][open])_&]:hidden md:max-lg:[html:has([data-demo-bar])_&]:bottom-20 min-[1440px]:bottom-20 min-[1440px]:left-5" aria-label={t.nav}>
      <button ref={toggleRef} type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} aria-controls={compactViewport ? 'contact-channel-dialog' : 'contact-channel-list'} aria-label={expanded ? t.closeList : t.openList} className={`inline-flex items-center font-semibold transition ${EDGE_TAB} min-[1440px]:h-11 min-[1440px]:min-w-11 min-[1440px]:justify-center min-[1440px]:gap-2 min-[1440px]:rounded-full min-[1440px]:border min-[1440px]:border-white/25 min-[1440px]:bg-sb-forest min-[1440px]:text-sm min-[1440px]:text-white min-[1440px]:shadow-[0_14px_32px_-10px_rgba(20,36,58,0.5)] min-[1440px]:hover:brightness-125 min-[1440px]:focus-visible:outline-none min-[1440px]:focus-visible:ring-2 min-[1440px]:focus-visible:ring-sb-amber-deep min-[1440px]:focus-visible:ring-offset-2 min-[1440px]:focus-visible:ring-offset-sb-cream min-[1536px]:px-4`}>
        {expanded ? <X aria-hidden="true" className="h-4 w-4 max-[1440px]:h-3.5 max-[1440px]:w-3.5" /> : <MessageCircle aria-hidden="true" className="h-4 w-4 max-[1440px]:h-3.5 max-[1440px]:w-3.5" />}
        <span className={`${EDGE_TAB_WORD} min-[1440px]:max-[1536px]:sr-only`}>{t.launcher}</span>
      </button>
      <ul id="contact-channel-list" hidden={!expanded || compactViewport} className="m-0 list-none flex flex-col items-center gap-2 rounded-full bg-sb-forest p-1.5 shadow-[0_14px_32px_-10px_rgba(20,36,58,0.5)]">
        {channelOrder.map((channel) => <li key={channel}>
          <button data-contact-first={channel === channelOrder[0] ? '' : undefined} type="button" onClick={(event) => launch(channel, event.currentTarget)} className={`grid h-11 w-11 place-items-center rounded-full border border-white/35 text-white transition hover:brightness-110 ${channelStyle[channel]} ${focusRing}`} aria-label={t.channels[channel].button} title={t.channels[channel].label}>{channelGlyph[channel]}</button>
        </li>)}
      </ul>
    </nav>
    {expanded && compactViewport && <div className="fixed inset-0 z-[150] grid place-items-center bg-sb-ink/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeMenu(); }}>
      <section id="contact-channel-dialog" ref={menuDialogRef} className={`${WINDOW} max-w-sm`} role="dialog" aria-modal="true" aria-labelledby="contact-menu-title" aria-describedby="contact-menu-description">
        <WindowTitle id="contact-menu-title" kicker={t.kicker} title={t.nav} closeLabel={t.close} onClose={closeMenu} />
        <div className="p-5">
          <p id="contact-menu-description" className="leading-relaxed text-sb-slate">{t.menuDescription}</p>
          <ul className="mt-4 list-none divide-y divide-sb-border overflow-hidden rounded-[18px] border border-sb-border bg-white p-0">
            {channelOrder.map((channel, index) => <li key={channel}><button data-contact-first={index === 0 ? '' : undefined} type="button" onClick={(event) => launch(channel, event.currentTarget)} className="flex min-h-14 w-full items-center gap-3.5 px-4 py-2 text-left text-base font-semibold text-sb-ink transition-colors hover:bg-sb-cream hover:text-sb-forest focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-sb-amber-deep">
              <span className={`grid h-9 w-9 flex-none place-items-center rounded-full text-white ${channelStyle[channel]}`}>{channelGlyph[channel]}</span>
              <span className="flex-1">{t.channels[channel].label}</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 flex-none text-sb-forest" />
            </button></li>)}
          </ul>
        </div>
      </section>
    </div>}
    {active && detail && <div className="fixed inset-0 z-[200] grid place-items-center bg-sb-ink/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section ref={dialogRef} onKeyDown={trapFocus} className={`${WINDOW} max-w-md`} role="dialog" aria-modal="true" aria-labelledby="contact-modal-title" aria-describedby="contact-modal-description">
        <WindowTitle id="contact-modal-title" kicker={t.kicker} title={detail.label} closeLabel={t.close} onClose={close} />
        <div className="p-5">
          <p id="contact-modal-description" className="leading-relaxed text-sb-slate">{detail.description}</p>
          <div className="mt-5 flex flex-col gap-3">
            {(detail.actions as Action[]).map((action, index) => <a key={action.label} href={action.href} {...(action.download ? { download: '' } : {})} {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`w-full ${index === 0 ? 'atlas-button' : 'atlas-button-outline'}`}>
              {action.label}{action.external && <span aria-hidden="true">↗</span>}
            </a>)}
          </div>
          {qr && <img className="mx-auto mt-5 max-h-[55dvh] w-auto max-w-full rounded-[18px] border border-sb-border bg-white object-contain p-3 sm:max-w-[320px]" src={qr} alt={t.qrAlt(detail.label)} />}
        </div>
      </section>
    </div>}
  </>;
};
