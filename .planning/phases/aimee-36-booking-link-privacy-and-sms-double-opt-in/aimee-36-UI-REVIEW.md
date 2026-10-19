# Phase 36 — UI Review

**Audited:** 2026-10-13, at HEAD a0000ea. The phase code is in commits 893fef9, 3a3ffa4 and 2a9288d. The working tree also has the orchestrator's uncommitted edit to the `app/api/meetings/route.ts` comment (now `:167-169`) and a MEETINGS-SETUP.md note. Line numbers below are for that tree.
**Baseline:** `aimee-36-UI-SPEC.md` (approved: surfaces 1–5, the Copywriting Contract and the Known limits), plus `aimee-36-CONTEXT.md` D-01, D-06 (with amendment A1), D-13 and D-14. Only the surfaces this phase changed were scored.
**Screenshots:** not captured. No dev server was started, as the assignment requires, and `/book` has no visual harness. The `.planning/ui-reviews/` gitignore gate was not run: it only guards captures, and this audit may write nothing except this file. Every finding comes from the code, the CSS, the tests and the approved UI-SPEC.
**Interaction captures:** off (no dev server and no capture run). Every interaction finding is code-derived.

Scope check: none of the three phase commits touches a `.tsx` or `.css` file (`git show --stat`). Since the UI-SPEC's read point 0103172, `components/draft/MingRoom.tsx` and `OrbitPanels.tsx` changed only in phase 34 (6a8a0d7, da06166). The visible changes are the copy, plus the repeat-booking reply now reaching the existing no-card branch of `BookingFlow`.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | All five locked strings match the UI-SPEC byte for byte, with the curly `’` in the hint and straight `'` in SAY. BANNED is pinned on each, and the brand says SI. But the 24 h YES deadline is never shown, the sequence says "Build Plan" then "build plan", and the specs still describe the old repeat reply shape |
| 2. Visuals | 3/4 | No layout change. But a repeat booker's card is now just an eyebrow and one sentence: no time, no address, no action. The 269-character hint makes the half-width consent box at 900px+ the tallest block in the who cell (layout unverified, no capture) |
| 3. Color | 4/4 | No colour or accent change. The hint's `--muted` is 4.57:1 on the panel. The booth `slot` scene is light (`lib/rigs/states/booth.ts:54-60`, no `dark`), so the 4.29:1 dark-scene case does not apply. 0.70 glass is on no touched surface |
| 4. Typography | 4/4 | No size or weight change. The hint stays 13/400 `--muted` (`members.css:588-591`) and the pending title stays the card title role (`members.css:706-713`) |
| 5. Spacing | 4/4 | No spacing change. Nothing clamps or clips `.booking__hint`/`.form__consent` (grep: no `line-clamp`/`text-overflow`, and every `overflow: hidden` is on another selector), so the box grows only in height |
| 6. Experience Design | 3/4 | A repeat booking renders the pending card and moves focus to the pending heading, so a screen reader announces the right state. But the checkbox's accessible name is now the full hint (about 294 characters), the no-card branch has no render test, and a YES after 24 h or a different typed phone fails silently |

**Overall: 21/24**

**No BLOCKER.** Every task on the touched surfaces can be completed: ticking the box, booking, re-booking and replying YES. The repeat-booking reply is byte-identical to the honeypot reply (`app/api/meetings/route.ts:170` = `:30`, deep-equal asserted at `route.test.ts:157-158`), and `BookingFlow` handles it with no code change. Every finding below is a WARNING or a Suggestion.

---

## Top 3 Priority Fixes

1. **The repeat-booking card gives the fewest next steps it could** (`components/booking/BookingFlow.tsx:176-182`). In the no-card branch the visitor sees `03 — Confirmed` and `We’ve got your request and will email your video room link shortly.` and nothing else. There is no `when` line, no body and no button. A fresh booking's card names the address (`:180`, `We’ve emailed your video room link to ${result.email}.`) and the time (`:177`). A visitor who re-books the same slot by mistake, or clicks Start now again during an active call, cannot tell which inbox to check or which time is held. They also get no join link, by design (D-01). **Impact:** a repeat booker who mistyped nothing but forgets which address they used is stuck. The "What happens next" chapter below (`app/book/page.tsx:101-115`) is generic. **Fix:** in the no-card branch, render the address and the picked time from client state, never from the reply. `result.email` is already stored (`:158`). Add the picked slot to `Result` in the `setResult` call (`:152-159`, from `current.slot` when `current.mode === "scheduled"`). Example: `<p className="body-copy">We’ll email the link to {result.email}.</p>`, plus `dayLabel`/`timeLabel` of the stored slot for a scheduled booking. The visitor typed and picked these values themselves, so the response body stays honeypot-identical and nothing leaks (AR-36-02 is unaffected).
2. **The checkbox's accessible name is the whole 269-character hint** (`BookingFlow.tsx:221-228`). The hint `<span>` sits inside `<label htmlFor="book-sms-optin">`, so the checkbox's computed name is "Text me the meeting link We’ll text this number once … to opt out." That is about 294 characters, read in full every time focus lands on the checkbox. The UI-SPEC kept this structure ("read with the checkbox name, as today"), but the hint grew from 158 to 269 characters, and it now carries the opt-in rules a screen-reader user must hear once, not on every focus. **Fix:** keep the hint inside the label so the 44px tap target stays. Give the label text `<span id="book-sms-optin-label">` and the hint `id="book-sms-optin-hint"`, then set `aria-labelledby="book-sms-optin-label" aria-describedby="book-sms-optin-hint"` on the input. Name: "Text me the meeting link". Description: the D-14 hint. No visual change, and the copy stays exact.
3. **The phase's only visitor-visible behaviour change has no render test** (`BookingFlow.tsx:173-195`; UI-SPEC UI Considerations row "Repeat-booking done card", backstop). The route test proves the body (`app/api/meetings/route.test.ts:145-166`). No test proves that `{ ok: true, message }` renders the pending title, moves focus to it (`:86-88`), and shows no `.booking__when`, no `.body-copy` and no `a.btn--primary`. If the card's branches ever key on `status` or `when` instead of `cardUrl`, a repeat booker would get an empty `when` line or a dead join button, and nothing would catch it. **Fix:** add `components/booking/BookingFlow.test.tsx`. Stub `fetch` to return the honeypot body, submit, and assert: the heading text equals `booking.states.pending`, `document.activeElement` is that heading, and no link or `.booking__when` exists. Add a second case for a fresh body with `cardUrl`, expecting the join link.

Further WARNINGs, in priority order:

4. **The 24 h YES deadline is invisible to the visitor** (`lib/content.ts:1161`; `convex/sms.ts:120`). A YES more than 24 h after the confirmation text writes nothing. The visitor gets no reply, and a re-book is refused while the request is outstanding (REVIEW IN-03). D-14 is owner-locked and BANNED would reject "24 hours" (`convex/lib/draft.ts:32`, `NUMBER\s*hours?`), so the copy cannot simply add a number. Suggestion for the owner: "reply YES within a day" passes BANNED (no digit or spelled number) and would state the window the hint now leaves out.
5. **"Build Plan" vs "build plan" across one SMS sequence.** The hint (`lib/content.ts:1161`) and the plan-only confirmation (`lib/sms.ts:91`) say `Build Plan`. The text that follows the YES says `Your Spectrum Web Co build plan is ready` (`lib/sms.ts:101`), and Ming says `build plan` (`convex/lib/draft.ts:109`, `:116-118`). A visitor reads "Build Plan link" and then "build plan is ready" on the same handset. Suggestion: pick one casing. Changing `smsPlanPdfText` touches no budget, since the length is equal.
6. **The specs still describe the pre-WR-01 repeat reply.** UI-SPEC Surface 2 (`aimee-36-UI-SPEC.md:160`) and CONTEXT D-01 (`aimee-36-CONTEXT.md:28`) both specify `{ ok: true, status, when, message: booking.states.pending }`. The code returns `{ ok: true, message: booking.states.pending }` (`route.ts:170`, after 2a9288d). The client outcome is the same (`BookingFlow.tsx:153-155` defaults `status` and `when`), but the next auditor would test against the wrong contract. Fix: amend both rows to the honeypot-identical body and cite WR-01.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Byte-level checks against the UI-SPEC Copywriting Contract:

| Row | Source | Result |
|-----|--------|--------|
| SMS checkbox label | `lib/content.ts:1160` `Text me the meeting link` | exact; test `lib/sms.test.ts:205` |
| SMS checkbox hint (D-14) | `lib/content.ts:1161` | exact, curly `’` in `We’ll`. A grep for the straight-apostrophe `We'll text this` finds no hit in `lib`, `convex`, `components`, `app`, `docs` or MEETINGS-SETUP.md. The curly form is the only form in content, test (`lib/sms.test.ts:207`), MEETINGS-SETUP.md:238, `docs/ming/09:81,99` and `docs/ming/26:21` |
| Confirmation, meeting variant (D-06) | `lib/sms.ts:90-92` (`smsOptinText()`) | renders exactly `Spectrum Web Co: reply YES to get your meeting link by text. If you did not book with us, ignore this.{optout}`; expanded length 122, GSM-7, 1 segment (`lib/sms.test.ts:211-225`) |
| Confirmation, plan-only variant (A1) | `lib/sms.ts:91` with `"plan"`; picked at `lib/meetings.ts:423` (`active ? "meeting" : "plan"`) | exact; expanded 125, GSM-7, 1 segment (`lib/sms.test.ts:227-242`) |
| Meeting link text after YES (D-07) | `lib/sms.ts:79-81`; used at `lib/meetings.ts:510` | unchanged, `Your Spectrum Web Co meeting is booked: <link>{optout}` |
| Ming, consent refused (D-13) | `convex/lib/draft.ts:111` | exact, straight `'` like its siblings (`:104-118`); exact-equality test `lib/sms.test.ts:257`; spoken at `send-resource/route.ts:177` and `:184` |
| Ming, stopped | `convex/lib/draft.ts:112` | unchanged |
| Repeat card title | `lib/content.ts:1158` `We’ve got your request and will email your video room link shortly.` | unchanged string, rendered at `BookingFlow.tsx:176` |
| Repeat card eyebrow | `lib/content.ts:1133` `03 — Confirmed` | unchanged, rendered at `BookingFlow.tsx:175` |

