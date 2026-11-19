---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
verified: "2026-11-19T03:15:00Z"
status: "human_needed"
score: "8/9 must-haves verified at main 35dd8bc: 7/8 code truths (static reads, offline dry runs and 5 targeted Vitest files 194/194 at 35dd8bc; truth 4 whole-tree gate not re-confirmed: CI on 35dd8bc did not start, billing) plus WORD-03 (SC5) VERIFIED on live state from the 2026-11-18/19 operator republish and recrawl; live-call greeting grade OPEN for the owner; D-14 and guide line 21 decided by the owner 2026-11-19 (closed)"
covered_files:
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-02-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-02-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-03-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-03-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-04-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-SUMMARY.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-PLAN.md
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-06-SUMMARY.md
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
covered_digest: "v3:sha256:6ad58278950924d6dd81c324695199627d506a0acbc860cffc3984a587b57c65"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: "human_needed"
  previous_score: "7/8 code truths verified at HEAD b8ab49f; WORD-03 OPEN"
  previous_digest: "v3:sha256:e000cbf6734662c216a58448e4bc379eb0bac48f1c40a18d5427de04ee57a0a1"
  gaps_closed:
    - "WORD-03 (SC5): both PALs re-provisioned in place from main and the swc-ming documents recrawled; both --check commands exit 0 with 0 drift; 48 documents ready"
  gaps_remaining: []
  regressions: []
  note: "Re-verified 2026-11-19 at main 35dd8bc (production deployment of 35dd8bc: Vercel success). Phase directory moved to .planning/milestones/v2.2-phases/, so covered_files paths changed. 24 covered files changed since b8ab49f; none adds, removes or edits a host phrase, disclaimer, greeting, role line or pinned assertion (the diff b8ab49f..35dd8bc of the covered files has no +/- line matching the host-phrase, disclosure or greeting patterns). Residual guard 30 hits: the 28 kept hits at b8ab49f plus 2 in docs/OWNER-ACTIONS-v2.2.md (new owner instruction doc, not visitor-facing). WORD-03 evidence is the orchestrator operator record of 2026-11-18/19; this verifier made no provider write and ran no --check."
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and the greeting say the call is transcribed; the greeting introduces her as \"I'm Ming\" with no title, and she says what she is again only if asked, without sounding evasive"
    why_human: "Spoken behaviour on a live Tavus call cannot be verified by static reads, a build, a test or a dry run; this verifier called no provider"
  - test: "Whole-tree gate at main 35dd8bc: run env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs (lint, Convex typecheck, full Vitest, keyless build), or re-run CI once Actions billing is restored"
    expected: "All pass at 35dd8bc. Truth 4 (SC4) then moves to VERIFIED at HEAD"
    why_human: "CI run 44446022647 on 35dd8bc (and the runs on a7f9337 and a5ea4cf) did not start: GitHub reports failed account payments or a spending limit. This verifier ran only 5 targeted Vitest files; the Vercel production build of 35dd8bc succeeded, which covers the build step only"
---

> Orchestrator note (2026-11-04). The owner item "guide line 21 scope" is closed. The memory gate is `emailVerifiedAt`. It is set only when `emailKeyMatches(meeting.emailKey, args.emailKey)` holds (`convex/room.ts:82-83` and `:94`), and that key arrives in the emailed link. `visitorTag` (`convex/draft.ts:228`) and `notes` (`convex/memory.ts:29`) both require `emailVerifiedAt` and tag memory by the meeting's email. So notes carry over only between calls joined from the emailed link with the same address, which is what `content/guides/ai-hosted-intro-call.md:21` says. No wording change. The earlier statement that the gate ignores the link was wrong. Status stays `human_needed`: the greeting grade, the D-14 decision and WORD-03 remain open.

> Owner decisions (2026-11-19, HITL). **D-14: soften.** Share previews and titles use "Ming", and only the guide's body disclosure sentence keeps "SI host". Changed on `chore/v22-closeout-records`: the `/book` meta description (`lib/content.ts:1259`, now "${AGENT}, our Solutions Architect, takes the brief"), the guide `title`, `description` and `seo_title` (`content/guides/ai-hosted-intro-call.md:2,3,7`, plus `updated`), and the `llms.txt` booking line (`lib/llms.ts:35`, which leads with Ming and keeps "(an SI video agent powered by Tavus)" in brackets). Kept as disclosures: the guide body (`:19`), `lib/legal.ts`, the booking consent line, and `lib/voice-agent.ts:54` (the never-claim-to-be-human instruction). `MemberStudio.tsx` lines are product copy (D-03), not previews, and stay. **Guide line 21: keep.** The owner confirmed that notes carry over only between calls joined from the emailed link, which is what the code does. Both items are closed.

# Phase 44: Just Ming — Drop the Repeated SI Host Phrasing Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exactly as it is
**Verified:** 2026-11-19T03:15:00Z (re-verification at main 35dd8bc, section below; the 2026-11-12 b8ab49f section and the 2026-11-10 a0104f6 body follow as history)
**Commit verified against:** a0104f6 (`Merge remote-tracking branch 'origin/feat/mob-closeout-2' into feat/mob-closeout-2`, on feat/mob-closeout-2). Working tree was clean (`git status --short` empty) at verification time.
**Status:** human_needed
**Re-verification:** Yes. The prior record was verified at 6eaa6b3 (digest 49429d10). This record covers committed HEAD a0104f6 only. The verifier wrote nothing except this file. No product code, copy, config, STATE.md or ROADMAP.md was edited. No build, test, lint, deploy, provider call, PAL write or knowledge-base write was run by this verifier.

## Re-verification 2026-11-19 (main 35dd8bc)

