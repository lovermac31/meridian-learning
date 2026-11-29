# Ali's Pakistan schools trip: audit and plan for 1 January 2027

Written Sun 29 Nov 2026. Status: DRAFT for Jay. Nothing here is priced, deployed, merged, sent or paid for. A plan is not an approval.

Goal: by 1 Jan 2027 Ali (husband of Uzma, Head of Primary at SIS Binh Duong) visits 100+ schools in Pakistan to sell Jurassic English (Jurassic Phonics Books 1-5 and the Jurassic English coursebooks 1A-6B, CEFR Pre A1 to A2, wording "Prepares for Cambridge Starters, Movers and Flyers", never "Cambridge approved"). In summer Uzma takes it to Turkey and the region. Today is 33 days before 1 Jan.

How to read the evidence tags: **VERIFIED** = I saw it (live URL fetched, repo file read, Notion page read) on 29 Nov. **REPORTED** = someone said it and I did not check. **UNKNOWN** = not established; it is a question, not a fact.

---

## 1. The honest answer first

**The critical path is probably not code.** Every code item below fits in about 10 to 12 builder-days for the minimum kit. The things that can make 1 Jan fail are these, and none is a build task:

| # | Blocker | Owner | Why it blocks |
|---|---|---|---|
| 1 | **Prices and currency for Pakistan.** Jay chose USD as the quoting currency on 29 Nov (currency only, no figures). The only prices set are VND, for Vietnamese schools (169,000 / 99,000 / 338,000 per student), and they are non-binding and were not converted. | Jay, with Ali and Uzma's market input | No price sheet, brochure, quote or pricing page can be finished. Ali cannot quote a school without one. |
| 2 | **How a Pakistani school pays Jay.** Everything live today pays Vietnam to Vietnam (VietQR / SePay, VND). PayPal as a second rail is designed but switched off. How Pakistani schools can pay a Vietnamese seller is UNKNOWN. | Ali and Uzma (answers), Jay and his accountant (choice) | A school that says yes on the visit must have a way to pay. Otherwise the 100 visits produce no cash. |
| 3 | **Written partner terms for Ali** (commission, territory, term). None exist. The Notion Partner Sales Pilot brief is a draft for one B2C partner on Student Academy packages, with a 50% to 5% ladder on contribution; it was never approved and does not fit school volumes. | Jay (decide), accountant (tax and contract treatment) | Ali should not spend a month travelling on a verbal promise, and Jay should not be asked to price after the fact. |
| 4 | **Content readiness.** Which books and audio are actually finished and cleared to show. Matt reports A0-A2 (1A-6B) is about 99% ready, about 4,085 files, uploaded 29 Nov; I could not see it in Jay's Drive (REPORTED, not verified). Phonics 3-5 is to be listed Tue 1 Dec; B1-C1 "in about a month". The Phonics rights question from 7-8 Nov has no recorded clearance. B1+ audio has no tool. | Matt (deliver), Jay (verify and decide) | Ali can only sell what Jay has opened and listened to. |
| 5 | **Licence terms for classroom use.** Retail terms are one learner, one copy, no classroom use. The one institutional licence (Level 1 Centre Licence: one campus, one school year, all that campus's teachers) is for Vietnam and VND. A school licence for the coursebooks does not exist. Jay's own SIS deck notes "classroom licence terms stay with Jay". | Jay | Schools will ask what they are buying: books to print, or a licence to teach with. |

Slice 1 (demo request form, referral-code capture, visit log) is built as a draft because it needs none of the five. Everything priced waits on blocker 1.

---

## 2. Audit: what exists against what a travelling salesperson needs

Live checks: jurassicenglish.com, books.jurassicenglish.com and my.jurassicenglish.com, fetched read-only 29 Nov. Repos: lovermac31/meridian-learning at origin/main `2abc159`, lovermac31/je-portal main (24 PRs list, 14 merged, #14 on 27 Nov). Notion: the pages named in the brief. Matt's Zalo message (29 Nov 14:22) I cannot read; I rely on the brief's summary of it.

Status key: **Exists** / **Partial** / **Missing**. Effort is builder-days for one builder, code and checks only, not Jay's review time and not waiting time.

| Item | Status | What I found | Effort | Depends on |
|---|---|---|---|---|
| **(a1) Schools landing page** | Partial | Live: `/school-framework` (institutional framework, evidence-safe claims), `/pilot-programme`, `/get-started` (institutional enquiry), `/centres/level-1` (unlisted, noindex, Vietnam Level 1 Centre Licence, 4,900,000 VND). None mentions the coursebooks 1A-6B, the Starters/Movers/Flyers wording, or Pakistan. VERIFIED. | 2-3 | Copy from Jay/Matt; wording check (no "Cambridge approved"); blocker 4 |
| **(a2) Parents page** | Missing | `/parents` is 404. The homepage and Kids Academy serve Vietnamese parents at VND prices. VERIFIED. | 1-2 | Same copy; decide whether Pakistan parents need a page at all for 1 Jan |
| **(a3) Video** | Partial | Founder film and 35 product videos are live (REPORTED in Notion memory; the founder film link exists in the repo). No coursebook video found. UNKNOWN whether a school-oriented video exists. | 0.5 to embed; film itself is not code | Content readiness |
| **(a4) Product pages with a free sample unit** | Partial | Phonics 1-2 listed (79,000 / 129,000 VND, ages 4-7, with audio); Level 1-5 Story Workbooks with sample pages. Coursebooks 1A-6B and Phonics 3-5: no product page. `/free-stories`: the two cards I read say "Free PDF: being prepared". VERIFIED. | 4-6 (one template, then per-book cost about 0.5 each) | Matt's files in Jay's control; rights (blocker 4); Phonics 3-5 listing 1 Dec |
| **(a5) Pricing page** | Missing | `/plans-pricing-access` is a private noindex stub. `digitalPricing.json` and `marketPricing.json` hold retail workbook and AI Speaking prices. Pakistan already sits in tier 1 of the AI Speaking adult tiers (US$35 a lesson); that is a different product and not evidence of school pricing. VERIFIED. | 1-2 | **Blocker 1** |
| **(b) Demo request form** | Partial, now drafted | `/get-started` captures organisation, role, a single free "country/region" field, learner count and age range. It has no city, no separate region, no phone, no structured grade levels, no referrer code. VERIFIED. **Slice 1 adds a dedicated school demo request** (see section 6). | 0.5-1 to review, apply the migration and verify after Jay's go | Jay's go for the migration |
| **(c) One locked demo unit** | Missing | `books.jurassicenglish.com` is a static public reader: pages and audio are plain files, so nothing is locked (VERIFIED: scripts load `data/*.js`, no sign-in). The portal at `my.jurassicenglish.com` is live with sign-in (Google or email code), entitlements, 60-second signed URLs, per-buyer stamped PDFs, and a drafted reader-entitlement design (ADR-007). It has no streaming-audio demo; the unstamped MP3 delivery change (#14) is a draft migration, not applied. Portal facts are from the repo tree and Notion, not executed. | 5-7 for a locked streamed unit through the portal. **Fallback, 1 day:** a recorded screen demo of one unit plus a stamped excerpt PDF, which is what Ali can show offline anyway | Which unit; rights; Supabase Pro per the portal plan; blocker 4 |
| **(d) Brochure PDF** | Partial | A Level 1 Centre Licence brochure exists as Markdown (EN and VI) for Vietnamese centres. The SIS Binh Duong deck v2 (20 pages, VND prices) is reported at `.regen/command/SIS-DECK-2026-11-29/`; **when I looked that folder held only a PowerPoint lock file, the design prompt and images, not the PDF or PPTX. Location UNVERIFIED.** | 1.5-2 after prices | **Blocker 1**; deck file located |
| **(e1) Ali's referral link or code** | Missing | Family Rewards (parent tuition credit) exists and must stay separate. The site keeps only utm first-touch (`utmFirstTouch.ts`), with no `ref` handling. VERIFIED. **Slice 1 adds capture of `?ref=` and stores it with the request.** Attribution is a code, never authentication (the pilot brief's own rule). | 0.5 capture (done in the slice) + 0.5 to issue codes | Terms (blocker 3) before any code goes out |
| **(e2) Commission ledger** | Missing | The pilot brief specifies an append-only manual ledger (integer amounts, compensating entries, owner approves payouts). No file or table exists. **Slice 1 includes a ledger spreadsheet template.** No software ledger for 1 Jan. | 0.5 | Terms; accountant review |
| **(f1) Adapted school deck** | Partial | SIS deck v2 exists (VND, Vietnam and Singapore framing); not adapted for Pakistan; file location unverified. | 1.5 | Prices, currency, the Pakistan answers |
| **(f2) One-page price sheet** | Missing | | 0.5 | **Blocker 1** |
| **(f3) Quote and order-form template** | Partial | A VND order-summary and licence-terms DRAFT exists for the Vietnamese centre licence (Notion A5). Needs USD, Pakistani-school fields, payment instructions. | 1 | Blockers 1, 2, 5 |
| **(f4) QR codes to the demo** | Missing | Trivial once the demo URL is fixed. | 0.25 | Demo page URL |
| **(g) School-visit log, 100+ schools by region** | Missing | A Notion target list and ledger exist for Vietnamese centres only. **Slice 1 includes a schema, CSV template and rules.** | 0.5 to create the live Notion database or Sheet | Jay chooses Notion or Sheet |
| **(h) Payment path for Pakistani schools** | Missing / UNKNOWN | Live: SePay VietQR (VND, Vietnamese bank accounts). Drafted, flagged off: PayPal USD second rail in the portal (ADR-008; needs Jay's Business account, bank and REST app steps "L5"). Closed: Lemon Squeezy (17 Nov). Ko-fi was used for the Gulf test. Whether any of these works for a Pakistani school is UNKNOWN. | 0 for a manual invoice and bank transfer; 1-3 to switch the PayPal rail on | **Blocker 2** |

Rows I could not check: Matt's Zalo text; whether Pakistan schools need a Urdu or other-language page (I assume English only; UNKNOWN); the real state of the coursebook files in Matt's Drive.

### Things I noticed that Jay should know

1. **Phonics is on sale live but its rights question has no recorded clearance.** The 8 Nov audit says the rewrite was light and recommended a lawyer review of one finished book before printing; the log on 24 Nov says "Storybooks only" for centre visits and "no recorded clearance". Phonics 1-2 have been on the site since 16 Nov. Putting Phonics into 100 Pakistani schools multiplies that exposure. See decision D2.
2. **Retail Phonics terms forbid classroom use** ("licensed to one learner for one copy, not for classroom redistribution"), while Jay's school price is per student per book. The school licence must override this in writing.
3. **School price against retail price.** Phonics retail is 79,000 and 129,000 VND; the confirmed school price is 99,000 each. Coursebook school price is 169,000 per half-year book; retail workbooks are 290,000 per level. These are different products and buyers, but a Pakistani school that finds the website will see the retail numbers. Decide whether the public site shows school prices at all (D3).
4. **Matt's masters sat in his own Drive, Jay view-only (8 Nov audit); the 29 Nov upload is not visible to Jay's account.** Jay does not yet control the files Ali will sell.
5. **"Prepares for Cambridge Starters, Movers and Flyers"** needs a claims pass before it goes on a brochure. The site has claims-safety tests with an independence statement from Cambridge; the 8 Nov audit also flagged Cambridge word-list use and Canva AI/art terms as unchecked.

---

## 3. Minimum kit for 1 Jan (recommended cut line)

Selling beats building and Jay has about 17 evening teaching hours a week and at most 3 build streams (IRONBRIDGE already uses one). So I recommend this and nothing more:

1. Demo request form with referrer capture (slice 1, drafted).
2. One unlisted schools page: what it is, the video, the sample unit link, the pricing block, the demo request button. Noindex, not in the nav, same pattern as `/centres/level-1`. Pricing block stays empty until Jay sets prices.
3. A brochure PDF and an adapted deck, both from the same wording and price sheet.
4. Price sheet, quote and order-form template, school licence terms (all documents, not code).
5. QR codes on the printed kit pointing at the schools page and the demo request.
6. Visit log (Notion or Sheet) and commission ledger sheet (slice 1 templates).
7. Locked demo: Plan B (screen-recorded unit plus stamped excerpt) for 1 Jan; Plan A (portal-streamed locked unit) only if Jay wants it and the content is cleared.
8. Payment: manual USD invoice and bank transfer, confirmed by Jay by hand, unless Ali and Uzma say schools cannot pay that way.

Estimated builder time: about 10-12 days for items 1 to 7 on Plan B, about 16-19 with Plan A. Not built: anything on Matt's wish list.

---

## 4. Critical path and dated schedule

Dates are proposals. The trip dates themselves are UNKNOWN: ask Ali.

| By | Step | Owner |
|---|---|---|
| Mon 30 Nov | Jay answers D1 to D4 below (cut line, Phonics, prices approach, Ali's terms approach) | Jay |
| Mon 30 Nov | Questions in section 7 sent to Ali and Uzma by Jay (nothing is sent from this session) | Jay |
| Tue 1 Dec | Phonics 3-5 listing (Matt's date); Matt gives Jay edit access to the masters | Matt, Jay |
| Fri 4 Dec | Slice 1 reviewed; Jay's go for the migration and the merge, or changes | Jay |
| Fri 4 Dec | Which unit is the demo unit, chosen by Jay after listening with no audio problems | Jay |
| Wed 9 Dec | Ali and Uzma's answers on payment, procurement, currency, school type back | Ali, Uzma |
| Fri 11 Dec | USD price figures set, if Jay chooses to set them (D3) | Jay |
| Sun 13 Dec | Partner terms drafted on one page and sent to the accountant for tax review | Jay, accountant |
| Fri 18 Dec | Wording freeze: schools page, brochure, deck, quote, licence. Phonics in or out (D2) | Jay |
| Wed 23 Dec | Everything built and checked against the real screens; kit PDFs ready | builder |
| Mon 28 Dec | Dry run: Jay or Matt fills the demo form from a phone with Ali's code, logs a mock visit, reads the ledger sheet | Jay |
| 1 Jan | Ali in Pakistan | Ali |

If an answer slips one week, the schools page goes out without prices (request a quote via the form); the trip does not slip. If payment is still UNKNOWN on 18 Dec, Ali sells "demo and order intent", and payment follows after the visit by manual invoice.

---

## 5. Matt's platform wish list: classification only (OUT of scope for 1 Jan)

Source: the brief's summary of Matt's Zalo message, 29 Nov 14:22. Efforts are rough, one builder, builder-days, with wide error bars because no spec exists. Total about 100-150 builder-days, which is 5 to 7 months for one builder, so none of it can be done before 1 Jan. Matt himself says only the six-item subset is needed for Ali's trip.

| Wish | Rough effort | Note |
|---|---|---|
| 7 account roles (owner, admin, head, teacher, student, parent and so on) | 15-25 | Multi-tenant model, invites, permissions. The portal has a single-buyer account model, not school roles. American Study's ASC Institutional Platform Beta v1 is a different codebase with school-style accounts; whether anything can be reused is UNKNOWN and worth one hour of reading later. |
| Seat and device limits | 8-12 | Needs sessions and device identity; privacy review. |
| Licence dates with warnings | 5-8 | The portal's licence-snapshot and school-year contracts (#11 to #13) are a head start. |
| Drip-released units | 10-15 | Scheduler plus per-class calendars. |
| Auto-marked locked tests | 20-30 | Marking engine, locked delivery, anti-cheat, content tagging; the largest item. |
| Pin codes | 4-6 | Simple if roles exist. |
| Stars and rewards | 5-8 | |
| Reports | 10-15 | Needs the data from the items above first. |
| Admin dashboard | 10-15 | Overlaps the portal's owner admin. |
| School checkout | 10-15 | Blocked by blocker 2. |

Recommendation: keep this as a phase after Ali's trip produces paying schools; reconsider with real orders and real feedback in hand.

---

## 6. Slice 1 (draft, on branch `feat/ali-pakistan-kit-slice1`)

Built as a draft pull request. Not merged, not deployed, no migration applied, no env change, no price anywhere. Details and the verification record are in `docs/ali-pakistan-kit/SLICE1.md`.

- School demo request page `/schools/demo-request`: unlisted, noindex, not in the nav or sitemap, English only, honeypot and delay anti-spam, consent line. Captures school, city, region, country, contact name, role, email, phone, number of students, grade levels, products of interest, and the referrer code (read from `?ref=` or the saved visit).
- Server side: handled inside the existing `/api/get-started` function by `source: "school-demo"` (the established pattern, so no new serverless function). Stored in a new table `je_school_demo_requests` (a draft migration with revoked public grants and a down migration). Notification email goes through the existing Resend settings; no new env variables.
- Referrer code: format-checked only. The code is attribution, never authentication. Who owns a code is recorded by Jay in the ledger sheet, not in public code.
- Visit log and ledger templates: CSV files and rules, ready to import into Notion or Google Sheets. Creating the live Notion database is a separate go.

---

## 7. Questions for Ali and Uzma (everything here is UNKNOWN)

I state no fact about Pakistani payment systems, regulations or school procurement. Please get answers in the words of someone who has done it. These questions, plus Ali's needs and terms wishes, are built as an intake package in `onboarding/` (a 13-question quick round, a 47-question form, a text version and a decision map). Drafted, not sent.

**Money and paperwork**
1. How do private schools there normally pay a supplier abroad? Bank transfer, card, PayPal, a local agent paying on their behalf, cash on delivery from a local party? Which of these have you personally seen work?
2. Can schools pay in USD, or must the invoice and payment be in rupees? Does a school need anything from the seller (a tax number, a registration, a local invoice format) to pay?
3. Is there a risk or delay in a school sending money to Vietnam specifically? Who would know (a school's accountant, a bank)?
4. Would schools rather pay per student, per year, per class, or one price per school?
5. Is a deposit or a cheque on the visit normal? Do schools pay before delivery or after?

**Procurement and decision-making**
6. Who decides: owner, principal, chain head office, a committee? How many visits does a sale usually take?
7. When is the school year start and the buying window? Is January a good time to visit?
8. What kind of schools should Ali target: English-medium private schools, chains, Cambridge-curriculum schools, others? Which regions and cities first, and how many visits can he do in a day?
9. Which competing books do they use now, what do they pay per student, and what would make a school switch?

**The product**
10. Do schools want printed books delivered, or a digital licence they print themselves? If printed: who prints and delivers in Pakistan, at what cost, with what import or customs risk?
11. What sample do schools expect to see on the day: a physical sample book, a PDF, a demo online? Is a password-protected online demo realistic given school internet?
12. Is English the only language they need, or do Urdu notes or Arabic/Turkish versions matter (and for Turkey in summer)?
13. What classroom licence would make a principal comfortable: one campus, one year, all teachers? Are they worried about copying, and does that change what we should offer?

**Terms for Ali and Uzma**
14. How would Ali like to be paid (a share of cleared school payments, a fee per school, something else) and when (after the school has paid, monthly)?
15. Territory: Pakistan only, non-exclusive? Term: to the end of June 2027, then review?
16. Does Uzma's role at SIS or any contract she has affect helping, introducing schools, or accepting commission? (A question for Uzma, not an assumption.)
17. When exactly does Ali travel, for how long, and which regions in which order?

---

## 8. Decisions needed from Jay (each with my recommended answer)

| # | Decision | Recommended answer |
|---|---|---|
| D1 | Approve the minimum kit (section 3) as the 1 Jan scope and park Matt's wish list. | **Yes.** |
| D2 | Phonics Books 1-5 in Ali's kit? The brief says yes; the 24 Nov rule says storybooks only; the 8 Nov audit says rights unresolved; Books 1-2 are on sale. | **Take coursebooks 1A-6B first. Phonics goes into the Pakistan kit only once the lawyer review of one finished Phonics book is recorded, by 18 Dec; otherwise drop it from this trip.** |
| D3 | Prices. Jay chose USD as the currency on 29 Nov (typed "USD"); **currency only, no USD figures are set.** Which figures, and where they show: see section 8a. | **Ali's price sheet only, no public price page. Choose the figures after Ali and Uzma say what comparable schools pay (target Fri 11 Dec). Until then the schools page says "ask for a quote".** |
| D4 | Ali's terms. | **One-page written agreement: a share of cleared school payments only, paid after funds clear, Pakistan only, non-exclusive, to 30 Jun 2027 then review, reviewed by your accountant. Not the Student Academy ladder. I draft it after Ali and Uzma answer Q14-Q16, and nothing goes to Ali before your typed go.** |
| D5 | Payment path for 1 Jan. | **Manual USD invoice and bank transfer confirmed by you by hand; no school checkout. Switch on PayPal only if Q1 and Q2 show schools prefer it (needs your own L5 login steps).** |
| D6 | School licence wording. | **Adapt the Centre Licence: one campus, one school year, all that campus's teachers, no resale or upload, "Licensed to ..." footer, teacher kit included. You approve the wording; ask Ali or Uzma whether Pakistan principals expect more.** |
| D7 | Where the visit log lives. | **A Google Sheet owned by you, shared with Ali and Uzma to edit (works offline in the phone app), with weekly counts copied to Notion. Alternative: a Notion database if Ali is happy to use Notion on the road.** |
| D8 | Slice 1: review and, when ready, merge and apply the migration. | **Review by Fri 4 Dec. Two separate typed go's from you: one to merge, one to apply the migration. Nothing before.** |

**D4 and D6 legal package (drafted 29 Nov, not reviewed by a lawyer, not sent):** `legal/` holds a Confidentiality and Non-Disclosure Agreement, an Independent Sales Partner Agreement with the commission schedule, the commission measurement and payment process, a lawyer and accountant review brief and a co-owner stopgap, each with the logo as Word and PDF. Start with `legal/00-READ-FIRST-Decision-Memo.md` (decisions L1 to L8). Two findings gate everything: no registered company to sign, and no signed ownership agreement with the co-author.

### 8a. D3 detail: USD figure options for Jay (none is set, none is published or hard-coded)

Jay's VND figures (169,000 per half-year book, 99,000 per Phonics book, teacher kit free) are for the Vietnam school deck and are **not converted** anywhere in the kit. What Pakistani schools plausibly pay is **UNKNOWN**: it is the first question to Ali and Uzma (section 7, questions 4 and 9). The options below are arithmetic and reasoning only, at the 14 Oct rate of US$1 = 25,897 VND, and must be tested against their answers before any is chosen. Per student; half-year book = Student Book plus Workbook; a year of A plus B is two half-year books.

| Option | Half-year book | Phonics book | Year A+B | Reasoning | Weakness |
|---|---|---|---|---|---|
| **A. Parity** | US$6.50 | US$3.80 | US$13.00 | Straight conversion of the Vietnam price. Simple to explain; no second price list to defend. | Ignores the market it is sold in, and leaves nothing for a partner share, bank charges or print. |
| **B. Margin for a partner** | US$8 | US$4.50 | US$16 | If a partner share of 20% were agreed (an illustration only; the rate is undecided, D4), Jay keeps about US$6.40 and US$3.60, close to the Vietnam net. Round numbers read well on a price sheet. | If local schools pay less than this, Ali loses sales on price. Needs Ali and Uzma's market view. |
| **C. List plus volume break** | US$8 list; US$6.50 from a school-size threshold (for example 500 students) | US$4.50 list; US$3.80 at the same threshold | US$16 list | Gives chains and large schools parity pricing and rewards size, while a single small school pays list. Also reduces the cost of many small transfers. | Two prices to explain; the threshold is a guess until Ali and Uzma say how school sizes look. |

Things that change every option and are UNKNOWN: whether the price is for a digital licence the school prints itself or for physical books (printing and shipping would add cost); bank or payment charges on each transfer (fixed charges favour larger orders, so a **minimum order** may be needed); whether teacher kits stay free on small orders; whether the partner's share comes out of this price. **My lean:** B as an internal planning number only, kept off every public page and printed material until Jay's typed go and the Ali and Uzma answers are in; C if their answers show large chains are the main buyers.

---

## 9. Dependencies in one picture

```
Ali + Uzma answers (payment, procurement, currency, print vs digital)
        |                                   |
        v                                   v
  USD prices (D3) -----------> price sheet -> brochure, deck, quote, schools page pricing block
        |
  partner terms (D4) -> accountant -> codes issued to Ali -> ledger
  school licence (D6) -> quote/order form
  Matt: masters in Jay's control, Phonics 3-5, demo unit chosen -> sample pages, locked demo (Plan B or A)
  slice 1 (form, ref, log) -> independent of all of the above -> merge and migration go from Jay
```

## 10. Rollback and records

Slice 1 lives only on the branch; no live system changed. Rollback is closing the draft pull request and deleting the branch. If the migration is ever applied, `20261129000001_je_school_demo_requests_down.sql` removes it.