Content rules:
- No price, date, effort or team size. `BANNED` (`convex/lib/draft.ts:26-37`) is asserted false for the hint, both confirmation variants and `SAY.smsConsent` (`lib/sms.test.ts:254-258`). Read by hand: "8am"/"8pm" do not trip `\b${NUMBER}\s*[km]\b`, because the letter after the digit is `a`/`p`. Times of day are not dates, and no effort or team-size word appears.
- Brand: a `\bAI\b` grep over `lib/content.ts`, `lib/sms.ts`, `convex/lib/draft.ts`, `BookingFlow.tsx` and `app/api/meetings/route.ts` finds no hit. Booking copy says `SI` (`lib/content.ts:1120-1121`, `:1151`; `BookingFlow.tsx:314`). The texts name `Spectrum Web Co`.
- Confirmation-first rule and window: the hint states both. "once to ask you to reply YES. We send no meeting or Build Plan text until you do" is the rule. "between 8am and 8pm Sydney time" is the send window, true by `nextSmsWindow` scheduling (UI-SPEC Surface 1). The 24 h reply window is not stated (WARNING 4).
- Repeat-booking honesty: the pending title promises an email. `mailMeeting` is awaited before the reply (`route.ts:109-148`), and the address is the booking's own (`convex/meetings.ts` exact lowercased match; mail asserted at `route.test.ts:159-163`). True as written.

