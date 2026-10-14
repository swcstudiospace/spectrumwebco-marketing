---
phase: 44-just-ming-drop-the-repeated-si-host-phrasing
verified: 2026-10-14T00:00:00Z
status: human_needed
score: 8/8 code truths verified (WORD-03 pending as the authorised operator step)
covered_digest: "v3:sha256:ee314b6c9e7bdced22eb2676e5512a4bda929a7cecc15937f488902d8f4f8def"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person (the transcription notice is in the on-screen disclosure and in her greeting); the greeting then opens 'I'm Ming' with no title, gives the transcription heads-up, and she says what she is again only if asked (without sounding evasive when asked)"
    why_human: "Ming's actual spoken behaviour on a live call cannot be verified by any agent; only the owner grading the phase 40 live session can hear whether the disclosure-before-greeting order lands and whether the per-call 'introduce yourself as just Ming' instruction sounds natural"
  - test: "Decide on the surfaces kept and flagged under D-14: the `/book` meta description (`lib/content.ts:1114`, still 'Our SI Solutions Architect host takes the brief') and the guide's frontmatter (`content/guides/ai-hosted-intro-call.md:2-3,7`, still 'SI-hosted'/'SI host')"
    expected: "Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit"
    why_human: "Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it"
---

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-10-14
**Status:** human_needed (all 8 code truths verified against the working tree with read-only commands; the 2 remaining items need a human — the live-call grading owned by the phase 40 session and the D-14 kept-surfaces decision owned by the owner)
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Visitor-facing site/UI copy no longer restates the host claim | ✓ VERIFIED | `git diff HEAD` shows exactly the D-04 Group A after-text, nothing more: `components/booking/BookingFlow.tsx:320` now `Hosted by {AGENT}. She joins …`; `app/book/page.tsx:15` now `` `${AGENT} · Embedded video room` `` with key `host` kept and a new `import { AGENT } from "@/convex/lib/site"`; `lib/rigs/meta.ts:26` booth chip now `AGENT`; `lib/rigs/states/booth.ts:41` now `` st(`Meet ${AGENT}`, …) `` with the rest of the call unchanged; `lib/ming-plan-flows.ts:13` desc now `` `${AGENT} meets the visitor …` `` with step `3. SI video meeting` and role `Tavus` kept; `lib/content.ts` all 7 spots (FAQ ~200/220, home booking body ~1099, `booking.intro` ~1117, `host.title`/`host.body` ~1120-1121, steps ~1139) match the after-text verbatim, including the template-literal `` `${AGENT} on the call. A human follow-up.` `` title |
| 2 | Emails, calendar description and fixture no longer restate it | ✓ VERIFIED | `emails/MeetingConfirmed.tsx:54` Host row now `AGENT`, `:60` paragraph now `hosted by {AGENT} in the embedded video room`; `emails/MeetingInvite.tsx:32,39` lede and Host row trimmed to `{AGENT}`/`AGENT`; `emails/MeetingNotification.tsx:58` now `{AGENT} joins the video room …`; `app/api/meetings/route.ts:128` description now `Hosted by ${AGENT} in the embedded video room on this site.`; `scripts/render-emails.tsx:83` fixture now `I'm Ming. What are you hoping to build?` |
| 3 | What Ming says: greeting opens "I'm Ming", per-call context says just-Ming, PAL identity paragraph trimmed, budgets hold | ✓ VERIFIED | `convex/lib/tavus.ts:105` greeting now `` `Hi …, I'm ${AGENT}. I started at …` `` (read lines 102-109); `:87` role line now `You are the Solutions Architect for this call. Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked. …` (read lines 79-101); `scripts/tavus-pal.mjs:172` identity paragraph now `the Solutions Architect who hosts intro calls` + `in the embedded video room on this site` with the trailing `If asked whether you are a person, say you are ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person, and that ${founderFirst} follows up.` confirmed present verbatim; voice greeting (`tavus.ts:205`) still `this is ${AGENT}` (D-05, unchanged). Own offline dry runs (allowed command): meet `System prompt: 19904 characters, about 4976 tokens`, outbound `19875 characters, about 4969 tokens` — both strictly under 5,000 |
| 4 | Knowledge base says Ming; the 'if asked' answers and the 00 H1 are untouched | ✓ VERIFIED | `docs/ming/00-ming-brief.md:5` now `is the Solutions Architect who hosts intro calls` with the `Ming is an SI video host built on Tavus.` sentence deleted and the `She meets the visitor in an embedded Tavus room …` sentence kept; `06:45,77`, `13-17:13` (all five `Ming: Hi, I'm Ming. I'm here on behalf of …`), `26:17` (`names the topic, Ming, …`), `README:5` (`Solutions Architect on Tavus`) all match after-text. Untouched: H1 `# Ming Chen: SI Solutions Architect for Spectrum Web Co intro calls` (read `00:1`) and the if-asked answers `00:9,64`, `05:48`, `08:13`, `18:152` — `git diff HEAD` on `05`, `08`, `18` is empty |
| 5 | Every disclaimer is unchanged word for word; the room name tag is unchanged | ✓ VERIFIED | `git diff HEAD` is byte-empty for `components/draft/MingRoom.tsx` (pre-join notice `:1777`, name tag `:1482,1487,1616`), `components/draft/CallVisuals.tsx` (`:93`), `lib/legal.ts` (all of it), `app/llms.txt/route.ts` (`:51`), `components/account/MemberStudio.tsx`, `app/api/meetings/notify/route.ts`, `lib/call-visuals.test.ts`, `docs/ming/01,03,27`. PAL side: `disclosure_type: "always"` (`tavus-pal.mjs:341`), `verbal_disclosure` (`:342`), `visual_disclosure` (`:343`), STT hotwords (`:295`), hard rule (`:221`), guardrail `honest_ai_disclosure` (`:498`) all confirmed present with original wording via read/grep |
| 6 | Tests: only the two wording-pinning assertions deleted, nothing re-pinned, no new wording test | ✓ VERIFIED | `git diff HEAD -- convex/meetings.test.ts` deletes exactly the 2 `expect(…).toContain("…SI Solutions Architect…")` lines (`:205,211`); `grep -n "SI Solutions Architect" convex/meetings.test.ts` returns rc=1 (none left); added-`expect` count in the diff is 0; the diff adds no test file anywhere |
| 7 | No new dependency and no provider call or secret added | ✓ VERIFIED | `git diff HEAD -- package.json package-lock.json` is empty. Added-line scan for `api[_-]?key|secret|password|token|sk-|Bearer` finds one hit only: the word "credentials" inside added KB prose (`06`, advising Ming never to ask for credentials) — no value, no call. No Tavus/Convex/Resend invocation was made by this verifier; plan 06 has not run |
| 8 | Residual-phrase guard hits only kept files | ✓ VERIFIED | `git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- . ':!.planning'` returns hits solely in: `lib/legal.ts` (disclaimers), `MingRoom.tsx:1777` (pre-join notice), `tavus-pal.mjs:295,342,343` (hotwords + both disclosures), `05:48` + `18:152` (if-asked answers), guide frontmatter `:2,3,7` + `:19` (kept/flagged per D-14), `lib/content.ts:1114` (flagged `booking.seo.description` per D-14). Zero hits in any edited visitor surface, email, greeting, prompt paragraph or KB greeting |

