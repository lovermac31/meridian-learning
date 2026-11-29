# School-visit log: schema and rules

DRAFT, 29 Nov 2026. A simple log, not an LMS. One row per visit to a school. Use it as a Google Sheet (works offline in the phone app) or import `visit-log-template.csv` into a Notion database. Which one is decision D7 in `../PLAN.md`.

## Columns

| Column | Meaning | Allowed values |
|---|---|---|
| `visit_id` | Unique, never reused. Suggested: `<partner code>-<running number>`, for example `ALI-0042` | text |
| `visit_date` | Date of the visit | `YYYY-MM-DD` |
| `country`, `region`, `city` | Where the school is. Region is the province or area used to count visits by region | text |
| `school_name` | The school's own name | text |
| `school_type` | What kind of school | `private_single_campus`, `private_chain`, `other` (extend after Ali and Uzma say what categories matter) |
| `contact_role` | Role of the person met, not their name | `owner`, `principal`, `head_of_primary`, `academic_coordinator`, `teacher`, `other` |
| `contact_channel` | How they prefer to be contacted | `email`, `whatsapp`, `phone`, `in_person`, `other` |
| `students_estimate` | Students who could use the books | whole number |
| `grade_levels` | Grade bands, separated by `;` | `nursery_prep`, `grade_1_2`, `grade_3_4`, `grade_5_6`, `grade_7_8`, `other` (same list as the demo form) |
| `products_shown` | What was shown, separated by `;` | `coursebooks`, `phonics`, `teacher_kit` |
| `demo_given` | Was the demo shown | `yes`, `no` |
| `sample_left` | What stayed with the school | `none`, `pdf_excerpt`, `physical_sample`, `link_only` |
| `outcome` | Result of this visit | `not_interested`, `interested`, `wants_quote`, `quote_sent`, `ordered`, `no_decision_maker`, `follow_up_visit` |
| `next_step`, `next_step_date` | The one next action and its date | text, date |
| `referrer_code` | The code the visit is credited to | the partner's code, for example `ALI-EX1` |
| `demo_request_submission_id` | The id from the demo request form, if the school also filled it in | text or empty |
| `notes` | Short free text. No student or child details | text |

## Rules

1. **Contact names, phone numbers and email addresses stay in the Sheet only.** The log has a role and a channel, not a name. If Jay mirrors weekly counts to Notion, mirror counts only (visits by region, demos given, quotes sent, orders), never rows with contact details.
2. **No student or child personal data.** Numbers only.
3. **No prices in the log.** Quotes live on the quote form; the log records only that one was sent.
4. **Never delete a row.** Correct it and say why in `notes`.
5. **Weekly counts for Jay** (copy these into the Notion Revenue Decision Log): visits, visits by region, demos given, quotes sent, orders, schools asking for a follow-up visit.