Deductions:
- WARNING 4: the 24 h YES expiry is silent.
- WARNING 5: "Build Plan" vs "build plan" casing drift in one SMS sequence.
- WARNING 6: the UI-SPEC and CONTEXT still describe the old repeat reply shape.
- Suggestion (locked by D-13, not scored): `SAY.smsConsent` ends "Ove confirms it in writing." After a refusal there is nothing for "it" to refer to. Its siblings share the tail, so this is a family pattern for the copy owner, not a phase defect. The UI-SPEC's accepted limit, that case 3 mentions "our text" to a visitor who never got one, also holds.
- Suggestion (locked, not scored): the eyebrow `03 — Confirmed` sits over a title that says the request is pending. A repeat booking is in fact confirmed, and the honeypot path shows the same card to bots. Screen-reader users don't hear the eyebrow on focus (see Pillar 6), so this is a sighted-only mismatch.

### Pillar 2: Visuals (3/4)

- Good: the fresh-booking card is unchanged. Its focal point is still the title plus the primary join button (`BookingFlow.tsx:176-192`).
- WARNING (fix 1): the repeat card has one element of hierarchy. It is a 22–30px title under a 12px eyebrow, with no supporting line and no action (`:177-192`: every child is gated on `result.cardUrl`). On a wide bento chapter, the card reads as a stub next to the page's other cells. The visitor's own email and picked slot are available client-side and would restore a body line without changing the reply.
- WARNING (unverified, no capture): at 900px and wider, `.form__row` is two columns (`globals.css:1719-1723`). The consent label is the row's third child, so it sits alone in the first column of a new grid row, about half the who cell's width. A 269-character 13px hint at about 260–300px of text width wraps to roughly 8–10 lines, making the consent box the tallest block in the who cell. `.booking__bento` uses `align-items: stretch` (`members.css:607-612`), so the topic cell stretches to match. The UI-SPEC row "long-text … 1440x900 and 390x844" is a backstop left to this review, and this review has no capture. Human check owed below.
- No icon was added; the join arrow SVG stays `aria-hidden` (`:187`).

