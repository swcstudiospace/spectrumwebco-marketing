---
phase: 44-just-ming-drop-the-repeated-si-host-phrasing
verified: 2026-11-01T01:25:25Z
status: human_needed
score: "8/8 code truths verified on HEAD 3cfd21a (static, log and read-only build-output scan); WORD-03 operator re-provision and recrawl OPEN (not re-run, recorded evidence superseded); live-call greeting grade and D-14 keep decision OPEN for the owner"
covered_files:
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-02-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-02-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-03-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-03-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-SUMMARY.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-PLAN.md
  - .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-SUMMARY.md
  - README.md
  - app/api/meetings/route.ts
  - app/book/page.tsx
  - components/booking/BookingFlow.tsx
  - components/draft/MingRoom.tsx
  - content/blog/introducing-spectrum-web-co.md
  - content/guides/ai-hosted-intro-call.md
  - convex/lib/tavus.ts
  - convex/meetings.test.ts
  - docs/ming/00-ming-brief.md
  - docs/ming/01-what-we-build.md
  - docs/ming/02-solution-architecture-playbook.md
  - docs/ming/03-reference-architectures.md
  - docs/ming/04-discovery-questions.md
  - docs/ming/05-engagement-model-and-boundaries.md
  - docs/ming/06-faq-and-objections.md
  - docs/ming/13-mock-meeting-video-intake.md
  - docs/ming/14-mock-meeting-convex-and-supabase.md
  - docs/ming/15-mock-meeting-rag-assistant.md
  - docs/ming/16-mock-meeting-consented-voice.md
  - docs/ming/17-mock-meeting-member-dashboard.md
  - docs/ming/18-how-to-probe-by-customer-type.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/29-products-services-tools.md
  - docs/ming/README.md
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - emails/MeetingNotification.tsx
  - lib/content.ts
  - lib/legal.ts
  - lib/ming-plan-flows.ts
  - lib/rigs/meta.ts
  - lib/rigs/states/booth.ts
  - lib/tools.test.ts
  - scripts/render-emails.tsx
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:81435a7cb6a1168f6c9d73328711ac9b782d6f551f54c03c935a0b82a8ceecee"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "8/8 code truths verified on HEAD 7b06010; WORD-03 recorded; live-call greeting grade and D-14 keep decision open for the owner"
  previous_digest: "v3:sha256:5f053ce4a6a120a023053f337c74029281d02203455c33cdc78a68a3589625c3"
  stale_reason: "covered files changed after the 7b06010 verification. Since then: README.md, content/blog/introducing-spectrum-web-co.md, docs/ming/01, 02, 03 and 29, and lib/content.ts changed in commits 5b1d1a5, fe2a962, 6d5fd98, 7cf99ec, 3c3ffd4 and 366ffeb. None of these adds a restated host phrase; the only host-pattern hit in lib/content.ts is the D-14 /book meta description at line 1259, which was already recorded"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and the greeting say the call is transcribed; the greeting introduces her as 'I'm Ming' with no title, and she says what she is again only if asked, without sounding evasive"
    why_human: "Spoken behaviour on a live Tavus call cannot be verified by static reads, a build scan or a dry run; this verifier called no provider"
  - test: "Decide the D-14 kept-and-flagged surfaces: the /book meta description (lib/content.ts:1259, 'Our SI Solutions Architect host takes the brief'), the guide frontmatter (content/guides/ai-hosted-intro-call.md:2, 3 and 7) and the guide body disclosure sentence (content/guides/ai-hosted-intro-call.md:19)"
    expected: "Owner confirms keep (share previews and metadata reach people with no disclaimer in view, and the body sentence is a disclosure) or asks for a follow-up edit"
    why_human: "Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it"
  - test: "Operator WORD-03: re-provision the meet and voice PALs in place, recrawl the changed swc-ming documents, then run both node scripts/tavus-pal.mjs --check commands and confirm every swc-ming document is ready"
    expected: "Both --check commands exit 0 with zero drift, and the tagged document set reports not_ready 0. The recorded 2026-10-14 result (aimee-44-06-SUMMARY.md) is not current, see Evidence limits"
    why_human: "Provider write and read operations on live PALs and the Tavus knowledge base, owner-authorised 2026-10-14 under the phase 38 scope; not run by this verifier"
