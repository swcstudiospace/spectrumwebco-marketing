---
phase: 44-just-ming-drop-the-repeated-si-host-phrasing
verified: 2026-11-01T02:50:48Z
status: human_needed
score: "8/8 code truths verified on HEAD e453dcc (static greps and diffs against baseline 5bdc8fb^; dry-run, lint, tests, typecheck and build from the 28e19a9 preflight and tsc logs; read-only build-output scan); WORD-03 operator re-provision and recrawl OPEN (not re-run, recorded evidence superseded); live-call greeting grade and D-14 keep decision OPEN for the owner"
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
covered_digest: "v3:sha256:9901a849500d5474ac4170e39a60510de6b35a461341b5a4d82707af746cc760"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "8/8 code truths verified on HEAD 72f0720 (static greps and diffs against baseline 5bdc8fb^; dry-run, lint, tests, typecheck and build from the 95377c6 preflight and tsc logs; read-only build-output scan); WORD-03 operator re-provision and recrawl OPEN (not re-run, recorded evidence superseded); live-call greeting grade and D-14 keep decision OPEN for the owner"
  previous_digest: "v3:sha256:3327f99b4a635a14b960104cf96271a7d164a511d280bede4d35b96af519eac7"
  stale_reason: "covered files changed after the 72f0720 verification. lib/content.ts:2057 changed in 28e19a9 (the Ultrathink install answer; one line, no line shift). README.md:11 changed in e453dcc (the runtime verification sentence now names 28e19a9; one line, no line shift). Neither hunk adds a host phrase. No hunk touches the D-14 meta description at lib/content.ts:1259 or the consent literal at lib/content.ts:1296. The 95377c6 and 72f0720 changes are already recorded in the prior report."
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
    expected: "Both --check commands exit 0 with zero drift, and the tagged document set reports not_ready 0. The recorded 2026-10-14 result (aimee-44-06-SUMMARY.md:89-90) is not current, see WORD-03 below"
    why_human: "Provider write and read operations on live PALs and the Tavus knowledge base, owner-authorised 2026-10-14 under the phase 38 scope; not run by this verifier"
---

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-11-01T02:50:48Z
**Status:** human_needed
**Re-verification:** Yes. The prior report (HEAD 72f0720) is stale: the recomputed `covered_digest` differs. Code checked at HEAD e453dcc. This verifier edited no product code, copy, config, or planning file other than this record.

**Evidence basis.**
- "Static" means a `git grep`, `git diff`, `git show` or `sed` read of the tree at HEAD e453dcc, compared with the pre-phase baseline `5bdc8fb^`. The working tree matches HEAD for the covered set; `git diff --stat 72f0720 HEAD` lists only `README.md` and `lib/content.ts` as changed, one line each.
- "Log" means `/tmp/swc-orch/preflight-28e19a9.log`: `ok dry-run meet: about 4957 tokens`, `ok dry-run voice: about 4950 tokens`, `ok dry-run phone: about 1762 tokens`, `ok lint` (`0 errors, 1 warning`, the warning in `lib/meetings-plan-sms.test.ts`), `ok typecheck:convex`, `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`, `ok build`. Also `/tmp/swc-orch/tsc-28e19a9.log` (`tsc_rc=0`). 28e19a9 is an ancestor of HEAD e453dcc. The preflight exit 0 is as recorded in the orchestration evidence; the log's tail carries no exit line.
- "Build scan" means a read-only `grep` of the existing production `.next/` output (`server/` and `static/`). Nothing was rebuilt. The `.next/` tree was last modified at 02:48:44Z-02:49:05Z, after the 28e19a9 commit (02:47:36Z) and before the e453dcc commit (02:49:16Z), so it is attributed to the 28e19a9 preflight build by timing; no build log for that build was read. Its hit set is confined to the kept surfaces listed under truth 1 (`book.html` meta, `terms.html`, `privacy.html`, `llms*.txt.body`, the consent and content chunks, and the MingRoom pre-join notice).
- "Recorded" means `aimee-44-06-SUMMARY.md`.
- Earlier e2e logs are not phase-44 specific: `/tmp/swc-orch/e2e-hero-f53af40.log` (3 passed, hero-clearance, at f53af40) and `/tmp/swc-orch/e2e-30-working.log` (115 passed).
- Not run in this refresh: vitest, playwright, build, tsc, eslint, install, preflight, dry-run, `scripts/tavus-pal.mjs --check`, and any Tavus, Convex, Resend, Twilio or Google call.
- The covered digest was regenerated with `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing <48 covered repo-relative paths>` at HEAD e453dcc. Regenerated: yes. The prior digest `3327f99b…` is replaced by `9901a849…`. `covered_files` is the command's output, copied verbatim.

