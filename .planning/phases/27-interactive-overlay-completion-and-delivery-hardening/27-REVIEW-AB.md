# Review AB — Phase 27 Plans 01 & 02: confirm-draft tool + prompt trims; gateway gating + genui throttle

**Scope:** `scripts/tavus-pal.mjs` (tool registration, Tools/Overlays prompt lines, 20 trims + F1), `convex/lib/draft.ts` (SAY), `app/api/tavus/tools/confirm-draft/route.ts` + `route.test.ts`, `app/api/tavus/tools/auth.test.ts`, `lib/tavus-drift.test.ts`, `lib/call-scene-ai.ts` + test, `app/api/meetings/genui/route.ts` + test.
**Method:** static read-only review; full `git diff 88d4cd4..HEAD` for owned files read line by line; plan trim list compared item by item against the actual diff. No builds, tests, lint, or dry-runs executed (orchestrator-owned).
**Verdict:** No BLOCKER, HIGH, or MEDIUM findings. 4 INFO findings below. Both plans are shippable as-is; the INFO items are optional hardening.

## 27-01 — swc_confirm_draft route, registration, SAY, auth/drift tests

**BLOCKER/HIGH/MEDIUM: no findings.** Specifically verified, all clean:

- **Route correctness** (`app/api/tavus/tools/confirm-draft/route.ts:1-25`): `authorised` check first with empty 401; `readToolBody` + `toolText(args.text)`; missing `conversationId` → `SAY.missing` with no Convex call; raw text passed to `draft:confirmCard` so the mutation's `cleanBeat` (`convex/draft.ts:189`) remains the single BANNED enforcement point — no client-side pre-check to drift out of sync; reason mapped through `{missing, empty, blocked}` with unknown → missing; Convex-down (`loadTool` false) → `SAY.missing`, mirroring `capture-beat` exactly; success answers `{ok: true, say: SAY.confirmed}` with no echo of user text (no reflection surface). Matches the fixed contract in 27-CONTEXT.md point for point.
- **SAY.confirmed** (`convex/lib/draft.ts:51`): exact contract string, pure one-line addition directly after `SAY.captured`; `BANNED`, `cleanBeat`, `readbackSay`, `cardPath` untouched in the diff.
- **Route tests** (`confirm-draft/route.test.ts`): five tests pin auth rejection, missing-conversation short-circuit (asserts `callTool` not called), empty/blocked mapping, and the success path asserting `["mutation", "draft:confirmCard"]` with `{secret, conversationId, text}`. Mocks sit at the `convexCall` layer so `loadTool` wrapping is exercised, not bypassed. Every body asserted `@`-free.
- **Auth matrix** (`auth.test.ts:16,34`): one import + one `["confirm-draft", confirmDraft]` entry; shared fixture already carries `conversation_id`/`text` and the shared mock's `{ok: true, ...}` satisfies the confirm handler's `loaded.value.ok` path (returns 200, not 401). Mock and six assertions untouched.
- **Drift mirror** (`lib/tavus-drift.test.ts:11`): `"swc_confirm_draft"` inserted after `"swc_readback"`, order matches `meetingTools` order (capture, readback, confirm, compare — `scripts/tavus-pal.mjs:731-759`); `--check` derivation (`[recapTool.name, lookupTool.name, ...meetingTools.map(...)]`, line ~1355) picks the new tool up automatically, so no `--check` code change was needed. `objectiveNames`/`guardrailNames` untouched.
- **Tool registration**: `midCallTool` entry uses the factory default `origin: "llm"` (static_filler + generate_response attach), `path: "confirm-draft"` matches the route directory, body maps `{conversation_id: "{tavus_conversation_id}", text: "{text}"}`. Description carries the BANNED reminder. Both profiles share `meetingTools`.
- **Prompt additions**: Tools line wording is verbatim the CONTEXT Specifics text; Escalation enumeration change touches only the tail ("screen notes" → "screen notes and confirmation"); Overlays section wording is verbatim the CONTEXT text and is interpolated meet-only (`${outbound ? "" : overlaysSection}` between Slides and Perception). Guardrail/objective blocks absent from the diff — confirmed untouched.

### Prompt trim audit (plan Task 6 items 1–20 + F1 vs actual diff) — no hard rule, guardrail, objective, or tool contract removed or weakened to shipping significance

