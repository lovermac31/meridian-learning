// Pay-as-you-go campaign pop-up (WWL-PAYG-20261210-01). Framework-free: the site passes its config and analytics hook.
export const PAYG_LANGS = ['en', 'vi', 'zh', 'ar', 'bn', 'es', 'id', 'ms', 'pt', 'th', 'ur'] as const;
export type PaygLang = (typeof PAYG_LANGS)[number];
const NAMES: Record<PaygLang, string> = {
  en: 'English', vi: 'Tiếng Việt', zh: '中文', ar: 'العربية', bn: 'বাংলা', es: 'Español',
  id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', pt: 'Português', th: 'ไทย', ur: 'اردو',
};
const RTL: readonly PaygLang[] = ['ar', 'ur'];
export type PaygCopy = {
  headline: string; unit: string; summary: string; assure: string; closes: string;
  cta: string; later: string; close: string; language: string;
  english: string; // "the next page is in English", empty where it is not needed
  points: readonly string[];
};
type Localised = {default: string; vi: string};
/** vnd and vi are the price charged in Vietnam; usd is shown elsewhere; cny is an approximate yuan figure beside the dollar price. */
export type PaygAmount = {vnd: string; vi: string; usd: string; cny: string};
const VIETNAM_ZONES: readonly string[] = ['Asia/Ho_Chi_Minh', 'Asia/Saigon', 'Asia/Hanoi'];

