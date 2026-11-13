---
phase: aimee-37-voice-consent-payload-and-pre-provisioning-gate
reviewed: 2026-10-13T06:00:00Z
depth: deep
files_reviewed: 11
files_reviewed_list:
  - app/api/tavus/tools/voice-followup/route.test.ts
  - lib/tavus-drift.ts
  - lib/tavus-drift.test.ts
  - lib/preflight.ts
  - lib/preflight.test.ts
  - lib/tavus-pal-script.test.ts
  - scripts/preflight.mjs
  - package.json
  - MEETINGS-SETUP.md
  - .planning/REQUIREMENTS.md
  - .planning/ROADMAP.md
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 37: Code Review Report

**Reviewed:** 2026-10-13
**Depth:** deep
**Files Reviewed:** 11 (phase diffs `4c5138e^..4c5138e`, `1b7e428^..1b7e428`; the two `aimee-37-*-SUMMARY.md` planning files in the commits are excluded as non-source)
**Status:** issues_found (0 CRITICAL, 2 WARNING, 3 INFO)

**Scope:** the FIX-01 render-to-route proof (test-local Tavus renderer + AST-evaluated authored voice tool + real-POST accept/refusal cases), the sixth `tools.<name>.types` drift row, the `lib/preflight.ts` offline helpers with the committed `scripts/preflight.mjs` gate, the refactored dry-run tests, and the D-07/D-13 wording in REQUIREMENTS, ROADMAP and MEETINGS-SETUP — read in full with cross-module tracing (authored `midCallTool` factory at `scripts/tavus-pal.mjs:704-723` through the test renderer into `POST` at `app/api/tavus/tools/voice-followup/route.ts:10`; `offlineEnv`/`dryRunArgs`/`promptTokens` through `tsImport` into the gate and through import into both dry-run tests; strip list against every name in `.env.example`; dry-run output path at `scripts/tavus-pal.mjs:861-926`; build branch at `scripts/build.mjs:5-8`).

## Summary

Reviewed against the five assignment dimensions. Verified clean (no findings) in four:

**FIX-01 proof.** The test-local renderer faithfully encodes the documented rule as quoted in its comment: exact-single-placeholder returns the native value (`EXACT_PLACEHOLDER` at `route.test.ts:204`), embedded placeholders go through `String(value)` via a *function* replacer (so `$`-sequences in values are literal, not `replace` patterns), non-strings pass through, and `{tavus_conversation_id}` comes from the system values. The fixture is a legitimate data extraction, not a source-text copy: `authoredVoiceTool()` evaluates the actual `midCallTool({...swc_prepare_voice_followup...})` call expression from `scripts/tavus-pal.mjs` in a sandbox (the established no-import-the-script idiom), so it is the real object the script provisions, modulo the sandbox `siteUrl`/`hookKey` both tests already pin. The accept case and all five refusal cases go through the real `POST` handler, and the route's strict `args.consent !== true` (`route.ts:10`) is byte-unchanged (route.ts appears in no diff). The residual trust root — the docs reading itself, unprovable without a live call — stays explicitly documented ("live delivery stays unproven until CALL-05", `MEETINGS-SETUP.md:296-312`).

**Drift row.** Sorted `name:type` pairs via `show()` inside `set()`; comparison restricted to authored names the live payload carries (`carriedNames`), so the rename test proves a rename drifts the parameters row exactly once; unreadable live properties (or a non-object properties value) yield `unknown`, never drift; the parameterless tool and the `liveTools: null` case yield `ok (none)/(none)` and unknown rows respectively, both pinned in `FIELDS` and the unknown list. No `any` anywhere in the touched modules (remaining matches are prose: "any field", "anything"). Narrowing is via the `declaredType` guard.