- **Status:** human_needed. WORD-03 (success criterion 5) is now met on live state. What remains open is the owner's live greeting grade, the owner's D-14 keep decision, the owner's confirmation of guide line 21, and a whole-tree gate at HEAD (truth 4).
- **Score:** 8 of 9 must-haves verified. Seven of the eight code truths were re-checked at 35dd8bc (truths 1, 2, 3, 5, 6, 7 and 8), and WORD-03 is verified on live state. Truth 4 is only partly re-confirmed (see below).
- **What HEAD is.** `origin/main` at 35dd8bc (#264), on top of a7f9337 (#262) and a5ea4cf (#263). Production runs 35dd8bc: GitHub deployment `Production 7902482999`, Vercel status "success". Nothing in `docs/ming`, `scripts/tavus-pal.mjs`, `convex/lib/tavus.ts`, `lib/` or `app/ming` changed between a5ea4cf and 35dd8bc, so the recrawl on 2026-11-18/19 read the same `/ming/kb` that main serves. A read-only fetch of `https://www.spectrumweb.co/ming/kb/00-ming-brief.md` and `05-engagement-model-and-boundaries.md` returned 200, and both match the repo files byte for byte. The removed sentence "SI video host built on Tavus" appears 0 times in the live 00 brief.
- **Covered files changed since b8ab49f.** 24 covered files changed in 33 commits: README, MingRoom, the blog post, `convex/lib/tavus.ts`, `convex/meetings.test.ts`, 14 `docs/ming` files, `lib/content.ts`, `lib/ming-plan-flows.ts`, `lib/rigs/meta.ts`, `lib/tools.test.ts`, `scripts/render-emails.tsx` and `scripts/tavus-pal.mjs`. I scanned the changed lines (`git diff b8ab49f 35dd8bc -U0` on the covered files) for host phrases, `SI (`, `SI Solutions`, "I'm Ming", "just Ming", `disclos` and `transcribed`. Nothing matched. The `tavus-pal.mjs` change renames products in one objective condition ("Swarm", "Substrate"). The `convex/lib/tavus.ts` change moves `participantTag` to HMAC. The MingRoom change adds `shareStarted`.
- **Residual guard (truths 1 and 6).** The same `git grep -i -E` as truth 1, run at 35dd8bc, returns 30 hits. 28 of them are the kept set recorded at b8ab49f. Their line numbers moved: MingRoom pre-join notice `:1896` (was `:1894`), name tags `:1596`, `:1601`, `:1735`. `lib/content.ts:1259` and `:1296`, the guide `:2,3,7,19`, `lib/legal.ts`, `lib/llms.ts:34`, `lib/voice-agent.ts:54` and `scripts/tavus-pal.mjs:238,312,359,360,515` did not move. The 2 new hits are `docs/OWNER-ACTIONS-v2.2.md:111` and `:124`. That file is the owner's live-call instruction pack, not a visitor surface, and it did not exist at b8ab49f.
- **Disclaimers (truth 2).** `scripts/tavus-pal.mjs:358` to `:360` are present verbatim. `lib/content.ts:1296` consent and the MingRoom pre-join notice are present. `lib/legal.ts` is byte-identical to b8ab49f.
- **What Ming says (truth 3).** The greeting is now at `convex/lib/tavus.ts:120` ("I'm ${AGENT}.", no title). The role line is at `:102` ("Introduce yourself as just ${AGENT}"). The PAL identity paragraph is still `scripts/tavus-pal.mjs:189`. **Prompt budget, re-run this time** with the offline `node scripts/tavus-pal.mjs --dry-run` in a clean env, which made no network write: meet 19,768 characters (about 4,942 tokens) and voice 19,739 characters (about 4,935 tokens). Both are under 5,000.
- **Truth 4 (gate), partial.** These parts are verified at 35dd8bc: `npx vitest run convex/meetings.test.ts lib/call-visuals.test.ts lib/tools.test.ts lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts` passed 5 of 5 files and 194 of 194 tests. `git grep -c "SI Solutions Architect for this call"` returns 0. `toContain("SI` in `convex/meetings.test.ts` returns 0. The transcription pin is at `convex/meetings.test.ts:222`. The Vercel production build of 35dd8bc succeeded. These parts are not verified: lint, Convex typecheck, the full Vitest suite and preflight. The verifier did not run them, and CI run 44446022647 on 35dd8bc did not start (GitHub annotation: "recent account payments have failed or your spending limit needs to be increased"). The CI runs on a7f9337 and a5ea4cf failed the same way. The local `.next/` dates from 2026-11-18 14:36, which is older than HEAD, so I did not use a build scan.
- **Name tags (truth 7).** `MingRoom.tsx:1596,1601,1735` and `CallVisuals.tsx:93` read "{AGENT} · SI Solutions Architect". `lib/call-visuals.test.ts` is byte-identical to b8ab49f and passed.
- **KB source (truth 8).** `docs/ming/06` and `26` are byte-identical to b8ab49f. The identity in `00` is unchanged, and the brief matches production (above).
- **WORD-03 (SC5): VERIFIED on live state.** The evidence is the orchestrator's operator record of 2026-11-18/19. This verifier made no provider write and ran no `--check`.
  - Env came from Convex Sydney `loyal-scorpion-703`. `node scripts/tavus-pal.mjs --apply` updated meet PAL `p3d4964b89c3` in place ("Updated Ming (meet)."): skills presentation, magic_canvas, internet_search and memory, plus 11 presentation decks, including substrate `d4-ec6706b1ff77` and swarm `d0-12d7a7af9b48`. `--outbound --apply` updated voice PAL `p59f24f7ac73`: skills internet_search and memory, pronunciation dictionary `pd_f526d67549bc4b7a`, the recap action pointing to `/api/tavus/webhook`, and 11 room tools. `TAVUS_CONNECTORS` kept the owner's linked Linear connector `cb-957c05c70ed8`.
  - All 52 `swc-ming` documents were recrawled. Then 4 stale pre-rename documents were deleted: `d1-8b68e477f2e6`, `d2-40653059df48`, `da-b095982e006d` and `de-58596c33285f`. That leaves 48 documents, all ready. The count is consistent with the dry run, which lists 37 `/ming/kb` documents; with the 11 decks that makes 48 [INFERENCE: the 48 split as 37 KB plus 11 decks].
  - `TAVUS_CHAPTER_DOCUMENTS` on Sydney was set to the 11-chapter map and read back identical.
  - `node scripts/tavus-pal.mjs --check` (meet) returned 0 drift, 102 ok and 1 unknown. `--check --outbound` (voice) returned 0 drift, 101 ok and 1 unknown. Both exited 0, and `chapter_documents` was ok. The "unknown" in each run is `layers.knowledge_base`, which the API does not report. The `--check` system_prompt hash matches the repo prompt, so the live prompt carries the phase 44 identity wording.
  - The 2026-10-14 result in `aimee-44-06-SUMMARY.md` is superseded by this run.
- **Still open (owner).** All of these are in the live session in `docs/OWNER-ACTIONS-v2.2.md` section 3. Item B.4 is the greeting grade: the Tavus disclosure says "SI host", then "I'm Ming" by first name, and the call is transcribed.
  1. **Greeting grade:** the owner hears it on the phase 40 live call (`docs/OWNER-ACTIONS-v2.2.md` section 3, item 4).
  2. **D-14 keep decision:** the `/book` meta (`lib/content.ts:1259`), the guide frontmatter (`content/guides/ai-hosted-intro-call.md:2,3,7`) and the guide disclosure (`:19`). Also for the same review: `lib/voice-agent.ts:54`, `lib/llms.ts:34` and `components/account/MemberStudio.tsx:20` and `:470` (were `:19`, `:464`). This decision is **not listed** in `docs/OWNER-ACTIONS-v2.2.md`. It needs adding there, or putting to the owner directly, before the milestone closes.
  3. **Guide line 21 wording:** this file is unchanged since b8ab49f.
- **Operator (open).** A whole-tree gate at 35dd8bc (preflight, or CI once billing is restored) to move truth 4 to VERIFIED.
- **Not run:** lint, typecheck, the full suite, preflight, Playwright, any provider write, `--check`, and any Convex env read. Edits were made only to this file.

## Re-verification at HEAD b8ab49f (2026-11-12)

- **Status:** human_needed (unchanged). Score 7/8: truths 1, 2, 3, 5, 6, 7, 8 re-checked by static reads and grep at b8ab49f; truth 4 not re-confirmed (gate not run at HEAD).
- **Residual guard:** 28 hits at b8ab49f, the same count as at a0104f6, all on kept surfaces.
- **Covered code changes since a0104f6:** `components/draft/MingRoom.tsx` (focus validation moved into `validSceneFocus`), `convex/lib/tavus.ts` (voice follow-up marker and room lookup), `convex/meetings.test.ts`. None edits a copy line, disclaimer or pinned assertion (checked at HEAD).
- **Line numbers moved at b8ab49f:** MingRoom pre-join notice is `:1894` (was `:1888`); name tags are `:1594`, `:1599`, `:1733` (were `:1588`, `:1593`, `:1727`). The tables below keep the a0104f6 line numbers.
- **Pinned or kept at HEAD:** greeting `convex/lib/tavus.ts:108-109`; role line `:90`; disclaimers `scripts/tavus-pal.mjs:358-360`; `convex/meetings.test.ts:211` transcription pin; `lib/content.ts:1296` consent; the old wording pin "SI Solutions Architect for this call" count 0.
- **Hotwords line** `scripts/tavus-pal.mjs:312` still reads "SI host". It is a D-02 byte-identical kept line per CONTEXT and the 04 SUMMARY, so it is not a gap.
- **Not run:** build, lint, tests, e2e, `scripts/preflight.mjs`, any provider or PAL call, any knowledge-base read or write.

## Owner and operator items (as of 2026-11-12; item 4 WORD-03 closed 2026-11-19, see the section above)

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
| 4 | Tests, lint, build and preflight pass; the two wording pins are deleted, not re-pinned; build scan clean (SC4) | ⚠️ NOT RE-CONFIRMED AT b8ab49f (whole-tree gate last run at a0104f6, supplied by the orchestrator; pins and build scan re-checked at b8ab49f) | Offline preflight at a0104f6 passed (lint, typecheck, 4469 of 4469 Vitest, keyless build of 298 pages). Pins: baseline `convex/meetings.test.ts` contained "You are the SI Solutions Architect for this call."; at a0104f6 `git grep -c "SI Solutions Architect for this call"` is 0. The `custom_greeting` pin on "SI Solutions Architect" is gone (`toContain("SI` count 0). The transcription assertion `convex/meetings.test.ts:210` ("this call is transcribed") is kept. Build scan: the existing `.next/` output has host phrasing only on the D-14 flagged `/book` meta and the kept disclosure surfaces listed in truth 1. The source-level scan is clean outside those surfaces. |
| 5 | No new dependency, provider call or secret was added by the phase | ✓ VERIFIED (static) | `git diff --stat 6eaa6b3 a0104f6 -- package.json package-lock.json pnpm-lock.yaml yarn.lock bun.lock` is empty. The phase diff (`git diff 5bdc8fb^ 5bdc8fb -- . ':!.planning'`) edits copy and prompt text only. No env var, fetch or secret is added by the phase's code. |
| 6 | Residual guard hits only kept files; no visitor surface reintroduces the host claim since the phase (SC1 and SC2) | ✓ VERIFIED (static at a0104f6) | Hit set under truth 1, all kept. The changed covered files since 6eaa6b3 (Changes section) contain no host phrase. |
| 7 | Ming's name in the room and on the call keeps its title (SC2 D-11 of phase 44 = name tag) | ✓ VERIFIED (static) | `components/draft/MingRoom.tsx:1588,1593,1727` ("{AGENT} · SI Solutions Architect"); `components/draft/CallVisuals.tsx:93`; `lib/call-visuals.test.ts:28` asserts `${AGENT} · SI Solutions Architect` and is unchanged. The test file is byte-identical to 6eaa6b3. |
| 8 | Knowledge base and live-config files are internally consistent at HEAD (SC3 source side) | ✓ VERIFIED (static at a0104f6) | `docs/ming/00-ming-brief.md:5` identity "the Solutions Architect who hosts intro calls for Spectrum Web Co"; the sentence "Ming is an SI video host built on Tavus." is absent (count 0). `docs/ming/06-faq-and-objections.md` and `docs/ming/26-meeting-invites.md` are byte-identical to 6eaa6b3 (carried). The live corpus in Tavus was not checked (WORD-03, owner item 4). |

**Score:** 7/8 code truths verified at b8ab49f (truth 4 not re-confirmed at HEAD); 8/8 at a0104f6. Truth 3's live greeting and truth 2's spoken disclosure are human items; the operator step (WORD-03) and the D-14 decision are open.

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

### 2. D-14 keep decision (closed 2026-11-19: owner chose soften, see the owner decisions note above)

**Test:** Review `lib/content.ts:1259` (`/book` meta description), `content/guides/ai-hosted-intro-call.md:2,3,7` (guide frontmatter), `:19` (guide disclosure sentence), and for the same review `lib/voice-agent.ts:54`, `lib/llms.ts:34`, `components/account/MemberStudio.tsx:19` and `:464`.
**Expected:** Owner confirms keep, or asks for a follow-up edit.
**Why human:** A deliberate scope decision reserved to the owner in CONTEXT D-14.

### 3. Guide line 21 wording (closed 2026-11-19: owner keeps the wording)

**Test:** Confirm `content/guides/ai-hosted-intro-call.md:21` ("She keeps notes between calls you join from the link in your email.") is the intended product rule.
**Expected:** Owner keeps the wording (the code gates notes on the verified emailed-link key at HEAD, see Key Link Verification), or asks for code or wording to change.
**Why human:** Intended product behaviour is an owner decision. Kept open per the verification rule.

### 4. WORD-03 re-provision and recrawl (closed 2026-11-19, see the 35dd8bc section)

**Test:** After HEAD is deployed, run `node scripts/tavus-pal.mjs --apply` (meet PAL, with documents recrawl) and `node scripts/tavus-pal.mjs --apply --outbound` (voice PAL); then `node scripts/tavus-pal.mjs --check` and `node scripts/tavus-pal.mjs --check --outbound`; confirm every `swc-ming` document is ready.
**Expected:** Both `--check` commands exit 0 with zero drift; every `swc-ming` document is ready. Secret handling per CONTEXT D-09.
**Why human:** Provider writes and reads on live PALs and the Tavus knowledge base, owner-authorised 2026-10-14. Not run here; the 2026-10-14 result is not evidence about a0104f6.

### 5. Whole-tree gate at HEAD b8ab49f

**Test:** Run `env -u CONVEX_DEPLOY_KEY node scripts/preflight.mjs` (lint, Convex typecheck, Vitest, keyless build), then the Playwright suite.
**Expected:** All pass at b8ab49f, and the build scan still shows only the kept surfaces.
**Why human:** This verifier did not run build, test or e2e commands. The last recorded pass is at a0104f6, before commits 9188502 and 4ca598c.

## Gaps Summary

No code gap at b8ab49f. Seven of eight code truths are verified at b8ab49f; truth 4 needs a fresh whole-tree gate run at HEAD (human item 5). Earlier, all eight were verified at a0104f6. The phase is not `passed` because the live greeting grade (owner), the D-14 keep decision (owner), the guide line 21 confirmation (owner) and the WORD-03 operator step remain open. Success criterion 5 (WORD-03) is not met on live state.

---

_Verified: 2026-11-10T18:56:51Z_
_Verifier: Claude (gsd-verifier, Verify44)_

## Historical evidence from the incoming branch

The following excerpts preserve the incoming branch’s conflicting report text as historical evidence. Dates, commits, digests, findings and any approvals in these excerpts apply only to their original context; they do not verify the merged tree or close any outstanding human or security gate.

### Incoming report excerpt (original conflict at line 3)

````````text
verified: "2026-11-04T21:57:07Z"
status: "human_needed"
score: "8/8 code truths verified at HEAD 6eaa6b3 (static greps and diffs against baseline 5bdc8fb^, offline dry runs, 4 targeted test files 150/150); full gates (lint, typecheck, suite, build, preflight, Playwright) not run by this verifier; WORD-03 operator re-provision and recrawl OPEN (not run); live-call greeting grade and D-14 keep decision OPEN for the owner; guide line 21 (3f2c2c0, outside the phase inventory) flagged for owner scope confirmation"
````````

### Incoming report excerpt (original conflict at line 68)

````````text
covered_digest: "v3:sha256:49429d10fc739685cba33b8d6ea7573bcd0dd2708f7fa4f08a8fcba0ffa5ae62"
behavior_unverified: 6
overrides_applied: 0
re_verification:
  previous_status: "human_needed"
  previous_score: "8/8 code truths verified at HEAD 69d2a54 (static greps and diffs against baseline 5bdc8fb^, offline dry runs, 4 targeted test files 150/150); full gates not re-run at HEAD; WORD-03 operator re-provision and recrawl OPEN; live-call greeting grade and D-14 keep decision OPEN for the owner"
  previous_digest: "v3:sha256:8501603ad2f9051ef6c0828ad7abd379d2832f5f347c10d835fcc95297e99e03"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "HEAD moved from 69d2a54 to 6eaa6b3 (7 commits: fe84391, 8c14c5d, da6112e, 3f2c2c0, 4f78039, 65492c0, 6eaa6b3). Of those, only 3f2c2c0 touches a covered file: content/guides/ai-hosted-intro-call.md line 21 (\"She keeps notes between calls booked with the same email address.\" becomes \"She keeps notes between calls you join from the link in your email.\"). Line 21 is not in the D-04 inventory and not a host phrase, so no success criterion regresses. Its stated basis is phase 37.1 CONTEXT D-11 (not phase 44 D-11, which is the name-tag decision); see the owner item below. The covered digest changed only because of that line. All other covered files are byte-identical to 69d2a54. Every verdict below was re-derived at 6eaa6b3; none is copied."
human_verification:
  - test: "On a live intro call (phase 40 session), listen to Ming's opening: the Tavus spoken disclosure plays first, then her greeting"
    expected: "The spoken disclosure says she is an SI host and not a person; the on-screen disclosure and the greeting say the call is transcribed; the greeting introduces her as \"I'm Ming\" with no title, and she says what she is again only if asked, without sounding evasive"
    why_human: "Spoken behaviour on a live Tavus call cannot be verified by static reads, a dry run or a test; this verifier called no provider"
  - test: "Decide the D-14 kept-and-flagged surfaces: the /book meta description (lib/content.ts:1259), the guide frontmatter (content/guides/ai-hosted-intro-call.md:2, 3 and 7) and the guide body disclosure (content/guides/ai-hosted-intro-call.md:19); also lib/voice-agent.ts:54, lib/llms.ts:34 and components/account/MemberStudio.tsx:19 and 464 for the same review"
    expected: "Owner confirms keep (share previews and metadata reach people with no disclaimer in view, and the body sentence is a disclosure) or asks for a follow-up edit"
    why_human: "Deliberate scope decision reserved to the owner in CONTEXT D-14; no agent can make it"
  - test: "Owner scope check on guide line 21 (content/guides/ai-hosted-intro-call.md:21, changed by 3f2c2c0): confirm the sentence \"She keeps notes between calls you join from the link in your email.\" is the intended wording"
    expected: "Owner either keeps the wording, which matches phase 37.1 D-11 and docs/ming/00-ming-brief.md:21,35, docs/ming/08-speech-and-edge-cases.md and docs/ming/09-tools-slides-and-voice.md:146, or asks for the code to be narrowed or the sentence to be restored. Owner also decides whether convex/draft.ts:225-229 and convex/memory.ts:26-32 must gate memory on the emailed link, since they key on the verified meeting email only"
    why_human: "Factual scope of a product behaviour (which calls carry notes) is an owner decision; the code and the documentation are not yet aligned on the link condition, and no static read can settle the intent"
  - test: "Operator WORD-03: after HEAD is deployed (the recrawl reads production /ming/kb), run node scripts/tavus-pal.mjs --apply (meet PAL, with the documents recrawl) and node scripts/tavus-pal.mjs --apply --outbound (voice PAL), then node scripts/tavus-pal.mjs --check and node scripts/tavus-pal.mjs --check --outbound, and confirm every swc-ming document is ready"
    expected: "Both --check commands exit 0 with zero drift and every swc-ming document is ready. Every write passes --apply: since 43f4c69 a run without --apply only previews and writes nothing; --check rejects --apply. Secret handling per CONTEXT D-09 (Sydney Convex loyal-scorpion-703 with --deployment, env -u CONVEX_DEPLOY_KEY, secrets only in the child environment, names and ids only in records). The 2026-10-14 result in aimee-44-06-SUMMARY.md describes an older tree and is not evidence about HEAD 6eaa6b3"
````````

### Incoming report excerpt (original conflict at line 125)

````````text
**Verified:** 2026-11-04T21:57:07Z
**Status:** human_needed
**Re-verification:** Yes. The prior record (HEAD 69d2a54, digest 8501603a) is stale. Checked at committed HEAD 6eaa6b3 in clean worktree /tmp/swc-verify-44-r2 (detached, from 6eaa6b3). This record covers committed HEAD 6eaa6b3 only. The owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts) are excluded. Nothing in the owner repo was written, staged, committed or stashed. No product code, copy, config or planning file was changed. The worktree and its node_modules and convex/_generated copies were removed after the run.