---

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-11-01T01:25:25Z
**Status:** human_needed
**Re-verification:** Yes. The prior report (HEAD 7b06010) is stale: the recomputed `covered_digest` differs. Code checked at HEAD 3cfd21a. The commits since 7b06010 that touch covered files are listed in `re_verification.stale_reason`. This verifier did not edit product code, copy, config or planning files other than this record.

**Evidence basis.**
- "Static" means a `git grep`, `git diff`, `git show` or `grep` read of the current tree at HEAD 3cfd21a, compared with the pre-phase baseline `5bdc8fb^`.
- "Log" means `/tmp/swc-orch/preflight-3c3ffd4.log`: `ok dry-run meet: about 4957 tokens`, `ok dry-run voice: about 4950 tokens`, `ok dry-run phone: about 1762 tokens`, `ok lint` (one pre-existing warning in `lib/meetings-plan-sms.test.ts`, 0 errors), `ok typecheck:convex`, `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`, `ok build`, `gated commit 3c3ffd4`.
- "Build scan" means a read-only `grep` of the existing `.next/` output. That output was written by the preflight build that the log records (the directory is dated 2026-11-01 01:20, matching the log start at 01:19:14). Nothing was rebuilt.
- "Recorded" means `aimee-44-06-SUMMARY.md`.
- Not run in this refresh: vitest, playwright, build, tsc, eslint, install, preflight, dry-run, `scripts/tavus-pal.mjs --check`, and any Tavus, Convex, Resend, Twilio or Google call.
- The covered digest was regenerated with `gsd_run query verification.fingerprint` (see the frontmatter).

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Visitor-facing copy says "Ming" (SC1) | ✓ VERIFIED (static) | Residual guard `git grep -n -i -E "SI host\|SI video host\|SI Solutions Architect host\|SI-hosted\|SI Solutions Architect powered\|SI \(Super Intelligence\) host" -- . ':!.planning'` (ERE alternation) returns hits only in kept surfaces: `components/draft/MingRoom.tsx:1853` (pre-join notice, D-02); `content/guides/ai-hosted-intro-call.md:2,3,7` (D-14 frontmatter, flagged) and `:19` (disclosure paragraph, D-02); `lib/content.ts:1259` (D-14 `/book` meta description, flagged); `lib/legal.ts:72,90,109,233,235,266` (terms and privacy, D-02); `scripts/tavus-pal.mjs:222,296,343,344,499` (answer-if-asked, hotwords and disclosure fields, D-02). Changed surfaces are clean: `app/book/page.tsx:15` ("Embedded video room"); `components/booking/BookingFlow.tsx:338` ("Hosted by {AGENT}. She joins…"); `app/api/meetings/route.ts:137` ("Hosted by ${AGENT} in the embedded video room"); `emails/MeetingInvite.tsx:15-26` (Ming only); `lib/content.ts` home, intro-call and KanbanOS copy (the phrase "our SI Solutions Architect host" is gone). Information, not gaps: `components/account/MemberStudio.tsx:19` (product blurb, D-03); `docs/ming/00-ming-brief.md:1` (H1 title, D-03); `docs/ming/27-call-visuals.md:7` (name-tag documentation, D-03); `lib/ming-plan-flows.ts:13` ("3. SI video meeting", D-03). |
| 2 | Every disclaimer is unchanged word for word (SC2) | ✓ VERIFIED (static) | `lib/content.ts` `consent:` line (`:1296`) is identical to `5bdc8fb^`. `components/draft/MingRoom.tsx:1853` pre-join notice is identical to `5bdc8fb^`. `scripts/tavus-pal.mjs:342` (`disclosure_type: "always"`), `:343` (`verbal_disclosure`) and `:344` (`visual_disclosure`) match `5bdc8fb^`. Name tags `components/draft/MingRoom.tsx:1553,1558,1692` and `components/draft/CallVisuals.tsx:93` read "{AGENT} · SI Solutions Architect" (D-11). The SI lines of `lib/legal.ts` (`:72,90,109,233,235,266`) are unchanged. `lib/llms.ts:34` keeps "hosted by an SI video agent (powered by Tavus)". Her if-asked answers are unchanged: `scripts/tavus-pal.mjs:221` (`5bdc8fb^` numbering) and the `honest_ai_disclosure` guardrail at `:498-499`. Information, not a phase-44 defect: `lib/legal.ts` has non-SI privacy and terms lines changed by later phases (the overseas-providers sentence now lists Cloudflare and Reown; Business Suite and the updated date). Phase 44 did not make these edits. The owner may wish to confirm them against SC2's "terms and privacy pages" wording. |
| 3 | What Ming says (SC3) | ✓ VERIFIED (static + log) | Greeting: `convex/lib/tavus.ts:109` reads "Hi {firstName}, great to meet you. I'm {AGENT}." The name is introduced with no title. The unchanged "Hi {firstName}, great to meet you." salutation comes first. Role line: `convex/lib/tavus.ts:91` reads "Introduce yourself as just {AGENT}: the opening disclosure has already said what you are, so say it again only if asked." Identity paragraph: `scripts/tavus-pal.mjs:173` reads "the Solutions Architect who hosts intro calls" (no SI host title). KB greeting examples: `docs/ming/13`, `14`, `15`, `16`, `17`, `32`, `33`, `34`, `35`, `36` line 13 read "Ming: Hi, I'm Ming." Invite description: `app/api/meetings/route.ts:137` (Ming). The "are you a person" instructions are unchanged (see truth 2). Token budget, from log lines 2-4 at 3c3ffd4: meet 4957, voice 4950, both under 5,000 (the earlier 4984 and 4977 figures came from the 7b06010 log). |
| 4 | Tests, lint, build and preflight pass; the two wording assertions are deleted, not re-pinned; build scan clean (SC4) | ✓ VERIFIED (log + static + build-output scan) | Log: lint 0 errors, typecheck:convex ok, 196 test files and 4032 tests passed, build ok, at 3c3ffd4. The phase commit `5bdc8fb` deletes exactly the two pins (`convex/meetings.test.ts`: "You are the SI Solutions Architect for this call." and `custom_greeting` containing "SI Solutions Architect"); none is re-pinned. Current `convex/meetings.test.ts` has no Solutions Architect or host pins. Later commit `46c2519` (phase 34) removed further greeting pins, which is outside this phase and adds no wording pin. Build-output scan of `.next/`: host phrasing survives only in kept surfaces: `/book` meta description (D-14, `server/app/book.html`), terms and privacy (D-02, `server/app/terms.html`, `server/app/privacy.html`, `lib/legal` chunks), the pre-join notice (`static/chunks/1-1wxjjhwn4sw.js`) and the voice if-asked answer (`server/chunks/lib_1gdrmcmu40xsz._.js`, `lib/voice-agent.ts:54`). |
| 5 | No new dependency, provider call or secret was added by the phase | ✓ VERIFIED (static) | `git diff --quiet 5bdc8fb 5bdc8fb^ -- package.json package-lock.json` is clean for the phase commit. The phase commit edits copy and prompt text only (`scripts/tavus-pal.mjs` one identity paragraph; `convex/lib/tavus.ts` role and greeting lines; `convex/meetings.test.ts` two deletions; copy in `lib/content.ts`, `app/book/page.tsx`, `components/booking/BookingFlow.tsx`, `app/api/meetings/route.ts`, `emails/`, `docs/ming/` and `README.md`). |
| 6 | Residual guard hits only kept files, and no visitor surface reintroduces the host claim since the phase | ✓ VERIFIED (static) | Hit set enumerated under truth 1. `git diff 5bdc8fb^ HEAD -- . ':!.planning'` adds three lines that match a host pattern, and each is a kept surface. (a) `lib/content.ts:1259`: phase 44 rewrote the `/book` meta description (dropped "a 30-minute" and "founder") and kept "Our SI Solutions Architect host takes the brief" under D-14 (kept and flagged). (b) `scripts/tavus-pal.mjs:173`: the identity paragraph's if-asked answer sentence ("say you are ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person"), which D-02 keeps. (c) `lib/voice-agent.ts:54`: the voice-phone if-asked answer ("an SI host, not a person"), added after this phase by `41d3237` (2026-10-16, phone agent), outside the named surfaces and kept as a disclosure. No other added line matches. Later copy in `lib/content.ts` (commits 5b1d1a5, fe2a962, 6d5fd98, 7cf99ec) describes "SI coding agents" for Ultrathink, Agent Swarm and Omega Prime. Those are not Ming restatements and are outside the phase. |
| 7 | Ming's name in the room and on the call keeps its title (D-11 and SC2) | ✓ VERIFIED (static) | `components/draft/MingRoom.tsx:1553,1558,1692` and `components/draft/CallVisuals.tsx:93` keep "{AGENT} · SI Solutions Architect". `lib/call-visuals.test.ts:28` still pins it, unchanged. |
| 8 | Knowledge base and live-config files are internally consistent at HEAD (SC3 source side) | ✓ VERIFIED (static) | The KB greeting and FAQ rewrites from the phase are present at HEAD. `docs/ming/06-faq-and-objections.md` now reads "On the call itself, the conversation is transcribed…" with no host restatement. `docs/ming/00-ming-brief.md:9` and `:64`, `docs/ming/05-engagement-model-and-boundaries.md:48`, `docs/ming/08-speech-and-edge-cases.md:13` and `docs/ming/18-how-to-probe-by-customer-type.md:152` are the if-asked answers (D-02) and are kept. Whether live PALs and the Tavus knowledge base match these files is not established here; see WORD-03 below. |

