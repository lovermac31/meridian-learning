/** Buyer-side of automatic delivery (api/order-download.ts). Proofs travel in a POST body only, never in a URL. */
export type OrderProof = { code: string; key: string } | { token: string };
export type ReadyOrder = {
  status: 'ready'; order: { code: string; title: string }; files: Array<{ label: string; url: string }>; receipt: string; email: 'needed' | 'sent' | 'pending';
};
export type OrderResult = ReadyOrder | { status: 'waiting' | 'not_found' | 'unavailable' };

/** Products the site delivers by itself. Must match DIGITAL_PRODUCTS on the server (tests/digital-delivery.test.ts). */
export const AUTO_DELIVERED_PRODUCTS: ReadonlySet<string> = new Set(['rr-l1-wind-sun-yellow-coat']);
export const MY_ORDER_PATH = '/my-order';
/** The server signs links for ten minutes; ask for new ones before that. */
export const LINKS_FRESH_MS = 8 * 60_000;

const TOKEN_KEY = 'je-order-link';
const orderKey = (productId: string) => `je-order-${productId}`;
type Store = Pick<Storage, 'getItem' | 'setItem'>;

export async function fetchOrder(proof: OrderProof): Promise<OrderResult> {
  try {
    const response = await fetch('/api/order-download', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify(proof), signal: AbortSignal.timeout(30_000),
    });
    if (response.status === 404) return { status: 'not_found' };
    if (!response.ok) return { status: 'unavailable' };
    const data = await response.json() as Partial<ReadyOrder> | { status: 'waiting' };
    if (data.status === 'waiting') return { status: 'waiting' };
    return data.status === 'ready' && Array.isArray(data.files) && data.files.length > 0 ? data as ReadyOrder : { status: 'unavailable' };
  } catch { return { status: 'unavailable' }; }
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
