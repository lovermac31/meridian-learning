# Referral codes and commission ledger: rules

DRAFT, 29 Nov 2026. **Nothing here may be used until Jay has approved written terms for Ali (decision D4 in `../PLAN.md`) and his accountant has reviewed the tax treatment.** No code is issued and nothing is owed until then. This is a template, not an offer.

Principles are taken from the Notion "Partner Sales Pilot" brief (a manual, owner-approved, append-only ledger), applied to schools:

1. **A code is attribution, never authentication.** It says who introduced a school. It unlocks nothing.
2. **`referral-codes-template.csv`**: one row per code. `status` is `active`, `paused` or `ended`. Kept private by Jay (a Sheet), never in the public site or the repo.
3. **`commission-ledger-template.csv`**: append-only. Never edit or delete a row. A correction is a new row of type `reversal` with `reverses_entry_id` and a `reason`.
4. `entry_type` is `accrual` (a school's payment has cleared and a commission is now due under the signed terms), `approval` (Jay approved the payout), `payment` (money sent), or `reversal`.
5. **Amounts are whole numbers in the currency's minor unit** (for example cents), with the currency in its own column. No floating point.
6. **Commission is only accrued on cleared funds**, with the evidence in `cleared_funds_reference` (bank statement line or provider reference). A quote, an order form or a promise is not cleared funds.
7. **`terms_version`** records which signed terms applied to the entry, so later changes to terms never rewrite history.
8. **Jay approves every payout.** `approved_by` is Jay. Agents may prepare rows; only Jay approves and pays.
9. Reconcile monthly against the bank statement.