| # | Plan trim | Actual | Assessment |
|---|-----------|--------|------------|
| 1, 2 | Bio color sentence + sales/marketing compression | Both in diff | Clean — bio color only |
| 3, 4/F1 | Delete "Base energy…"; tone line → full F1 replacement (stronger than plan item 4, explicitly authorized fallback) | In diff | Clean — style only; F1 use justified by token budget |
| 5 | Delete "You're speaking, not writing" | In diff | Clean — spoken-aloud rule (line ~219) untouched |
| 6 | Four energy bullets → one merged line | In diff | Clean with INFO-01 note |
| 7 | Delete `"Just so I've got it right…"` tail (actual contraction `I've`, checker-corrected) | In diff | Clean — same string |
| 8, 9 | Delete form/stack duplication; delete rebook duplication | In diff | Clean — canonical rules (one-question, line-227 rebook) untouched |
| 10, 11, 12 | Playback cue shorten; checklist tail delete; checklist intro shorten | In diff | Clean — steps 4–6 and fixed order preserved |
| 13 | Social Narratives drops "say it is launching soon" | In diff | Clean — header still "(coming soon)", `${founderFirst} follows up on fit` stays |
| 14 | Anything-else compression preserves "or say so and note it" | In diff | Clean — out-of-scope directive preserved |
| 15, 16 | Delete acknowledge / first-name lines | In diff | Clean — style niceties, no behavior contract |
| 17 | Delete alternative filler; exact `static_filler` stays | In diff | Clean — `"Let me look into that for you."` verbatim |
| 18 | Delete slides tail (repeats call-flow step 4) | In diff | Clean — step 4 untouched |
| 19 | Web-search shorten drops "Never present it as our scope" | In diff | INFO-02 |
| 20 | Voice compression preserves no-dial + no-cold-calls | In diff | Clean — both prohibitions present |

### INFO-01: Merged energy line drops two behavioral nuances (minor)

**File:** `scripts/tavus-pal.mjs:182` (new merged line)
**Issue:** The four original bullets carried "slow down before you respond" (frustrated), "say who will answer it instead" (declining), and "focus on the essentials" (short on time). The merged line keeps only the tone adjectives (softer/warmer/steady/concise). The decline-handoff ("say who will answer") is the most load-bearing of the three.
**Why INFO, not higher:** the Hard Rules pricing line ("Say pricing always comes in writing from Ove…") and the Escalation line preserve the handoff behavior through a stronger channel; nothing contradicts them.
**Fix (optional):** `"- Match their energy: softer and slower when they are frustrated, warmer on a win, steady when declining and say who will answer instead, concise on essentials when they are short on time."`

### INFO-02: Web-search trim removes the only explicit scope-conflation prohibition

**File:** `scripts/tavus-pal.mjs` Web search scope section (new: `"Search the web only for current facts; say when something came from the web."`)
**Issue:** The deleted tail "Never present it as our scope" was the sole sentence forbidding presentation of web facts as our scope/commitment. The remainder requires attribution but no longer forbids scope conflation in so many words.
**Why INFO, not higher:** overlapping coverage survives — Hard Rules "Only use facts from these instructions…" and "Never present it as agreed scope, effort, timeline or price" still bind; the removed sentence was arguably redundant prose as the plan classified it.
**Fix (optional, +7 tokens):** `"Search the web only for current facts; say when something came from the web, never as our scope."`

## 27-02 — isGatewayAvailable + genui card gate / throttle / cache

**BLOCKER/HIGH/MEDIUM: no findings.** Specifically verified, all clean:

