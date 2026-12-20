---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
verified: "2026-11-26T15:47:29Z"
status: "human_needed"
score: "7/9 must-haves verified at HEAD 220ce92: 7/9 code truths verified by static reads at HEAD plus offline PAL dry runs (meet 19,768 chars / ~4,942 tokens; outbound 19,739 chars / ~4,935 tokens, both <5,000); truth 4 full gate (npm test / lint / build / preflight) NOT run by this verifier (orchestrator wave gate; pins verified deleted); truth 5 WORD-03 live re-provision + recrawl NOT run here (needs fresh authorisation)"
covered_files:
  - .planning/milestones/v2.2-REQUIREMENTS.md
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
  - .planning/milestones/v2.2-phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-SUMMARY.md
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
covered_digest: "v3:sha256:a50fb1fca8ba298a3aec58b95836a0839b94ee5371909c2f416aa01e404a66cf"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: "human_needed"
  previous_score: "8/9 must-haves verified at main 35dd8bc"
  gaps_closed:
    - "Code truths re-verified at current HEAD 220ce92 (moved files app/api/meetings/route.ts, components/booking/BookingFlow.tsx, docs/ming/README.md, scripts/tavus-pal.mjs checked line-by-line at HEAD)"
  gaps_remaining:
    - "Live greeting grade on the phase 40 call (owner) — spoken behaviour, cannot be verified locally"
    - "D-14 keep-decision final closeout (owner) — softened wording present at HEAD, final confirmation is owner-held"
    - "Operator WORD-03 re-provision + recrawl --apply — needs fresh authorisation, not run here"
  regressions: []
human_verification:
  - test: "Live greeting grade on the phase 40 call (owner): hear the Tavus spoken disclosure then 'I'm Ming' on a live call"
    expected: "Disclosure speaks first, then Ming opens with 'I'm Ming' and no SI-host title; grade recorded by owner"
    why_human: "Spoken behaviour cannot be verified by static reads or offline dry runs"
  - test: "D-14 keep-decision final closeout (owner): confirm the softened share-preview/metadata wording is accepted as final"
    expected: "Owner confirms lib/content.ts:1259 and guide frontmatter (title/description/seo_title) softened wording, or directs a keep"
    why_human: "Owner-held branding sign-off; code shows softened wording present, closeout is the owner's call"
  - test: "Operator WORD-03: after fresh authorisation and production deploy of HEAD, run node scripts/tavus-pal.mjs --apply and --apply --outbound, then --check and --check --outbound; confirm every swc-ming document ready"
    expected: "Both --check commands exit 0 with zero drift and every swc-ming document ready. NOT run here — needs fresh authorisation"
    why_human: "Live provider writes against Tavus/Convex; this verifier ran no --apply and no --check against live PALs"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 44: Just Ming — Verification Report