**Offline guarantee.** The strip list (3 prefixes + 7 named keys) covers every write-capable credential in `.env.example`: all `TAVUS_*` (incl. API key, PAL ids, model, connectors), all `MOBILE_MESSAGE_*`, all `HINDSIGHT_*`, `CONVEX_DEPLOY_KEY`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_GATEWAY_API_KEY`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `CONTACT_WEBHOOK_URL`. What is kept is correctly kept: `NEXT_PUBLIC_CONVEX_URL`/`NEXT_PUBLIC_SUPABASE_*` are public build-time config the client bundle needs (stripping them would break `next build`, not secure it), `SITE_SERVER_SECRET` is HMAC-only with no network use, `GOOGLE_CLIENT_ID` is inert without the stripped secret/refresh pair. Daily has no direct key (rooms go through the stripped Tavus key); Vercel has no token in `.env.example` and nothing in the gate deploys there. `scripts/build.mjs:5-8` branches on the stripped deploy key, so the gate build is `next build` only. The dry run with `--skip-documents` short-circuits the manifest to `"skipped"` before `fetchManifest()` and exits before the `api()` section; everything else on that path is local. The only network `next build` itself can make is credential-free and fail-closed (Google Fonts via `next/font/google` in `app/layout.tsx:3`, Next telemetry) — see IN-02.

**Docs and tests.** The D-07 parenthetical is byte-present in both planning files (verified `REQUIREMENTS.md:19`, `ROADMAP.md:144` — line drifted from 137 via neighbouring edits, content exact). The MEETINGS-SETUP voice paragraph states the exact-placeholder rule with the tool-delivery URL and the render-to-route pointer; the check paragraph names declared parameter types; the gate subsection matches the code (five steps, exit semantics, full strip list, keyless-build claim, non-proofs, cutover gating). The D-14 evidence is recorded in `cb7a15d` (exit 0, meet 4987 / voice 4979, gated `1b7e428`, clean tree). Tests are behavioural throughout with no weakened assertions — the budget assertion got *stricter* (`toBeLessThan`, "under"), consistent with the gate's `>=` fail rule and ROADMAP SC3.

The 5 findings below are 2 WARNING and 3 INFO — no ship-blocking defect was found.

## Warnings

### WR-01: `wantCarried` casts away the untyped-authored case the row otherwise excludes

**File:** `lib/tavus-drift.ts:213`
**Issue:** `wantTypes` deliberately excludes authored properties with no string `type` ("every authored property with a string type"), but `wantCarried` maps over *all* carried authored names with `declaredType(...) as string`. If an authored schema ever declares a property without a `type`, the types row reports drift text like `summary:null` — corrupt output that contradicts the row's own unknown-branch expectation (`show(wantTypes)`, which omits that property). Unreachable with today's tools (every authored property is typed or the block is `properties: {}` — verified across all `properties:` blocks in `scripts/tavus-pal.mjs`), so this is latent, but the two sides of one row disagree on what "declared" means.
**Fix:** Derive both carried lists from the typed-only authored entries, dropping the cast:
```ts
const carriedTyped = carriedNames.filter((key) => declaredType((wantSchemas as Record<string, unknown>)[key]) !== null);
const wantCarried = carriedTyped.map((key) => `${key}:${declaredType((wantSchemas as Record<string, unknown>)[key])}`);
const liveCarried = carriedTyped.map((key) => `${key}:${declaredType((liveSchemas as Record<string, unknown>)[key])}`);
```
(`liveSchemas` is non-null here whenever `carriedTyped` is non-empty, and every carried live schema is typed by the `liveReadable` guard, so the live side needs no filter.) Add one test with an untyped authored property asserting the row stays `ok`.

### WR-02: Gate's final git commands throw past the FAIL-line contract

**File:** `scripts/preflight.mjs:36-38`
**Issue:** Every gated step reports through `fail()` (`FAIL <step> (exit N)`, exit 1), but the closing `execFileSync("git", ["rev-parse", ...])` and `execFileSync("git", ["status", ...])` are unguarded. If git fails there (non-repo worktree, missing binary, corrupt HEAD) after five green steps, the gate crashes with an uncaught stack instead of a `FAIL gated-commit` line — the one step the evidence run records has no failure shape.
**Fix:**
```js
let commit;
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { env, encoding: "utf8" }).trim();
} catch {
  fail("gated-commit", 1);
}
console.log(`gated commit ${commit}`);
let dirty = "";
try {
  dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { env, encoding: "utf8" }).trim();
} catch {
  fail("dirty-tree", 1);
}
if (dirty) console.log("note: tracked files are modified");
```

## Info

### IN-01: Gate-section "budget lines" wording overstates what the gate prints

**File:** `MEETINGS-SETUP.md:70`
**Issue:** "the dry-run output stays captured and only the two budget lines are printed" — the gate never prints the raw `System prompt: … characters, about … tokens` lines; it prints derived summaries (`ok dry-run meet: about 4987 tokens`). An operator grepping gate output for `System prompt` (e.g. when assembling D-14-style evidence) finds nothing, and the SUMMARY's "both budget lines" phrasing inherits the looseness. The token counts are exactly what the budget rule needs, so nothing is lost — the sentence just names the wrong artefact.
**Fix (optional):** "the dry-run output stays captured and only the token counts from the two budget lines are printed (`ok dry-run meet/voice: about N tokens`)".

### IN-02: `next build` still makes two credential-free network calls inside the gate

**File:** `scripts/preflight.mjs:30` (lint/test/build loop)
**Issue:** The offline guarantee covers every *provider write* (see Summary), but for the record the build step is not air-gapped: `app/layout.tsx:3` uses `next/font/google`, so `next build` downloads font files from Google, and Next telemetry phones home unless disabled. Both are credential-free, fail-closed (an offline build fails loudly, it cannot silently deploy or write), and carry no operator secret — hence INFO, not a finding against D-11. But an auditor reading "never calls a provider" literally will trip on a packet capture showing Google egress.
**Fix (optional):** One line before the step loops, for hermeticity and to silence the literal-reading objection:
```js
env.NEXT_TELEMETRY_DISABLED = "1";
```
(Fonts cannot be disabled the same way — the build genuinely needs them — so document them in the gate subsection as "the build fetches Google Fonts; no credential leaves the machine" rather than trying to strip them.)

### IN-03: Dry-run tests use the default 1 MiB buffer while the gate hardens to 16 MiB

**File:** `lib/tavus-pal-script.test.ts:72-84,91`
**Issue:** The gate deliberately sets `maxBuffer: 16 * 1024 * 1024` "so a full prompt dump cannot surface as ENOBUFS", but the two `execFileSync("node", args, ...)` calls in the dry-run tests rely on the ~1 MiB default for the same full-prompt dump. Today's output is a few hundred KB, so this is headroom-only — but the two consumers of one helper now disagree on how big that output may grow, and the tests (which run *inside* the gate's `npm test` step) are the tighter bound.
**Fix (optional):** Pass the same `maxBuffer: 16 * 1024 * 1024` in both test `execFileSync` calls, keeping the 120 s timeouts as they are.

---

_Reviewed: 2026-10-13_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
_Scope: phase-37 diffs `4c5138e`, `1b7e428` (each `<c>^..<c>`, inter-phase commits excluded; evidence commit `cb7a15d` read for D-14 record only)_