**Changes since 72f0720 (not phase-44 criteria).**
- `lib/content.ts:2057` (28e19a9): the Ultrathink install answer. One line, no line shift. Adds no Ming or host phrase. It is a tool FAQ `a` field; the prompt reads only `tool.name` and the first sentence of `tool.definition` (`scripts/tavus-pal.mjs:146-148`, `:297`), so the change does not reach any PAL prompt.
- `README.md:11` (e453dcc): the runtime-verification sentence now names 28e19a9. One line, no line shift. Adds no Ming or host phrase.
- `lib/deck.ts` and other non-covered files are not phase-44 surfaces.
- Phase-44 surfaces `lib/content.ts:1259` and `:1296` have no hunk. Every anchor in the truths below is unchanged at HEAD e453dcc.

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Visitor-facing copy says "Ming" (SC1) | ✓ VERIFIED (static) | Residual guard `git grep -n -i -E "SI host\|SI \(Super Intelligence\) host\|SI-hosted\|Architect host"` over HEAD e453dcc, excluding `.planning`, returns 18 hits, all in kept surfaces: `components/draft/MingRoom.tsx:1853` (pre-join notice, D-02); `content/guides/ai-hosted-intro-call.md:2,3,7` (D-14 frontmatter, flagged) and `:19` (disclosure sentence, D-02); `lib/content.ts:1259` (D-14 `/book` meta description, flagged); `lib/legal.ts:72,90,109,233,235,266` (terms and privacy, D-02); `lib/voice-agent.ts:54` (voice-phone if-asked answer, D-02); `docs/ming/05-engagement-model-and-boundaries.md:48` and `docs/ming/18-how-to-probe-by-customer-type.md:152` (if-asked answers, D-02); `scripts/tavus-pal.mjs:296` and `:343-344` (disclosure lines, D-02). The hit set is unchanged from 72f0720. |
| 2 | Every disclaimer is unchanged word for word (SC2) | ✓ VERIFIED (static) | `lib/content.ts:1296` `consent:` line is identical to `5bdc8fb^:lib/content.ts:1151` (the line moved, the text did not; the 28e19a9 and e453dcc hunks are at lines 2057 and README, not here). `components/draft/MingRoom.tsx:1853` pre-join notice is identical to `5bdc8fb^:components/draft/MingRoom.tsx:1777`. `scripts/tavus-pal.mjs:342` (`disclosure_type: "always"`), `:343` (`verbal_disclosure`) and `:344` (`visual_disclosure`) are identical to `5bdc8fb^`. The SI lines of `lib/legal.ts` (`:72,90,109,233,235,266`) are identical to `5bdc8fb^`. |
| 3 | What Ming says (SC3) | ✓ VERIFIED (static + log) | Greeting: `convex/lib/tavus.ts:109` reads "Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. I started at ${BRAND} two years ago …". The name is introduced with no title, and the unchanged salutation comes first. Role line: `convex/lib/tavus.ts:91` reads "Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked." Identity paragraph: `scripts/tavus-pal.mjs:173` reads "the Solutions Architect who hosts intro calls for ${BRAND}". Knowledge-base greeting examples: `docs/ming/13`, `14`, `15`, `16`, `17`, `32`, `33`, `34`, `35`, `36` line 13 read "Ming: Hi, I'm Ming." Dry-run budgets from the 28e19a9 log: meet 4957, voice 4950, phone 1762. |
| 4 | Tests, lint, build and preflight pass; the two wording assertions are deleted, not re-pinned; build scan clean (SC4) | ✓ VERIFIED (log + static + build-output scan) | Log at 28e19a9: `/tmp/swc-orch/preflight-28e19a9.log`: lint 0 errors and one pre-existing warning in `lib/meetings-plan-sms.test.ts`, `ok typecheck:convex`, `Test Files 196 passed (196)`, `Tests 4032 passed (4032)`, `ok build`; `/tmp/swc-orch/tsc-28e19a9.log` `tsc_rc=0`. The phase commit `5bdc8fb` removes exactly two pins from `convex/meetings.test.ts` (`You are the SI Solutions Architect for this call.` and `SI Solutions Architect` on `custom_greeting`) and adds none. `git grep -n -i -E "solutions architect\|SI host" HEAD -- convex/meetings.test.ts` returns nothing. Build-output scan as described under Evidence basis. |
| 5 | No new dependency, provider call or secret was added by the phase | ✓ VERIFIED (static) | `git diff --quiet 5bdc8fb 5bdc8fb^ -- package.json package-lock.json` is clean (exit 0). `git diff --quiet 72f0720 HEAD -- package.json package-lock.json convex/ scripts/ docs/ming lib/ming-kb.ts` is clean (exit 0). The phase commit edits copy and prompt text only (`scripts/tavus-pal.mjs` identity paragraph; `convex/lib/tavus.ts` role and greeting lines; `convex/meetings.test.ts` two deletions; copy in `lib/content.ts`, `app/book/page.tsx`, `components/booking/BookingFlow.tsx`, `app/api/meetings/route.ts`, `emails/`, `docs/ming/` and `README.md`). |
| 6 | Residual guard hits only kept files, and no visitor surface reintroduces the host claim since the phase | ✓ VERIFIED (static) | Hit set enumerated under truth 1. Added lines since the baseline (`git diff 5bdc8fb^ HEAD -- . ':!.planning'`, `+` lines matching the host pattern) are two: (a) `lib/content.ts:1259`: phase 44 rewrote the `/book` meta description (dropped "a 30-minute" and "founder") and kept "Our SI Solutions Architect host takes the brief" under D-14 (kept and flagged). (b) `lib/voice-agent.ts:54`: the voice-phone if-asked answer ("an SI host, not a person"). `lib/voice-agent.ts` was added in `41d3237`, after `5bdc8fb^`, outside the named phase surfaces and kept under D-02. Since 72f0720 the only changed covered lines are `lib/content.ts:2057` and `README.md:11`, neither adds a host phrase. |
| 7 | Ming's name in the room and on the call keeps its title (D-11 and SC2) | ✓ VERIFIED (static) | `components/draft/MingRoom.tsx:1553,1558,1692` and `components/draft/CallVisuals.tsx:93` keep "{AGENT} · SI Solutions Architect" (`:1553` and `:1558` as visually-hidden text). `lib/call-visuals.test.ts:28` still pins it, unchanged. |
| 8 | Knowledge base and live-config files are internally consistent at HEAD (SC3 source side) | ✓ VERIFIED (static) | The KB greeting and FAQ rewrites are present at HEAD. `docs/ming/06-faq-and-objections.md:77` reads "On the call itself, the conversation is transcribed so Ove can follow up …" with no host restatement. If-asked answers are kept (D-02): `docs/ming/00-ming-brief.md:9` and `:64`, `docs/ming/05-engagement-model-and-boundaries.md:48`, `docs/ming/08-speech-and-edge-cases.md:13` and `docs/ming/18-how-to-probe-by-customer-type.md:152`. `docs/ming/00-ming-brief.md:1` keeps the title "Ming Chen: SI Solutions Architect" (D-11 title, not a host restatement). The KB is built from `docs/ming` by `lib/ming-kb.ts:7` (`KB_DIR`), loaded by `scripts/tavus-pal.mjs:14`. |

