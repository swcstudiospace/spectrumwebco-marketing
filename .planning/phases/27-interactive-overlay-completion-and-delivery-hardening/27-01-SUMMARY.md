# 27-01 Summary: Confirm-draft tool and prompt under 5,000 tokens

The visitor's spoken agreement now reaches the draft card: `swc_confirm_draft` and its `confirm-draft` route call the existing `draft:confirmCard` mutation and answer with the new `SAY.confirmed` line. Ming's prompt carries the confirm Tools line plus a meet-only Overlays section and fits the Tavus guidance on both profiles (meet 4,987 tokens, outbound 4,977 tokens, both dry runs exit 0).

## Files changed

- `convex/lib/draft.ts` — added `SAY.confirmed` (`"I've noted that you confirmed it. It's a draft, not agreed scope. Ove confirms it in writing."`) directly after `SAY.captured`. No other export touched.
- `app/api/tavus/tools/confirm-draft/route.ts` (new) — mirrors `capture-beat`: `authorised` check first (empty 401), `readToolBody`, `toolText(args.text)`, `SAY.missing` when `conversationId` is absent, otherwise `loadTool("mutation", "draft:confirmCard", { secret, conversationId, text })` with the raw text so the mutation's own `cleanBeat` stays the single BANNED enforcement point. Reason mapped through `{ missing, empty, blocked }`, unknown reasons default to missing; `ok` answers `{ ok: true, say: SAY.confirmed }`.
- `app/api/tavus/tools/confirm-draft/route.test.ts` (new) — five tests: missing/wrong key rejects with empty 401; absent `conversation_id` returns `SAY.missing` with no Convex call; mocked `{ ok: false, reason: "empty" }` returns `SAY.empty`; mocked `blocked` returns `SAY.blocked`; mocked `{ ok: true }` asserts one `callTool` call with `["mutation", "draft:confirmCard"]` and args `{ secret, conversationId: "conv1", text }`, body `{ ok: true, say: SAY.confirmed }`. Plain-text fixtures only; every body asserted `@`-free.
- `app/api/tavus/tools/auth.test.ts` — added `confirmDraft` import and `["confirm-draft", confirmDraft]` route entry. Twelve routes, mock and assertions untouched.
- `lib/tavus-drift.test.ts` — inserted `"swc_confirm_draft"` into `TOOL_NAMES` after `"swc_readback"`; remaining order untouched. Twelve names.
- `scripts/tavus-pal.mjs` — one `midCallTool` entry for `swc_confirm_draft` after `swc_readback` (shared by both profiles); new Tools line after the `swc_readback` line; Escalation enumeration extended to `"follow-up preference, screen notes and confirmation"`; new meet-only `overlaysSection` const interpolated as `${outbound ? "" : overlaysSection}` between Slides and Perception; 21 redundant-prose trims (listed below).

## Test evidence

- `npm test -- 'convex/lib/draft'`: 10 passed; esbuild browser-platform bundle check on `convex/lib/draft.ts` passes (only the expected `./_generated/*` unresolved-import noise).
- `npm test -- 'app/api/tavus/tools/confirm-draft/route.test.ts'`: 5 passed.
- `npm test -- 'app/api/tavus/tools/auth.test.ts'`: 72 passed. `npm test -- 'lib/tavus-drift.test.ts'`: 18 passed.
- Full `npm test`: 64 files, 832 tests, all pass.
- `npm run lint`: 0 errors, 5 warnings — all outside this plan's files (4 in untracked `convex/_generated/*`, 1 unused `scene` in `app/api/meetings/genui/route.test.ts`, owned by plan 27-02).
- `npx tsc --noEmit --incremental false`: clean, exit 0.
- `node scripts/tavus-pal.mjs --dry-run`: exit 0, `System prompt: 19947 characters, about 4987 tokens`. `--dry-run --outbound`: exit 0, `19906 characters, about 4977 tokens`. Baselines before work were meet 5,170 / outbound 5,226; after tool+prompt additions 5,288 / 5,278.
- Greps: `SAY.confirmed` in `convex/lib/draft.ts`; `swc_confirm_draft` twice in `scripts/tavus-pal.mjs` (tool entry + Tools line) and once in `lib/tavus-drift.test.ts`; `confirm-draft` twice in `auth.test.ts`; `## Overlays` once in the meet dry run, zero in outbound (exit 1 on the outbound grep is the expected empty result).

