/**
 * Partner referral code (Ali's Pakistan schools trip, drafted 29 Nov 2026).
 *
 * A code is ATTRIBUTION ONLY, never authentication: it says which partner introduced a school, nothing more, and
 * it unlocks nothing. Who owns a code, and what (if anything) is owed, lives in the owner's private ledger, not here.
 *
 * Capture is deliberately plain: a valid `?ref=` in the page address is kept in sessionStorage for the visit (first
 * valid code wins, like the utm first touch) and pre-fills a visible "Referrer code" field on the demo request form,
 * which the school can read, change or clear. Nothing is written to a cookie or to localStorage, and nothing is sent
 * anywhere until the school submits the form.
 */

export const REFERRAL_STORAGE_KEY = 'je_referral_code';

/** 3 to 16 characters, letters and digits, optional single hyphens between them. Stored upper-case. */
const REFERRAL_CODE = /^[A-Z0-9](?:[A-Z0-9]|-(?=[A-Z0-9])){2,15}$/;

type CodeStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** The code in canonical form (trimmed, upper-case), or undefined when it is not a valid code. */
export function normalizeReferralCode(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const code = value.trim().toUpperCase();
  return REFERRAL_CODE.test(code) ? code : undefined;
}

/** The valid `ref` (or `referrer`) in a query string, or undefined. */
export function referralFromSearch(search: string): string | undefined {
  const params = new URLSearchParams(search);
  return normalizeReferralCode(params.get('ref') ?? params.get('referrer'));
}

export function readReferral(storage: CodeStorage | null): string | undefined {
  try {
    return normalizeReferralCode(storage?.getItem(REFERRAL_STORAGE_KEY));
  } catch {
    return undefined;
  }
}

/**
 * Keep the visit's first valid referral code and return whatever applies now: the stored one if there is one,
 * otherwise the one in the address (which is then stored). Storage may be blocked; the address still applies.
 */
export function captureReferral(search: string, storage: CodeStorage | null): string | undefined {
  const kept = readReferral(storage);
  if (kept) return kept;
  const fresh = referralFromSearch(search);
  if (!fresh) return undefined;
  try {
    storage?.setItem(REFERRAL_STORAGE_KEY, fresh);
  } catch {
    /* Private mode or blocked storage: the address value is used for this page view only. */
  }
  return fresh;
}
