/** Optional telemetry is off until an explicit, current first-party choice. */
export const CONSENT_KEY = 'je-analytics-consent-v1';
export const CONSENT_EVENT = 'je:analytics-consent';
export type AnalyticsConsent = 'accepted' | 'rejected' | null;
const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
let sessionChoice: AnalyticsConsent = null;
export function readAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === 'undefined') return null;
  if (sessionChoice !== null) return sessionChoice;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return sessionChoice;
    const saved = JSON.parse(raw);
    const age = Date.now() - saved.at;
    return saved.version === 1 && Number.isFinite(age) && age >= 0 && age < MAX_AGE &&
      (saved.choice === 'accepted' || saved.choice === 'rejected') ? saved.choice : null;
  } catch { return sessionChoice; }
}
export function analyticsAllowed(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return readAnalyticsConsent() === 'accepted' && navigator.doNotTrack !== '1' &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true;
}
export function saveAnalyticsConsent(choice: Exclude<AnalyticsConsent, null>): void {
  if (typeof window === 'undefined' || !['accepted', 'rejected'].includes(choice)) return;
  sessionChoice = choice;
  try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ version: 1, choice, at: Date.now() })); sessionChoice = null; }
  catch { /* Explicit choice applies to this page only if storage is unavailable. */ }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
/**
 * Cookie-free, anonymous counting (Vercel Analytics, Speed Insights and the click events sent through them): on by default,
 * with no banner. It sets no cookies, stores no identifier and sends no personal data. It stays off for Do Not Track, Global
 * Privacy Control and for anyone who already chose "Reject analytics" in the earlier banner. Cookie-based Google Analytics
 * still needs the explicit opt-in above (analyticsAllowed) and is no longer offered, so it stays off.
 */
export function countingAllowed(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return readAnalyticsConsent() !== 'rejected' && navigator.doNotTrack !== '1' &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true &&
    !ignoredVisitor();
}

/**
 * Staff browsers: a browser that carries this flag is never counted, so our own visits and tests stay out of the numbers.
 * Switch it on once per browser by opening any page with ?ignore-analytics=1, and off again with ?ignore-analytics=0.
 * The flag lives only in that browser's local storage; it is not a consent choice and sends nothing anywhere.
 */
export const IGNORE_KEY = 'je-ignore-analytics';
export function ignoredVisitor(): boolean {
  if (typeof window === 'undefined') return false;
  try { return window.localStorage.getItem(IGNORE_KEY) === '1'; } catch { return false; }
}
/** Reads ?ignore-analytics=1 or =0 from a query string and stores or clears the flag. Returns the new state, or null when the parameter is absent. */
export function applyIgnoreParam(search: string): boolean | null {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(search).get('ignore-analytics');
  if (value !== '1' && value !== '0') return null;
  try {
    if (value === '1') window.localStorage.setItem(IGNORE_KEY, '1'); else window.localStorage.removeItem(IGNORE_KEY);
  } catch { /* Storage unavailable: the flag applies to nothing, so counting is unchanged. */ }
  window.dispatchEvent(new Event(CONSENT_EVENT));
  return value === '1';
}
/**
 * The address as the counters may see it: without the age or level somebody chose in the shop, which can be a child's.
 * The address in the browser keeps the choice, so Back and a shared link still work.
 */
export function countedAddress(address: string): string {
  const [rest, ...hash] = address.split('#');
  const [path, query] = rest.split('?');
  if (query === undefined) return address;
  const kept = query.split('&').filter((pair) => !/^(age|level)(=|$)/i.test(pair)).join('&');
  return `${path}${kept ? `?${kept}` : ''}${hash.length ? `#${hash.join('#')}` : ''}`;
}
/** SDK middleware is evaluated at send time, including after a withdrawal. */
export function consentBeforeSend<T extends object>(event: T): T | null {
  if (!countingAllowed()) return null;
  const url = (event as { url?: unknown }).url;
  return typeof url === 'string' ? { ...event, url: countedAddress(url) } : event;
}
