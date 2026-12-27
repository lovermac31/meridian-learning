// The move notice at /official-announcement. The wording is Jay's (sent by Raquel, 27 Dec 2026); change it only with a new
// approved text. English only until a Vietnamese version is supplied.
// Held back on purpose: the line about previous website and email addresses, until email is sent from the new domain.
export const OFFICIAL_ANNOUNCEMENT_COPY = {
  title: "We've moved to Jurassic Learning",
  body: [
    'Our educational platform has transitioned to Jurassic Learning.',
    'Our courses, learning resources and educational services continue under our new official website.',
    'For your security, please use only our verified website and official communication channels.',
  ],
} as const;

export function OfficialAnnouncementPage() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-[70vh] bg-sb-cream px-5 pb-16 pt-28" lang="en" data-official-announcement="">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl leading-tight text-sb-forest text-balance sm:text-5xl">{OFFICIAL_ANNOUNCEMENT_COPY.title}</h1>
        <div className="mt-6 space-y-4 text-lg leading-relaxed text-sb-ink">
          {OFFICIAL_ANNOUNCEMENT_COPY.body.map((sentence) => <p key={sentence}>{sentence}</p>)}
        </div>
        <a
          href="/"
          className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-sb-amber-deep px-6 py-3 text-center font-extrabold text-white shadow-warm transition hover:bg-sb-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sb-forest focus-visible:ring-offset-2"
        >
          www.jurassiclearning.com
        </a>
      </div>
    </main>
  );
}
