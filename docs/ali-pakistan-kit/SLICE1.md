# Slice 1: school demo request, referral-code capture, visit log

DRAFT, 29 Nov 2026. Branch `feat/ali-pakistan-kit-slice1`, from `origin/main` `2abc159`. **Not merged, not deployed, migration not applied, no environment change, no price anywhere.** Read `PLAN.md` first.

## What it adds

| Piece | Files |
|---|---|
| Unlisted page `/schools/demo-request`: English only, noindex (meta and `X-Robots-Tag`), out of the sitemap, no site header or footer, linked from nowhere on the site | `src/components/SchoolDemoRequestPage.tsx`, `src/App.tsx`, `src/lib/routeMetadata.ts`, `src/i18n/routing.ts`, `vercel.json` |
| Form fields: school, city, province or region, country, number of students, grade levels, interested in (coursebooks, phonics, teacher kit), contact name, role, email, phone or WhatsApp, message, referrer code, consent | page component |
| Referrer code: a valid `?ref=` is kept for the visit (first valid code wins) and pre-fills a visible, editable field. sessionStorage only; no cookie, no localStorage. A code is attribution, never authentication | `src/lib/referralCode.ts` |
| Validation shared by browser and server, anti-spam (honeypot, minimum and maximum fill time), closed lists for grades, products and roles | `src/lib/schoolDemoRequestSchema.ts`, `src/lib/schoolDemoRequestClient.ts` |
| Server: `source: "school-demo"` branch inside the existing `/api/get-started` function, via a helper (no new serverless function). Body-size guard, rate limit (6 in 5 minutes per address, fails closed), cloaked spam answer, validation, Supabase write, internal notice | `api/get-started.ts`, `api/_lib/schoolDemoRequest.ts`, `api/_lib/supabaseWriter.ts` |
| Table `je_school_demo_requests` with row-level security on, all public grants revoked, check constraints, indexes; plus its down migration | `supabase/migrations/20261129000001_je_school_demo_requests.sql` and `..._down.sql` |
| Visit log schema and CSV, commission-ledger and referral-code templates with rules | `docs/ali-pakistan-kit/templates/` |
| Tests (16) | `tests/school-demo-request.test.ts` |

## What it deliberately does not do

- **No price, currency or discount** appears on the page, in the metadata, in the notice or in the table. A test fails if one does.
- **No email to the school.** The only email is an internal notice to the existing owner address, sent only when the existing mail settings are present. A test checks the recipient.
- **No new environment variable.** It reuses `SUPABASE_URL`, the existing write key, `RESEND_API_KEY`, `GET_STARTED_NOTIFY_EMAIL`, `GET_STARTED_FROM_EMAIL`.
- **No exam or outcome claim** on the page (no "Cambridge", "approved", "certified", "guarantee"). The wording for Starters/Movers/Flyers is a decision for the schools page and brochure (PLAN section 2).
- **No assumption about Pakistan.** Country and region are free text; the same form serves Turkey in summer.
- The live Notion visit-log database is **not** created. Templates only.

## Until the migration is applied

The form renders, validates and rate-limits, but a valid submission answers **502 `storage_unavailable`** (the table does not exist yet), so no request is lost silently and nothing pretends to succeed. This is tested.

## How to look at it locally

```bash
npm ci --ignore-scripts
npm run dev
# open http://localhost:3000/schools/demo-request?ref=ALI-EX1   (the code appears in the Referrer code field)
```

## Verification record

Run on the branch head, 29 Nov 2026:

- `npm run lint`: pass. `npm test`: 940 of 940 pass on the final head. `npm run test:metadata`: pass. `npm run build`: pass (270 route files). `npm run validate:prerender`: pass (247 public routes).
- New tests: 16 in `tests/school-demo-request.test.ts` (referral codes, validation, anti-spam, the real handler with stubbed network, noindex and sitemap rules, no links to the page, no price or exam claim, Zalo button off). `tests/zalo-float.test.ts` still passes.
- **Migration** run on a throwaway local PostgreSQL 16.15 (since deleted): applies; a valid row inserts; 8 bad updates are refused by their check constraints (referrer code format, student count, consent, status, empty grades, role); a duplicate submission id is refused; `anon` cannot select and `authenticated` cannot insert; the down migration removes the table.
- **Real screen**, built page in muted Chrome, 1440 and 390 wide: form renders with no site header, footer or horizontal overflow; `?ref=ali-ex1` shows as `ALI-EX1` in the Referrer code field; `robots` is `noindex, nofollow`; an invalid email shows "Please enter a valid email address."; a valid submit shows the thank-you; the request body carried `source: school-demo`, the referrer code, the grade list and the campaign tags. Screenshots: `docs/ali-pakistan-kit/screens/`. In this check the API was a stub; the only console errors were the two Vercel analytics scripts that a plain static server cannot serve.
- **Not done:** no live Supabase write and no real notice email (stubs only); the migration has not been applied to production; no review by Ali or Uzma; no Codex second opinion (Jay's rule reserves it for complicated work; this is a small form, and the review would send the diff to OpenAI).

## Release path (for Jay, none of it started)

Per the Release Runbook (approved path, 12 Oct 2026): branch from fresh `origin/main` (done), local checks, pull request with CI `verify` green, then **Jay merges** with `gh pr merge <N> --merge --match-head-commit <full SHA>`; Vercel deploys from Git; no CLI production deploy; verify that the domain serves `source: git` at the merge SHA.

Two separate typed go's from Jay:

1. **Merge go.** After the merge the page is live but unlisted; submissions answer 502 until step 2.
2. **Migration go.** Apply `20261129000001_je_school_demo_requests.sql` to the production Supabase project (a backup first, as for the other migrations), then one real test submission from a phone, read back in the table and the notice email, then delete the test row.

**Rollback.** Before the migration: close the pull request, or revert the merge commit and let Vercel redeploy. After the migration: also run `20261129000001_je_school_demo_requests_down.sql` (export any real rows first).

## Open items

| Item | Owner |
|---|---|
| Review the page copy and field list; confirm the grade bands and the role list suit Pakistani schools (Ali and Uzma) | Jay, Ali, Uzma |
| Merge go, then migration go | Jay |
| Choose Notion or Sheet for the visit log (D7) and say whether to create it | Jay |
| Issue referral codes only after written terms (D4) | Jay |
