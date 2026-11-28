---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
slug: just-ming-drop-the-repeated-si-host-phrasing
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
---

# Phase 44 — Nyquist validation

Fresh validation reconstructed from `aimee-44-01-PLAN.md` … `aimee-44-06-PLAN.md`, the six `aimee-44-0*-SUMMARY.md` files, `aimee-44-CONTEXT.md`, `aimee-44-VERIFICATION.md`, the WORD section of `.planning/milestones/v2.2-REQUIREMENTS.md`, and a re-run of the plans' guard commands, the offline prompt-budget dry runs and five targeted Vitest files against the **current tree** (HEAD `220ce92`). No product code was changed by this validation, and no test file was added: phase decision D-06 (CONTEXT) deliberately ships no new permanent test, because a test of copy or prompt wording would be a source-text pin, not a behaviour test, and the two existing wording pins in `convex/meetings.test.ts` were deleted rather than re-pinned. That decision is the root of the gaps below — it is recorded, not silently waived.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (node project, `lib/**/*.test.ts`, `app/**/*.test.ts`, `convex/**/*.test.ts`); no DOM project — `vitest.config.mts` projects are `convex` (edge-runtime) and `node` |
| **Config file** | `vitest.config.mts`; `playwright.config.ts` |
| **Quick run command** | `npx vitest run convex/meetings.test.ts lib/call-visuals.test.ts lib/tools.test.ts lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts` (5 files, 201 tests, about 20 s; re-run green by this validation) |
| **Full suite command** | `npx vitest run` / `npm run preflight` (orchestrator-run; NOT run by this validation) |
| **Prompt budget gate** | `lib/tavus-pal-script.test.ts:50` (`expect(tokens).toBeLessThan(PROMPT_TOKEN_LIMIT)` over the dry-run output), also enforced by `npm run preflight` (`node scripts/preflight.mjs`) |
| **Behavioural copy harness** | None in the repo. The `/book` page, the three email templates and the calendar description have no render-level test; the residual-phrase guard and per-task greps are plan-time shell commands, not a runnable test suite |

## Guard evidence (re-run on the current tree by this validation, HEAD `220ce92`)

| Guard (from plan verification blocks) | Result |
|---|---|
| Residual guard `git grep -n -i -E "SI host\|SI video host\|SI Solutions Architect host\|SI-hosted\|SI Solutions Architect powered\|SI \(Super Intelligence\) host" -- . ':!.planning'` | ✅ 16 hits, all on kept D-02/D-03/D-14 surfaces: `components/draft/MingRoom.tsx:1896` (pre-join notice), `content/guides/ai-hosted-intro-call.md:19` (guide disclosure), `docs/ming/05-engagement-model-and-boundaries.md:48` and `docs/ming/18-how-to-probe-by-customer-type.md:152` (if-asked answers), `lib/legal.ts:72,90,109,233,235,266` (terms/privacy), `lib/voice-agent.ts:54` (if-asked instruction), `scripts/tavus-pal.mjs:314` (STT hotwords), `:361`, `:362` (verbal/visual disclosures), `docs/OWNER-ACTIONS-v2.2.md:111,124` (owner instruction doc, not visitor-facing). Lower count than the 30 hits at 35dd8bc because the D-14 soften (2026-11-19) removed the guide frontmatter (`:2,3,7`) and the `/book` meta (`lib/content.ts:1259`) hits |
| Group A after-texts (`nothing said on an intro call`, `Hosted by {AGENT}. She joins…`, `Embedded video room` label, `Meet ${AGENT}`, `${AGENT} meets the visitor…`) | ✅ each count 1; `The SI host meets the visitor` and `SI Solutions Architect for this call` count 0 in product code |
| Group B after-texts (confirmation, invitation, owner-notification, calendar description) | ✅ each count 1 in its file |
| Group C after-texts (guide body `hosted by Ming Chen in the interactive video room`, blog FAQ + joins lines, README `Tavus PAL`) | ✅ present; guide disclosure `:19` intact; guide frontmatter now "with Ming" (`title`/`description`/`seo_title`), per the 2026-11-19 soften |
| Consent line `lib/content.ts:1296` (`hosted by an SI video agent (powered by Tavus)`) | ✅ present, byte-identical to SUMMARY |
| Group D greeting `convex/lib/tavus.ts:120` (`I'm ${AGENT}.`, no title) and role line `:102` (`Introduce yourself as just ${AGENT}`) | ✅ both present |
| PAL identity `scripts/tavus-pal.mjs:191` (`the Solutions Architect who hosts intro calls`), disclosure fields `:360`–`:362` (`disclosure_type: "always"`, verbal/visual), if-asked sentence present | ✅ present; hotwords `:314` kept |
| Group E after-texts (brief identity `00:5`, `Ming joins on time` in `06`, five mock greetings `Hi, I'm Ming.`, `names the topic, Ming,` in `26`, `Solutions Architect on Tavus` in KB README) | ✅ present; deleted sentence `Ming is an SI video host built on Tavus.` count 0; if-asked answers (`00:9`, `00:64` visible in the brief; `05:48`, `18:152`) intact |
| Name tags `components/draft/MingRoom.tsx:1596,1601,1735` and `components/draft/CallVisuals.tsx:93` (`{AGENT} · SI Solutions Architect`); pin `lib/call-visuals.test.ts:28` | ✅ present |
| Wording pins deleted, transcription kept: `convex/meetings.test.ts:222` (`toContain("this call is transcribed")`); `toContain("SI` count 0 | ✅ |
| Prompt budget (offline, `env -u CONVEX_DEPLOY_KEY -u TAVUS_API_KEY node scripts/tavus-pal.mjs --dry-run --skip-documents`) | ✅ meet 19,768 chars / ~4,942 tokens; voice 19,739 chars / ~4,935 tokens — both strictly under 5,000, matching the 35dd8bc re-verification |
| Targeted Vitest: `convex/meetings.test.ts lib/call-visuals.test.ts lib/tools.test.ts lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts` | ✅ 5 files, 201/201 pass at HEAD `220ce92` (the 35dd8bc record said 194/194; 7 tests added since) |
| `verification.status` query on the phase dir | `stale` (4 covered files moved since the verifier ran: `app/api/meetings/route.ts`, `components/booking/BookingFlow.tsx`, `docs/ming/README.md`, `scripts/tavus-pal.mjs`; next action is `/gsd-execute-phase` to refresh VERIFICATION. This validation reports that without re-asserting any verdict) |

