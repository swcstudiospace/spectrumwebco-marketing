---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
verified: "2026-11-10T18:56:51Z"
status: "human_needed"
score: "8/8 code truths verified at HEAD a0104f6 (static reads and diffs against baseline 5bdc8fb^, git blob identity for unchanged covered files, existing .next build output scan, whole-tree offline preflight evidence supplied by the orchestrator); WORD-03 operator re-provision and recrawl OPEN (not run); live-call greeting grade OPEN for the owner; D-14 keep decision OPEN for the owner; guide line 21 wording confirmation kept OPEN for the owner"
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
  - app/llms.txt/route.ts
  - components/booking/BookingFlow.tsx
  - components/draft/CallVisuals.tsx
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
  - docs/ming/08-speech-and-edge-cases.md
  - docs/ming/13-mock-meeting-video-intake.md
  - docs/ming/14-mock-meeting-convex-and-supabase.md
  - docs/ming/15-mock-meeting-rag-assistant.md
  - docs/ming/16-mock-meeting-consented-voice.md
  - docs/ming/17-mock-meeting-member-dashboard.md
  - docs/ming/18-how-to-probe-by-customer-type.md
  - docs/ming/26-meeting-invites.md
  - docs/ming/27-call-visuals.md
  - docs/ming/29-products-services-tools.md
  - docs/ming/README.md
  - emails/MeetingConfirmed.tsx
  - emails/MeetingInvite.tsx
  - emails/MeetingNotification.tsx
  - lib/call-visuals.test.ts
  - lib/content.ts
  - lib/legal.ts
  - lib/llms.ts
  - lib/ming-plan-flows.ts
  - lib/rigs/meta.ts
  - lib/rigs/states/booth.ts
  - lib/tools.test.ts
  - lib/voice-agent.ts
  - scripts/render-emails.tsx
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:02f7f7906228497e053a545c8d7960949db10dd9df3d1d5b334d04c4456ebd7b"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: "human_needed"
  previous_score: "8/8 code truths verified at HEAD 6eaa6b3"
  previous_digest: "v3:sha256:49429d10fc739685cba33b8d6ea7573bcd0dd2708f7fa4f08a8fcba0ffa5ae62"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "HEAD moved from 6eaa6b3 to a0104f6 (the merge of origin/feat/mob-closeout-2 onto the branch; about 280 files changed in the range, most outside this phase). Six covered source files and one covered test file changed since 6eaa6b3: app/api/meetings/route.ts, components/booking/BookingFlow.tsx, components/draft/MingRoom.tsx, convex/lib/tavus.ts, convex/meetings.test.ts, lib/rigs/meta.ts, scripts/tavus-pal.mjs. None of those changes edits phase 44 copy, prompt text, disclaimers or the pinned assertions (see Changes since the prior verified HEAD). The other 48 covered files are byte-identical at a0104f6 and at 6eaa6b3 (git diff --quiet). The covered digest changed because of those seven files. Every verdict below was re-derived at a0104f6; none is copied from the prior record except where a file's blob is identical to the one verified at 6eaa6b3, which is stated in the row."
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and the greeting say the call is transcribed; the greeting introduces her as \"I'm Ming\" with no title, and she says what she is again only if asked, without sounding evasive"
    why_human: "Spoken behaviour on a live Tavus call cannot be verified by static reads, a build, a test or a dry run; this verifier called no provider"
  - test: "Decide the D-14 kept-and-flagged surfaces: the /book meta description (lib/content.ts:1259), the guide frontmatter (content/guides/ai-hosted-intro-call.md:2, 3 and 7) and the guide body disclosure (content/guides/ai-hosted-intro-call.md:19); also lib/voice-agent.ts:54, lib/llms.ts:34 and components/account/MemberStudio.tsx:19 and 464 for the same review"
    expected: "Owner confirms keep (share previews and metadata reach people with no disclaimer in view, and the body sentence is a disclosure) or asks for a follow-up edit"
    why_human: "Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it"
  - test: "Owner confirmation of guide line 21 (content/guides/ai-hosted-intro-call.md:21, changed by 3f2c2c0): confirm \"She keeps notes between calls you join from the link in your email.\" is the intended wording"
    expected: "Owner keeps the wording. The code at HEAD gates notes on emailVerifiedAt, which is set only when the emailKey that arrives in the emailed link matches (convex/room.ts:80-83, :94; convex/draft.ts:228; convex/memory.ts:29), so the wording matches the behaviour. The owner confirms this is the intended product rule"
    why_human: "Product intent for which calls carry notes is an owner decision; this item is kept open per the verification rule even though the orchestrator note of 2026-11-04 recorded the code basis"
  - test: "Operator WORD-03: after HEAD is deployed (the recrawl reads production /ming/kb), run node scripts/tavus-pal.mjs --apply (meet PAL, with the documents recrawl) and node scripts/tavus-pal.mjs --apply --outbound (voice PAL), then node scripts/tavus-pal.mjs --check and node scripts/tavus-pal.mjs --check --outbound, and confirm every swc-ming document is ready"
    expected: "Both --check commands exit 0 with zero drift and every swc-ming document is ready. Every write passes --apply: a run without --apply only previews and writes nothing; --check rejects --apply. Secret handling per CONTEXT D-09 (Sydney Convex loyal-scorpion-703 with --deployment, env -u CONVEX_DEPLOY_KEY, secrets only in the child environment, names and ids only in records). The 2026-10-14 result in aimee-44-06-SUMMARY.md describes an older tree and is not evidence about HEAD a0104f6"
    why_human: "Provider write and read operations on live PALs and the Tavus knowledge base, owner-authorised 2026-10-14 under the phase 38 scope; not run by this verifier"