**Score:** 8/8 code truths verified (0 present, behavior-unverified)

### Success criteria status

| SC | Criterion | Verdict |
| -- | --------- | ------- |
| 1 | Visitor-facing copy says Ming, metadata flagged | ✓ VERIFIED (truths 1, 6) |
| 2 | Disclaimers unchanged | ✓ VERIFIED (truths 2, 7); non-SI privacy lines changed by later phases noted, not a phase-44 change |
| 3 | What Ming says | ✓ VERIFIED (truth 3, token budget from log); live greeting grade OPEN (owner) |
| 4 | Tests, lint, build, preflight; assertions deleted; build scan | ✓ VERIFIED (truth 4), with the build-scan caveat under Evidence basis |
| 5 | Operator re-provision and recrawl; both `--check` exit 0; every `swc-ming` document ready | ⚠ OPEN (operator, owner-authorised; see WORD-03 below) |

### Deferred Items

Phase 34 is deferred and out of scope for this record. No deferred items are attributed to phase 44.

### Open owner and operator items (phase 44)

These stay OPEN. None is marked passed.

1. **Live-call greeting grade (owner).** The owner has to hear the spoken disclosure and greeting on a live Tavus call, in the phase 40 session. No provider call was made by this verifier.
2. **D-14 keep decision (owner).** The /book meta description (`lib/content.ts:1259`), the guide frontmatter (`content/guides/ai-hosted-intro-call.md:2,3,7`) and the guide disclosure sentence (`content/guides/ai-hosted-intro-call.md:19`) are kept and flagged. Lines and text are unchanged at HEAD e453dcc. The owner decides whether they stay. `lib/llms.ts:34` (site index consent wording, unchanged by phase 44) and `components/account/MemberStudio.tsx:19,463` (see Evidence limits) are recorded for the same review.
3. **WORD-03 re-provision and recrawl (operator).** Owner-authorised 2026-10-14 under the phase 38 scope. It has not been run, and the recorded result no longer describes HEAD (see below).

