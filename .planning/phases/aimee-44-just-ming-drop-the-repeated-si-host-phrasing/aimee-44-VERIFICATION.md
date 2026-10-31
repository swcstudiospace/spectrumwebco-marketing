---
phase: 44-just-ming-drop-the-repeated-si-host-phrasing
verified: 2026-10-31T13:48:35Z
status: human_needed
score: 8/8 code truths verified on HEAD 7b06010; WORD-03 recorded (operator, 2026-10-14); live-call greeting grade and D-14 keep decision open for the owner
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
covered_digest: "v3:sha256:5f053ce4a6a120a023053f337c74029281d02203455c33cdc78a68a3589625c3"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/8 code truths verified on HEAD fe2a962; WORD-03 recorded; live-call greeting grade and D-14 keep decision open for the owner
  previous_digest: "v3:sha256:ff00aaaeca6008d5e5842b10e0655f25cbb6e8d623531aba7fe38ef6c29de2f6"
  stale_reason: "covered files changed after the fe2a962 verification: lib/content.ts (7b06010 changes the Realm refusal wording at :1896 and :1941) and content/blog/introducing-spectrum-web-co.md (7b06010 changes the Realm bullet). Neither change adds or keeps host phrasing. The fe2a962 changes were already in the prior baseline"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and her greeting say the call is transcribed; the greeting opens 'I'm Ming' with no title, and she says what she is again only if asked, without sounding evasive"
    why_human: "Spoken behaviour on a live Tavus call cannot be verified by static reads or by this verifier, which called no provider"
  - test: "Decide the D-14 kept-and-flagged surfaces: the /book meta description (lib/content.ts:1259, 'Our SI Solutions Architect host takes the brief') and the guide frontmatter (content/guides/ai-hosted-intro-call.md:2-3,7, 'SI-hosted' / 'SI host'). Also confirm the guide body sentence at content/guides/ai-hosted-intro-call.md:19 ('She's an SI (Super Intelligence) host, not a person') is acceptable as disclosure"
    expected: "Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit"
    why_human: "Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it"
---

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-10-31T13:48:35Z
**Status:** human_needed
**Re-verification:** Yes. The prior report (HEAD fe2a962) is stale: the recomputed `covered_digest` differs. Commits since fe2a962 are `7b06010` only (Realm refusal wording in `lib/content.ts` lines 1896 and 1941, and the Realm bullet in the introducing blog post). `git diff fe2a962 HEAD --name-only` lists exactly those two files. Product code was not edited by this verifier.