**Phase Goal:** Ming is just "Ming" everywhere except the disclaimers: the site, emails, calendar invite, per-call greeting, PAL prompt and knowledge base stop restating that she is an SI host, while every disclosure surface stays exact. Requirements: WORD-01, WORD-02, WORD-03 (`.planning/milestones/v2.2-REQUIREMENTS.md:66-68`).
**Verified:** 2026-11-26T15:47:29Z at HEAD `220ce92ba8a339bf027dc43fe0e89a7c21cb06b9`
**Status:** human_needed
**Re-verification:** Yes — previous `human_needed` at 35dd8bc; source files moved since then (`verification.status` reported stale: app/api/meetings/route.ts, components/booking/BookingFlow.tsx, docs/ming/README.md, scripts/tavus-pal.mjs) — all four re-checked at HEAD below.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | Visitor-facing copy says "Ming" (WORD-01: site/UI, emails, calendar, editorial) | ✓ VERIFIED | `components/booking/BookingFlow.tsx:343` "Hosted by {AGENT}. She joins…"; `app/book/page.tsx:15` `${AGENT} · Embedded video room` (key `host` kept); `lib/rigs/meta.ts:37` spec chip `[AGENT, …]`; `lib/rigs/states/booth.ts:41` `` `Meet ${AGENT}` ``; `lib/ming-plan-flows.ts:13` `${AGENT} meets the visitor…` step `3. SI video meeting` kept; `lib/content.ts:230,1244`; `emails/MeetingConfirmed.tsx:54`, `emails/MeetingInvite.tsx:32`, `app/api/meetings/route.ts:147` "Hosted by ${AGENT} in the embedded video room"; guide line 13 "hosted by Ming Chen in the interactive video room"; `docs/ming/README.md:5` "Ming, Spectrum Web Co's Solutions Architect on Tavus" |
| 2 | Every disclaimer unchanged word for word (D-02) | ✓ VERIFIED | `lib/content.ts:1296` consent exact; `components/draft/MingRoom.tsx:1896` pre-join notice; `scripts/tavus-pal.mjs:360-362` `disclosure_type: "always"` + verbal/visual disclosures; `lib/legal.ts:70,72,90,109,232…`; if-asked `scripts/tavus-pal.mjs:240,517`, `lib/voice-agent.ts:54`, `docs/ming/00-ming-brief.md:9,64`, `docs/ming/08-speech-and-edge-cases.md:13` |
| 3 | What Ming says (WORD-02: greeting, context, PAL identity, KB) | ✓ VERIFIED | `convex/lib/tavus.ts:120` "I'm ${AGENT}." no title; `convex/lib/tavus.ts:102` "Introduce yourself as just ${AGENT}"; `scripts/tavus-pal.mjs:191` "the Solutions Architect who hosts intro calls" (no SI descriptors); dry runs: meet 19,768 chars / ~4,942 tokens, outbound 19,739 / ~4,935, both exit 0 and <5,000 |
| 4 | Tests/lint/build/preflight pass; wording pins deleted not re-pinned | ? UNCERTAIN | Pins deleted verified: `convex/meetings.test.ts` old pin count 0, transcription assertion kept at `:222`. Full `npm test`/`lint`/`build`/`preflight` NOT run by this verifier (assignment forbids full suites; orchestrator wave gate runs them). No fabricated pass. |
| 5 | WORD-03 operator re-provision + recrawl; both `--check` exit 0, all `swc-ming` ready | ? UNCERTAIN (human) | NOT run here — needs fresh authorisation. Historical 2026-10-14 record in `aimee-44-06-SUMMARY.md:89-96` (meet/voice 0 drift, 38 ready) describes the tree live then, not HEAD 220ce92; cannot be carried forward. See Human Verification. |
| 6 | Residual guard hits only kept surfaces | ✓ VERIFIED | `git grep -i -E "SI host\|SI video host\|SI-hosted\|SI \(Super Intelligence\) host\|SI video agent"` at HEAD returns only kept/if-asked/disclosure hits: `MingRoom.tsx:1896`, guide `:19`, `docs/ming/00:9,64`, `05:48`, `08:13`, `18:152`, `lib/content.ts:1296`, `lib/legal.ts`, `scripts/tavus-pal.mjs:240,314,361-362,517`, voice-agent/llms if-asked lines. No visitor surface restates. |
| 7 | Name tags keep title (D-11) | ✓ VERIFIED | `components/draft/MingRoom.tsx:1596,1601,1735`, `components/draft/CallVisuals.tsx:93` "SI Solutions Architect" kept |
| 8 | Knowledge base source internally consistent | ✓ VERIFIED | `docs/ming/00-ming-brief.md:5` identity without SI descriptors; `docs/ming/06-faq-and-objections.md:45` "Ming joins on time"; `docs/ming/26-meeting-invites.md:17` "Ming, the embedded video room"; `docs/ming/13-17:13` all "Hi, I'm Ming."; live corpus state is truth 5 (not checked here) |
| 9 | No new dependency/provider call/secret from this phase | ✓ VERIFIED (static) | Phase files are copy/prompt text only; anti-pattern grep (TODO/FIXME/XXX/PLACEHOLDER) clean on checked files; no new env/fetch in the checked surfaces |

