---
doc: COM-03
title: Commission measurement and payment process
version: Draft 0.1, 29 November 2026
---

> **DRAFT. Internal operating procedure, not a contract.** It describes how Schedule B of the Sales Partner Agreement is run month to month so that every number can be checked. Do not apply it until Jay has approved terms in writing and the accountant has reviewed it. No code is issued and nothing is owed before that.

# Commission measurement and payment process

## 1. What is measured, and why

A commission scheme works only if both sides can see the same numbers. The measures below are few on purpose. Each one answers a question Jay will actually ask.

| Measure | Question it answers | Source of truth | Who records it |
|---|---|---|---|
| Schools visited, by region | Is the trip happening as planned? | Visit log (`../templates/visit-log-template.csv`) | Partner, within 48 hours of each visit |
| Demos given | Is the pitch reaching decision makers? | Visit log | Partner |
| Schools registered | Which schools does the Partner claim? | Registration (demo request form with referrer code, or written registration) and the Company's `je_school_demo_requests` table | Partner and Company |
| Quotes sent | Is interest turning into offers? | Company's quote record | Company |
| Qualifying Orders signed | Are schools buying? | Signed order forms | Company |
| **Cleared Funds** | **Has money actually arrived?** | Company bank or payment-provider statement | Company |
| Commission accrued, on hold, paid, reversed | What is owed, when? | Commission ledger (`../templates/commission-ledger-template.csv`) | Company |

**The only money measure that matters for payment is Cleared Funds.** A visit, a demo, a registration, a quote and a signed order are leading signs. They never trigger a payment by themselves.

## 2. Roles

- **Partner:** registers schools, keeps the visit log, sends payee and tax details, checks statements.
- **Company (Jay):** accepts registrations, issues quotes and order forms, receives payments, keeps the ledger, issues statements, approves and makes every payout. **Agents may prepare rows and statements; only Jay approves and pays.**
- **Accountant:** reviews tax treatment and the payment documents before the first payout, and reconciles the ledger to the bank statement monthly.

## 3. The monthly cycle

| Day | Step | Owner |
|---|---|---|
| Any day | Partner registers a school before its first order, and logs each visit within 48 hours | Partner |
| Within 5 Business Days of a registration | Company accepts or declines, and says why if declined; silence is not acceptance | Company |
| When a school pays | Company records Cleared Funds in the ledger: date, amount, bank reference, school, order reference | Company |
| Last day of the month | Ledger closes for the month | Company |
| Day 1 to 10 | Company prepares the statement (`../templates/commission-statement-template.csv`) and the accountant reconciles Cleared Funds to the bank statement | Company, accountant |
| By day 10 | Company sends the statement to the Partner | Company |
| Day 10 to 40 | Partner checks it and raises any question in writing within 30 days | Partner |
| By day 25 | Company pays Commission that is accrued and past its hold, and records payment with date, amount, currency, reference and approver | Company (Jay approves; if Jay cannot, he names one person in writing who may approve, otherwise payment waits and the Partner is told the new date) |

Dates follow Schedule B (statement within [10] days, payment within [15] days after the statement). If the Agreement's figures change, change this table with them.

## 4. Rules for the ledger

1. **Append-only.** Never edit or delete a row. A correction is a new row of type `reversal`, with the id it reverses and a reason.
2. **Whole numbers.** Amounts are integers in the currency's minor unit (cents). The currency has its own column. No floating-point arithmetic.
3. **Evidence on every accrual.** Each `accrual` row cites the bank statement line or provider reference that shows Cleared Funds.
4. **Terms version on every row.** Each row records which signed terms applied, so a later change in terms never rewrites history.
5. **One approver.** `approval` and `payment` rows name Jay. Nobody else approves.
6. **Monthly reconciliation.** The accountant compares the ledger total of Cleared Funds to the bank statement each month. A difference is resolved before any payout.

## 5. Attribution rules in practice

- **First valid registration wins.** The date and time on the registration decide it.
- A School with **Prior Dealing** (a dated Company record before the registration) is an Excluded Account and is not registered to anyone. The Company says so, with the reason, within 5 Business Days. **Silence is not acceptance**: if the Company has not answered, the Partner reminds it and it answers within a further 5 Business Days.
- The referrer code on the demo request form is a **label**. It never proves who sold the school. A registration accepted by the Company does.
- **Protection Period:** [90] days from acceptance, extended once by [90] days only on a verifiable event (a Company-issued quote, a demo request submitted by the school, or a meeting the school or Company confirms). After that the school is open to anyone.
- **No splitting or timing games.** Paying or giving a school anything to place an order breaches clauses 3.5 and 11 of the Agreement. Splitting an order, or timing it to increase or change Commission, is excluded by Schedule B5(i) and breaches clause 3.1.

## 6. Disputes

1. The Partner writes to the Company within 30 days of a statement, stating the line and the reason.
2. The Company answers in writing within 15 days, with the evidence (the order form, the bank line).
3. If not resolved, Jay and the Partner meet (call or in person) once, with the accountant present if either asks.
4. If still not resolved, Schedule B11 (audit) and clause 16.1 of the Agreement apply.
5. Undisputed amounts are paid on time. A dispute about one line does not hold the rest.

## 7. Controls (what stops mistakes and fraud)

| Risk | Control |
|---|---|
| Paying on money that has not arrived | Accrual needs a bank or provider reference and the hold period must have ended |
| A refund after Commission is paid | Reversal row; deduction from the next payout; repayment request if there is none |
| Two partners claim one school | First valid registration wins; the Company records both claims and the dates |
| The Partner collects cash from a school | Forbidden by clause 2.4(c); every order says payment goes to the Company's account |
| Orders at off-sheet prices or terms | Forbidden by clauses 2.4(b) and 5.1; the order form is the only contract |
| Gifts or payments to school staff | Clauses 3.5 and 11; the Partner records and reports any gift above the stated amount |
| Records change after the fact | Append-only ledger, terms version, monthly reconciliation |
| Tax or document gaps | Payee and tax details required before the first payout; accountant review |

## 8. What Jay decides before this goes live

| # | Decision | Where it lands |
|---|---|---|
| C1 | Rate structure (one rate, tiers, fixed fee) and the figures | Schedule B2 |
| C2 | Refund Hold Period, Protection Period, reversal window | Schedule B1, B4, B9 |
| C3 | First order only, or renewals too | Schedule B6 |
| C4 | Currency and who bears transfer fees | Schedule B8 |
| C5 | Excluded Accounts list | Schedule A, Part 3 |
| C6 | Accountant's tax and document requirements | Schedule B13 and clause 16.8 |

## 9. Worked example (illustration only; not a promise and not a recommendation of a rate)

The rate in this example is 10% only to show the arithmetic.

| Step | Amount (units) | Note |
|---|---|---|
| School pays on 4 Feb | 100 | Cleared Funds, bank reference recorded |
| Bank fee | −2 | Actually charged on receipt |
| Tax collected | −8 | As shown on the invoice or order form |
| **Net Cleared Receipts** | **90** | |
| Commission at 10% | 9 | Accrues on 6 Mar, after a 30-day hold |
| Statement (March) | 9 shown as "released" | Sent by 10 Apr |
| Payment | 9 | Paid by 25 Apr, Jay approves |
| School refunds 40 in May | | Later, within the reversal window |
| Reversal | −3.6 | 10% of (40 less the same fee and tax share), deducted from the next payment |
