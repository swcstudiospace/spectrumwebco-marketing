# PR-27 review fix report (phase 29)

Six Greptile findings on PR 27 (branch `gsd/milestone-closeout-v2`), fixed in
order, one commit each. Every diagnosis was confirmed against the cited code
before changing it — none was declined.

| # | Finding | Disposition | Commit | Proving test |
|---|---------|-------------|--------|--------------|
| 1 | `.planning/state.json` `next` pointed backwards at "plan phase 3" | Fixed | `22e40a3` | `node /root/.agents/gsd-core/bin/gsd-tools.cjs query roadmap.analyze` still parses (exit 0) |
| 2 | Blank `.env.example` values shadow code defaults via `??` (`lib/content.ts:13`, `lib/convex/server.ts:10`) | Fixed, both layers | `7eff543` | `lib/env-example.test.ts` (valued allowlist), new `lib/env-blank-fallback.test.ts` (5 cases) |
| 3 | Model `liveQuestion` breaks D-10 deck/agenda agreement after `refineCallScene()` | Fixed, clean cutover | `74c0e36` | `lib/call-scene-ai.test.ts` stray-`liveQuestion` + refined-path agreement; `lib/call-scene.test.ts` emphasis shape |
| 4 | `sceneStamp` (`plan\|shape\|chapter`) lets a stale remote scene win after a beat-only card change | Fixed | `201016f` | `callSceneCardSignature` unit tests in `lib/call-scene.test.ts` (component needs the Convex provider, so no render test) |
| 5 | `lib/ming-decks.test.ts:57-60` header/EOF check would pass a wrong `/Length` or xref offset | Fixed | `ee68529` | Structural guard `it.each` over all 6 PDFs + in-memory corruption test (`/Length` digit, then xref offset) |
| 6 | Full verification | Passed | — | `tsc` 0 errors; `lint` 0 errors; `npm test` 75 files / 1039 tests pass; dry-run 4989 and outbound 4979 tokens (both ≤ 5000); `npm run build` succeeds |

## Notes per finding

**1 — state.json.** Replaced only the `next` object with command
`/gsd:progress`, label `Review the v2.0 and v2.1 milestone audits and decide
the closeout`, and the phase-29-complete reason from the ticket. Every other
field untouched.

**2 — blank env shadowing.** Confirmed both diagnoses: `site.url` (`??`
default) throws in `app/layout.tsx` (`new URL("")`) when blank, and blank
`CONVEX_URL` short-circuits the `NEXT_PUBLIC_CONVEX_URL` fallback while
caching `null`. A repo-wide sweep found exactly three `??`-with-fallback env
reads; everything else with a fallback already uses `||` (blank-safe) and
every `?? ""` is a terminal read, left alone.
(a) `.env.example` restores the three exact pre-29-07 values
(`NEXT_PUBLIC_SITE_URL`, `EMAIL_FROM`, `CONTACT_TO_EMAIL` — verified against
`git show 6ac56ff:.env.example`) with a header comment explaining why those
three lines carry values. `lib/env-example.test.ts` now pins them in a
commented `VALUED_ALLOWLIST` (name **and** value must match; every other name
stays blank; secrets never carry values).
(b) Readers treat blank/whitespace-only as unset: `lib/content.ts` site.url,
`lib/convex/server.ts` (`CONVEX_URL` then `NEXT_PUBLIC_CONVEX_URL`),
`scripts/indexnow.mjs` (`SITE_URL`). New `lib/env-blank-fallback.test.ts`
uses `vi.stubEnv` + `vi.resetModules` with dynamic re-import (the point of
the test: a static import would pin the ambient env) to prove blank →
default and blank `CONVEX_URL` → `NEXT_PUBLIC_CONVEX_URL` fallback.

**3 — checklist owns the live question.** Confirmed: `applyEmphasis`
replaced the deck's live line from the model's `liveQuestion` index while the
agenda kept the checklist-derived one. Removed `liveQuestion` from the zod
schema, the prompt instructions/description, and the `refineCallScene` output
handling (only the model's `order` is passed on, so a stray `liveQuestion`
in a stale reply is dropped unread); deleted the `liveQuestion` branch from
`applyEmphasis` (signature now `{ order?: string[] }`, no dead parameter).
Docs: `docs/ming/27-call-visuals.md` says only "the model may also name
allowlisted scene elements" and `docs/ming/09-tools-slides-and-voice.md`
says nothing about the model picking a question — no sentence to correct, so
docs are untouched (venue guard still passes). Behavioural test change:
`applyEmphasis` reorder tests now assert the live line is preserved rather
than moved; the refined-path agreement test in `lib/call-scene-ai.test.ts`
(sibling of `lib/next-question-agreement.test.ts`, which stays untouched)
resolves both sides to checklist indices. Also pinned that the prompt no
longer mentions `liveQuestion`.

**4 — sceneStamp.** Confirmed: `sceneStamp` omitted the card, so a stored
beat advancing the checklist (e.g. via a screen-observation tool) left a
stale remote scene in place with no refetch. `callSceneCardSignature(card)`
in `lib/call-scene.ts` hashes all eight beat keys the scene reads (the five
board/slide beats plus `preferredTimes`/`preferredContact`, which feed the
checklist behind the live question) with FNV-1a over a fixed key order —
independent of object key order, stable for an undefined card, and
whitespace-normalised so blank ≡ missing exactly as the scene treats it.
`sceneStamp` appends it, which both retires stale remote scenes and
retriggers the existing debounced fetch effect. Throttling and the
`controller.joined(call)` guard are untouched; no polling added. The
component itself has no render test (it needs the Convex provider) — coverage
is the four helper unit tests.

**5 — PDF guard.** `checkPdfStructure` (pure Node, no dependency, in the test
file next to the decks it guards) verifies all five required properties for
every PDF in `docs/ming/presentations`: `startxref` lands on `xref`; each
in-use entry points at `<n> 0 obj` (sticky-regex walk); each `/Length`
equals the `stream`-to-`endstream` byte count; `/Type /Page` count equals the
pages-node `/Count` (streams stripped first); nothing past `%%EOF` but a
newline. The corruption test derives both mutations from the file itself
(last `/Length` digit bumped with same width, first in-use xref offset +10)
rather than pinning incidental values, and the guard reports each. All 6
decks pass unmodified.

**6 — verification.** No pre-existing test needed a behavioural change beyond
finding 3's emphasis-shape updates (the old tests pinned the buggy behaviour:
model-moved live question). Full suite passes with no other test touched.
