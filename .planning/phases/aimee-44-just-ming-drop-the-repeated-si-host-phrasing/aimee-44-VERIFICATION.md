---
phase: 44-just-ming-drop-the-repeated-si-host-phrasing
verified: 2026-10-31T11:15:19Z
status: human_needed
score: 8/8 code truths verified on HEAD dea6f92; WORD-03 recorded (operator, 2026-10-14); live-call greeting grade and D-14 keep decision open for the owner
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
  - docs/ming/05-engagement-model-and-boundaries.md
  - docs/ming/06-faq-and-objections.md
  - docs/ming/13-mock-meeting-video-intake.md
  - docs/ming/14-mock-meeting-convex-and-supabase.md
  - docs/ming/15-mock-meeting-rag-assistant.md
  - docs/ming/16-mock-meeting-consented-voice.md
  - docs/ming/17-mock-meeting-member-dashboard.md
  - docs/ming/18-how-to-probe-by-customer-type.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/README.md
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - emails/MeetingNotification.tsx
  - lib/content.ts
  - lib/legal.ts
  - lib/ming-plan-flows.ts
  - lib/rigs/meta.ts
  - lib/rigs/states/booth.ts
  - scripts/render-emails.tsx
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:c92bcee6c2859cd35cfe34de89827f73d70d393237bd04dc9a0b1d29d1a4c8e1"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/8 code truths verified (HEAD 8121cfa)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and her greeting say the call is transcribed; the greeting opens 'I'm Ming' with no title, and she says what she is again only if asked, without sounding evasive"
    why_human: "Spoken behaviour on a live Tavus call cannot be verified by static reads or by this verifier, which called no provider"
  - test: "Decide the D-14 kept-and-flagged surfaces: the /book meta description (lib/content.ts:1259, 'Our SI Solutions Architect host takes the brief') and the guide frontmatter (content/guides/ai-hosted-intro-call.md:2-3,7, 'SI-hosted' / 'SI host')"
    expected: "Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit"
    why_human: "Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it"
---

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-10-31 (refresh against HEAD dea6f92)
**Status:** human_needed
**Re-verification:** Yes. The prior report (2026-10-15) was checked against HEAD 8121cfa. Since then, 493 files under product paths have changed in later commits (`git diff --stat 8121cfa HEAD -- lib components convex scripts content docs README.md app emails`). This refresh re-checked every truth on dea6f92. Line numbers for several cited lines moved because of those later commits; the wording of the phase-44 surfaces did not change. No product code and no test was edited by this verifier.