### WORD-03 — live state is not current

The 2026-10-14 record in `aimee-44-06-SUMMARY.md:89-90` (meet `p3d4964b89c3`: 0 drift, 102 ok, 1 unknown; voice `p59f24f7ac73`: 0 drift, 101 ok, 1 unknown; 38 `swc-ming` documents ready) describes the tree `5bdc8fb` that was live at that time. Commits made after it change the source that the live PALs and knowledge base are built from:

- `scripts/tavus-pal.mjs` changed in `6eeb67e` (2026-10-15), `914669a` (2026-10-27), `1cdf374` (2026-10-30), `3c8807c` (2026-10-31) and `3dcb439` (2026-10-31).
- `convex/lib/tavus.ts` changed in `8a3a2be` (2026-10-28) and `1cdf374` (2026-10-30).
- `docs/ming/` changed after `5bdc8fb` in `6eeb67e`, `aecdb2c`, `914669a`, `1cdf374`, `3dcb439`, `5b1d1a5`, `fe2a962`, `6d5fd98` and `7cf99ec` (2026-11-01). Files `01`, `02`, `03` and `29` changed in `6d5fd98` and `7cf99ec`, after `7b06010`.
- `lib/ming-kb.ts`, which builds the knowledge base from `docs/ming` (`scripts/tavus-pal.mjs:14` loads it), changed in `3c8807c` (2026-10-31). It is not in `covered_files`.

