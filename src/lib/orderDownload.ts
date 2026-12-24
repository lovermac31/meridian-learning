/** Buyer-side of automatic delivery (api/order-download.ts). Proofs and codes travel in a POST body only, never in a URL. */
export type OrderProof = { code: string; key: string } | { token: string } | { code: string; email: string };
export type ReadyOrder = { status: 'ready'; order: { code: string; title: string }; receipt: string; email: 'needed' | 'sent' | 'pending'; accessEnded: boolean };
export type OrderResult = ReadyOrder | { status: 'waiting' | 'not_found' | 'unavailable' };
export type OpenFiles = { order: { code: string; title: string }; files: string[]; until: string };

/** Products the site delivers by itself. Must match DIGITAL_PRODUCTS on the server (tests/digital-delivery.test.ts). */
export const AUTO_DELIVERED_PRODUCTS: ReadonlySet<string> = new Set([
  'rr-l1-wind-sun-yellow-coat', 'printable-pack', 'parent-pack-l1', 'parent-pack-l2', 'parent-pack-l3', 'holiday-reading-challenge',
  'teacher-pack-l1', 'teacher-pack-l2', 'teacher-pack-l3', 'teacher-pack-l4', 'teacher-pack-l5', 'teacher-bundle', 'student-workbook-l1',
  'student-workbook-l2', 'student-workbook-l3', 'student-workbook-l4', 'student-workbook-l5', 'word-fossil-flashcards-l1', 'thinking-cycle-set',
  'thinking-cycle-posters', 'reasoning-assessment-kit', 'teacher-training-course', 'pilot-class-kit', 'curriculum-overview', 'story-workbooks-l1',
  'story-workbooks-l2', 'story-workbooks-l3', 'story-workbooks-l4', 'story-workbooks-l5', 'ielts-speaking-ladder', 'ielts-one-to-one-starter',
  'ielts-cue-card-bank', 'ielts-writing-ladder-task2', 'ielts-writing-task1-method', 'ielts-essay-bank-task2', 'ielts-writing-teacher-pack',
  'ielts-reading-ladder', 'ielts-listening-profiler', 'ielts-diagnostic-mock', 'ielts-writing-band-up', 'ielts-speaking-band-up',
  'ielts-four-skill-kit', 'mango-l2', 'thinking-expeditions-l1', 'thinking-expeditions-l2',
]);
export const MY_ORDER_PATH = '/my-order';

const TOKEN_KEY = 'je-order-link';
const GRANT_KEY = 'je-order-grant';
const orderKey = (productId: string) => `je-order-${productId}`;
type Store = Pick<Storage, 'getItem' | 'setItem'>;

type Answer = { http: number; data: Record<string, unknown> };
async function ask(body: Record<string, unknown>): Promise<Answer> {
  try {
    const response = await fetch('/api/order-download', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify(body), signal: AbortSignal.timeout(30_000),
    });
    return { http: response.status, data: await response.json().catch(() => ({})) as Record<string, unknown> };
  } catch { return { http: 0, data: {} }; }
}

