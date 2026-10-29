---
requirements-completed: [URL-01, URL-02, MODEL-01, MODEL-02, MODEL-03]
---

# 22-01 Summary: Singular meeting link plus confirmation/checklist Convex fields

## What changed

**Task 1 — Singular cardPath plus ICS url pass** (`6f49813`)
- `convex/lib/draft.ts`: `cardPath` now returns `/meeting/<token>` (one line). Every
  downstream surface (booking `cardUrl`, notify mail, send-resource mail, SMS texts,
  ICS description) builds through it, so all carry the singular link with no call-site edits.
- `app/api/meetings/route.ts`: the `icsInvite` call now spreads `url: cardUrl` when a
  cardUrl exists, so the ICS `URL`/`LOCATION` lines carry the singular link. When the
  cardToken is absent or fails the 32-hex gate, no `url` field is passed — exactly as before.
- Verified `app/meeting/[token]/page.tsx` stays a pure re-export and `app/robots.ts`
  already disallows both `/meetings/` and `/meeting/` (no edits).

**Task 2 — Convex `confirmed` and `checklistProgress` fields** (`283d5d2`)
- `convex/schema.ts`: draft object gains `confirmed` and `checklistProgress` optional strings.
- `convex/lib/draft.ts`: `DraftCard` gains both fields; `readbackSay` appends
  `You confirmed <line>` for `confirmed` and the stored line verbatim for
  `checklistProgress` (before `READBACK_TAIL`, unchanged); `buildPlanPdfLines`
  collects both into the guarded line set.
- `convex/draft.ts`: `PUBLIC_KEYS` gains both keys (now 15); new `confirmCard` and
  `noteChecklist` mutations follow the `observeScreen` shape and store via
  `cleanBeat(text, TEXT_MAX)` + `mergeDraft` (other keys preserved). No `BEATS` entries added.

**Task 3 — Convex tests** (`64c8a55`)
- `convex/draft.test.ts`: new references plus three cases — confirmCard store/expose,
  noteChecklist store/expose, and refusal coverage (`$50 fixed price`, `2026-11-01`,
  `two engineers`, `per week` → `blocked` with prior draft intact; `""` → `empty`;
  missing conversation → `missing`).

**Task 4 — Singular link assertions** (`66ebb5f`)
- All 7 plural card-path assertions across the five plan-named test files now assert
  the singular shape. Remaining `/meetings/` hits in tests are `/api/meetings/...`
  route paths, not card links — correctly untouched.

## Files

- Modified: `convex/lib/draft.ts`, `app/api/meetings/route.ts`, `convex/schema.ts`,
  `convex/draft.ts`, `convex/draft.test.ts`,
  `app/api/tavus/tools/send-resource/route.test.ts`, `lib/build-plan-pdf.test.ts`,
  `lib/recap.test.ts`, `lib/resource-email.test.ts`, `lib/sms.test.ts`
- Untouched per plan: `app/meeting/[token]/page.tsx`, `app/robots.ts`, `scripts/tavus-pal.mjs`,
  emails/templates, booking components, SMS consent kinds, docs.

## Test evidence

- Targeted: `convex/lib/draft.test.ts` + `convex/draft.test.ts` → 22 passed;
  after Task 3, `convex/draft.test.ts` → 15 passed.
- Targeted: five Task-4 suites → 100 passed.
- Final full run: **52 files, 673 tests, all green** (`npm test`).
- Stale-assertion grep: no `/meetings/` card-path assertion remains in tests.
- Not run per assignment rules: `npm run build`, `npm run lint`.

## Deviations

- **ICS pass shape (minor, intentional):** plan says "pass `url: cardUrl`"; implemented as
  `...(cardUrl ? { url: cardUrl } : {})` so no `url` key exists when there is no cardUrl
  (exactOptionalPropertyTypes-safe; `icsInvite` treats both identically). The literal
  `url: cardUrl` text is present for the orchestrator grep.
- **Commit grouping:** the Task-1 commit also contains the `convex/lib/draft.ts` Task-2
  library edits (DraftCard/readbackSay/PDF lines) because both tasks touched that file
  before the first commit; the Task-2 commit holds `convex/schema.ts` + `convex/draft.ts`.
  No behavior or review impact — all changes are plan-scoped.
- **Two self-corrected edit slips (no artifact):** a range edit briefly dropped a closing
  `};` in `convex/schema.ts` and `DraftCard`, and one `PUBLIC_KEYS` edit transiently
  dropped `observedOnScreen`/`preferredTimes`; both were restored and verified before
  committing (final `PUBLIC_KEYS` holds all 13 original keys plus the 2 new ones).
- `readbackSay` wording for the new bits is my discretion per CONTEXT.md
  (`You confirmed …` / verbatim snapshot line, SAY/draft-not-commitment style kept).