So the live PALs and recrawled documents will carry drift. The recorded zero-drift result is not evidence about HEAD. The four commits since f3f152e (`95377c6`, `72f0720`, `28e19a9`, `e453dcc`) change no file under `docs/ming/`, `lib/ming-kb.ts`, `scripts/tavus-pal.mjs` or `convex/lib/tavus.ts`, and no prompt-input definition: `lib/content.ts:2057` is a tool FAQ answer, while the prompt reads only the first sentence of each tool `definition` (`scripts/tavus-pal.mjs:146-148`). The operator run (`node scripts/tavus-pal.mjs --check` and `--check --outbound`, plus a recrawl of changed documents) has to be repeated before SC5 can be marked passed.

## Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `convex/lib/tavus.ts` | Role line and greeting without SI title | ✓ VERIFIED | `:91`, `:109` |
| `scripts/tavus-pal.mjs` | Identity paragraph without SI host title; disclosures and hard rules unchanged | ✓ VERIFIED | `:173` identity; `:342-344` disclosure fields; `:222`, `:499` if-asked answer and guardrail (SI Solutions Architect wording kept as disclosure) |
| `convex/meetings.test.ts` | Two wording pins deleted, none re-pinned | ✓ VERIFIED | `5bdc8fb` deletes exactly two lines and adds none; no host or Architect pin at HEAD |
| `lib/legal.ts` | SI disclaimer lines unchanged | ✓ VERIFIED | SI lines `:72,90,109,233,235,266` present and identical to baseline |
| `components/draft/MingRoom.tsx` | Pre-join notice and name tags unchanged | ✓ VERIFIED | `:1853` identical; `:1553,1558,1692` kept |
| `docs/ming/*` | Greeting examples say "I'm Ming"; FAQ says Ming | ✓ VERIFIED (static) | `13-17`, `32-36` line 13; `06:77` FAQ; live state not re-checked (WORD-03) |
| `app/api/meetings/route.ts`, `components/booking/BookingFlow.tsx`, `app/book/page.tsx` | Booking hints and invite description say Ming | ✓ VERIFIED | Each uses the `AGENT` constant, which is `"Ming"` (`convex/lib/site.ts:4`): `route.ts:137` (invite description), `BookingFlow.tsx:338` (hint), `book/page.tsx:15` (label) |

## Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| Residual guard | kept files only | `git grep` across tree | WIRED | Truth 1 |
| `callContext` role line | both channels | `convex/lib/tavus.ts:91` shared by room and voice | WIRED | Single source |
| Identity paragraph | PAL system prompt | `scripts/tavus-pal.mjs:173` in `systemPrompt` | WIRED | Dry-run budget covers both profiles |
| Consent gate | visitor mail and calendar | consent literal in `lib/content.ts:1296`, `app/api/meetings/route.ts` | WIRED | Byte-identical to baseline |
| Edited KB docs | live calls | WORD-03 re-provision and recrawl | NOT WIRED (operator open) | Recorded only for 2026-10-14; later docs, KB builder and prompt changes not yet pushed |

## Data-Flow Trace (Level 4)