### Pillar 3: Color (4/4)

- Good: no colour value or class changed in any phase commit (no `.css`/`.tsx` in the three commit stats).
- Good: no element gains accent. The repeat card shows no `btn--primary`, so the only accent left on it is the `.booking--done` border and glow (`members.css:698-704`), which every done card already had.
- Hint contrast, resolved from code: `--muted` `#776c93` on the consent tint `rgb(69 24 143 / 0.03)` (`globals.css:1725-1734`), over the 0.97 white cell (`members.css:614-628`), over white composites to about `#f9f8fc`, which is 4.57:1, meeting AA. The 4.29:1 case needs a dark scene behind the cell. The `slot` state of the booth rig carries no `dark` flag (`lib/rigs/states/booth.ts:54-60`; only `next` at `:68-69` is dark), and the cell is 97% opaque, so that case does not arise on `/book`'s booking chapter. The margin over AA is small (0.07). Any later tint change on `.form__consent` or `.booking__cell` must recheck it.
- 0.70 glass: `GLASS_TINT = "rgba(15,10,31,0.70)"` (`components/draft/glass.ts:19`) is unchanged, and no surface this phase touches uses it. The booking cells are 0.97 white with `blur(6px)` (`members.css:624-626`), and the done card is 0.92 white with no backdrop filter (`:702`). The 0.70 treatment holds where it applies (the room), and nothing here regresses it.

### Pillar 4: Typography (4/4)

- Good: the hint stays `.booking__hint` 13px `--muted` (`members.css:588-591`), with line-height 1.6 inherited, rendered `display: block` under the 16px label (`BookingFlow.tsx:224-226`).
- Good: the repeat card uses the existing roles only: `.eyebrow` (12/500 mono, `globals.css:151-158`) and `.booking__title` (clamp 22–30px/700, `-0.02em`, display font, `members.css:706-713`). Weights in use on the touched surfaces stay 400, 500 and 700, as declared.
- Note: the hint is now the longest block of 13px secondary text on the form. It stays legible at 1.6 line-height, and no smaller size was introduced.

### Pillar 5: Spacing (4/4)