---

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-11-10T18:56:51Z
**Commit verified against:** a0104f6 (`Merge remote-tracking branch 'origin/feat/mob-closeout-2' into feat/mob-closeout-2`, on feat/mob-closeout-2). Working tree was clean (`git status --short` empty) at verification time.
**Status:** human_needed
**Re-verification:** Yes. The prior record was verified at 6eaa6b3 (digest 49429d10). This record covers committed HEAD a0104f6 only. The verifier wrote nothing except this file. No product code, copy, config, STATE.md or ROADMAP.md was edited. No build, test, lint, deploy, provider call, PAL write or knowledge-base write was run by this verifier.

## Owner and operator items (all open)

1. **Live-call greeting grade (owner).** The owner has to hear the Tavus spoken disclosure and then the greeting on a live call (phase 40 session). Open.
2. **D-14 keep decision (owner).** Kept and flagged, with current text at HEAD: the `/book` meta description (`lib/content.ts:1259`); the guide frontmatter (`content/guides/ai-hosted-intro-call.md:2,3,7`); the guide disclosure sentence (`:19`, D-02). Also recorded for the same review, outside the phase inventory: `lib/voice-agent.ts:54`, `lib/llms.ts:34`, and `components/account/MemberStudio.tsx:19` and `:464`. Open.
3. **Guide line 21 wording (owner confirmation).** `content/guides/ai-hosted-intro-call.md:21` reads "She keeps notes between calls you join from the link in your email." The code at HEAD matches the wording: `convex/room.ts:80-83` and `:94` set `emailVerifiedAt` only when `emailKeyMatches(meeting.emailKey, args.emailKey)` holds, `convex/draft.ts:228` and `convex/memory.ts:29` require `emailVerifiedAt` before tagging notes by the meeting email. Kept open for the owner's confirmation of intent. Not a phase 44 success criterion.
4. **WORD-03 re-provision and recrawl (operator).** Owner-authorised 2026-10-14 under the phase 38 scope. Not run here. The 2026-10-14 record in `aimee-44-06-SUMMARY.md` describes an older tree and is not evidence about HEAD a0104f6.

## Changes since the prior verified HEAD (6eaa6b3)

Covered files that differ between `6eaa6b3` and `a0104f6` (`git diff 6eaa6b3 a0104f6 -- <covered paths>`): seven files. None edits a phase 44 copy line, prompt sentence, disclaimer or pinned assertion.