## Requirement Verification Map

| Req | Behaviour | Automated test | Status |
|-----|-----------|----------------|--------|
| WORD-01 | Visitor-facing copy says "Ming" and does not restate that she is an SI host: booking page hint, stage and rig labels, plan-flow step, `lib/content.ts` intro-call and booking copy, confirmation/invitation/owner-notification emails, calendar invite description, guide body, introducing blog post and README no longer say "our SI host", "an SI video host" or "an SI Solutions Architect host". Every disclaimer stays word for word; share previews/metadata softened per the 2026-11-19 D-14 decision (owner chose soften: `/book` meta now "${AGENT}, our Solutions Architect, takes the brief", guide frontmatter now "with Ming"). | None per behaviour. The per-task greps and the residual-phrase guard are shell commands, not a runnable test file; no render-level test exercises `/book`, the email templates or the calendar description. Evidence rests on the guards re-run above (all green; residual hits only on kept surfaces) plus the targeted Vitest run, which does not pin the changed strings. A reintroduced "our SI host" would pass `npm test`, lint and build. | ❌ gap (Gap 1) |
| WORD-02 | What Ming says does not restate it either: per-call greeting opens "I'm Ming" with no title, per-call context introduces her as just Ming and says what she is only when asked, PAL identity paragraph stops calling her an SI Solutions Architect host, KB greeting examples/FAQ/invite description say Ming; the "are you a person?" instructions untouched; both PAL prompts under 5,000 tokens. | Prompt budget is covered by a real automated gate: `lib/tavus-pal-script.test.ts:50` (re-run green) and the offline dry runs above. Greeting, role line, identity paragraph and KB wording are covered only by the static greps re-run above; the wording pins in `convex/meetings.test.ts` were deleted per D-06, so nothing fails if the old role line returns. Spoken behaviour needs a live call. | ⚠️ partial: budget green (automated gate); wording static-only (Gap 2); live greeting manual (Manual-Only 1) |
| WORD-03 | [operator] After merge and deploy, both PALs re-provisioned in place and `swc-ming` documents recrawled; both `--check` commands exit 0; every document ready. | None local. Evidence is the operator record in `aimee-44-06-SUMMARY.md` (2026-10-14, superseded) and the 35dd8bc live record in `aimee-44-VERIFICATION.md` (2026-11-18/19: both `--check` 0 drift, 48 documents ready). This validation made no provider write and ran no `--check`; it cannot prove live PAL state from the repo. | manual/operator (Gap 3) |

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 44-01-T1 | 01 | 1 | WORD-01 | T-44-01 | Consent line stays byte-identical; diff confined to `lib/content.ts` | smoke (shell greps) | `grep -F -c 'nothing said on an intro call'` + `${AGENT}` joins variant + negated before-text greps + `git diff --stat` | ✅ | ✅ green |
| 44-01-T2 | 01 | 1 | WORD-01 | T-44-01 | Seo description and consent kept; no disclaimer edit | smoke (shell greps) | after-text counts + kept `Our SI Solutions Architect host…` grep (superseded by the soften) + negated greps + diff stat | ✅ | ✅ green (after-texts re-run; the kept-seo assertion is superseded — see Warning W-2) |
| 44-01-T3 | 01 | 1 | WORD-01 | T-44-02 | No new host phrase in the hint | smoke (shell greps) | `Hosted by {AGENT}. She joins…` count + negated `our SI (Super Intelligence) host` | ✅ | ✅ green |
| 44-01-T4 | 01 | 1 | WORD-01 | T-44-02 | Label key `host` kept so booth lookup works | smoke (shell greps) | `Embedded video room` count + old label negated | ✅ | ✅ green |
| 44-01-T5 | 01 | 1 | WORD-01 | T-44-02 | Other spec strings byte-identical | smoke (shell grep) | `"1 SI host"` negated + diff stat | ✅ | ✅ green |
| 44-01-T6 | 01 | 1 | WORD-01 | T-44-02 | Rest of `st(...)` call unchanged | smoke (shell greps) | `Meet ${AGENT}` count + `Your SI host` negated | ✅ | ✅ green |
| 44-01-T7 | 01 | 1 | WORD-01 | T-44-02 | Step label `3. SI video meeting` and role kept | smoke (shell greps) | new desc + step-label counts + old desc negated | ✅ | ✅ green |
| 44-02-T1 | 02 | 1 | WORD-01 | — | N/A | smoke (shell greps) | confirmation host row + intro paragraph after-texts, `our SI host` negated | ✅ | ✅ green |
| 44-02-T2 | 02 | 1 | WORD-01 | — | N/A | smoke (shell greps) | invitation call sentence + host row after-texts, negated grep | ✅ | ✅ green |
| 44-02-T3 | 02 | 1 | WORD-01 | — | N/A | smoke (shell greps) | `{AGENT} joins the video room on her own…` count, negated grep | ✅ | ✅ green |
| 44-02-T4 | 02 | 1 | WORD-01 | — | Consent gate (route lines 40–43) untouched | smoke (shell greps) | `Hosted by ${AGENT} in the embedded video room…` count + `our SI video host` negated + diff scope | ✅ | ✅ green |
| 44-02-T5 | 02 | 1 | WORD-01 | — | N/A | smoke (shell greps) | `I'm Ming. What are you hoping to build?` count, SI-host fixture negated | ✅ | ✅ green |
| 44-03-T1 | 03 | 1 | WORD-01 | — | Guide disclosure `:19` and frontmatter stay (frontmatter later softened by owner) | smoke (shell greps) | guide after-text count + frontmatter kept-text + diff one hunk, before-text negated | ✅ | ✅ green |
| 44-03-T2 | 03 | 1 | WORD-01 | — | N/A | smoke (shell greps) | both blog after-text counts + both before-fragment negations | ✅ | ✅ green |
| 44-03-T3 | 03 | 1 | WORD-01 | — | N/A | smoke (shell greps) | `Tavus PAL` after-text count + `SI host` before-text negated | ✅ | ✅ green |
| 44-04-T1 | 04 | 1 | WORD-02 | — | Voice greeting byte-identical | smoke (shell greps) | greeting + role-line after-text counts + SI negated greps | ✅ | ✅ green |
| 44-04-T2 | 04 | 1 | WORD-02 | — | Nothing re-pinned in its place | smoke (shell greps) | both deleted assertion texts negated + 2-deletion diff stat | ✅ | ✅ green |
| 44-04-T3 | 04 | 1 | WORD-02 | T-44-01 | Disclosure, hard rule, guardrail, hotwords byte-identical | smoke (shell greps) | identity after-text count + trailing person-answer present + diff one hunk at line 172 (now `:191`) | ✅ | ✅ green |
| 44-04-T4 | 04 | 1 | WORD-02 | — | N/A | unit (budget gate) + smoke | `lib/tavus-pal-script.test.ts` budget gate + offline dry runs re-run above (4,942 / 4,935 tokens) | ✅ | ✅ green |
| 44-05-T1 | 05 | 1 | WORD-02 | — | If-asked answers and brief H1 byte-identical | smoke (shell greps) | identity after-text count + both negations + diff confined | ✅ | ✅ green |
| 44-05-T2 | 05 | 1 | WORD-02 | — | N/A | smoke (shell greps) | both FAQ after-text counts + both negations | ✅ | ✅ green |
| 44-05-T3 | 05 | 1 | WORD-02 | — | N/A | smoke (shell greps) | after-text count 1 in each of the five mock files + negated grep | ✅ | ✅ green |
| 44-05-T4 | 05 | 1 | WORD-02 | — | N/A | smoke (shell greps) | invite after-text count + negated grep | ✅ | ✅ green |
| 44-05-T5 | 05 | 1 | WORD-02 | — | N/A | smoke (shell greps) | KB README after-text count + negated grep | ✅ | ✅ green |
| 44-06-D1 | 06 | 2 | WORD-03 | — | No `TAVUS_FORCE`, no new PAL, ids asserted before writes | operator (live) | `node scripts/tavus-pal.mjs --check` / `--check --outbound` (exit 0, 0 drift) | n/a (live) | ✅ green (recorded 2026-11-18/19; not re-run here) |
| 44-06-D2 | 06 | 2 | WORD-03 | — | Recrawl reads production `/ming/kb` after deploy | operator (live) | `GET /v2/documents?tags=swc-ming` ready count (48 ready) | n/a (live) | ✅ green (recorded 2026-11-18/19; not re-run here) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