- Good: no spacing value changed. The consent box keeps `padding: 12px 14px` and `gap: 10px` (`globals.css:1725-1734`) and the inline `minHeight: 44` touch target (`BookingFlow.tsx:221`). The done card keeps `clamp(20px, 2.4vw, 32px)` (`members.css:699`), and `.booking__title` keeps `margin: 10px 0` (`:707`).
- Good: the UI-SPEC's checkable long-text truth holds. A grep over `app/members.css` and `app/globals.css` finds no `line-clamp` or `text-overflow`, and each `overflow: hidden` belongs to another selector (`.faq-list__a`, nav lock, `.sr-only`-style rules, scrubber, scroll cue, `globals.css:1790`). The hint wraps, and the box grows only in height.
- The pre-existing off-scale values (10, 14, 18) are unchanged, as the contract records.

### Pillar 6: Experience Design (3/4)

UI-SPEC rows checked against code and tests:

| UI-SPEC row | Status | Evidence |
|---|---|---|
| Repeat reply carries no card (D-01, FIX-07) | met, stronger than the spec | `route.ts:170` returns `{ ok: true, message: booking.states.pending }`, byte-identical to the honeypot at `:30`. `route.test.ts:145-158`: no `cardUrl`, no 32-hex, no `/meeting/`, deep-equal to a live honeypot body |
| Repeat card: pending title, no time, body or button | met in code; backstop (fix 3) | `BookingFlow.tsx:153-155` maps the missing keys to `"requested"`/`""`/`""`; `:176-192` key every element on `cardUrl` |
| Fresh booking keeps card and join button | met | `route.ts:171-177`; `route.test.ts:136-143`; `BookingFlow.tsx:183-192` |
| Pending copy is true (mail goes out) | met | `route.ts:109-148` (mail before reply); `route.test.ts:159-163` |
| Opt-in request failure never changes the reply | met | `route.ts:152-165` (try/catch, log without number); route test "keeps the booking reply when the opt-in call fails" |
| Hint, confirmation and SAY copy | met | Pillar 1 table |
| Night-time Start-now gets the plan-only text | met | `lib/meetings.ts:423`; UI-SPEC row tests in `lib/meetings-optin.test.ts` |
| Long-text hint at 1440 and 390 | backstop, still unverified | no capture; Pillar 2 |
| Checkbox name and hint contrast | contrast met; name degraded | Pillar 3; fix 2 |

Screen-reader announcement for the pending state (code-derived):
- When `result` is set, the form unmounts, and the effect at `BookingFlow.tsx:86-88` focuses the `<h3 tabIndex={-1}>` (`:176`). A screen reader then announces "We’ve got your request and will email your video room link shortly., heading level 3". That is the pending state, not "booked", so the announcement is right for a repeat booking. It is also identical to the honeypot announcement, so a screen-reader user learns no more than a sighted user.
- The eyebrow `03 — Confirmed` comes before the heading in the DOM and is not read on focus, so the "Confirmed" mismatch (Pillar 1) does not reach screen-reader users.
- No `aria-live` region is needed: the focus move does the announcing. The `form__status` live region (`:338`) unmounts with the form, so it cannot double-announce.
- `.booking__title:focus { outline: none; }` (`members.css:715-717`) hides the focus ring on the programmatically focused heading. This is acceptable for a non-interactive `tabIndex={-1}` target, and it was there before this phase.

WARNINGs:
- Fix 2: the checkbox's accessible name is the full hint.
- Fix 1: a repeat booker gets no address or time. A repeat Start-now booker during an active call must go to their inbox to join. That is the right privacy trade (D-01), but the card should say which inbox.
- Fix 3: there is no `BookingFlow` render test for the no-card branch.
- WARNING 4 (silent failure): a YES after 24 h, or a repeat booking with a different typed phone (UI-SPEC Known limits; `requestOptin` reads `meetings.phone`), sends nothing and tells the visitor nothing. The visitor gets fewer texts, never more, as the contract accepts. But the hint's "We’ll text this number" is literally false for the second case, and no surface says so. Accepted by D-02/FIX-07, recorded here as a degraded state, not a defect.
- Note (security, routed): an email-only Start-now probe can still tell an active call from none by comparing a repeat reply with a fresh reply (`aimee-36-SECURITY.md` A-1, AR-36-02). The working-tree comment at `route.ts:167-169` now states this. It does not affect the UI score.
- Destructive actions: none added or changed (contract: none).