- `app/api/meetings/route.ts` (+2 −1): `must()` guard around the contact-need lookup. Booking code, no copy.
- `components/booking/BookingFlow.tsx` (+2 −1): `must()` guard around the day-slot label. No copy change.
- `components/draft/MingRoom.tsx` (+33 −3): board session key, scene validation for the server-selected scene, and an `{floatingBoard.ended}` overlay. The name tags and pre-join notice are unchanged; they moved from lines 1559/1564/1698/1859 to 1588/1593/1727/1888 because of the added lines.
- `convex/lib/tavus.ts` (+1 −1): `firstName` now cuts at the first space with `.replace(/ .*/, "")` instead of `.split(" ")[0]`. The two forms are equivalent for every input (both cut at the first space, both return "" for an empty result, and the fallback `|| "there"` is unchanged). The greeting and role lines are unchanged (`:90`, `:108`, `:109`).
- `convex/meetings.test.ts` (+75): one new sweep test for plan-text retries. No phase 44 assertion added, removed or re-pinned. `custom_greeting` pin still asserts only `"this call is transcribed"` (`:210`).
- `lib/rigs/meta.ts` (+3 −2): `phoneSpan` added to the wire rig. The `title` and `spec` strings are unchanged.
- `scripts/tavus-pal.mjs` (+4 −3): the `API_TIMEOUT_MS` constant is declared earlier, above the `--connector-add` dispatch, and removed from its old place below. The prompt text did not change: the identity paragraph moved from `:185` to `:189` and the hard rule from `:234` to `:238`, a shift of exactly the four inserted lines.

The other 48 covered files are byte-identical at `a0104f6` and `6eaa6b3` (`git diff --quiet` per path). For those, the verdicts recorded at 6eaa6b3 carry by blob identity, and the rows below say so where they rely on it.

Package and lock files: `git diff --stat 6eaa6b3 a0104f6 -- package.json package-lock.json pnpm-lock.yaml yarn.lock bun.lock` is empty. No new dependency.

## Evidence basis