The orchestrator-only gate block of the plans (`npm test`, `npm run lint`, `npm run build`, `npm run preflight`) is not an executor task and is not mapped here as an automated command: its result is recorded in the `aimee-44-0*-SUMMARY.md` files and `aimee-44-VERIFICATION.md`, and this validation deliberately did not run the full suites (wave gates own them).

## Wave 0 Requirements

No Wave 0 test was added. Existing infrastructure (vitest node project, Playwright e2e) cannot exercise the behavioural cores of WORD-01 or WORD-02: there is no DOM/render test environment in which the `/book` page, the email templates or the calendar description are rendered and asserted, and no local test that calls Ming's greeting or the PAL prompt builder and asserts the spoken wording. The gap tests that would close this need a new render-level copy harness (see Gaps); none exists today. The one piece of real automated coverage — the prompt-token budget gate in `lib/tavus-pal-script.test.ts` — already existed and is re-run green.

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Live-call greeting grade: the Tavus spoken disclosure plays first (she says she is an SI host and not a person), then the greeting opens "I'm Ming" with no title and says what she is again only if asked, without sounding evasive; the call is transcribed | WORD-02 (and CALL-02) | Spoken behaviour on a live Tavus call cannot be verified by static reads, a build, a test or a dry run; this validation called no provider | On a live intro call (phase 40 session, per `docs/OWNER-ACTIONS-v2.2.md` section 3 item 4), listen to the opening: disclosure first, then "I'm Ming", transcription heads-up, and an if-asked answer that is plain, not evasive |
| WORD-03 live state (PAL prompt and `swc-ming` documents on live calls) | WORD-03 | Provider reads/writes on live PALs; no local command proves live state | Already closed on live state by the 2026-11-18/19 operator record (both `--check` 0 drift, 48 documents ready) and recorded VERIFIED in the 35dd8bc section of `aimee-44-VERIFICATION.md`. Re-run only after a future PAL or corpus change: `node scripts/tavus-pal.mjs --check` and `--check --outbound` (exit 0) and the `swc-ming` ready count |