**Evidence basis.** "Static" means a `git grep`, `grep` or `git show`/`git diff` read on the current tree. "Log" means the consolidated preflight log `local://ut-mvvqwxsa-84f89805-post-review-preflight.log` (gated commit dea6f92). "Recorded" means the phase's own `aimee-44-06-SUMMARY.md`. No vitest, playwright, build, tsc, eslint, install, preflight or provider call was run in this refresh.

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Visitor-facing site/UI copy no longer restates the host claim | ✓ VERIFIED (static) | `git grep -i -E "our SI host\|an SI video host\|an SI Solutions Architect host"` (excluding .planning, convex/_generated) returns zero hits in any visitor surface. The only other hit is `lib/content.ts:1259`, which is the D-14 kept `/book` meta description. Phase-44 PR #33 (`5bdc8fb`) changed the visitor files; the squash `0df777d` is an ancestor of HEAD |
| 2 | Emails, calendar description and fixture no longer restate it | ✓ VERIFIED (static) | Same guard: zero hits in `emails/`, `app/`, `convex/`, fixtures. `emails/MeetingConfirmed.tsx`, `MeetingInvite.tsx`, `MeetingNotification.tsx` and `docs/ming/26-meeting-invites.md` were in PR #33 and none appears in the guard output |
| 3 | What Ming says: greeting opens "I'm Ming", per-call context says just-Ming, PAL identity paragraph trimmed, budgets hold | ✓ VERIFIED (static + recorded) | Greeting: `convex/lib/tavus.ts:109` `` `Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. ...` `` (no title). Per-call role line: `convex/lib/tavus.ts:91` "Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked". Identity paragraph: `scripts/tavus-pal.mjs:180` "You are ${AGENT} ${AGENT_SURNAME}, the Solutions Architect who hosts intro calls…" (SI Solutions Architect descriptors removed in `5bdc8fb`). Budgets: recorded dry-run 4983 and 4976 tokens (`aimee-44-04-SUMMARY.md:110-111`), live reads 4976 and 4969 tokens (`aimee-44-06-SUMMARY.md:73,81`). The 5,000-token budget test passed in the log (see Truth 6) |
| 4 | Knowledge base says Ming; the 'if asked' answers and the 00 H1 are untouched | ✓ VERIFIED (static) | Residual guard hits in `docs/ming/` are only `05-engagement-model-and-boundaries.md:48` and `18-how-to-probe-by-customer-type.md:152`, the locked if-asked answers. `docs/ming/00-ming-brief.md` was changed by PR #33 only in its bio sentence (`5bdc8fb`, one `-`/`+` pair); its H1 line is not in the PR diff. Note: the PR diff does not show the if-asked lines, so they are untouched by PR #33 |
| 5 | Every disclaimer is unchanged word for word; the room name tag is unchanged | ✓ VERIFIED (static) | Compared with the pre-phase baseline `5bdc8fb^`. Pre-join notice `components/draft/MingRoom.tsx:1853` is word-identical to baseline `:1777`. Name tag `MingRoom.tsx:1553,1558,1692` ("{AGENT} · SI Solutions Architect") is word-identical to baseline `:1482,1487,1616`. Consent line `lib/content.ts:1296` is byte-identical to baseline `:1151`. `scripts/tavus-pal.mjs:303` hotword, `:350` verbal_disclosure and `:351` visual_disclosure equal baseline `:295`, `:342`, `:343` wording. `lib/legal.ts` SI-disclaimer lines (72, 90, 109, 233, 235, 266) are unchanged since baseline; `lib/legal.ts` was not in PR #33 and its SI lines match the baseline. `lib/llms.ts:34` still reads "hosted by an SI video agent (powered by Tavus)" |
| 6 | Tests: only the two wording-pinning assertions deleted, nothing re-pinned, no new wording test | ✓ VERIFIED (static + log) | `git show 5bdc8fb -- convex/meetings.test.ts` deletes exactly two assertions (`conversational_context` toContain "You are the SI Solutions Architect for this call." and `custom_greeting` toContain "SI Solutions Architect") and adds none. `git grep` over `*.test.*` finds no pin on the new or old greeting or role wording. Log: `Test Files 196 passed (196)`, `Tests 4032 passed (4032)` (log lines 1455-1456); `SWC_PREFLIGHT_PASS` at line 1658, gated commit dea6f92; `keeps both dry-run prompts under the 5,000-token budget` passed (log line 218) |
| 7 | No new dependency and no provider call or secret added | ✓ VERIFIED (static) | `git diff 5bdc8fb^ 5bdc8fb -- package.json package-lock.json` is empty; PR #33 lists no package file. PR #33 code files are copy-only edits to strings and comments. The consolidated log reports the preflight passing on dea6f92 |
| 8 | Residual-phrase guard hits only kept files | ✓ VERIFIED (static) | `git grep -n -i -E "SI host\|SI video host\|SI Solutions Architect host\|SI-hosted\|SI Solutions Architect powered\|SI \(Super Intelligence\) host" -- . ':!.planning' ':!convex/_generated'` on dea6f92 returns hits only in: `lib/legal.ts:72,90,109,233,235,266` (disclaimers), `components/draft/MingRoom.tsx:1853` (pre-join notice), `scripts/tavus-pal.mjs:303,350,351` (hotword and both disclosures), `docs/ming/05:48` and `docs/ming/18:152` (if-asked answers), `content/guides/ai-hosted-intro-call.md:2,3,7` (D-14 keep), `content/guides/ai-hosted-intro-call.md:19` (body sentence "She's an SI (Super Intelligence) host, not a person, and she'll say so whenever you ask", a disclosure-type sentence not listed in D-14; flagged here for the owner to include in decision 2 if they want it changed), `lib/content.ts:1259` (D-14 keep), and `lib/voice-agent.ts:54` (voice answer to "are you a person"; not a phase-44 file, left as is). Zero hits in any edited visitor surface, email, greeting, identity paragraph or KB file |

**Score:** 8/8 code truths verified (0 present, behavior-unverified)

### Requirement status

| Requirement | Status | Basis |
| ----------- | ------ | ----- |
| WORD-01 | ✓ SATISFIED (static) | Truths 1, 2, 5, 8. D-14 keeps present at `lib/content.ts:1259` and the guide frontmatter, flagged as human item 2 |
| WORD-02 | ✓ SATISFIED (static + log) | Truths 3, 4, 6, 7 |
| WORD-03 | ✓ SATISFIED (recorded, not re-verified) | `aimee-44-06-SUMMARY.md:73-92`: meet `p3d4964b89c3` and voice `p59f24f7ac73` updated in place; `--check` exit 0 with 0 drift / 102 ok / 1 unknown (meet) and 0 drift / 101 ok / 1 unknown (voice); 38 `swc-ming` documents ready. The verifier did not re-run `--check` because that calls the Tavus API |