**Evidence basis.** "Static" means a `git grep`, `git diff`, `git show` or `grep` read on the current tree (HEAD 7b06010; the only uncommitted entries are unrelated planning and tooling artifacts), compared with the pre-phase baseline `5bdc8fb^`. "Log" means `/tmp/swc-orch/preflight-final-7b06010.log` (`ok dry-run meet: about 4984 tokens`, `ok dry-run voice: about 4977 tokens`, `ok dry-run phone: about 1762 tokens`, `ok lint` with one pre-existing warning and 0 errors, `ok typecheck:convex`, 196 test files and 4032 tests passed, `ok build`, `gated commit 7b06010`). "Recorded" means the phase's `aimee-44-06-SUMMARY.md`. No vitest, playwright, build, tsc, eslint, install, preflight, dry-run or provider call was run in this refresh.

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Visitor-facing site and UI copy no longer restates the host claim | ✓ VERIFIED (static) | Residual guard re-run on 7b06010 with an ERE pattern (`git grep -n -i -E "SI host\|SI video host\|SI Solutions Architect host\|SI-hosted\|SI Solutions Architect powered\|SI \(Super Intelligence\) host" -- . ':!.planning'`, alternation written as `\|` in the prior record is not ERE and was not used) returns 18 lines in 8 files, the same set as the fe2a962 record: `components/draft/MingRoom.tsx:1853` (pre-join notice, kept); `content/guides/ai-hosted-intro-call.md:2,3,7` (D-14 frontmatter, flagged) and `:19` (body disclosure); `docs/ming/05:48` and `docs/ming/18:152` (locked if-asked answers); `lib/content.ts:1259` (D-14 `/book` meta description, flagged); `lib/legal.ts:72,90,109,233,235,266` (terms and privacy); `lib/voice-agent.ts:54` (phone if-asked); `scripts/tavus-pal.mjs:296,343,344` (hotwords and the two disclosure fields). Zero hits in the blog, README, `app/`, `components/` (other than the pre-join notice), `emails/`, or `lib/content.ts` outside `:1259`. The 7b06010 Realm edits add no matching line |
| 2 | Emails, calendar invite description and fixtures no longer restate it | ✓ VERIFIED (static) | Same guard: zero hits in `emails/`, `app/`, `convex/`, `lib/ming-plan-flows.ts`, `lib/rigs/states/booth.ts`. `git diff fe2a962 HEAD --name-only` touches neither directory |
| 3 | What Ming says: greeting opens "I'm Ming", per-call context says just Ming, PAL identity paragraph trimmed, budgets hold | ✓ VERIFIED (static + log) | Greeting `convex/lib/tavus.ts:109`: "Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. …" (no title). Role line `convex/lib/tavus.ts:91`: "Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked". Identity paragraph `scripts/tavus-pal.mjs:173` reads "the Solutions Architect who hosts intro calls for ${BRAND}" (the baseline `5bdc8fb^` "the SI Solutions Architect (Super Intelligence)" descriptor is removed by the phase commit). The if-asked answer `scripts/tavus-pal.mjs:222` and guardrail `:499` are present at HEAD and baseline wording is kept. Budgets: Log `ok dry-run meet: about 4984 tokens` and `ok dry-run voice: about 4977 tokens`, both under 5,000, on 7b06010 |
| 4 | Knowledge base says Ming; the "if asked" answers and the `docs/ming/00` H1 are untouched | ✓ VERIFIED (static) | KB greeting examples read "Hi, I'm Ming." (`docs/ming/13`–`17`). Residual SI phrasing in `docs/ming/` is the locked if-asked answers listed under truth 1 and the `docs/ming/00-ming-brief.md:1` H1 (CONTEXT D-03). Realm copy in `docs/ming/01`, `02`, `03`, `29` changed by `5b1d1a5`, `fe2a962`; no host phrasing added. These KB edits go live only after re-provisioning (WORD-03) |
| 5 | Every disclaimer is unchanged word for word; the room name tag is unchanged | ✓ VERIFIED (static) | Consent line `lib/content.ts:1296` ("I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed, and I agree to the Privacy Policy.") is byte-identical to baseline `5bdc8fb^:lib/content.ts:1151` (diffed). Tavus disclosure fields `scripts/tavus-pal.mjs:296,343,344` present at HEAD and at `5bdc8fb^` (one match each). Pre-join notice `components/draft/MingRoom.tsx:1853` absent from the `5bdc8fb^..HEAD` diff. Name tags `components/draft/MingRoom.tsx:1553,1558,1692` and `components/draft/CallVisuals.tsx:93` still read "{AGENT} · SI Solutions Architect". `lib/legal.ts` SI-matching lines are the same set as the prior record. `disclosure_type: "always"` unchanged. `git diff fe2a962 HEAD` does not touch `scripts/tavus-pal.mjs`, `MingRoom.tsx`, `lib/legal.ts` or the guide |
| 6 | Tests: only the two wording-pinning assertions deleted by the phase commit, nothing re-pinned, no new wording test | ✓ VERIFIED (static + log) | `git show 5bdc8fb -- convex/meetings.test.ts` deletes exactly two lines, `expect(body.conversational_context).toContain("You are the SI Solutions Architect for this call.")` and `expect(body.custom_greeting).toContain("SI Solutions Architect")`, and adds none. `git diff 5bdc8fb^ HEAD -- convex/meetings.test.ts` adds no line matching Ming, Solutions Architect, introduce or greet wording; later additions are plan-SMS sweep tests from other phases. `7b06010` touches neither test file. `lib/tools.test.ts` changed in `5b1d1a5` (two Realm pins removed, Realm copy only, not Ming wording). Log: 196 test files and 4032 tests passed on 7b06010 |
| 7 | No new dependency and no provider call or secret added by the phase | ✓ VERIFIED (static) | `git diff --quiet 5bdc8fb 5bdc8fb^ -- package.json package-lock.json` is clean for the phase commit. `7b06010` changes copy in two files only |
| 8 | Residual-phrase guard hits only kept files, and no visitor surface reintroduces the host claim since the phase | ✓ VERIFIED (static) | Hits enumerated under truth 1. `git diff fe2a962 HEAD -- . ':!.planning'` adds no line matching the host pattern and no "Solutions Architect host" / "Super Intelligence host" phrasing (checked with `git diff … | grep '^+' | grep -i -E "SI host|SI video host|SI Solutions Architect|SI-hosted|Super Intelligence"`: no output). Information, not a gap: `components/account/MemberStudio.tsx:19` ("an interactive SI Solutions Architect (Tavus PAL)") is a product blurb kept by CONTEXT D-03; `components/draft/CallVisuals.tsx:93` and the `MingRoom.tsx` name tags are the disclaimer name tag protected by SC2 |

