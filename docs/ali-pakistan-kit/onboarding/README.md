# Ali's onboarding package: needs and requirements

DRAFT, 29 Nov 2026, for Jay's review. **Nothing has been sent to Ali, Uzma or anyone.** Ali has not seen it. It contains no price and no agreement.

## The decision for Jay (one)

**Send Ali the 13-question quick round first, then the full form.** Pick the channel and confirm the date.

| | Recommendation | Why |
|---|---|---|
| Channel | Message Ali the quick round as plain text (`ali-onboarding-quick-round.txt`). Send the full HTML form after he answers it. | A phone message works on a bad connection and in a hurry. An HTML file often will not open from a chat app on a phone. You do not yet know how Ali prefers to answer; the first message will show you. |
| Date | Needed by **Wed 9 Dec** (the date in `../PLAN.md` section 4). Quick round: reply within 3 days. | Prices are due Fri 11 Dec and the wording freeze is Fri 18 Dec. These answers feed both. |
| Why now | Four of the five blockers in `PLAN.md` section 1 are answered only by Ali and Uzma. | Waiting costs days you do not have: 33 days to 1 Jan. |

**Strongest alternative:** a 20-minute call with Ali, with you filling in the quick round as he talks. Faster for you, and better if Ali dislikes forms. The cost is your evening hours. Use it if there is no reply after the second nudge.

**Smallest test, stop rule.** Send the quick round. Success: 10 of the 13 answered by Wed 9 Dec. If fewer than 10 by then, call him rather than send a third message.

## What is in the folder

| File | For | What it is |
|---|---|---|
| `ali-onboarding.html` | Ali | One file, 47 questions in 6 sittings of 4 to 6 minutes plus a send step. Works offline, saves as he types, copies or downloads his answers. Nothing leaves the device until he sends it himself. |
| `ali-onboarding-quick-round.txt` | Ali | The 13 starred questions as a numbered text message. Answer by text or voice note. |
| `ali-onboarding-chat-version.txt` | Ali | All 47 questions as a numbered text message. |
| `ali-onboarding-print.pdf` | Ali | The form for reading or printing (13 pages). |
| `JAY-DECISION-MAP.md` | Jay | Which question feeds which decision (D1 to D8), and what to do when the answers come back. |
| `questions.json`, `build.mjs` | Builder | The single source of the questions, and the script that generates every file above (`node docs/ali-pakistan-kit/onboarding/build.mjs`). Edit the questions in one place and rebuild. |
| `screens/` | Review | Phone and desktop screenshots. |

## How the design works (and why)

- **Each question earns its place.** Every question names the decision it feeds (see the decision map). Nothing is asked "just in case". The ones the critical path waits on are starred: 12 questions, plus the agreement tick.
- **Low effort for a busy traveller.** Six short sittings, each under 6 minutes; stop and return any time; only one thing on screen to do at a time; "I do not know" is welcomed. This follows low-friction, chunked-task practice. It does not assume anything about Ali, and nothing in the package mentions it.
- **Honest evidence.** Every factual question about Pakistan asks "how sure are you": seen myself, told, guessing, or do not know. Guesses stay UNKNOWN in the plan and are never turned into facts on a brochure, quote form or agreement.
- **No pressure, no fake urgency.** One date, stated once. No countdowns.
- **Privacy.** The page has no server, no tracking and no network calls (tested). Answers sit in his browser until he copies them. In Notion record answers only, never phone numbers or personal details.
- **Not an offer.** Section 6 asks how Ali would like to work with you and says so plainly: not an offer, nothing signed, your decision, accountant review.

## Draft cover message (for you to review and send yourself)

> Ali, thank you for doing this. I want to build the right kit and write fair terms before you travel, and I need your answers to do it. Below are 13 short questions, the ones I need first. Reply by text or voice note, one number at a time. "I do not know" is a good answer. If you saw something yourself, add SEEN; if others told you, TOLD; if you are guessing, GUESS. I need them by Wednesday 9 December. There are no prices in this and nothing here is an agreement. After this round I will send the longer list. Jay

*Edit freely. Check the date. It is a draft for you: it speaks as you only if you send it.*

## Draft nudges (gentle, one idea each, private; you send them)

| When | Message |
|---|---|
| 3 days before the date (Sun 6 Dec) | "Ali, no rush yet. When you have ten minutes, the first five questions are the easiest. The date is Wednesday." |
| 1 to 2 days before (Tue 8 Dec) | "Ali, shall we do the 13 together on a 15-minute call tomorrow? Tell me a time that suits you." |
| The day (Wed 9 Dec), nothing received | Call him. Do not send a third message. |

## Not done, and risks

- Ali and Uzma have not reviewed the wording. Their grade bands, school types and role names may differ from mine; edit `questions.json` and rebuild.
- The English is plain on purpose. If Ali prefers another language, the questions need translating, and a translation should be read by Uzma or Ali before it is used.
- HTML opened from a chat app on some phones does not run. That is why the text versions exist.
- The deadline (9 Dec) is the plan's proposal, not something Ali has agreed.
- Tested in muted Chrome on a phone-width and desktop window: save, reload, export, copy, print to PDF, no horizontal overflow, no network requests, no console errors. Not tested on a real phone or in Safari.
