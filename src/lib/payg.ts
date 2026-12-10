// Pay-as-you-go campaign pop-up (WWL-PAYG-20261210-01). Framework-free: the site passes its config and analytics hook.
export type PaygLang = 'en' | 'vi';
export type PaygCopy = {
  headline: string; price: string; scarcity: string; closes: string;
  cta: string; href: string; later: string; close: string;
};
export type PaygConfig = {
  id: string;
  start: string; // ISO time with offset. Empty = the pop-up never renders.
  end: string; // first moment it is no longer shown
  image: string; // self-hosted, text-free WebP, 120 KB at most
  routes: readonly string[]; // paths (without /vi) where the pop-up may open
  copy: Record<PaygLang, PaygCopy>;
};
export type PaygAction = 'view' | 'dismiss' | 'click';

const DELAY_MS = 15_000;
const SCROLL_RATIO = 0.4;
const DAY_MS = 86_400_000;
const DESKTOP = '(min-width: 768px)';

export function isLive(config: Pick<PaygConfig, 'start' | 'end'>, now: number): boolean {
  const start = Date.parse(config.start);
  const end = Date.parse(config.end);
  return Number.isFinite(start) && Number.isFinite(end) && start <= now && now < end;
}

export function isAllowedPath(routes: readonly string[], pathname: string): boolean {
  const path = pathname.replace(/^\/vi(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  return routes.includes(path);
}

/** Arms the pop-up for this page. Returns a cleanup function. */
export function mountPayg(config: PaygConfig, lang: PaygLang, onEvent: (action: PaygAction, method?: string) => void): () => void {
  const nothing = () => {};
  const here = new URLSearchParams(location.search);
  if (!isLive(config, Date.now()) || !isAllowedPath(config.routes, location.pathname) || here.has('checkout')) return nothing;
  const key = `payg-seen:${config.id}`;
  const recentlySeen = () => {
    try { return Date.now() - Number(localStorage.getItem(key) || 0) < DAY_MS; } catch { return false; }
  };
  if (recentlySeen()) return nothing;

  let dialog: HTMLDialogElement | undefined;
  let previous: HTMLElement | null = null;
  let timer = 0;

  const disarm = () => { clearTimeout(timer); removeEventListener('scroll', onScroll); };
  const close = () => {
    if (!dialog) return;
    removeEventListener('keydown', onKey, true);
    dialog.close();
    dialog.remove();
    dialog = undefined;
    previous?.focus({preventScroll: true});
  };
  const dismiss = (method: string) => { onEvent('dismiss', method); close(); };
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    dismiss('esc');
  };
  const onScroll = () => {
    const distance = document.documentElement.scrollHeight - innerHeight;
    if (distance > 0 && scrollY / distance >= SCROLL_RATIO) open();
  };

  const open = () => {
    // Never stack on another open dialog; a later scroll or the next page view tries again.
    if (dialog || !isLive(config, Date.now()) || recentlySeen() || [...document.querySelectorAll('dialog[open], [role="dialog"]')].some(other => other.getClientRects().length > 0)) return;
    disarm();
    const copy = config.copy[lang];
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = '') => {
      const node = document.createElement(tag);
      node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    const button = (className: string, text: string, method: string) => {
      const node = el('button', className, text);
      node.type = 'button';
      node.addEventListener('click', () => dismiss(method));
      return node;
    };
    const box = el('dialog', 'payg');
    box.setAttribute('data-nosnippet', '');
    box.setAttribute('aria-labelledby', 'payg-title');
    box.lang = lang;
    const card = el('div', 'payg-card');
    const x = button('payg-x', '×', 'close');
    x.setAttribute('aria-label', copy.close);
    card.append(x);
    if (config.image && matchMedia(DESKTOP).matches) {
      const image = el('img', 'payg-image');
      image.src = config.image;
      image.alt = '';
      image.width = 600;
      image.height = 600;
      card.append(image);
    }
    const title = el('h2', 'payg-title', copy.headline);
    title.id = 'payg-title';
    const cta = el('a', 'payg-cta', copy.cta);
    cta.href = copy.href;
    cta.addEventListener('click', () => onEvent('click'));
    const actions = el('div', 'payg-actions');
    actions.append(cta, button('payg-later', copy.later, 'later'));
    const body = el('div', 'payg-body');
    body.append(title, el('p', 'payg-price', copy.price), el('p', 'payg-line', copy.scarcity), el('p', 'payg-line', copy.closes), actions);
    card.append(body);
    box.append(card);
    box.addEventListener('click', event => { if (event.target === box) dismiss('backdrop'); });
    document.body.append(box);

    previous = document.activeElement as HTMLElement | null;
    dialog = box;
    // Desktop: centred modal. Mobile: non-modal bottom sheet, the page stays usable.
    if (matchMedia(DESKTOP).matches) box.showModal(); else box.show();
    addEventListener('keydown', onKey, true);
    try { localStorage.setItem(key, String(Date.now())); } catch { /* private mode: shows again next page */ }
    onEvent('view');
  };

  timer = window.setTimeout(open, DELAY_MS);
  addEventListener('scroll', onScroll, {passive: true});
  return () => { disarm(); removeEventListener('keydown', onKey, true); dialog?.remove(); dialog = undefined; };
}
