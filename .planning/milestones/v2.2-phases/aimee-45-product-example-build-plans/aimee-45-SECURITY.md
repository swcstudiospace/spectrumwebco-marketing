---
phase: aimee-45-product-example-build-plans
slug: aimee-45-product-example-build-plans
status: SECURED
asvs_level: 1
block_on: high
threats_total: 7
threats_closed: 7
threats_open: 0
audited: 2026-11-26
audited_head: 220ce92
---

# Phase 45 Security Audit: Product Example Build Plans

**Verdict:** SECURED
**Phase:** 45 — Product Example Build Plans (EX-01, EX-02, EX-03)
**Threats Closed:** 7/7 | **Open (blocking):** 0 | **Open (non-blocking):** 0
**ASVS Level:** 1 (mitigation present in cited file; L2/L3 depth not claimed) | **block_on:** high | **threats_open:** 0
**Scope:** Retroactive register built from EX-01/EX-02/EX-03 and security-relevant code at HEAD `220ce92` (main). No `<threat_model>` block exists in `aimee-45-01-PLAN.md` / `aimee-45-02-PLAN.md` (both are confirm-only / operator-checkpoint plans), so severities were assigned by impact x likelihood; every threat below resolves to a code-side mitigation verified present at HEAD. Implementation files were read-only; no code, test, or provider call was made in this audit.