D-14 (share previews/metadata keep decision) and the guide line-21 wording confirmation were closed by owner decision on 2026-11-19 (owner chose "soften"; see the owner-decisions note in `aimee-44-VERIFICATION.md`) and are implemented on the current tree (softened strings re-run green above) — they are not open manual items.

## Gaps

1. **WORD-01 — no automated test pins the Ming-only visitor copy (BLOCKER for `nyquist_compliant`).** Nothing in the repo fails if a `our SI host`, `an SI video host` or `an SI Solutions Architect host` phrase is reintroduced into the booking page, the rig labels, `lib/content.ts`, the emails, the calendar description, the guide, the blog or the README: the static guards are plan-time shell commands, not a runnable test suite, and the targeted Vitest run does not pin the changed strings. A regression would pass `npm test`, lint and build. Closing this needs a render-level copy harness (a Playwright or node render spec that mounts `/book`, renders the three email templates and the `.ics` description, and asserts the absence of the host phrases alongside the consent line) — explicitly deferred by D-06 ("any test of this copy or prompt wording would be a source-text pin"). Recorded as an open gap, not waived: the requirement's behaviour is verified on the current tree by the re-run guards, but it has no permanent automated net.
2. **WORD-02 — no automated test pins the spoken wording.** The greeting, the per-call role line, the PAL identity paragraph and the KB greeting examples are verified only by the static greps re-run above; the two wording pins were deleted per D-06, so nothing fails if `You are the SI Solutions Architect for this call.` or an SI-titled greeting returns. The prompt budget is the exception: `lib/tavus-pal-script.test.ts` gates it for real and is re-run green (Gap 2 is the wording, not the budget). The live greeting grade is covered only by the manual item above.
3. **WORD-03 — live state has no local automated command.** The `--check` commands and the `swc-ming` ready count run against the live Tavus provider with operator-scoped secrets; this validation (deliberately) made no provider call. The requirement is closed on live state by the 2026-11-18/19 record, but no repo command reproduces that proof.
4. **Gate evidence is recorded, not re-run.** `npm test`, `npm run lint`, `npm run build` and `npm run preflight` results are taken from the SUMMARIES (3 files, 143/143 targeted tests at the code-leg stage) and the VERIFICATION refresh (whole-tree preflight green at `a0104f6`; targeted 5 files green at `35dd8bc`). This validation re-ran only the targeted 5-file Vitest set (201/201 green) and the offline budget dry runs, and does not re-assert full-gate passage. `verification.status` on the phase dir is `stale` (4 covered files moved after the last verification), so VERIFICATION's verdict is carried, not re-confirmed.