**Score:** 7/9 truths verified (2 uncertain — full gate and live operator step — routed to human verification, not counted as verified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `lib/content.ts` | Booking/FAQ Ming-only; consent kept | ✓ VERIFIED | `:1259` softened meta present; `:1296` consent exact |
| `components/booking/BookingFlow.tsx` | Trimmed hint | ✓ VERIFIED | `:343` (moved file, re-checked at HEAD) |
| `app/book/page.tsx`, `lib/rigs/*`, `lib/ming-plan-flows.ts` | Labels say Ming, key `host` intact | ✓ VERIFIED | `:15`, `:37`, `:41`, `:13` above |
| `emails/*`, `app/api/meetings/route.ts` | Ming-only mail/calendar | ✓ VERIFIED | Re-checked `route.ts:147` at HEAD (moved file) |
| `convex/lib/tavus.ts`, `scripts/tavus-pal.mjs` | Greeting/context/identity Ming-only; disclosures exact | ✓ VERIFIED | Re-checked `tavus-pal.mjs:191,240,360-362` at HEAD; dry-run budget pass |
| `docs/ming/*` | KB Ming-only except if-asked | ✓ VERIFIED | `00:5`, `06:45`, `13-17:13`, `26:17`, `README.md:5` (moved file re-checked) |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `convex/lib/tavus.ts:120` greeting | Tavus per-call context | greeting string | ✓ WIRED | Literal template from `visit.name`, unchanged wiring |
| `scripts/tavus-pal.mjs:191,360-362` | PAL system prompt + disclosure fields | `authored.*` mapping | ✓ WIRED | Dry run renders identity + verbal_disclosure under budget |
| `app/book/page.tsx:15` key `host` | `lib/rigs/states/booth.ts:41` | shared label key | ✓ WIRED | Key unchanged, lookup intact |
| KB edits `docs/ming/*` | Live KB via recrawl | plan 06 operator step | ⚠ NOT WIRED (truth 5) | Source correct; live propagation not run here |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Meet prompt <5,000 tokens | `env -u CONVEX_DEPLOY_KEY -u TAVUS_API_KEY node scripts/tavus-pal.mjs --dry-run --skip-documents` | 19,768 chars / ~4,942 tokens, exit 0 | ✓ PASS |
| Outbound prompt <5,000 tokens | same + `--outbound` | 19,739 chars / ~4,935 tokens, exit 0 | ✓ PASS |
| Full test/lint/build/preflight | — | Not run (forbidden by assignment; orchestrator gate) | ? NOT RUN |

### Requirements Coverage

| Requirement | Description (v2.2-REQUIREMENTS.md:66-68) | Status | Evidence |
|---|---|---|---|
| WORD-01 | Visitor-facing copy says "Ming", disclaimers word-for-word, previews flagged | ✓ SATISFIED (code) | Truths 1, 2, 6; D-14 softened wording at `lib/content.ts:1259`, guide frontmatter |
| WORD-02 | Greeting/context/PAL/KB say Ming, if-asked untouched, prompts <5,000, gates pass | ✓ SATISFIED (code, except full gate = truth 4) | Truths 3, 7, 8; dry-run budgets; pins deleted |
| WORD-03 | PALs re-provisioned + `swc-ming` recrawled, both `--check` exit 0, all ready | ? NEEDS HUMAN | Not run here; needs fresh authorisation (truth 5) |

### Anti-Patterns Found

None in checked surfaces (TODO/FIXME/XXX/PLACEHOLDER grep clean). No stub patterns in the wording edits.

### Human Verification Required

1. **Live greeting grade (owner)** — hear disclosure then "I'm Ming" on the phase 40 live call; spoken behaviour is not statically verifiable.
2. **D-14 keep-decision closeout (owner)** — softened wording is present (`lib/content.ts:1259`, guide frontmatter `content/guides/ai-hosted-intro-call.md:2,3,7`); final acceptance is owner-held.
3. **Operator WORD-03 re-provision + recrawl `--apply` (needs fresh authorisation, not run here)** — re-provision both PALs in place from the deployed HEAD tree and recrawl `swc-ming`; both `--check` must exit 0 with every document ready. Historical 2026-10-14 results do not describe HEAD 220ce92.

### Gaps Summary

No code gap at HEAD 220ce92: every Ming-only wording surface, disclaimer, name tag and KB source file was re-verified line-by-line, including the four files that moved since the last digest. The phase is **not passed** because the three items above are genuinely human/operator-held and were not run or signed off here. No fabricated `passed`.

---
_Verified: 2026-11-26T15:47:29Z_
_Verifier: gsd-verifier (Verify44) at HEAD 220ce92_