---

## Registry Safety

Registry audit skipped: there is no `components.json` (shadcn not initialized), and the UI-SPEC's Registry Safety table lists no registry.

---

## Human checks still owed (cannot be closed from this evidence)

- Load `/book` at 1440x900 and 390x844 with the 269-character hint. Confirm that the consent box wraps cleanly in its half-width column at 900px and wider, and that the stretched topic cell does not look broken.
- With VoiceOver or NVDA, submit a repeat booking. Confirm that focus lands on the pending heading and that the heading text is announced. Also note how the 294-character checkbox name sounds before fix 2 and after it.
- Live SMS (phase 39): both confirmation variants as received from the dedicated number, and the link text after YES.

## Post-review surface check (orchestrator, 2026-10-13)

Run after fix 2 landed. `/book` was served by `next dev` and loaded in an owned headless Chrome at 1440x900 and 390x844 with reduced motion. Without Convex in dev, the slots fetch aborts; the form and its consent box still render.

- **Wrap at 1440x900 (first human check, closed):** the 269-character hint wraps in full. Its computed styles are `overflow: visible`, `text-overflow: clip` with no clamp, `-webkit-line-clamp: none` and `white-space: normal`. Its scroll height does not exceed its client height. The consent box is 204x327 in the half-width column, so it grows in height only.
- **Wrap at 390x844:** the box is 282x218 at full width.
- **Accessible name (fix 2):** from the Chrome accessibility tree at both widths, the checkbox's name is `Text me the meeting link` and its description is the 269-character hint. The 294-character name is gone.
- **Hint colour:** `rgb(119, 108, 147)` (`#776c93`) on the white panel, 4.57:1.
- **Still owed:**
  - a VoiceOver or NVDA listening pass on a repeat booking, covering focus on the pending heading;
  - live SMS in phase 39.

---

## Files Audited

- `.planning/phases/aimee-36-booking-link-privacy-and-sms-double-opt-in/aimee-36-UI-SPEC.md` (full), `aimee-36-CONTEXT.md` (D-01, D-06, D-13, D-14, specifics), `aimee-36-REVIEW.md`, `aimee-36-02-SUMMARY.md` (WR-01 note), `aimee-36-SECURITY.md` (T-36-01-01, T-36-02-02, A-1, AR-36-02)
- `.planning/phases/aimee-33-v2-0-debt-closure/aimee-33-UI-REVIEW.md` (format)
- `git show` 893fef9, 3a3ffa4, 2a9288d (stats and copy diffs); `git diff` of the working-tree route comment
- `lib/content.ts` (1119-1165)
- `components/booking/BookingFlow.tsx` (10-26, 35-38, 86-88, 140-195, 198-230, 253-341)
- `app/api/meetings/route.ts` (27-30, 102-178), `app/api/meetings/route.test.ts` (129-178)
- `lib/sms.ts` (59-103), `lib/sms.test.ts` (194-263)
- `lib/meetings.ts` (289-291, 423-426, 509-511)
- `convex/lib/draft.ts` (20-37, 104-120, 219-220)
- `app/api/tavus/tools/send-resource/route.ts` (176-208)
- `app/members.css` (588-591, 599-733), `app/globals.css` (120-135, 1699-1748; grep for clamping)
- `app/book/page.tsx` (27-123), `lib/rigs/states/booth.ts` (34-76), `components/draft/glass.ts` (18-47)
- MEETINGS-SETUP.md (238-239), `docs/ming/09-tools-slides-and-voice.md` (75-99), `docs/ming/26-meeting-invites.md` (21): checked for byte-exact quotes only
