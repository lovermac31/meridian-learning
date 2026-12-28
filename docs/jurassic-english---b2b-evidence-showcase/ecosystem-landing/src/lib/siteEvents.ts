// The main site's click events (src/lib/conversionEvents.ts) for the phone bar, which stands on every page of both apps: the
// same names and fields, and the same choice of the visitor. No personal data: a product id, a language, a slug, a path.
import { track } from "@vercel/analytics";

/** As countingAllowed() on the main site, which shares this browser storage: nothing after "reject", nothing from staff browsers. */
export function countingAllowed(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true) return false;
  try {
    if (window.localStorage.getItem("je-ignore-analytics") === "1") return false;
    return JSON.parse(window.localStorage.getItem("je-analytics-consent-v1") ?? "null")?.choice !== "rejected";
  } catch {
    return true;
  }
}

/** Where the visit came from, as a slug: the campaign tag, else the site that linked here, else "direct". */
export function trafficSource(search: string, referrer: string, host: string): string {
  const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  const campaign = slug(new URLSearchParams(search).get("utm_source") ?? "");
  if (campaign) return campaign;
  try {
    const from = new URL(referrer).hostname;
    if (from && from !== host) return slug(from) || "direct";
    return from ? "internal" : "direct";
  } catch {
    return "direct";
  }
}

function count(name: "priced_click" | "zalo_click", fields: Record<string, string>) {
  try {
    if (countingAllowed()) track(name, fields);
  } catch {
    // Counting must never stop a link.
  }
}

export function countPricedClick(offerId: string, lang: string) {
  count("priced_click", { offer_id: offerId, lang, source: trafficSource(window.location.search, document.referrer, window.location.hostname) });
}

export function countZaloClick(content: string) {
  count("zalo_click", { page: window.location.pathname, link_content: content });
}
