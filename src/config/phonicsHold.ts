// Publication hold (27 Dec 2026): the phonics series is not served on jurassiclearning.com or www.jurassiclearning.com.
// vercel.json redirects every public path of the series on those two hosts to /phonics-unavailable.html, the sitemap
// leaves its pages out, and src/main.tsx blanks its pictures there. No file is deleted and other hosts are unchanged.
// tests/phonics-hold.test.ts checks every phonics file in public/ against the rules.
export const PHONICS_HELD_HOSTS = ['jurassiclearning.com', 'www.jurassiclearning.com'] as const;

export const isPhonicsHoldHost = (hostname: string) => (PHONICS_HELD_HOSTS as readonly string[]).includes(hostname);

/** The pages of the held series (they stay out of the sitemap). */
export const isHeldPhonicsPage = (pathname: string) => /^(?:\/vi)?\/products\/phonics-/.test(pathname);

/**
 * While the series is held, no page shows a phonics card, tile, picker or link: their pictures and samples redirect to
 * the unavailable page and drew as broken images (audit, 27 Dec 2026). Set to true, with the redirects, to bring it back.
 */
export const PHONICS_SHOWN: boolean = false;

/** The catalogue sections without the held series. */
export const withoutHeldPhonics = <S extends { cards: readonly { category?: string }[] }>(sections: readonly S[]): S[] =>
  PHONICS_SHOWN ? [...sections] : sections.map((section) => ({ ...section, cards: section.cards.filter((card) => card.category !== 'phonics') }));