Not applicable beyond the consent-gate link. The phase edits static copy and prompt strings. The prompt's product and tool lines come from `lib/content.ts`, and only the first sentence of each definition (and tool names) is used; those sentences did not change for the Ming copy.

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Residual guard hits only kept files | `git grep -n -i -E "SI host\|SI \(Super Intelligence\) host\|SI-hosted\|Architect host"` at HEAD, excluding `.planning` (truth 1) | 18 hits, all in kept surfaces | ✓ PASS (static) |
| Greeting introduces "I'm Ming" with no title | `sed -n '109p' convex/lib/tavus.ts` at HEAD | `:109` | ✓ PASS (static) |
| Role line says "just Ming" | `sed -n '91p' convex/lib/tavus.ts` at HEAD | `:91` | ✓ PASS (static) |
| Disclosure fields identical to baseline | `git show 5bdc8fb^:scripts/tavus-pal.mjs` vs HEAD `disclosure_type`, `verbal_disclosure`, `visual_disclosure` | identical | ✓ PASS (static) |
| Consent line identical to baseline | diff of `5bdc8fb^:lib/content.ts` and HEAD `consent:` | identical | ✓ PASS (static) |
| Pre-join notice identical to baseline | diff of `5bdc8fb^:components/draft/MingRoom.tsx:1777` and HEAD `:1853` | identical | ✓ PASS (static) |
| SI lines of legal identical to baseline | diff of `SI host\|SI (Super` lines, `5bdc8fb^` vs HEAD | identical | ✓ PASS (static) |
| Dry-run prompts under 5,000 tokens | `/tmp/swc-orch/preflight-28e19a9.log` | meet 4957, voice 4950, phone 1762 | ✓ PASS (log) |
| Production build output has no host phrasing outside kept surfaces | read-only grep of existing `.next/` | Hits only in kept surfaces (D-14 `/book` meta and consent, terms and privacy, MingRoom pre-join notice, `llms*.txt`) | ✓ PASS (build output, not rebuilt) |

## Evidence limits

- The live PALs and the Tavus knowledge base were not checked. The WORD-03 record predates the commits listed above. `--check` was not run.
- The `.next/` scan covers existing output only. The `.next/dev/` cache holds older host-phrase text and was excluded. The `.next/` tree is attributed to the 28e19a9 preflight build by timing (mtime 02:48:44Z-02:49:05Z, between the 28e19a9 and e453dcc commits), not by a build log.
- The dry-run token counts come from the 28e19a9 preflight log. They match the 95377c6, 72f0720 and earlier figures.
- The greeting opens with "Hi {firstName}, great to meet you." before "I'm Ming." The salutation is unchanged from baseline. It is not a title, so truth 3 is marked verified on the "I'm Ming, no title" reading.
- `lib/voice-agent.ts:54` keeps the if-asked answer "an SI host, not a person" in the voice-phone prompt. The file was added in `41d3237`, outside the named surfaces, and kept as a disclosure. It does not block the code truths and is recorded for the owner's D-14 review.
- `lib/llms.ts:34` (not in `covered_files`, unchanged by the phase) repeats the consent wording "hosted by an SI video agent (powered by Tavus)" in the machine-readable site index. It is disclosure-style copy and was not changed by phase 44; it is recorded here for the owner's D-14 review.
- `components/account/MemberStudio.tsx:19` ("an interactive SI Solutions Architect (Tavus PAL)" service description) and `:463` ("SI Agent: Tavus PAL (Ming Chen)" label) are visitor-facing account copy outside `covered_files`. Both wordings are unchanged since `5bdc8fb^` (only line numbers moved). They use the D-11 title or a product label, not a host restatement. Phase 44 did not change them. They are recorded for the owner's D-14 review.
- `lib/ming-plan-flows.ts:13` keeps the step label "3. SI video meeting" (a process label). Phase 44 changed its description from "The SI host meets" to `${AGENT} meets`.
- `docs/ming/00-ming-brief.md:1` titles the brief "SI Solutions Architect". That is the D-11 role title kept on name tags, not a host restatement.
- `content/blog/bots-vs-agents.md:143` and `lib/example-build-plans.ts:312` changed between ba45a5d and HEAD ("two automatic rework loops"). Neither file is in `covered_files`, neither contains a host phrase, and neither changes the digest. `docs/auth/bundle-size.md` (f3f152e) is likewise outside the covered set.
- The residual pattern in truth 1 does not match "SI video agent" (the consent literal, truth 2) or "Super Intelligence host" (`docs/ming/00-ming-brief.md:64`). Both were read by hand and are kept disclosures.
- Live-call behaviour, the owner's greeting grade and the D-14 decision cannot be verified by any static check.

---

_Verified: 2026-11-01T02:50:48Z_
_Verifier: Claude (gsd-verifier)_