## Every removed or shortened prompt line (Task 6, with checker corrections)

Checker corrections applied: fallback trim F1 promoted into the mandatory list (final tone line `'- Friendly Australian business tone: plain English, no hype, no buzzwords.'`); trim 7 quotes the real contraction `"Just so I've got it right..."`. F2 and F3 kept as unused contingency — neither was needed (both profiles land under 5,000). No hard rule, guardrail, objective, tool contract, spoken-address rule (line 219), transcription opt-out (227), privacy line (228), draft-framing sentences (190, 233), or the `knowledge()` function was touched.

1. Bio line: deleted `"It has been an unreal journey. "`.
2. Bio line: `"...alongside ${founderFirst}, in sales and marketing. After hundreds of meetings you moved into..."` compressed to `"...alongside ${founderFirst} and moved into..."`.
3. Personality line: deleted the clause `"Base energy six out of ten."`; `"Warm, sharp and grounded..."` stays.
4. + F1. Tone line replaced whole: `"- Friendly Australian business tone: plain English, relaxed but professional, no hype and no buzzwords. An occasional \"no worries\" or \"sounds good\" is fine; no heavy slang."` became `"- Friendly Australian business tone: plain English, no hype, no buzzwords."`.
5. Style line: deleted `"You're speaking, not writing."`; `"- Use contractions and natural, varied sentences."` stays.
6. Four energy bullets merged into one: `"- Match their energy: softer when they are frustrated, warmer on a win, steady when declining, concise when they are short on time."`.
7. Phrases line: deleted the tail `" \"Just so I've got it right...\""`; line now ends `"...\"What would a good outcome look like?\""`.
8. Call Flow intro: deleted `"Do not run the list like a form. Do not stack questions."` (duplicate of the one-question rule).
9. Greeting step: deleted `", or suggest they reply to their confirmation email to rebook"` (duplicate of the rebook path).
10. Playback cue: `"move to playback even if a late question is still open, and note the gap for ${founderFirst}."` shortened to `"move to playback and note any gap for ${founderFirst}."`.
11. Checklist tail: deleted `'Then the draft architecture, playback "Have I got that right?", and next steps.'`.
12. Checklist intro: `"Ask these for a build plan, one at a time. Skip only if already answered."` shortened to `"One at a time; skip only if already answered."`.
13. Social Narratives line: `"- Social Narratives (coming soon): say it is launching soon. Story, audience and channels, product proof, what drives timing."` shortened to `"- Social Narratives (coming soon): story, audience and channels, product proof, what drives timing."`.
14. Anything-else line: `"then the closest track. If it is outside what ${BRAND} does, say so and note it for ${founderFirst}."` shortened to `"then the closest track, or say so and note it for ${founderFirst}."`.
15. Deleted the whole line `"- Briefly acknowledge before moving on."`.
16. Deleted the whole line `"- Use their first name now and then, not in every turn."`.
17. Moment-filler line: deleted `'You may instead say "Give me a second to pull that together."'`; the exact `static_filler` contract stays.
18. Slides line: deleted `"Then give the outcome, the draft and the first slice."`.
19. Web search line: `"Search the web only for current facts, and say when something came from the web. Never present it as our scope."` shortened to `"Search the web only for current facts; say when something came from the web."`.
20. Voice section: `"You cannot dial a phone. A voice-only session is a Tavus audio-only room for someone who already asked. Cold calls are not allowed."` shortened to `"A voice-only session is a Tavus audio-only room for someone who already asked. No cold calls, no dialling."`.