## What changed since the prior verified HEAD (69d2a54)

- Seven commits: fe84391, 8c14c5d, da6112e, 3f2c2c0, 4f78039, 65492c0, 6eaa6b3.
- **Covered-file change: one line.** `content/guides/ai-hosted-intro-call.md:21`, commit 3f2c2c0 (docs(guides): describe note-keeping by the link in the email). Old: "She keeps notes between calls booked with the same email address." New: "She keeps notes between calls you join from the link in your email." `git diff 69d2a54 6eaa6b3` against every covered path shows no other covered file changed. The rest of the batch (fe84391, 8c14c5d, da6112e, 4f78039, 65492c0, 6eaa6b3) touches auth, security and wallet docs, which are outside this phase.
- **Basis for the line-21 change.** The commit message cites "CONTEXT D-11". In phase 44's CONTEXT, D-11 is "Keep the name tag". The cited rule is phase 37.1 CONTEXT D-11 (`.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-CONTEXT.md:65`): "notes carry across calls the visitor joins from the link in their email". So the wording has a real basis, but in a different phase. Line 21 is not in the phase 44 D-04 inventory and is not a disclaimer, so it does not change any phase 44 criterion. It is recorded as an owner item (below).
- **Accuracy note on the code.** The notes are keyed by `participantTag(meeting.email)`, a SHA-256 hash of the meeting email (`convex/lib/tavus.ts:33-37`). The tag is attached only when the email is verified (`convex/draft.ts:227-229`; `convex/memory.ts:26-32`, `emailVerifiedAt` check). The code does not check that the visitor joined from the emailed link. The docs (`docs/ming/00-ming-brief.md:21,35`, `docs/ming/08-speech-and-edge-cases.md:171`, `docs/ming/09-tools-slides-and-voice.md:146`) describe the link condition. That gap is for the owner to decide and is not a phase 44 gap.
- Digest changed from 8501603a to 49429d10 only because of that line.