### Deferred Items

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/content.ts` | Consent `:1296` identical; D-14 keep `:1259` present | ✓ VERIFIED | Consent and `/book` description read on dea6f92 |
| `components/draft/MingRoom.tsx` | Pre-join notice `:1853`; name tag `:1553,:1558,:1692` identical | ✓ VERIFIED | Compared with baseline |
| `convex/lib/tavus.ts` | "I'm Ming" greeting `:109`; just-Ming role line `:91` | ✓ VERIFIED | Read on dea6f92 |
| `scripts/tavus-pal.mjs` | Identity paragraph `:180`; disclosures `:303,:350,:351` | ✓ VERIFIED | Read on dea6f92 and compared with baseline |
| `content/guides/ai-hosted-intro-call.md:2,3,7` | D-14 keep present | ✓ VERIFIED | Frontmatter still "SI-hosted" / "SI host" |
| `docs/ming/05:48`, `docs/ming/18:152` | Locked if-asked answers untouched | ✓ VERIFIED | Only KB hits in the guard |
| `lib/legal.ts` | SI disclaimer lines unchanged | ✓ VERIFIED | Compared with baseline. Later commits changed other lines of this file (service list, "updated" date, provider list). These are not SI-host disclaimer lines, but SC2 says the terms and privacy pages stay unchanged. Recorded as info, not a gap |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| Residual guard | kept files only | `git grep` across tree | WIRED | Truth 8 |
| `callContext` role line | both channels | `convex/lib/tavus.ts:91` shared by room and voice | WIRED | Single source |
| Consent gate | visitor mail/calendar | `lib/content.ts:1296` consent literal | WIRED | Byte-identical to baseline |
| Edited KB docs | live calls | WORD-03 recrawl | WIRED (recorded) | `aimee-44-06-SUMMARY.md`; not re-provisioned here |

### Data-Flow Trace (Level 4)

Not applicable beyond the consent-gate link. The phase edits static copy and prompt strings. None of the edits feeds a data source.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Residual guard hits only kept files | `git grep` (Truth 8) | Hits only in listed kept files | ✓ PASS (static) |
| Greeting opens "I'm Ming" | `git grep -n "I'm ${AGENT}" convex/lib/tavus.ts` | `:109`, no title | ✓ PASS (static) |
| Role line says just-Ming | `git grep -n "Introduce yourself as just"` | `:91` | ✓ PASS (static) |
| Dry-run prompts under 5,000 tokens | Log, named test | `keeps both dry-run prompts under the 5,000-token budget` passed | ✓ PASS (log) |
| Live spoken order and disclosure | Needs a live Tavus call | Not runnable here | ? SKIP → human item 1 |

The phase's copy-only truths are not behavior-dependent, so no single-named test was run. No full suite was run in this refresh.

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes are declared for this phase. Step 7c: SKIPPED (no probes declared).

### Anti-Patterns Found

None. A scan of the phase's PR #33 code and doc files for `TBD`, `FIXME`, `XXX`, `TODO`, `HACK` and `PLACEHOLDER` returned no hits. No restated host phrasing was introduced in any cited file.

### Human Verification Required

### 1. Live-call wording grade (phase 40 session)

**Test:** On a live intro call, listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting
**Expected:** The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and her greeting say the call is transcribed; the greeting opens "I'm Ming" with no title; she says what she is again only if asked, without sounding evasive
**Why human:** Ming's spoken behaviour on a live call cannot be verified from source or by this verifier, which called no provider. Only the owner grading the phase 40 live session can hear whether the disclosure-before-greeting order lands and whether the just-Ming instruction sounds natural

### 2. D-14 kept-surfaces decision

**Test:** Decide on the surfaces kept and flagged under D-14: the `/book` meta description (`lib/content.ts:1259`, still "Our SI Solutions Architect host takes the brief") and the guide's frontmatter (`content/guides/ai-hosted-intro-call.md:2-3,7`, still "SI-hosted" / "SI host")
**Expected:** Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit
**Why human:** Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it

### Gaps Summary

No code gaps. All 8 code truths hold on HEAD dea6f92. Visitor surfaces, emails, greeting, per-call context, PAL identity paragraph and knowledge base say just Ming. The pre-join notice, the "Ming · SI Solutions Architect" name tag, the booking consent line, the legal SI disclaimers, the Tavus disclosures and the if-asked answers are unchanged from the pre-phase baseline. WORD-03 stands as recorded history from 2026-10-14. Status is `human_needed` only because of the two items above. The phase is not marked passed.

Evidence limits: the WORD-03 provider state (live PAL prompts, document readiness) was not re-read. It rests on `aimee-44-06-SUMMARY.md`. The test results rest on the consolidated preflight log at dea6f92. The code truths rest on static reads at dea6f92.

---

_Verified: 2026-10-31T11:15:19Z_
_Verifier: Claude (gsd-verifier)_
