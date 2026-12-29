# Jurassic Learning adult design template (locked)

Set by Jay, 22 December 2026: this design is the model for adult pages and materials, always.
Change it only when Jay asks. Reference build: commit 2716079.

Applies to: adult service pages, adult checkout, adult lesson samples. New adult services copy it.
Does not apply to: young-learner pages.

## Look
- Forest #1E4D3B, rust #A8440C, cream #FAF7F2. Georgia headings, sans body.
- The shield logo (docs/brand/jurassic-english-shield.png). No other logo stands in for it.

## Checkout (src/components/BusinessCheckout.tsx, `.co-*` in src/styles/business-english.css)
Redesigned on 22 Dec 2026 at Jay's request; this replaces the three-card layout.
1. Forest header: back link, serif title "Book your lesson with Mr. Jay", one sentence. No kicker.
2. Lesson ticket beside the steps: Mr. Jay's photo, shield logo, the lesson chosen, a tear-off stub with the total and transfer note. It updates with every choice and stays in view on desktop.
3. Three numbered steps: choose the lesson, agree the time on Zalo (ready-written message), pay by QR.
4. One session per order. No code, no QR: the QR appears only after the server returns a valid code and the exact amount.
   The payment step shows the QR, the amount and the transfer note, each with a copy button.
5. "After your transfer" panel: what happens next and the Zalo receipt button. Payment is confirmed by a person, never shown as automatic.
6. Phones: a bottom bar with the total and "Go to payment". The site-wide price bar is hidden on this page.
7. Label any new or changed fee as proposed until Jay approves it. No invented reviews, guarantees or refund terms.

## Sample pages (scripts/build-adult-samples.mjs)
Forest header with shield and level badge, speaking task box, phrase cards, dialogue,
WorldWise "A WorldWise Learning brand" footer, diagonal watermark.

## Guard
`tests/adult-template.test.ts` fails if these parts are removed. Do not edit or delete that test
to make a change pass; that needs Jay's approval.