/** Vietnamese reads dong, Chinese reads yuan, a visitor in Vietnam reads dong, everyone else reads US dollars. */
export function priceFor(amount: PaygAmount, lang: PaygLang, timeZone: string): string {
  if (lang === 'vi') return amount.vi;
  if (lang === 'zh') return amount.cny;
  return VIETNAM_ZONES.includes(timeZone) ? amount.vnd : amount.usd;
}
export type PaygConfig = {
  id: string;
  start: string; // ISO time with offset. Empty = the pop-up never renders.
  end: string; // first moment it is no longer shown
  image: string; // self-hosted, text-free WebP, 120 KB at most
  routes: readonly string[]; // paths (without /vi) where the pop-up may open
  routePattern?: RegExp; // further allowed paths, such as country landing pages
  brand: string;
  amount: PaygAmount;
  href: Localised;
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

export function isAllowedPath(routes: readonly string[], pathname: string, pattern?: RegExp): boolean {
  const trimmed = pathname.replace(/\/+$/, '') || '/';
  return routes.includes(trimmed.replace(/^\/vi(?=\/|$)/, '') || '/') || Boolean(pattern?.test(trimmed));
}

const supported = (tag: string | null | undefined): PaygLang | undefined => {
  const code = String(tag || '').toLowerCase().split('-')[0];
  return (PAYG_LANGS as readonly string[]).includes(code) ? code as PaygLang : undefined;
};

/** The visitor's own pick, then a translated page's language, then the browser's, then English. */
export function chooseLang(saved: string | null, pageLang: string, browserLangs: readonly string[]): PaygLang {
  const page = supported(pageLang);
  return supported(saved) || (page && page !== 'en' ? page : undefined) || browserLangs.map(supported).find(Boolean) || 'en';
}

/** Arms the pop-up for this page. Returns a cleanup function. */
export function mountPayg(config: PaygConfig, pageLang: string, onEvent: (action: PaygAction, lang: PaygLang, method?: string) => void): () => void {
  const nothing = () => {};
  const here = new URLSearchParams(location.search);
  if (!isLive(config, Date.now()) || !isAllowedPath(config.routes, location.pathname, config.routePattern) || here.has('checkout')) return nothing;
  const key = `payg-seen:${config.id}`;
  const recentlySeen = () => {
    try { return Date.now() - Number(localStorage.getItem(key) || 0) < DAY_MS; } catch { return false; }
  };
  if (recentlySeen()) return nothing;

  let dialog: HTMLDialogElement | undefined;
  const langKey = 'payg-lang';
  const saved = () => { try { return localStorage.getItem(langKey); } catch { return null; } };
  let lang = chooseLang(saved(), pageLang, navigator.languages || [navigator.language]);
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
  const dismiss = (method: string) => { onEvent('dismiss', lang, method); close(); };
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
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = '') => {
      const node = document.createElement(tag);
      node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    const box = el('dialog', 'payg');
    box.setAttribute('data-nosnippet', '');
    box.setAttribute('aria-labelledby', 'payg-title');
    const card = el('div', 'payg-card');
    if (config.image && matchMedia(DESKTOP).matches) {
      const image = el('img', 'payg-image');
      image.src = config.image;
      image.alt = '';
      image.width = 600;
      image.height = 600;
      card.append(image);
    }

    const x = el('button', 'payg-x', '×');
    x.type = 'button';
    x.addEventListener('click', () => dismiss('close'));
    const select = el('select', 'payg-lang');
    for (const code of PAYG_LANGS) {
      const option = el('option', '', NAMES[code]);
      option.value = code;
      option.lang = code;
      select.append(option);
    }
    const tools = el('div', 'payg-tools');
    tools.append(select, x);
    const head = el('div', 'payg-head');
    head.append(el('p', 'payg-brand', config.brand), tools);

    const title = el('h2', 'payg-title');
    title.id = 'payg-title';
    const amount = el('bdi', 'payg-amount');
    const unit = el('span', 'payg-unit');
    const price = el('p', 'payg-price');
    price.append(amount, ' ', unit);
    const summary = el('p', 'payg-summary');
    const points = el('ul', 'payg-points');
    const assure = el('p', 'payg-assure');
    const closes = el('p', 'payg-closes');
    const cta = el('a', 'payg-cta');
    cta.addEventListener('click', () => onEvent('click', lang));
    const later = el('button', 'payg-later');
    later.type = 'button';
    later.addEventListener('click', () => dismiss('later'));
    const actions = el('div', 'payg-actions');
    actions.append(cta, later);
    const english = el('p', 'payg-english');
    const body = el('div', 'payg-body');
    body.append(head, title, price, summary, points, assure, actions, closes, english);
    card.append(body);
    box.append(card);

    const render = () => {
      const copy = config.copy[lang];
      const local = lang === 'vi' ? 'vi' : 'default';
      box.lang = lang;
      box.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
      x.setAttribute('aria-label', copy.close);
      select.setAttribute('aria-label', copy.language);
      select.value = lang;
      title.textContent = copy.headline;
      amount.textContent = priceFor(config.amount, lang, Intl.DateTimeFormat().resolvedOptions().timeZone || '');
      unit.textContent = copy.unit;
      summary.textContent = copy.summary;
      points.replaceChildren(...copy.points.map(point => el('li', '', point)));
      assure.textContent = copy.assure;
      closes.textContent = copy.closes;
      cta.textContent = copy.cta;
      cta.href = config.href[local];
      later.textContent = copy.later;
      english.textContent = copy.english;
      english.hidden = !copy.english;
    };
    select.addEventListener('change', () => {
      lang = supported(select.value) || 'en';
      try { localStorage.setItem(langKey, lang); } catch { /* private mode: not remembered */ }
      render();
    });
    render();
    box.addEventListener('click', event => { if (event.target === box) dismiss('backdrop'); });
    document.body.append(box);

    previous = document.activeElement as HTMLElement | null;
    dialog = box;
    // Desktop: centred modal. Mobile: non-modal bottom sheet, the page stays usable.
    if (matchMedia(DESKTOP).matches) { box.showModal(); cta.focus(); } else box.show();
    addEventListener('keydown', onKey, true);
    try { localStorage.setItem(key, String(Date.now())); } catch { /* private mode: shows again next page */ }
    onEvent('view', lang);
  };

  timer = window.setTimeout(open, DELAY_MS);
  addEventListener('scroll', onScroll, {passive: true});
  return () => { disarm(); removeEventListener('keydown', onKey, true); dialog?.remove(); dialog = undefined; };
}