**Method:** FORCE stance. Every mitigation treated as absent until grep evidence at HEAD showed it in the right location. Verified files: `lib/ming-plans.ts`, `lib/ming-plan-flows.ts`, `lib/example-build-plans.ts`, `lib/ming-build-plan-scene.ts`, `scripts/tavus-pal.mjs`, `lib/preflight.ts`, `scripts/preflight.mjs`, `app/ming/presentations/[slug]/route.ts`, `convex/lib/room.ts`, `convex/room.ts`, `app/not-found.tsx`. `aimee-45-SUMMARY.md` / `aimee-45-01-SUMMARY.md` / `aimee-45-02-SUMMARY.md` contain no `## Threat Flags` section; no unregistered flag arises from implementation.

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence at HEAD 220ce92 |
|-----------|----------|----------|-------------|--------|--------------------------|
| T-45-01 | Tampering (Purple Team target overreach: speaking plan implies active testing on target) | high | mitigate | CLOSED | `lib/ming-plans.ts:221` firstSlice "It changes nothing on the target."; `:232` shape-a spoken "it changes nothing on the target."; `lib/ming-plan-flows.ts:58-62` purple flow ends "Nothing on the target changes"; `lib/example-build-plans.ts:587-589` outOfScope "It changes nothing on the target. A system that is not named in the written permission is not sketched."; `lib/ming-build-plan-scene.ts` PLAN_PATTERNS purple-team "Nothing written to the target". The boundary is present in all five copies of the plan, not one. |
| T-45-02 | Information disclosure / Tampering (spoken price, date, effort, team size invented from catalogue) | high | mitigate | CLOSED | `scripts/tavus-pal.mjs:1173` prompt: "No prices, dates, effort or team size. Say it is a draft Ove confirms in writing."; `:635` nextStep "No prices or dates."; `:261` "Do not invent another plan." Catalogue copy itself carries no quote/timeline language (`lib/ming-plan-flows.ts:7-9` header states flows are "never a quote, timeline or commitment"). |
| T-45-03 | Denial of service / Information disclosure (oversized PAL prompt, truncated instructions) | medium | mitigate | CLOSED | `lib/preflight.ts:7` `PROMPT_TOKEN_LIMIT = 5000`; `scripts/preflight.mjs:45` fails when tokens are null or `>= PROMPT_TOKEN_LIMIT`; `lib/preflight.ts:9` `VOICE_PROMPT_TOKEN_LIMIT = 3500` enforced at `scripts/preflight.mjs:55`. |
| T-45-04 | Elevation of privilege (live Tavus write outside the authorised scope, EX-03) | high | mitigate | CLOSED | `scripts/tavus-pal.mjs:32-37` "Writes need `--apply`. Without it every run is a preview that writes nothing"; `--check` + `--apply` exits 1 ("--check is read-only; drop --apply."); `--dry-run` is the default when neither flag is set. `checkDrift()` at `:1357` issues `api("GET", ...)` reads only (PAL, objectives, guardrails, tools, skills). `TAVUS_FORCE` is opt-in only at `:52`, consumed only on the 409 hint path at `:972`. No write path is reachable without `--apply`. |
| T-45-05 | Tampering (unknown plan id / chapter slug -> prototype pollution, arbitrary plan, path traversal, arbitrary PDF read) | high | mitigate | CLOSED | `lib/ming-plans.ts:270-273` `lookupPlan` uses `hasOwnProperty` and returns `null`; `lib/ming-plan-flows.ts:73-75` `flowFor` returns `null` for unknown ids; `lib/example-build-plans.ts:630` `exampleBuildPlan` returns `null`. No `app/plans` route exists, so `/plans/<unknown>` falls through to `app/not-found.tsx` ("This part isn't in the engine."). `app/ming/presentations/[slug]/route.ts:17-23` rejects `..`, `/`, `\`, enforces a `BUILD_PLANS` allow-list (`presentations[slug]`), resolves `path.resolve(DIR, slug.pdf)` with a `dirname(file) === resolve(DIR)` check, and returns 404 on ENOENT (`:30`). `convex/lib/room.ts:63-90` `CHAPTER_SLUGS` + null-prototype `CHAPTER_SLUG_SET`, `DOCUMENT_ID = /^[A-Za-z0-9_-]{1,64}$/`, skip-malformed/first-wins, never-throws parse; consumed only at `convex/room.ts:153`. |
| T-45-06 | Spoofing (invented plan id via PAL tool reaching a non-catalogue plan) | medium | mitigate | CLOSED | `scripts/tavus-pal.mjs:54` `PLAN_IDS = Object.keys(BUILD_PLANS)` (derived, not hand-listed); enums at `:690`, `:778`, `:823` use `PLAN_IDS` with "Do not invent another id."; `:719` `CHAPTERS = ["how-we-build", ...PLAN_IDS]`; `:261` tool text enumerates `plan is ${PLAN_IDS.join(", ")}`. `lib/example-build-plans.ts:415` `catalogueIds: ["omega", "omega-prime"]` maps `omega-prime` to example id `omega` via the `BY_KEY` index, so no id can drift. |
| T-45-07 | Information disclosure (provider / server secrets in offline preflight output or route logs) | high | mitigate | CLOSED | `lib/preflight.ts` `offlineEnv()` strips every `TAVUS_` / `TWILIO_` / `HINDSIGHT_` / `XAI_` prefixed name plus `CONVEX_DEPLOY_KEY`, `SITE_SERVER_SECRET` and other credential names from child env; secret names are string literals, never member reads, so no value is printed. `scripts/tavus-pal.mjs` never prints `apiKey` (grep: only `env("TAVUS_API_KEY")` read at `:44` and `...` placeholders in usage text). `app/ming/presentations/[slug]/route.ts` logs only the error `code` (`console.error("ming presentation read failed", { hop, reason: code })`), never the slug or bytes. |

## Restricted evidence (not counted in threats_open, not run here)

| ID | Item | Why restricted |
|----|------|----------------|
| SEC-45-R1 | Live QA of the five example plans in a live Ming call (chapter slide, spoken first slice, two open questions, Purple Team "nothing on the target changes" boundary) — owner-run | Live provider call and spoken output. No file check can grade a call. Carried from `aimee-45-VERIFICATION.md` human verification 1 / open owner item 1. |
| SEC-45-R2 | Greeting grade on a live call — owner judgement | Carried from `aimee-45-VERIFICATION.md` open owner item 3. |
| SEC-45-R3 | EX-03 operator re-provision with `--apply` (upload five chapter PDFs, recrawl five knowledge documents, Sydney `TAVUS_CHAPTER_DOCUMENTS` read-back) | Requires a fresh owner authorisation, not run in this audit. `aimee-45-02-PLAN.md` states the 2026-10-14 phase 38 authorisation does not cover it; `aimee-45-02-SUMMARY.md` records a 2026-10-15 owner "1" run (meet PAL `p3d4964b89c3`, voice PAL `p59f24f7ac73`, Sydney eleven-chapter map) whose scope the owner has not confirmed (VERIFICATION F2/F4). Live-state claims rest on that dated record; no live Tavus, Convex, or recrawl call was made here. |

## Examination notes

- **Verification status:** `verification.status` for this phase directory reports `stale` (covered source files moved since the verifier digest; re-verification owed at a later gate). This security record verifies code at HEAD `220ce92` and does not claim verification refresh.
- **Documentation conflict (F2/F3/F4, informational):** `aimee-45-02-PLAN.md` says EX-03 was not executed and must not be; `aimee-45-02-SUMMARY.md`, ROADMAP and REQUIREMENTS say it was executed 2026-10-15 (owner). `aimee-45-CONTEXT.md` still says EX-03 is not done (dated snapshot per its 2026-11-21 note). No security control turns on resolving this; recorded so the contradiction is not silent.
- **Unregistered Flags:** none. Neither `aimee-45-SUMMARY.md` nor the plan summaries contain a `## Threat Flags` section, and no new attack-surface flag was found in the examined files.

**threats_open:** 0