## Evidence basis

- **Static.** `git grep` and `git show` at HEAD 6eaa6b3, compared with the pre-phase baseline `5bdc8fb^` (d55b86e) and with the phase commit `5bdc8fb`.
- **Offline dry runs (run once at HEAD).** `env -u CONVEX_DEPLOY_KEY -u TAVUS_API_KEY -u TAVUS_PAL_ID -u TAVUS_OUTBOUND_PAL_ID -u TAVUS_FACE_ID node scripts/tavus-pal.mjs --dry-run --skip-documents` (meet, exit 0): System prompt 19,828 characters, about 4,957 tokens. The same with `--outbound` (voice, exit 0): 19,799 characters, about 4,950 tokens. Both are under 5,000 tokens and under 19,998 characters. With `--skip-documents`, the dry-run branch does not call `fetchManifest` (`scripts/tavus-pal.mjs:875-886`), so no provider was reached.
- **Targeted tests (run once at HEAD).** `npx vitest run convex/meetings.test.ts lib/call-visuals.test.ts lib/tavus-pal-script.test.ts lib/tools.test.ts`: 4 files, 150 tests passed, exit 0.
- **Not run (method).** Lint, typecheck, full suite, build, `npm run preflight`, Playwright, the build-output scan, and `scripts/tavus-pal.mjs --check` (a live read). No Tavus, Convex, Resend, Twilio, Supabase or xAI call was made. No deploy, PAL provision, migration, push or PR.
- **Digest.** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing <43 covered source paths not under .planning/>` at HEAD 6eaa6b3. The covered_digest above is the tool's output, copied verbatim.

## Corrections to the prior record and the brief

- **Line 21 basis.** The brief says the line-21 wording changed "under D-11". That is phase 37.1's D-11, not phase 44's D-11 (name tag). The wording is supported by 37.1 D-11 and by the KB, but not by a phase 44 decision, and the code does not enforce the link condition (above).
- **Identity line 185.** The prior record called `scripts/tavus-pal.mjs:185` "the new identity line (no host title)". The identity sentence itself has no SI title. The same line still ends with the D-14 if-asked sentence "say you are ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person", which CONTEXT Group D says stays exactly as it is. The residual-guard hit on line 185 is that kept sentence.
- **Covered list and behavior_unverified.** Unchanged from the prior record (55 paths; 6 truths rest on static reads or dry runs, not on a behavioural test).
````````

### Incoming report excerpt (original conflict at line 194)

````````text
| #   | Truth | Status | Evidence (HEAD 6eaa6b3) |
| --- | ----- | ------ | ----------------------- |
| 1 | Visitor-facing copy says "Ming" (SC1) | ✓ VERIFIED (static) | Residual guard `git grep -n -i -E "SI host\|SI video host\|SI video agent\|SI Solutions Architect host\|Architect host\|an SI host\|Super Intelligence host\|SI-hosted\|SI \(Super Intelligence\) host" -- . ':!.planning'` returns 28 hits, the same set as at 69d2a54. Every hit is a kept surface: `components/draft/MingRoom.tsx:1859` (pre-join notice, D-02); `content/guides/ai-hosted-intro-call.md:2,3,7` (frontmatter, D-14 flagged) and `:19` (disclosure, D-02); `docs/ming/00-ming-brief.md:9,64`, `05:48`, `08:13`, `18:152` (if-asked answers, D-02); `lib/content.ts:1259` (`/book` meta, D-14 flagged) and `:1296` (consent, D-02); `lib/legal.ts` (terms and privacy, D-02); `lib/llms.ts:34` (llms disclosure, D-02); `lib/voice-agent.ts:54` (voice if-asked answer, D-02, flagged); `scripts/tavus-pal.mjs:185` (kept if-asked sentence, see Corrections), `:234` (hard rule), `:308` (hotwords), `:355-356` (disclosure fields), `:511` (guardrail). Copy anchors now say Ming: `components/booking/BookingFlow.tsx:338` ("Hosted by {AGENT}. She joins the embedded video room on her own."); `app/book/page.tsx:15` (`${AGENT} · Embedded video room`); `lib/rigs/meta.ts:27` (AGENT); `lib/rigs/states/booth.ts:41` (`Meet ${AGENT}`); `lib/ming-plan-flows.ts:13` (`${AGENT} meets the visitor`); `app/api/meetings/route.ts:137` ("Hosted by ${AGENT} in the embedded video room"); `emails/MeetingConfirmed.tsx:54,60`; `emails/MeetingInvite.tsx:32,39`; `emails/MeetingNotification.tsx:58`; `scripts/render-emails.tsx:83` ("I'm Ming. What are you hoping to build?"); `content/blog/introducing-spectrum-web-co.md:28,178`; `README.md:188` ("with Ming as the Tavus PAL"); `lib/content.ts:1262,1266`; `docs/ming/13` and `17` line 13 ("Hi, I'm Ming."); `docs/ming/06-faq-and-objections.md:45`; `docs/ming/26-meeting-invites.md:17`; `docs/ming/README.md:5`. |
| 2 | Every disclaimer is unchanged word for word (SC2) | ✓ VERIFIED (static) | `scripts/tavus-pal.mjs:354-356` (`disclosure_type: "always"`, `verbal_disclosure`, `visual_disclosure`) appear once each at HEAD and once each at `5bdc8fb^`, verbatim. Consent `lib/content.ts:1296`: exact-line `grep -F -x` count 1 at baseline and at HEAD. Pre-join notice `components/draft/MingRoom.tsx:1859` ("is an SI (Super Intelligence) host, not a person. The call is transcribed so Ove can follow up personally") count 1 at baseline and at HEAD. `lib/legal.ts`: every line of the baseline that contains "SI " appears verbatim at HEAD (exact-line check, no missing line). The legal diff since baseline is non-SI copy from later phases (services list, Turnstile, Reown, the update date). Name tag `components/draft/CallVisuals.tsx:93`, `components/draft/MingRoom.tsx:1559,1564,1698` ("{AGENT} · SI Solutions Architect"), pinned by `lib/call-visuals.test.ts:28` (passes). `content/guides/ai-hosted-intro-call.md:19` (guide disclosure) unchanged. |
| 3 | What Ming says (SC3) | ✓ VERIFIED (static + offline dry run) | Per-call greeting `convex/lib/tavus.ts:108`: "Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. I started at ${BRAND} ...", no title. Per-call role line `convex/lib/tavus.ts:90`: "You are the Solutions Architect for this call. Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked." Identity paragraph `scripts/tavus-pal.mjs:185` ("the Solutions Architect who hosts intro calls for ${BRAND}"). Hard rule `:234` verbatim. Dry-run output (meet and voice) contains the identity sentence and the `verbal_disclosure` field, count 1 each. Prompt budgets under 5,000 tokens (truth 2 evidence). Live greeting grade OPEN (human). |
| 4 | Tests, lint, build and preflight pass; the two wording pins are deleted, not re-pinned; build scan clean (SC4) | ✓ VERIFIED for the targeted scope; full gate set NOT run by this verifier | Targeted tests at HEAD: 4 files, 150 passed, exit 0. Pins: baseline `convex/meetings.test.ts` contains "You are the SI Solutions Architect for this call." (count 1); HEAD count 0. The `custom_greeting` pin "SI Solutions Architect" is also gone (grep `custom_greeting).toContain("SI` count 0). The transcription assertion `convex/meetings.test.ts:210` is kept. Lint, typecheck, full suite, build and preflight are the orchestrator's gate at HEAD, not run here. The build-output scan was not repeated at HEAD. |
| 5 | No new dependency, provider call or secret was added by the phase | ✓ VERIFIED (static) | `git diff --stat 69d2a54 6eaa6b3` lists no `package.json` or lock change. The phase diff (`git diff 5bdc8fb^ 5bdc8fb -- . ':!.planning'`) edits copy and prompt text only. No env var, fetch or secret is added. |
| 6 | Residual guard hits only kept files; no visitor surface reintroduces the host claim since the phase (SC1 and SC2) | ✓ VERIFIED (static) | Hit set under truth 1. The only file changed since 69d2a54 that is in the covered set is `content/guides/ai-hosted-intro-call.md:21`, which carries no host phrase (see the line-21 owner item). |
| 7 | Ming's name in the room and on the call keeps its title (SC2, D-11 of phase 44 = name tag) | ✓ VERIFIED (static + test) | `components/draft/MingRoom.tsx:1559,1564,1698`; `components/draft/CallVisuals.tsx:93`; `lib/call-visuals.test.ts:28` unchanged and passing (targeted run). |
| 8 | Knowledge base and live-config files are internally consistent at HEAD (SC3 source side) | ✓ VERIFIED (static) | `docs/ming/00-ming-brief.md:5` identity "the Solutions Architect who hosts intro calls for Spectrum Web Co"; the sentence "Ming is an SI video host built on Tavus." is absent (count 0). `docs/ming/06-faq-and-objections.md:45` "Ming joins on time". `docs/ming/26-meeting-invites.md:17` names "Ming, the embedded video room". `docs/ming/README.md:5` names "Ming, Spectrum Web Co's Solutions Architect on Tavus". `docs/ming/13` to `17` line 13 "Hi, I'm Ming." The live corpus was not checked (WORD-03). |

**Score:** 8/8 code truths verified at HEAD 6eaa6b3. Truth 4 is verified for its targeted scope only.

### Success criteria (ROADMAP phase 44)

| SC | Criterion | Verdict |
| -- | --------- | ------- |
| 1 | Visitor-facing copy says Ming; share previews and metadata flagged | ✓ VERIFIED (truths 1, 6). Share previews and metadata flagged under D-14: `lib/content.ts:1259`, guide frontmatter `:2,3,7`. |
| 2 | Every disclaimer unchanged word for word | ✓ VERIFIED (truths 2, 7). |
| 3 | What Ming says: greeting, context, identity paragraph, KB examples; if-asked answers untouched; prompts under 5,000 tokens | ✓ VERIFIED (truth 3; dry-run budgets meet 4,957 and voice 4,950 tokens). Live greeting grade OPEN (owner). |
| 4 | Tests, lint, build, preflight pass; pins deleted; build scan clean | ✓ VERIFIED for the targeted scope at HEAD (truth 4). Full gate set is the orchestrator's; not run by this verifier. |
| 5 | Operator re-provision and recrawl; both `--check` exit 0; every `swc-ming` document ready (WORD-03) | ⚠ OPEN (operator, owner-authorised 2026-10-14). Not run. See WORD-03 below. |

### Deferred Items

Phase 34 is deferred and out of scope for this record. No deferred items are attributed to phase 44.

## Open owner and operator items (phase 44)

These stay OPEN. None is marked passed.

1. **Live-call greeting grade (owner).** The owner has to hear the Tavus spoken disclosure and then the greeting on a live call (phase 40 session). The D-12 clarifications are in place (CALL-02 in `.planning/REQUIREMENTS.md:215`, ROADMAP phase 40 criterion 1 at `.planning/ROADMAP.md:255`, and aimee-40-CONTEXT D-06). No provider call was made here.
2. **D-14 keep decision (owner).** Kept and flagged, with current text: the `/book` meta description (`lib/content.ts:1259`, changed by 1cdf374); the guide frontmatter (`content/guides/ai-hosted-intro-call.md:2,3,7`); the guide disclosure sentence (`:19`, D-02). Also recorded for the same review, not in the phase's inventory: `lib/voice-agent.ts:54`, `lib/llms.ts:34`, and `components/account/MemberStudio.tsx:19` and `:464` (account copy, "an interactive SI Solutions Architect (Tavus PAL)" and "SI Agent: Tavus PAL (Ming Chen)"). The owner decides.
3. **Guide line 21 scope (owner, new).** `content/guides/ai-hosted-intro-call.md:21` (commit 3f2c2c0) reads "She keeps notes between calls you join from the link in your email." It is not a phase 44 inventory item. Its basis is phase 37.1 D-11, and KB lines `docs/ming/00-ming-brief.md:21,35`, `08:171` and `09:146` agree. The code keys notes on the verified meeting email hash for any meeting (`convex/draft.ts:225-229`, `convex/memory.ts:26-32`) and does not check the emailed link. The owner decides whether the wording or the code is the one to change. This is a documentation accuracy question. It does not fail any phase 44 criterion.
4. **WORD-03 re-provision and recrawl (operator).** Owner-authorised 2026-10-14 under the phase 38 scope. Not run here. The recorded 2026-10-14 result is not evidence about HEAD (see below).

## WORD-03: live state is not current

The 2026-10-14 record in `aimee-44-06-SUMMARY.md` (meet `p3d4964b89c3`: 0 drift, 102 ok, 1 unknown; voice `p59f24f7ac73`: 0 drift, 101 ok, 1 unknown; 38 `swc-ming` documents ready) describes the tree that was live then, near 5bdc8fb. HEAD 6eaa6b3 has moved on:

- Commits on HEAD's history that changed the PAL or knowledge-base sources since 5bdc8fb (`git log 5bdc8fb..6eaa6b3 -- scripts/tavus-pal.mjs convex/lib/tavus.ts docs/ming lib/ming-kb.ts`): 6eeb67e (2026-10-15), aecdb2c (2026-10-19), 914669a (2026-10-27), 8a3a2be (2026-10-28), 1cdf374 (2026-10-30), 43f4c69 (2026-11-02), a6feb4e (2026-11-02), 68de8f2 (2026-11-02) and 4602262 (2026-11-02).
- **Operator procedure changed (SC5 requirement).** Commit 43f4c69 ("writes need --apply; a bare run only previews") makes every write need `--apply`. `scripts/tavus-pal.mjs:30-33`: `apply = flags.has("--apply")`, `dryRun = flags.has("--dry-run") || (!apply && !check)`, and `--check` rejects `--apply`. A bare run only previews. The 2026-10-14 command sequence without `--apply` would not write. Each authorised write must pass `--apply`: `node scripts/tavus-pal.mjs --apply` (meet) and `node scripts/tavus-pal.mjs --apply --outbound` (voice). The recrawl runs with the write unless `--skip-documents` is given, and it reads production `/ming/kb`, so HEAD must be deployed first.
- Phase 44's own changes are in the drift: the identity paragraph (`scripts/tavus-pal.mjs:185`), the role line and greeting (`convex/lib/tavus.ts:90,108`), and the knowledge documents. A PAL that predates them still says "SI Solutions Architect" and "SI host". The change has not reached live calls.
- The recorded zero-drift result cannot be carried forward. Both `node scripts/tavus-pal.mjs --check` and `node scripts/tavus-pal.mjs --check --outbound` must be re-run after the write, against HEAD. Both must exit 0 with zero drift, and every `swc-ming` document must be ready.

## Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `convex/lib/tavus.ts` | Role line and greeting without SI title | ✓ VERIFIED | `:90`, `:108` |
| `scripts/tavus-pal.mjs` | Identity paragraph without SI title; disclosures and hard rules unchanged; write gate | ✓ VERIFIED | `:30-33` write gate (43f4c69); `:185` identity; `:354-356` disclosure fields; `:234` hard rule; `:308` hotwords; `:511` guardrail |
| `convex/meetings.test.ts` | Two wording pins deleted, none re-pinned | ✓ VERIFIED | Pins absent at HEAD; `:210` transcription assertion kept |
| `lib/legal.ts` | SI disclaimer lines unchanged | ✓ VERIFIED | Every baseline SI line verbatim |
| `components/draft/MingRoom.tsx` and `CallVisuals.tsx` | Pre-join notice and name tags unchanged | ✓ VERIFIED | `MingRoom.tsx:1859` identical content; `:1559,1564,1698` and `CallVisuals.tsx:93` kept |
| `docs/ming/*` | Greeting examples say "I'm Ming"; FAQ and invite say Ming | ✓ VERIFIED (static) | `13`-`17` line 13; `06:45,77`; `26:17`; live state not re-checked (WORD-03) |
| `content/guides/ai-hosted-intro-call.md` | Line 13 copy says Ming; lines 2, 3, 7, 19 kept (D-14, D-02); line 21 not an inventory line | ✓ VERIFIED (static); line 21 owner item | `:13` "hosted by Ming Chen"; `:2,3,7,19` unchanged; `:21` changed by 3f2c2c0 (see owner item 3) |
| `app/api/meetings/route.ts`, `components/booking/BookingFlow.tsx`, `app/book/page.tsx` | Booking hint, label and invite description say Ming | ✓ VERIFIED | `route.ts:137`, `BookingFlow.tsx:338`, `book/page.tsx:15`; `AGENT` is `"Ming"` (`convex/lib/site.ts`) |
````````

### Incoming report excerpt (original conflict at line 282)

````````text
| ---- | -- | --- | ------ | ------- |
| Residual guard | kept files only | `git grep` at HEAD | WIRED | Truth 1 |
| `callContext` role line | both channels | `convex/lib/tavus.ts:90` shared by room and voice | WIRED | Single source |
| Identity paragraph | PAL system prompt | `scripts/tavus-pal.mjs:185` in `systemPrompt` | WIRED | Dry-run output shows it in both profiles |
| Consent gate | visitor mail and calendar | consent literal `lib/content.ts:1296`; `app/api/meetings/route.ts` | WIRED | Byte-identical to baseline |
| Notes carry-over | calls the visitor joins | `convex/draft.ts:225-229`, `convex/memory.ts:26-32` key on verified meeting email; guide `:21` and KB state the emailed-link condition | PARTIAL (owner item 3) | The code gate is the verified email, not the emailed link |
| Edited KB and PAL source | live calls | WORD-03 re-provision and recrawl | NOT WIRED (operator open) | See WORD-03; `--apply` required |
````````

### Incoming report excerpt (original conflict at line 299)

````````text
Not applicable beyond the consent-gate link. The phase edits static copy and prompt strings. The printed dry-run prompt is the same text the live PAL would receive on `--apply`, and the dry run is offline.
````````

### Incoming report excerpt (original conflict at line 309)

````````text
| Residual guard hits only kept files | `git grep` as in truth 1, HEAD 6eaa6b3 | 28 hits, all kept | ✓ PASS (static) |
| Disclosure fields identical to baseline | `scripts/tavus-pal.mjs` lines 354-356 against `5bdc8fb^` | verbatim (count 1 each) | ✓ PASS (static) |
| Consent line identical to baseline | `grep -F -x -c` of the consent line in both versions | 1 and 1 | ✓ PASS (static) |
| Pre-join notice identical to baseline | substring count in `5bdc8fb^` and HEAD | 1 and 1 | ✓ PASS (static) |
| Greeting and role line | `convex/lib/tavus.ts:108` and `:90` at HEAD | "I'm ${AGENT}." and "Introduce yourself as just ${AGENT}" | ✓ PASS (static) |
| Meet prompt under budget | `env -u ... node scripts/tavus-pal.mjs --dry-run --skip-documents` | 19,828 characters, about 4,957 tokens, exit 0 | ✓ PASS (offline) |
| Voice prompt under budget | same with `--outbound` | 19,799 characters, about 4,950 tokens, exit 0 | ✓ PASS (offline) |
| Targeted tests | `npx vitest run convex/meetings.test.ts lib/call-visuals.test.ts lib/tavus-pal-script.test.ts lib/tools.test.ts` | 4 files, 150 passed, exit 0 | ✓ PASS |
| Write gate | `scripts/tavus-pal.mjs:30-33` | `--apply` required for writes; bare run previews | ✓ PASS (static) |
| Production build has no restated host phrase | not run at HEAD | historical scan only | ⚠ NOT RE-RUN |
````````

### Incoming report excerpt (original conflict at line 332)

````````text
- The live PALs and the Tavus knowledge base were not checked. `--check` was not run, and nothing was written.
- Lint, typecheck, the full suite, the build and `npm run preflight` were not run by this verifier at HEAD 6eaa6b3. The orchestrator's gate covers them.
- The `.next/` build scan of the prior record is not repeated here.
- The live-call greeting, the owner's grade, the D-14 decision and the line-21 scope cannot be checked by any static read or dry run.
- `lib/voice-agent.ts:54` and `lib/llms.ts:34` are kept disclosures outside the phase inventory, recorded for the owner's D-14 review.
- The `behavior_unverified` count of 6 is stated under the re-verification note.

---

_Verified: 2026-11-04T21:57:07Z_
_Verifier: Claude (gsd-verifier worker, Verify44 r2)_
````````