- **Predicate** (`lib/call-scene-ai.ts:48-51`): `AI_GATEWAY_API_KEY?.trim()` non-empty OR `VERCEL === "1"` exact match; whitespace-only key → false; `"true"`/`"0"` → false. Exactly the fixed contract. `refineCallScene` gates on `!isGatewayAvailable()`; 4 s timeout, `Output.object` schema, transcript sanitising (6 lines / 200 chars / BANNED skip), untrusted-transcript instruction, `applyFocus`/`applyEmphasis`, catch-returns-scene all untouched.
- **No model call for null card** (`genui/route.ts:100-104`): `hasCard = card !== null && typeof card === "object"`; the `refineCallScene` call sits strictly inside `if (hasCard && !throttled)`. Null card (unknown token), Convex-down (catch → null), and throttled requests all skip the model entirely. Pinned by tests (unknown-token, Convex-down, throttled-with/without-cache).
- **Throttle + race safety**: `GENUI_MIN_INTERVAL_MS = 5000` with a comment justifying against the 900 ms client debounce and 4 s model timeout; last-call stamp written synchronously before the `await`, `genuiInFlight` added before and cleared in `finally` — two overlapping same-token requests cannot both reach the model (second sees `inFlight` or the fresh stamp). `NEGATIVE_INFINITY` default lets first-seen tokens through.
- **Cache correctness**: throttled requests replay the token's own fresh (TTL 30 s) cached scene, else deterministic — no flicker; only `refined !== scene && sceneIsSafe(refined)` entries are cached, and replay re-checks `sceneIsSafe`, so banned model output is neither returned nor replayed (pinned by the unsafe-scene test); per-token isolation pinned; TTL-expiry recalls-and-replaces (correct, since TTL > interval); FIFO eviction of oldest key via insertion order, with `genuiScenes` deleted alongside `genuiLastCall`.
- **Memory bounds**: `genuiLastCall` capped at 200 (`genuiRememberToken` evicts before insert); `genuiScenes` only grows on the same gated path so `scenes ≤ lastCall ≤ 200`; `genuiInFlight` bounded by concurrent requests and always cleared in `finally`. No unbounded growth.
- **No info leak**: token regex `^[a-f0-9]{32}$` (400 before any Convex call); transcript `lines` sliced to 8 and never embedded in the response scene (response built from card/plan only); tests assert the planted secret is absent from every body and `$500` never reaches output. Response shape is a single `Response.json(safe)` — MingRoom's stamp/stale handling unaffected.
- **Tests**: lib tests pin predicate branches + gating with `beforeEach`/`afterEach` env deletion (`AI_GATEWAY_API_KEY`, `GENUI_MODEL`, `VERCEL`); route tests pin all 15 branches with mocked model, fake timers, and env hygiene. (Route tests delete the two env vars that could leak through the mock boundary; `GENUI_MODEL` cannot leak because `refineCallScene` itself is mocked — no gap.)
- **BANNED invariant**: model output schema exposes only enums/ints (`order`, `liveQuestion`, focus allowlists); `applyFocus` validates against per-scene allowlists with `z.never()` fallbacks on empty lists; `sceneIsSafe` gates both return and cache paths. No free model text reaches the screen.

### INFO-03: `hasCard` accepts arrays

**File:** `app/api/meetings/genui/route.ts` (`const hasCard = card !== null && typeof card === "object";`)
**Issue:** `typeof [] === "object"`, so a (currently impossible) array return from `draft:publicCard` would pass the card gate and reach the model. Convex's typed query returns an object or null, so this is unreachable today — pure defense-in-depth.
**Fix (optional):** `const hasCard = card !== null && typeof card === "object" && !Array.isArray(card);`

### INFO-04: Gated-path model await has `finally` but no `catch`

**File:** `app/api/meetings/genui/route.ts` (gated branch: `try { refined = await refineCallScene(...) } finally { genuiInFlight.delete(token); }`)
**Issue:** Correctness of the "any failure returns the catalogue scene" property rests entirely on `refineCallScene`'s internal catch-all. If a rejection ever escaped it, `POST` would throw → 500 instead of the deterministic scene, and (correctly) nothing would be cached.
**Why INFO:** `refineCallScene` wraps everything after the gateway check in try/catch, so an escaping rejection is not constructible today; the in-flight flag is still released via `finally`.
**Fix (optional):** add `catch { refined = scene; }` before the `finally` so the route independently guarantees the catalogue fallback.

## Test evidence (as reported in 27-01/27-02 SUMMARYs; not re-run per review constraints)

- `npm test`: 64 files, 832 tests, all pass (both summaries agree).
- `npm run lint`: 0 errors. Note: 27-01 SUMMARY mentions a transient `unused scene` warning in `genui/route.test.ts` observed mid-wave; the final file on disk has no unused `scene` binding (verified by grep — all occurrences are used), so that warning belonged to a sibling's half-finished edit and is resolved.
- `npx tsc --noEmit --incremental false`: clean (both summaries).
- esbuild browser-platform bundle check on `convex/lib/draft.ts`: passes (27-01 SUMMARY).
- Dry runs: meet 4,987 / outbound 4,977 tokens, both exit 0 (27-01 SUMMARY; baselines were 5,170 / 5,226). Token figures are reported, not independently re-run here — orchestrator verification should re-confirm.

## Handoff notes

- The live-card "You confirmed" row is plan 27-04's surface (already implemented there); no cross-plan edit needed from this review.
- No price/date/effort/team-size strings introduced in reviewed files (the `$500`/`price` literals in genui tests are pre-existing BANNED-guard sentinels/fixtures, net of the replaced sentinel per 27-02 SUMMARY).
- Token regex, consent, and owner-recap invariants untouched by these files.

---
_Reviewed: 2026-10-11_
_Reviewer: Review27AB (gsd-code-reviewer)_
_Depth: standard + line-by-line diff audit against plan trim list_
_Status: shippable — 0 BLOCKER / 0 HIGH / 0 MEDIUM / 4 INFO_
