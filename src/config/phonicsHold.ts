// Publication hold (27 Dec 2026): the phonics series is not served on jurassiclearning.com or www.jurassiclearning.com.
// vercel.json redirects every public path of the series on those two hosts to /phonics-unavailable.html, the sitemap
// leaves its pages out, and src/main.tsx blanks its pictures there. No file is deleted and other hosts are unchanged.
// tests/phonics-hold.test.ts checks every phonics file in public/ against the rules.
export const PHONICS_HELD_HOSTS = ['jurassiclearning.com', 'www.jurassiclearning.com'] as const;

export const isPhonicsHoldHost = (hostname: string) => (PHONICS_HELD_HOSTS as readonly string[]).includes(hostname);

/** The pages of the held series (they stay out of the sitemap). */
export const isHeldPhonicsPage = (pathname: string) => /^(?:\/vi)?\/products\/phonics-/.test(pathname);