## Deviations

- None from the plan's intent. Two self-corrected slips during execution, both verified clean afterwards: an `edit` that briefly dropped the indent on the `SAY.captured` line (fixed before commit; final diff is a pure one-line addition), and a `TOOL_NAMES` range edit that clobbered `swc_compare_shapes` (restored, plus `swc_pace`/`swc_note_split`/`swc_prepare_voice_followup` re-verified one by one; final diff is a pure one-line insertion). A mid-sequence placeholder write to the Voice line was immediately replaced with the final trim text in the next edit; `grep` confirms zero placeholder remnants.
- Handoff note (no edit made, per file ownership): the live-card "You confirmed" row is plan 27-04's surface; this plan only supplies the route, mutation caller, and `SAY.confirmed` it reads.

## Commits

- `d4ab6dc` feat(27-01): add SAY.confirmed say line
- `81558ea` feat(27-01): add confirm-draft tool route and tests
- `620ba99` test(27-01): cover confirm-draft in auth matrix and drift mirror
- `e09d397` feat(27-01): register swc_confirm_draft meeting tool
- `011e130` feat(27-01): add confirm Tools line and meet-only Overlays section
- `9e67c59` feat(27-01): trim prompt text under 5,000-token guidance

All messages end `Refs SPE-10237`. Explicit-path `git add` only; nothing pushed. No changes outside the six owned files. No Tavus/booking/email/provisioning calls run.

## Review fixes (27-REVIEW-AB, 2026-10-11)

- Applied INFO-02 only: Web search scope line restored to `"Search the web only for current facts; say when something came from the web, never as our scope."` — the scope-conflation prohibition (`never as our scope`) is back; attribution requirement unchanged. INFO-01 (energy-line nuances) deliberately not applied: the token budget has no room and the review rates the plan shippable as-is.
- Final tokens after restore: meet 4,992 / outbound 4,982, both `node scripts/tavus-pal.mjs --dry-run [--outbound]` exit 0 and at most 5,000. No compensating trim needed (+5 tokens each vs pre-review figures).
- Verification re-run: owned tests 205/205 pass (`lib/tavus-drift.test.ts`, all `app/api/tavus/tools`, `convex/lib/draft`); owned files lint clean; `tsc` clean. Full `npm test` shows 10–11 failures confined to `app/api/meetings/genui/route.test.ts` (plan 27-02's file, modified in the working tree by its executor mid-run — totals shifted 833→835 between runs) and `npm run lint` shows 1 error in `components/draft/MingRoom.tsx` (plan 27-04's file): both re-run-confirmed as not this plan's, left untouched.
- Commit: `f251447` fix(27-01) (`Refs SPE-10237`).

## Review fixes 2 (phase 27 follow-up gap fix, SPE-10237)

- `send-resource` route already supported kind `sms-plan` (authorised plan-PDF link text, consent kind `plan`, shared once-only marker with the automatic post-call send) but Ming could not ask for it. Added `sms-plan` to the `swc_send_resource` kind enum (`["plan-deck", "overview", "card", "plan-pdf", "sms-card", "sms-deck", "sms-plan"]`), to the tool description (`"a text of the card, overview, or plan link"`), and to the prompt sentence (`"Pass kind overview, card, sms-card, sms-deck or sms-plan only when they asked for that one"` — same asked-for-it condition as the other texts). No docs edited (another executor owns docs).
- Budget: enum/description changes sit outside the system prompt; only the prompt sentence (+10 chars) moves the token figure. Final: meet 4,994 / outbound 4,984, both dry runs exit 0 and at most 5,000. No compensating trim needed.
- Verification: targeted drift + tavus-tools tests 195/195 pass; full `npm test` 860/860 pass; `npm run lint` 0 errors (4 warnings, all untracked `convex/_generated/*`); `npx tsc --noEmit --incremental false` clean.
- Commit: `0475d7e` feat(27-01) (`Refs SPE-10237`).