`nyquist_compliant` is false because the behavioural cores of WORD-01 and WORD-02 (wording) have no automated coverage. WORD-02's token budget is covered by a real automated gate; WORD-03 is an operator requirement with no local proof command.

## Warnings

- **W-1 (WORD-01/WORD-02, guard fragility):** the residual-phrase and after-text guards are grep-based and would miss an obfuscated or template-mediated restatement (for example a host phrase assembled at runtime or behind a constant). They are adequate for a copy-removal phase; they are not a general regression net (see Gaps 1–2).
- **W-2 (WORD-01, superseded assertion):** the plan 01 T2 verify command greps for the kept `Our SI Solutions Architect host takes the brief` text, which the 2026-11-19 D-14 soften replaced with "${AGENT}, our Solutions Architect, takes the brief" (`lib/content.ts:1259`). The assertion as written in the plan no longer matches the tree; the softened string is the intended current state per the owner decision. Wave re-verification should update or drop that grep, not treat it as a failure.
- **W-3 (VERIFICATION digest):** `aimee-44-VERIFICATION.md` carries `covered_digest` from main `35dd8bc` and `verification.status` currently returns `stale` (4 covered files moved). This validation re-ran the guards and targeted tests on the current HEAD (`220ce92`) instead of relying on that digest; the stale status still needs a `/gsd-execute-phase` refresh before the milestone gate treats the phase as verified at HEAD.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify blocks or recorded guard evidence
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding; the missing render-level copy harness is recorded as a Gap, not a Wave 0 item)
- [x] No watch-mode flags anywhere in the mapped commands
- [x] `nyquist_compliant: false` set in frontmatter, honestly: the WORD-02 token budget is covered; the WORD-01 and WORD-02 wording cores are not
- [x] No product code changed; no test file added or modified by this validation

**Approval:** not approved as Nyquist-compliant. WORD-01 and WORD-02 wording verified green on the current tree by re-run guards plus targeted tests (201/201) and the budget gate; they remain gaps pending a render-level copy harness (Gap 1) and a spoken-wording pin (Gap 2). WORD-03 is closed on live state by the operator record (Gap 3).

## Validation Audit 2026-11-26

| Metric | Count |
|--------|-------|
| Gaps found | 4 (WORD-01 no automated pin; WORD-02 wording unpinned; WORD-03 no local proof; full-gate evidence recorded, not re-run) |
| Resolved (automated) | 1 (WORD-02 prompt budget: gate in `lib/tavus-pal-script.test.ts` re-run green — 4,942 / 4,935 tokens; plus all plan guards re-run green on HEAD `220ce92` and 5 targeted Vitest files 201/201) |
| Escalated | 1 (Gap 1: render-level copy harness — BLOCKER for `nyquist_compliant`) |
| Skipped | 0 |