**Score:** 8/8 code truths verified (0 present, behavior-unverified)

### Requirement status

| Requirement | Status | Basis |
| ----------- | ------ | ----- |
| WORD-01 | ✓ SATISFIED (static) | Plans 01–03. Truths 1, 2, 5, 8. D-14 keeps present at `lib/content.ts:1259` and the guide frontmatter, flagged as human item 2 |
| WORD-02 | ✓ SATISFIED (static + log) | Plans 04–05. Truths 3, 4, 6, 7 |
| WORD-03 | ✓ SATISFIED (recorded, not re-verified) | Plan 06. `aimee-44-06-SUMMARY.md`: meet `p3d4964b89c3` and voice `p59f24f7ac73` updated in place; `--check` exit 0 with 0 drift on 2026-10-14. The verifier did not re-run `--check` (it calls the Tavus API). Live documents predate `5b1d1a5`, `3dcb439`, `fe2a962` and `7b06010`. The changed KB files carry Realm and repo-count wording, not host wording, so the SI-host goal is unaffected. An operator re-run of `--check` and recrawl is needed only if the owner wants live Realm facts to match HEAD |

### Deferred Items

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/content.ts` | Consent identical to baseline; D-14 keep `:1259` present | ✓ VERIFIED | Consent `:1296` byte-identical to baseline; `/book` description `:1259` present. `7b06010` changed `:1896` and `:1941` (Realm copy) only |
| `components/draft/MingRoom.tsx` | Pre-join notice `:1853`; name tag `:1553,:1558,:1692` unchanged | ✓ VERIFIED | Unchanged since baseline for these lines; not in the fe2a962..HEAD diff |
| `convex/lib/tavus.ts` | "I'm Ming" greeting `:109`; just-Ming role line `:91` | ✓ VERIFIED | Read on 7b06010; not in the fe2a962..HEAD diff |
| `scripts/tavus-pal.mjs` | Identity paragraph `:173`; disclosures `:296,:343,:344`; if-asked `:222`, guardrail `:499` | ✓ VERIFIED | Disclosures present at HEAD and baseline; not in the fe2a962..HEAD diff |
| `content/guides/ai-hosted-intro-call.md:2,3,7,19` | D-14 keep present; body disclosure | ✓ VERIFIED | Frontmatter kept per D-14; body line 19 kept as disclosure, owner to confirm |
| `docs/ming/00`, `05`, `08`, `18` locked if-asked answers | Untouched | ✓ VERIFIED | Not in the fe2a962..HEAD diff |
| `docs/ming/01`, `02`, `03`, `04`, `29` | Realm and repo-count facts only | ✓ VERIFIED | Changed by `5b1d1a5`, `fe2a962`; no host phrasing added. Not live until re-provisioning |
| `lib/legal.ts` | SI disclaimer lines unchanged | ✓ VERIFIED | Not in the fe2a962..HEAD diff |
| `README.md` | No Ming host phrasing | ✓ VERIFIED | Guard clean |
| `content/blog/introducing-spectrum-web-co.md` | No host phrasing | ✓ VERIFIED | `7b06010` changed the Realm bullet only; guard clean |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| Residual guard | kept files only | `git grep` across tree | WIRED | Truth 8 |
| `callContext` role line | both channels | `convex/lib/tavus.ts:91` shared by room and voice | WIRED | Single source |
| Identity paragraph | PAL system prompt | `scripts/tavus-pal.mjs:173` in `systemPrompt` | WIRED | Dry-run budget covers both profiles |
| Consent gate | visitor mail/calendar | consent literal in `lib/content.ts` | WIRED | Byte-identical to baseline |
| Edited KB docs | live calls | WORD-03 recrawl | WIRED (recorded) | `aimee-44-06-SUMMARY.md`; not re-provisioned here |

### Data-Flow Trace (Level 4)

Not applicable beyond the consent-gate link. The phase edits static copy and prompt strings. The prompt's product and tool lines come from `lib/content.ts`, but only the first sentence of each definition is used, and that sentence did not change for the Ming copy.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Residual guard hits only kept files | `git grep -E` (Truth 8) | 18 lines in 8 files, all in kept surfaces | ✓ PASS (static) |
| Greeting opens "I'm Ming" | `grep -n "I'm \${AGENT}" convex/lib/tavus.ts` | `:109`, no title | ✓ PASS (static) |
| Role line says just-Ming | `grep -n "Introduce yourself as just" convex/lib/tavus.ts` | `:91` | ✓ PASS (static) |
| Consent line byte-identical | `diff` of `5bdc8fb^:lib/content.ts` and HEAD `consent:` lines | identical | ✓ PASS (static) |
| Dry-run prompts under 5,000 tokens | Log, named test | About 4984 (meet) and 4977 (voice) tokens on 7b06010 | ✓ PASS (log) |
| Live spoken order and disclosure | Needs a live Tavus call | Not runnable here | ? SKIP → human item 1 |

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes are declared for this phase. Step 7c: SKIPPED (no probes declared).

### Anti-Patterns Found

- Debt-marker scan (`TBD|FIXME|XXX`) over the covered implementation files changed by this phase: no hits in the phase's changed lines.
- Information (not a gap): `lint` reported one pre-existing warning (0 errors) in the 7b06010 preflight log; the log records `ok lint`.
- Information (not a gap): `test-results/e2e/.../error-context.md` (gitignored, generated Playwright snapshot) may still show "SI-hosted" / "SI host" text from an older render. It is not a visitor surface and is not tracked.

### Human Verification Required

### 1. Live greeting grade

**Test:** On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting
**Expected:** The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and her greeting say the call is transcribed; the greeting opens "I'm Ming" with no title, and she says what she is again only if asked, without sounding evasive
**Why human:** Spoken behaviour on a live Tavus call cannot be verified by static reads or by this verifier, which called no provider

### 2. D-14 kept-surfaces decision — OWNER ITEM

**Test:** Decide the surfaces kept and flagged under D-14: the `/book` meta description (`lib/content.ts:1259`, still "Our SI Solutions Architect host takes the brief"), the guide frontmatter (`content/guides/ai-hosted-intro-call.md:2-3,7`, still "SI-hosted" / "SI host"), and the guide body disclosure sentence (`:19`)
**Expected:** Owner confirms keep (share previews and metadata reach people with no disclaimer in view) or asks for a follow-up edit
**Why human:** Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it

### Gaps Summary

No code gaps. All 8 code truths hold on HEAD 7b06010. The only commit since fe2a962 (`7b06010`) changes Realm refusal wording in `lib/content.ts` and the introducing blog post. It adds no host-pattern line and removes no kept disclaimer. Commits `5b1d1a5` and `fe2a962` were already in the prior baseline.

Status is `human_needed` because the remaining items are owner acts: the live greeting grade and the D-14 keep decision. The phase is not marked passed.

Evidence limits:
- The live PAL prompts and knowledge base were not re-checked. The WORD-03 record (2026-10-14) predates `fe2a962` and `7b06010`. Live drift is limited to Realm and repo-count wording, not SI-host wording.
- The dry-run token counts come from the final preflight log on 7b06010, not re-measured here.
- The production-build scan for restated host phrasing was not re-run. The source-level guard covers the same strings; the build itself is logged `ok build`.
- `lib/voice-agent.ts:54` is post-baseline code outside the phase's named surfaces; it keeps the if-asked answer. The owner may wish to confirm it, but it does not block the code truths.

---

_Verified: 2026-10-31T13:48:35Z_
_Verifier: Claude (gsd-verifier)_