**Score:** 8/8 code truths verified (0 present, behavior-unverified)

### WORD-03 (operator step — pending, not a failure)

Plan `aimee-44-06-PLAN.md` (re-provision both Tavus PALs in place and recrawl the `swc-ming` documents) has NOT run, by design: per CONTEXT D-09 and the assignment, it is an owner-authorised operator step that runs only after this code is merged and deployed (the recrawl reads documents from the production `/ming/kb`). No `--check` drift was triggered by this verifier (running `--check` is read-only but irrelevant pre-merge; no provider was contacted). Until WORD-03 runs, the live PALs still serve the old prompt — expected, recorded in D-08 alongside the stale-until-re-verified phase 38 note — and the phase 40 live session must happen after WORD-03 so the owner grades the final wording.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| Group A files (`lib/content.ts`, `BookingFlow.tsx`, `app/book/page.tsx`, `lib/rigs/meta.ts`, `lib/rigs/states/booth.ts`, `lib/ming-plan-flows.ts`) | D-04 after-text | ✓ VERIFIED | Truth 1; diff stat matches (content 7 hunks, others 1 hunk each) |
| Group B files (3 emails, `app/api/meetings/route.ts`, `scripts/render-emails.tsx`) | D-04 after-text | ✓ VERIFIED | Truth 2 |
| Group C files (guide body `:13`, blog `:28,176`, `README:134`) | D-04 after-text | ✓ VERIFIED | Diff hunks exact; guide slug/filename and `:19` untouched; blog "SI and Web3" product copy untouched |
| `convex/lib/tavus.ts` greeting + `callContext` | "I'm Ming" + just-Ming role line | ✓ VERIFIED | Truth 3; voice path inherits via shared `callContext` (D-05) |
| `scripts/tavus-pal.mjs:172` identity paragraph | Descriptors removed, trailer kept | ✓ VERIFIED | Truth 3; only line 172 changed in the file (diff `--stat`: 1 insertion, 1 deletion) |
| `convex/meetings.test.ts` | 2 deletions, 0 additions | ✓ VERIFIED | Truth 6 |
| Group E files (`00`, `06`, `13-17`, `26`, `README`) | D-04 after-text | ✓ VERIFIED | Truth 4; one hunk each (06 two hunks) |
| D-02/D-03 kept files | byte-identical | ✓ VERIFIED | Truth 5 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/book/page.tsx` label key `host` | `lib/rigs/states/booth.ts` label `"host"` | shared `labels: ["host"]` reference | WIRED | Key kept verbatim (`grep 'key: "host"'` hits `:15`); only the display text changed, so the rig-state lookup cannot break |
| `AGENT` imports | `@/convex/lib/site` (`AGENT` = `"Ming"`) | 4 new imports (`app/book/page.tsx`, `lib/ming-plan-flows.ts`, `lib/rigs/meta.ts`, `lib/rigs/states/booth.ts`) | WIRED | Imports added in the same diff that uses them; pattern matches the existing convention (emails/`lib/content.ts` import relatively, app/components via `@/`) |
| `callContext` role line | both channels | shared `callContext` used by meet + voice room | WIRED | D-05: single edit covers both; voice greeting untouched |
| `mailMeeting` consent gate | all visitor mail/calendar | `app/api/meetings/route.ts:40-43` refuses booking without consent | WIRED | Unchanged code path (D-02 [live] note); every recipient of the trimmed emails/description already accepted the unchanged consent line |
| Edited KB docs | live calls | WORD-03 recrawl (pending) | NOT YET | Expected: reaches production only after the operator step above |

### Data-Flow Trace (Level 4)

Not applicable beyond the consent-gate link above: this phase edits static copy strings, not data flows. No value rendered from these strings passes through a fetch, store or transform — each is a literal/template consumed directly at its render site, and the diff changes only the literal text (plus 4 same-module `AGENT` imports of an existing constant).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Meet PAL prompt renders under budget | `env -u TAVUS_API_KEY … node scripts/tavus-pal.mjs --dry-run --skip-documents` | `19904 characters, about 4976 tokens (under 5,000)` | ✓ PASS |
| Voice PAL prompt renders under budget | same + `--outbound` | `19875 characters, about 4969 tokens (under 5,000)` | ✓ PASS |
| Residual guard hits only kept files | `git grep …` (pattern above) | 17 hits, all in D-02/D-03/D-14 files | ✓ PASS |
| Live spoken order/disclosure | — | Cannot be exercised without a live Tavus call | ? SKIP → human verification item 1 |

Per the assignment, `npm test` / `lint` / `build` / `preflight` were NOT re-run by this verifier; the orchestrator-reported evidence is that all four pass on the working tree (82 files / 1,323 tests — consistent with D-06's no-new-test rule — and both dry-run budgets under 5,000, which this verifier independently confirmed for the token counts).

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes declared for this phase. The applicable checks (residual guard, build scan, dry-run budgets, rendered emails, real-browser `/book` view) are orchestrator-reported and assessed under Spot-Checks and Truths 3/8 above; the two verifier-runnable ones (dry runs, residual grep) were independently re-run with matching results.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| WORD-01 | plans 01-03, 05 | Visitor copy says "Ming"; disclaimers word for word; kept metadata flagged | ✓ SATISFIED | Truths 1, 2, 5, 8; D-14 keeps (`content.ts:1114`, guide `:2,3,7`) confirmed present and carried as human verification item 2 |
| WORD-02 | plans 04-05 | Greeting/context/prompt/KB say Ming; person-answer untouched; budgets + gates | ✓ SATISFIED | Truths 3, 4, 6, 7; budgets independently confirmed; gates orchestrator-reported green |
| WORD-03 | plan 06 (operator) | Re-provision both PALs + recrawl after merge/deploy; `--check` 0, docs ready | ⏳ PENDING (operator step, runs after merge and deploy) | Plan exists, authorised (D-09), not yet run — by design, not a gap |

### Review and Security Gates

- **Code review** (`aimee-44-REVIEW.md`): status **clean**, 0 findings (0 critical, 0 warning) across the changed files. Cited as the review gate.
- **Security audit** (`aimee-44-SECURITY.md`): verdict **SECURED**, 11 of 11 threats closed. No new secret, provider call or attack surface (consistent with truth 7). Cited as the security gate.

### Anti-Patterns Found

None introduced by this phase. The scan of changed files flags only pre-existing lines outside this diff's hunks: the `Social Narratives (coming soon)` product label (blog `:20,37,123`, `tavus.ts:43`, `tavus-pal.mjs:206`), the Supabase-magic-link `placeholders` sentinel harness in `scripts/render-emails.tsx:317-419` (throws on unreplaced sentinels — a guard, not a stub), lookup `return null`s (`tavus.ts:199`, `tavus-pal.mjs:994,1007,1070`), and the email-input `placeholder:` form attribute (`lib/content.ts:1198`). No `TODO`/`FIXME`/`XXX`/`HACK` on any added line.

### Human Verification Required

### 1. Live-call wording grade (phase 40 session)

**Test:** On a live intro call, listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting
**Expected:** The spoken disclosure says she is an SI host and not a person, and the on-screen disclosure and her greeting say the call is transcribed; the greeting then opens "I'm Ming" with no title, gives the transcription heads-up, and she says what she is again only if asked (without sounding evasive when asked)
**Why human:** Ming's actual spoken behaviour on a live call cannot be verified by any agent; only the owner grading the phase 40 live session (after WORD-03, so the new prompt is live) can hear whether the disclosure-before-greeting order lands and whether the just-Ming instruction sounds natural

### 2. D-14 kept-surfaces decision

**Test:** Decide on the surfaces kept and flagged under D-14: the `/book` meta description (`lib/content.ts:1114`, still "Our SI Solutions Architect host takes the brief") and the guide's frontmatter (`content/guides/ai-hosted-intro-call.md:2-3,7`, still "SI-hosted"/"SI host")
**Expected:** Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit
**Why human:** Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it

### Gaps Summary

No code gaps. All 8 code truths verified against the working tree with file:line evidence; disclaimers byte-identical; budgets independently confirmed; no dependency, secret or provider-call drift. WORD-03 is pending as the authorised post-merge operator step, not a failure. The status reads `human_needed` solely for the two items above, both of which by design only a human (the owner) can close.

---
_Verified: 2026-10-14_
_Verifier: Claude (gsd-verifier)_