**Score:** 8/8 code truths verified (0 present, behavior-unverified)

### Success criteria status

| SC | Criterion | Verdict |
| -- | --------- | ------- |
| 1 | Visitor-facing copy says Ming, metadata flagged | ✓ VERIFIED (truths 1, 6) |
| 2 | Disclaimers unchanged | ✓ VERIFIED (truths 2, 7); non-SI privacy lines changed by later phases noted, not a phase-44 change |
| 3 | What Ming says | ✓ VERIFIED (truth 3, token budget from log) |
| 4 | Tests, lint, build, preflight; assertions deleted; build scan | ✓ VERIFIED (truth 4), with the build-scan caveat under Evidence limits |
| 5 | Operator re-provision and recrawl; both `--check` exit 0; every `swc-ming` document ready | ⚠ OPEN (operator, owner-authorised; see WORD-03 below) |

### Deferred Items

Phase 34 is deferred and out of scope for this record. No deferred items are attributed to phase 44.

### Open owner and operator items (phase 44)

These stay OPEN. None is marked passed.

1. **Live-call greeting grade (owner).** The owner has to hear the spoken disclosure and greeting on a live Tavus call, in the phase 40 session. No provider call was made by this verifier.
2. **D-14 keep decision (owner).** The /book meta description (`lib/content.ts:1259`), the guide frontmatter (`content/guides/ai-hosted-intro-call.md:2,3,7`) and the guide disclosure sentence (`:19`) are kept and flagged. The owner decides whether they stay.
3. **WORD-03 re-provision and recrawl (operator).** Owner-authorised 2026-10-14 under the phase 38 scope. It has not been run, and the recorded result no longer describes HEAD (see below).