- **Static, at HEAD.** `git grep` and `git show` at `a0104f6`, compared with the pre-phase baseline `5bdc8fb^` (d55b86e) and with the phase commit `5bdc8fb`.
- **Blob identity.** 48 covered files byte-identical to the 6eaa6b3 record (see above).
- **Whole-tree gate (supplied by the orchestrator for this HEAD).** Offline preflight `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` passed at a0104f6: lint, Convex typecheck, 4469 of 4469 Vitest tests, keyless Next build (298 pages; two pre-existing `lib/blog.ts:149` tracing warnings). Earlier full Playwright run before the merge: 397 of 397 passed, including `e2e/booking-conflict.spec.ts:164` and `e2e/case-study-stage.spec.ts:213`. This verifier did not re-run any of these.
- **Built output (read-only scan).** The existing `.next/` directory (mtime 2026-11-10 18:53, one minute after the HEAD commit at 18:52 UTC) was scanned with `grep -r -o -a`. Every host-phrase hit is on a kept surface (see truth 1). Provenance of `.next` is by timestamp only.
- **Digest.** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing <43 covered source paths not under .planning/>` at a0104f6, with the working tree clean. The `covered_digest` above is the tool's output, copied verbatim. The tool adds the phase's 12 PLAN and SUMMARY files to `covered_files`.
- **Not run (method).** Lint, typecheck, the full suite, build, `npm run preflight` and Playwright were not run by this verifier. The offline dry run of `scripts/tavus-pal.mjs` was not re-run; the prompt budget is carried from the 6eaa6b3 dry run, because the prompt text is unchanged (see the line shift above). No `--check` (live read), no Tavus, Convex, Resend, Twilio, Supabase or xAI call, no deploy, no PAL provision, no migration, no push or PR.

## Goal Achievement

### Observable Truths

| # | Truth (success criterion) | Status | Evidence |
|---|---|---|---|
| 1 | Visitor-facing copy says "Ming" (SC1) | ✓ VERIFIED (static at a0104f6) | Residual guard `git grep -n -i -E "SI host\|SI video host\|SI video agent\|SI Solutions Architect host\|Architect host\|an SI host\|Super Intelligence host\|SI-hosted\|SI \(Super Intelligence\) host" a0104f6 -- . ':!.planning'` returns 28 hits, the same count as at 6eaa6b3. Every hit is a kept surface: `components/draft/MingRoom.tsx:1888` (pre-join notice, D-02); `content/guides/ai-hosted-intro-call.md:2,3,7` (frontmatter, D-14 flagged) and `:19` (disclosure, D-02); `docs/ming/00-ming-brief.md:9,64`, `05:48`, `08:13`, `18:152` (if-asked and disclosure answers, D-02); `lib/content.ts:1259` (`/book` meta, D-14 flagged) and `:1296` (consent, D-02); `lib/legal.ts:70,72,90,109,232,233,235,266` (terms and privacy, D-02; blob identical to 6eaa6b3); `lib/llms.ts:34` (llms.txt line, D-02). The retired phrases are absent: "our SI host" in the booking hint, stage labels, plan flow, invitation and notification emails, calendar invite description and the introducing blog post. The sentence "Ming is an SI video host built on Tavus." is absent from `docs/ming` (count 0). Built-output scan of the existing `.next/` shows the same kept surfaces only (the `/book` meta, the guide, the consent line, the pre-join notice, the terms and privacy copy, llms.txt and the voice-agent answer). |
| 2 | Every disclaimer is unchanged word for word (SC2) | ✓ VERIFIED (static at a0104f6) | `scripts/tavus-pal.mjs:358` (`disclosure_type: "always"`), `:359` (`verbal_disclosure`), `:360` (`visual_disclosure`), each once, verbatim against baseline. Consent `lib/content.ts:1296` contains "I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed" count 1 at baseline and at HEAD. Pre-join notice `components/draft/MingRoom.tsx:1888` ("is an SI (Super Intelligence) host, not a person. The call is transcribed so Ove can follow up personally") count 1 at baseline and at HEAD. `lib/legal.ts` is byte-identical to 6eaa6b3, where every baseline "SI " line was confirmed verbatim. |
| 3 | What Ming says (SC3) | ✓ VERIFIED (static at a0104f6; prompt budget carried from 6eaa6b3) | Per-call greeting `convex/lib/tavus.ts:108`: "Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. I started at ${BRAND} ...", no title; `:109` "Quick heads-up: this call is transcribed so ${FOUNDER...} can follow up with you personally". Per-call role line `convex/lib/tavus.ts:90`: "You are the Solutions Architect for this call. Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked." PAL identity paragraph `scripts/tavus-pal.mjs:189` ("You are ${AGENT} ${AGENT_SURNAME}, the Solutions Architect who hosts intro calls for ${BRAND}"). The "are you a person" instruction `scripts/tavus-pal.mjs:238` is untouched: "say clearly that you're ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person". KB opener `docs/ming/00-ming-brief.md:5` ("Ming Chen (Ming on the site and on calls) is the Solutions Architect who hosts intro calls for Spectrum Web Co"). KB greeting examples `docs/ming/13` to `17` line 13 "Hi, I'm Ming." Prompt budget: the offline dry run at 6eaa6b3 gave 19,828 characters (about 4,957 tokens) for meet and 19,799 characters (about 4,950 tokens) for voice, both under 5,000 tokens. The prompt text is unchanged at a0104f6 (see Changes), so the figure carries; it was not re-run. Live greeting grade OPEN (owner item 1). |
| 4 | Tests, lint, build and preflight pass; the two wording pins are deleted, not re-pinned; build scan clean (SC4) | ✓ VERIFIED (whole-tree gate at a0104f6, supplied by the orchestrator; pins and build scan checked here) | Offline preflight at a0104f6 passed (lint, typecheck, 4469 of 4469 Vitest, keyless build of 298 pages). Pins: baseline `convex/meetings.test.ts` contained "You are the SI Solutions Architect for this call."; at a0104f6 `git grep -c "SI Solutions Architect for this call"` is 0. The `custom_greeting` pin on "SI Solutions Architect" is gone (`toContain("SI` count 0). The transcription assertion `convex/meetings.test.ts:210` ("this call is transcribed") is kept. Build scan: the existing `.next/` output has host phrasing only on the D-14 flagged `/book` meta and the kept disclosure surfaces listed in truth 1. The source-level scan is clean outside those surfaces. |
| 5 | No new dependency, provider call or secret was added by the phase | ✓ VERIFIED (static) | `git diff --stat 6eaa6b3 a0104f6 -- package.json package-lock.json pnpm-lock.yaml yarn.lock bun.lock` is empty. The phase diff (`git diff 5bdc8fb^ 5bdc8fb -- . ':!.planning'`) edits copy and prompt text only. No env var, fetch or secret is added by the phase's code. |
| 6 | Residual guard hits only kept files; no visitor surface reintroduces the host claim since the phase (SC1 and SC2) | ✓ VERIFIED (static at a0104f6) | Hit set under truth 1, all kept. The changed covered files since 6eaa6b3 (Changes section) contain no host phrase. |
| 7 | Ming's name in the room and on the call keeps its title (SC2 D-11 of phase 44 = name tag) | ✓ VERIFIED (static) | `components/draft/MingRoom.tsx:1588,1593,1727` ("{AGENT} · SI Solutions Architect"); `components/draft/CallVisuals.tsx:93`; `lib/call-visuals.test.ts:28` asserts `${AGENT} · SI Solutions Architect` and is unchanged. The test file is byte-identical to 6eaa6b3. |
| 8 | Knowledge base and live-config files are internally consistent at HEAD (SC3 source side) | ✓ VERIFIED (static at a0104f6) | `docs/ming/00-ming-brief.md:5` identity "the Solutions Architect who hosts intro calls for Spectrum Web Co"; the sentence "Ming is an SI video host built on Tavus." is absent (count 0). `docs/ming/06-faq-and-objections.md` and `docs/ming/26-meeting-invites.md` are byte-identical to 6eaa6b3 (carried). The live corpus in Tavus was not checked (WORD-03, owner item 4). |

**Score:** 8/8 code truths verified at a0104f6. Truth 3's live greeting and truth 2's spoken disclosure are human items; the operator step (WORD-03) and the D-14 decision are open.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `convex/lib/tavus.ts` | Per-call greeting and role line without host title | ✓ VERIFIED | `:90`, `:108`, `:109`; `firstName` change is behaviour-equivalent |
| `scripts/tavus-pal.mjs` | Identity paragraph, disclosure fields, if-asked rule | ✓ VERIFIED | `:189`, `:238`, `:358` to `:360`; timeout hoist only |
| `components/draft/MingRoom.tsx` | Pre-join notice kept; name tag kept | ✓ VERIFIED | `:1888` pre-join notice; `:1588,1593,1727` name tag |
| `lib/content.ts` | Consent line kept; `/book` meta flagged | ✓ VERIFIED | `:1296` consent kept; `:1259` meta flagged for D-14 |
| `convex/meetings.test.ts` | Old wording pins deleted; transcription assertion kept | ✓ VERIFIED | `:210` kept; old pins count 0 |
| `docs/ming/00-ming-brief.md` and `docs/ming/13` to `17` | KB identity and greeting examples say Ming | ✓ VERIFIED | `00:5`; `13` to `17` line 13 "Hi, I'm Ming." |
| `lib/legal.ts`, `lib/llms.ts:34`, `lib/voice-agent.ts:54` | Disclosures kept; `llms.ts` and voice-agent flagged for D-14 | ✓ VERIFIED (kept) | `legal.ts` byte-identical to 6eaa6b3; the llms and voice-agent lines are the owner's D-14 review items |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `convex/lib/tavus.ts` `greeting()` | Tavus per-call context | greeting string joined into the call context | ✓ WIRED | Unchanged wiring since 6eaa6b3 |
| `scripts/tavus-pal.mjs` identity and disclosure fields | PAL system prompt and `disclosure_type` | `authored.*` mapping (`:1386` to `:1388`) | ✓ WIRED | Unchanged; the dry run of 6eaa6b3 showed the identity sentence and `verbal_disclosure` once each |
| `emailVerifiedAt` gate | Notes carry-over (guide line 21) | `convex/room.ts:80-83,94`; `convex/draft.ts:228`; `convex/memory.ts:29` | ✓ WIRED | Confirms the orchestrator note: notes are keyed to the meeting email only once the emailed link's key verifies. Owner item 3 stays open |

### Data-Flow Trace (Level 4)

Not applicable beyond the greeting and prompt strings above: the greeting is a literal template fed from `visit.name` (already trimmed by `visitorText`), and the prompt is authored text. No new data source.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Residual guard hits only kept files | `git grep` as in truth 1, a0104f6 | 28 hits, all kept | ✓ PASS (static) |
| Disclosure fields verbatim | `grep -n` on `scripts/tavus-pal.mjs` at a0104f6 | lines 358 to 360 present | ✓ PASS (static) |
| Consent line and pre-join notice identical to baseline | substring counts in `5bdc8fb^` and a0104f6 | 1 and 1 for each | ✓ PASS (static) |
| Old pins gone | `git grep -c "SI Solutions Architect for this call"` | 0 | ✓ PASS (static) |
| Greeting and role line | `convex/lib/tavus.ts:90`, `:108` | "I'm ${AGENT}." and "Introduce yourself as just ${AGENT}" | ✓ PASS (static) |
| Prompt budget | offline dry run at 6eaa6b3 (prompt text unchanged) | 4,957 and 4,950 tokens | ✓ PASS (carried, not re-run) |
| Built output host phrasing | read-only scan of `.next/` | kept surfaces only | ✓ PASS (existing build output) |

## Human Verification Required

### 1. Live-call greeting grade

**Test:** On a live intro call (phase 40 session), listen to Ming's opening.
**Expected:** The Tavus spoken disclosure plays first and says she is an SI host and not a person; the on-screen disclosure and the greeting say the call is transcribed; the greeting opens "I'm Ming" with no title; she says what she is again only if asked, without sounding evasive.
**Why human:** Spoken behaviour on a live call cannot be verified by static reads, a build, a test or a dry run.

### 2. D-14 keep decision

**Test:** Review `lib/content.ts:1259` (`/book` meta description), `content/guides/ai-hosted-intro-call.md:2,3,7` (guide frontmatter), `:19` (guide disclosure sentence), and for the same review `lib/voice-agent.ts:54`, `lib/llms.ts:34`, `components/account/MemberStudio.tsx:19` and `:464`.
**Expected:** Owner confirms keep, or asks for a follow-up edit.
**Why human:** A deliberate scope decision reserved to the owner in CONTEXT D-14.

### 3. Guide line 21 wording

**Test:** Confirm `content/guides/ai-hosted-intro-call.md:21` ("She keeps notes between calls you join from the link in your email.") is the intended product rule.
**Expected:** Owner keeps the wording (the code gates notes on the verified emailed-link key at HEAD, see Key Link Verification), or asks for code or wording to change.
**Why human:** Intended product behaviour is an owner decision. Kept open per the verification rule.

### 4. WORD-03 re-provision and recrawl

**Test:** After HEAD is deployed, run `node scripts/tavus-pal.mjs --apply` (meet PAL, with documents recrawl) and `node scripts/tavus-pal.mjs --apply --outbound` (voice PAL); then `node scripts/tavus-pal.mjs --check` and `node scripts/tavus-pal.mjs --check --outbound`; confirm every `swc-ming` document is ready.
**Expected:** Both `--check` commands exit 0 with zero drift; every `swc-ming` document is ready. Secret handling per CONTEXT D-09.
**Why human:** Provider writes and reads on live PALs and the Tavus knowledge base, owner-authorised 2026-10-14. Not run here; the 2026-10-14 result is not evidence about a0104f6.

## Gaps Summary

No code gap. All eight code truths are verified at a0104f6. The phase is not `passed` because the live greeting grade (owner), the D-14 keep decision (owner), the guide line 21 confirmation (owner) and the WORD-03 operator step remain open. Success criterion 5 (WORD-03) is not met on live state.

---

_Verified: 2026-11-10T18:56:51Z_
_Verifier: Claude (gsd-verifier, Verify44)_