export async function fetchOrder(proof: OrderProof): Promise<OrderResult> {
  const { http, data } = await ask(proof);
  if (http === 404) return { status: 'not_found' };
  if (http !== 200) return { status: 'unavailable' };
  if (data.status === 'waiting') return { status: 'waiting' };
  return data.status === 'ready' && typeof data.receipt === 'string' ? data as unknown as ReadyOrder : { status: 'unavailable' };
}
export async function sendCode(proof: OrderProof): Promise<'sent' | 'limited' | 'failed'> {
  const { http } = await ask({ ...proof, action: 'send_code' });
  return http === 200 ? 'sent' : http === 429 ? 'limited' : 'failed';
}
export async function checkCode(proof: OrderProof, otp: string): Promise<{ grant: string } | 'wrong' | 'expired' | 'locked' | 'limited' | 'failed'> {
  const { http, data } = await ask({ ...proof, action: 'check_code', otp });
  if (http === 200 && typeof data.grant === 'string') return { grant: data.grant };
  if (http === 429) return 'limited';
  return data.error === 'code_wrong' ? 'wrong' : data.error === 'code_expired' ? 'expired' : data.error === 'code_locked' ? 'locked' : 'failed';
}
/** `ended`: the 24 hours are over, or the pass is not valid; the buyer asks for a new code. */
export async function openFiles(grant: string): Promise<OpenFiles | 'ended' | 'failed'> {
  const { http, data } = await ask({ action: 'files', grant });
  return http === 404 ? 'ended' : http === 200 && Array.isArray(data.files) ? data as unknown as OpenFiles : 'failed';
}
/** A fresh address for one file. It is random, opens this file only and ends after five minutes. */
export async function fileAddress(grant: string, file: number): Promise<{ url: string } | 'ended' | 'limited' | 'failed'> {
  const { http, data } = await ask({ action: 'ticket', grant, file });
  return http === 200 && typeof data.url === 'string' && data.url.startsWith('/api/order-file?') ? { url: data.url } : http === 404 ? 'ended' : http === 429 ? 'limited' : 'failed';
}

/** The pass from a checked code, kept for this tab so a reload does not ask again. `owner` is the order it belongs to. */
export function saveGrant(store: Store, owner: string, grant: string): void {
  try { store.setItem(GRANT_KEY, JSON.stringify({ owner, grant })); } catch { /* storage blocked: the open page still works */ }
}
export function readGrant(store: Store, owner: string): string | null {
  try {
    const saved = JSON.parse(store.getItem(GRANT_KEY) ?? 'null') as { owner?: unknown; grant?: unknown } | null;
    return saved?.owner === owner && typeof saved.grant === 'string' ? saved.grant : null;
  } catch { return null; }
}

/**
 * Runs before anything else on the page (src/main.tsx): takes the private token out of the address bar and the history, so no
 * script, analytics tool, screenshot or shared address can carry it.
 */
export function takeOrderToken(win: { location: Pick<Location, 'pathname' | 'search' | 'hash'>; history: Pick<History, 'replaceState'>; sessionStorage: Store }): void {
  if (win.location.pathname.replace(/\/+$/, '') !== MY_ORDER_PATH) return;
  const token = /^#t=([A-Za-z0-9_-]{43})$/.exec(win.location.hash)?.[1];
  if (!token) return;
  try { win.sessionStorage.setItem(TOKEN_KEY, token); } catch { return; } // storage blocked: keep the address so a reload still works
  win.history.replaceState(null, '', win.location.pathname + win.location.search);
}
export function readOrderToken(win: { location: Pick<Location, 'hash'>; sessionStorage: Store }): string | null {
  try { const saved = win.sessionStorage.getItem(TOKEN_KEY); if (saved) return saved; } catch { /* storage blocked */ }
  return /^#t=([A-Za-z0-9_-]{43})$/.exec(win.location.hash)?.[1] ?? null;
}

export type SavedOrder = { key: string; memo: string; amount: number };
/** Keeps this tab's order through a reload, so a buyer who pays in another app and comes back still has the download. */
export function saveOrder(store: Store, productId: string, order: SavedOrder): void {
  try { store.setItem(orderKey(productId), JSON.stringify(order)); } catch { /* storage blocked: the open page still works */ }
}
export function readOrder(store: Store, productId: string, prefix: string): SavedOrder | null {
  try {
    const saved = JSON.parse(store.getItem(orderKey(productId)) ?? 'null') as Partial<SavedOrder> | null;
    return saved && typeof saved.key === 'string' && typeof saved.memo === 'string' && new RegExp(`^${prefix}-[A-Z0-9]{6}$`).test(saved.memo)
      && typeof saved.amount === 'number' && saved.amount > 0 ? { key: saved.key, memo: saved.memo, amount: saved.amount } : null;
  } catch { return null; }
}