### WORD-03 — live state is not current

The 2026-10-14 record in `aimee-44-06-SUMMARY.md` (meet 0 drift, 102 ok, 1 unknown; voice 0 drift, 101 ok, 1 unknown; 38 `swc-ming` documents ready) describes the state at that time. Commits made after the recorded provisioning change the source that the live PALs and knowledge base were built from:

- `scripts/tavus-pal.mjs` changed in `914669a` (2026-10-27), `8a3a2be` (2026-10-28), `1cdf374` (2026-10-30) and `3dcb439` (2026-10-31). `convex/lib/tavus.ts` changed in `8a3a2be` and `1cdf374`.
- `docs/ming/` changed in `6eeb67e` (2026-10-15), `914669a`, `1cdf374`, `3dcb439`, `5b1d1a5`, `fe2a962`, `6d5fd98` and `7cf99ec` (2026-11-01). Files `01`, `02`, `03` and `29` changed after 7b06010.

So the live PALs and recrawled documents will carry drift. The recorded zero-drift result is not evidence about HEAD. The operator run (`node scripts/tavus-pal.mjs --check` and `--check --outbound`, plus a recrawl of changed documents) has to be repeated before SC5 can be marked passed.

## Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `convex/lib/tavus.ts` | Role line and greeting without SI title | ✓ VERIFIED | `:91`, `:109` |
| `scripts/tavus-pal.mjs` | Identity paragraph without SI host title; disclosures and hard rules unchanged | ✓ VERIFIED | `:173` identity; `:342-344` disclosure fields; `:221`, `:498-499` hard rule and guardrail |
| `convex/meetings.test.ts` | Two wording pins deleted, none re-pinned | ✓ VERIFIED | `5bdc8fb` deletes exactly two lines and adds none |
| `lib/legal.ts` | SI disclaimer lines unchanged | ✓ VERIFIED | SI lines `:72,90,109,233,235,266` present; non-SI lines changed by later phases |
| `components/draft/MingRoom.tsx` | Pre-join notice and name tags unchanged | ✓ VERIFIED | `:1853` identical; `:1553,1558,1692` kept |
| `docs/ming/*` | Greeting examples say "I'm Ming"; FAQ says Ming | ✓ VERIFIED (static) | `13-17`, `32-36` line 13; `06` FAQ; live state not re-checked (WORD-03) |
| `app/api/meetings/route.ts`, `components/booking/BookingFlow.tsx`, `app/book/page.tsx` | Booking hints and invite description say Ming | ✓ VERIFIED | `route.ts:137`, `BookingFlow.tsx:338`, `book/page.tsx:15` |

## Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| Residual guard | kept files only | `git grep` across tree | WIRED | Truth 1 |
| `callContext` role line | both channels | `convex/lib/tavus.ts:91` shared by room and voice | WIRED | Single source |
| Identity paragraph | PAL system prompt | `scripts/tavus-pal.mjs:173` in `systemPrompt` | WIRED | Dry-run budget covers both profiles |
| Consent gate | visitor mail and calendar | consent literal in `lib/content.ts:1296`, `app/api/meetings/route.ts` | WIRED | Byte-identical to baseline |
| Edited KB docs | live calls | WORD-03 re-provision and recrawl | NOT WIRED (operator open) | Recorded only for 2026-10-14; later docs and prompt changes not yet pushed |

## Data-Flow Trace (Level 4)

Not applicable beyond the consent-gate link. The phase edits static copy and prompt strings. The prompt's product and tool lines come from `lib/content.ts`, and only the first sentence of each definition is used; those sentences did not change for the Ming copy.

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Residual guard hits only kept files | `git grep -n -i -E` (truth 1) | Hits only in the kept surfaces listed | ✓ PASS (static) |
| Greeting introduces "I'm Ming" with no title | `grep -n "I'm \${AGENT}" convex/lib/tavus.ts` | `:109` | ✓ PASS (static) |
| Role line says "just Ming" | `grep -n "Introduce yourself as just" convex/lib/tavus.ts` | `:91` | ✓ PASS (static) |
| Disclosure fields identical to baseline | `diff` of `5bdc8fb^` and HEAD `disclosure_type`, `verbal_disclosure`, `visual_disclosure` | identical | ✓ PASS (static) |
| Consent line identical to baseline | `diff` of `5bdc8fb^:lib/content.ts` and HEAD `consent:` | identical | ✓ PASS (static) |
| Pre-join notice identical to baseline | `diff` of `5bdc8fb^` and HEAD `MingRoom.tsx` pre-join line | identical | ✓ PASS (static) |
| Dry-run prompts under 5,000 tokens | `/tmp/swc-orch/preflight-3c3ffd4.log` lines 2-4 | meet 4957, voice 4950, phone 1762 | ✓ PASS (log) |
| Production build output has no host phrasing outside kept surfaces | read-only grep of `.next/` | Hits only in kept surfaces (truth 4) | ✓ PASS (build output, not rebuilt) |

## Evidence limits

- The live PALs and the Tavus knowledge base were not checked. The WORD-03 record predates `914669a`, `8a3a2be`, `1cdf374` and the `docs/ming` changes listed above. `--check` was not run.
- The `.next/` scan is of the preflight build for 3c3ffd4. HEAD 3cfd21a differs from 3c3ffd4 only in `366ffeb` (README) and `3cfd21a` (planning docs), and neither affects site copy. No rebuild was run.
- The dry-run token counts come from the 3c3ffd4 preflight log, not re-measured.
- The greeting opens with "Hi {firstName}, great to meet you." before "I'm Ming." The salutation is unchanged from baseline. It is not a title, so truth 3 is marked verified on the "I'm Ming, no title" reading.
- `lib/voice-agent.ts:54` keeps the if-asked answer "an SI host, not a person" in the voice-phone prompt. It is outside the named surfaces and is kept as a disclosure, so it does not block the code truths.
- Live-call behaviour, the owner's greeting grade and the D-14 decision cannot be verified by any static check.

---

_Verified: 2026-11-01T01:25:25Z_
_Verifier: Claude (gsd-verifier)_
