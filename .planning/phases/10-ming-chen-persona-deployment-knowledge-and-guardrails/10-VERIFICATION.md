---
phase: 10-ming-chen-persona-deployment-knowledge-and-guardrails
verified: 2026-10-08T22:00:00Z
status: human_needed
score: 7/7 must-haves verified
covered_files: [".planning/phases/05-verification/05-USER-SETUP.md", ".planning/phases/10-ming-chen-persona-deployment-knowledge-and-guardrails/10-01-PLAN.md", ".planning/phases/10-ming-chen-persona-deployment-knowledge-and-guardrails/10-01-SUMMARY.md", "MEETINGS-SETUP.md", "README.md", "app/meetings/[token]/page.tsx", "content/guides/ai-hosted-intro-call.md", "convex/lib/site.ts", "docs/aimee/00-aimee-brief.md", "docs/aimee/01-what-we-build.md", "docs/aimee/02-solution-architecture-playbook.md", "docs/aimee/03-reference-architectures.md", "docs/aimee/04-discovery-questions.md", "docs/aimee/05-engagement-model-and-boundaries.md", "docs/aimee/06-faq-and-objections.md", "docs/aimee/07-sample-build-plans.md", "docs/aimee/08-speech-and-edge-cases.md", "docs/aimee/09-tools-slides-and-voice.md", "docs/aimee/10-sample-meeting-transcripts.md", "docs/aimee/11-vendor-landscape-cloud-and-ai.md", "docs/aimee/12-vendor-landscape-business-saas.md", "docs/aimee/13-mock-meeting-video-intake.md", "docs/aimee/14-mock-meeting-convex-and-supabase.md", "docs/aimee/15-mock-meeting-rag-assistant.md", "docs/aimee/16-mock-meeting-consented-voice.md", "docs/aimee/17-mock-meeting-member-dashboard.md", "docs/aimee/18-how-to-probe-by-customer-type.md", "docs/aimee/19-how-to-probe-by-customer-type-part-2.md", "docs/aimee/README.md", "emails/MeetingRecap.tsx", "lib/aimee-mock-meetings.test.ts", "lib/content.ts", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:44298016f37de73dfcedb6fc23592c021a3179914a6ce7ad30b6c656dc493b2c"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Create the Ming PAL once Tavus reports the face as finetune_status completed, then run --check against it"
    expected: "PAL creates with pal_name 'Ming Chen - ...', 21 documents + 6 decks ready, --check shows no drift"
    why_human: "No Tavus credentials exist; live sync and --check cannot run here"
  - test: "Make a live call to the new PAL and confirm Ming's behaviour"
    expected: "Ming introduces herself as Ming, follows guardrails and edge cases, draft card and recap work"
    why_human: "Real-time behaviour on a live call cannot be verified programmatically"
audit_acknowledged:
  milestone: v2.0
  at: 2026-10-13
  status: human_needed
---

# Phase 10: Ming Chen Persona, Deployment Knowledge and Guardrails Verification Report

**Phase Goal:** The new PAL ships as Ming Chen (she/her) with a knowledge base that also covers the biggest vendors a visitor already runs, five mock meetings each paired with the build plan they lead to, probing how-tos per customer type, and guardrails and edge cases for the situations a live deployment meets; everything is on the branch so one script run syncs it once the face is ready.
**Verified:** 2026-10-08T22:00:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

All seven success criteria verify against the codebase. Automated evidence is complete (tests re-run here: 3 files / 58 tests pass; both dry runs exit 0). The only remaining items need live Tavus credentials, which do not exist in this environment — they are the plan's own declared human steps, never FAILED.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | AGENT "Ming" / AGENT_SURNAME "Chen"; PAL script, prompt, emails, site copy, draft card, guide, MEETINGS-SETUP.md and every docs/aimee doc say Ming Chen (she/her); no Aimee/Kim except blog post, fixtures, slugs | ✓ VERIFIED | `convex/lib/site.ts:4-5` exports; `grep -rn Aimee docs/aimee/` = 0 hits; listed surfaces grep clean except MEETINGS-SETUP.md:28 historical face note ("previous Aimee Kim persona", runbook bookkeeping for face `r2821874203e`) and the by-design historical blog post; email + attendee page render via `AGENT` import (MeetingRecap.tsx:3, page.tsx:5); `lib/content.ts` uses `${AGENT}`; guide has 5 Ming hits |
| 2 | Doc 11 covers AWS, Azure, Google Cloud + OpenAI, Anthropic, Gemini/Vertex AI, Azure OpenAI, Bedrock with plain-word offerings, coexistence, official Sources; no prices/comparisons, under tolerance | ✓ VERIFIED | 10 H2s (intro + 8 vendors + Sources); each vendor has What they offer / When a visitor already runs it / What Ming asks / What Ming does not say; Sources = 8 http URLs; `$` count 0; only price-word hits are meta-rules ("never states pricing"); 1,725 raw wc -w within ~1,750 tolerance |
| 3 | Doc 12 covers Stripe, Shopify, Salesforce, HubSpot, Atlassian, Xero, Auth0/Okta, Twilio the same way | ✓ VERIFIED | 10 H2s (intro + 8 vendors + Sources); same four H3s per vendor; Sources = 8 http URLs; `$` count 0; 1,568 raw wc -w within tolerance |
| 4 | Five mock meetings (13–17, one per BUILD_PLANS id) hold labelled transcripts + build plans; association test asserts plan id, verbatim draft/firstSlice, BANNED, hostSummary playback, keyExcerpts ≥ 3 groups | ✓ VERIFIED | Turn counts 29/31/31/31/26 Visitor:/Ming: lines; doc 13 shows `Plan id: video-intake` + `[swc_lookup_build_plan plan=video-intake]` + verbatim draft; `npx vitest run lib/aimee-mock-meetings.test.ts lib/tavus-drift.test.ts convex/meetings.test.ts` → 3 files / 58 tests pass (re-run by verifier) |
| 5 | Docs 18 + 19 describe ten customer types with talk style, first three probes, signals, traps, plan id/track, when to stop | ✓ VERIFIED | 18: types 1–5; 19: types 6–10 (all ten roadmap names present); 30 H3s each = 6 per type (How they talk / First three probes / Signals / Traps / Where it lands / When to stop) |
| 6 | Script carries five new guardrails; doc 08 nine new edge cases with matching may-nots in doc 00; dry runs exit 0 under ~5,000 tokens | ✓ VERIFIED | All five names present (tavus-pal.mjs:374–390); 15 `guardrail_name` total; doc 08 = 24 H2s incl. the nine new edge cases verbatim; doc 00 "What Ming may not do" has 14 bullets incl. the five matching may-nots + hard-rule bullet at tavus-pal.mjs:148; meet dry run exit 0, pal_name "Ming Chen - Spectrum Web Co Solutions Architect", ~4,670 tokens; outbound dry run exit 0, "Ming Chen - Spectrum Web Co Voice Architect" (both re-run by verifier) |
| 7 | README lists every document; knowledge sentence names new groups; MEETINGS-SETUP.md + 05-USER-SETUP.md carry counts, name, face placeholder; gates pass | ✓ VERIFIED | README "## Documents (21)"; knowledge sentence (tavus-pal.mjs:193) names "mock meetings with their build plans, the vendor landscape for cloud, AI and business SaaS, and how to probe by customer type"; 05-USER-SETUP.md has 21/27/15 counts, Ming name, `<Ming's face id>` placeholder; orchestrator evidence: lint/tsc/build clean, 255 tests pass (accepted, not re-run per instructions) |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `convex/lib/site.ts` | AGENT, AGENT_SURNAME | ✓ VERIFIED | Exports "Ming" / "Chen"; imported by script, email, page, content.ts |
| `scripts/tavus-pal.mjs` | 5 new guardrails, knowledge sentence | ✓ VERIFIED | 5 new + 10 existing = 15; sentence names all new doc groups |
| `docs/aimee/11-…-cloud-and-ai.md` | Cloud/AI landscape | ✓ VERIFIED | 8 vendors, 4 H3s each, 8 sources, no prices |
| `docs/aimee/12-…-business-saas.md` | SaaS landscape | ✓ VERIFIED | 8 vendors, 4 H3s each, 8 sources, no prices |
| `docs/aimee/13–17-mock-meeting-*.md` | 5 mock meetings | ✓ VERIFIED | Transcripts + build plans, plan ids present |
| `lib/aimee-mock-meetings.test.ts` | Association test | ✓ VERIFIED | Passes (part of 58-test run) |
| `docs/aimee/18/19-how-to-probe-*.md` | 10 customer types | ✓ VERIFIED | 5 + 5 types, 6 H3s each |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| scripts/tavus-pal.mjs | convex/lib/site.ts | AGENT/AGENT_SURNAME in pal_name + identity line | ✓ WIRED | Line 4 import; line 106 identity; line 224 pal_name; dry-run output shows "Ming Chen - ..." |
| lib/aimee-mock-meetings.test.ts | lib/aimee-plans.ts | plan id, spoken draft, firstSlice lookup | ✓ WIRED | Test passes against catalogue (58-test run) |
| lib/aimee-mock-meetings.test.ts | lib/recap.ts | hostSummary + keyExcerpts over parsed transcript | ✓ WIRED | Test passes; playback + ≥3 excerpt groups asserted |
| emails/MeetingRecap.tsx, page.tsx, lib/content.ts | convex/lib/site.ts | AGENT import | ✓ WIRED | No hardcoded names; resolve to "Ming" at runtime |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| tavus-pal.mjs pal_name | AGENT + AGENT_SURNAME | convex/lib/site.ts | Yes — dry run prints "Ming Chen - ..." | ✓ FLOWING |
| Mock-meeting draft/firstSlice | BUILD_PLANS catalogue | lib/aimee-plans.ts | Yes — test asserts verbatim match | ✓ FLOWING |
| hostSummary/keyExcerpts | parsed transcript | lib/recap.ts | Yes — test asserts playback + excerpts | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Mock-meeting association + drift + meetings tests | `npx vitest run lib/aimee-mock-meetings.test.ts lib/tavus-drift.test.ts convex/meetings.test.ts` | 3 files / 58 tests passed | ✓ PASS |
| Meet dry run | `... node scripts/tavus-pal.mjs --dry-run --skip-documents` | exit 0, pal_name "Ming Chen - Spectrum Web Co Solutions Architect", 15 guardrails, ~4,670 tokens | ✓ PASS |
| Outbound dry run | `... --outbound` | exit 0, pal_name "Ming Chen - Spectrum Web Co Voice Architect" | ✓ PASS |

Step 7b note: full `npm test` / lint / build accepted from orchestrator evidence per assignment (not re-run).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| MEETINGS-SETUP.md | 28 | "Aimee Kim" in runbook face-history note | ℹ️ Info | Intentional bookkeeping (records which face id NOT to reuse); not visitor-facing; not a gap |

No TODO/FIXME/XXX, stubs, placeholders-beyond-face-id, or console-log-only handlers found in phase files (face placeholder `<Ming's face id>` is the plan's declared human step).

### Human Verification Required

### 1. Live PAL sync and --check

**Test:** Once Tavus reports the Ming face as `finetune_status: completed`, run the create sequence in 05-USER-SETUP.md, then `--check`.
**Expected:** PAL creates with `pal_name` "Ming Chen - ...", 21 documents + 6 decks `ready`, `--check` shows no drift.
**Why human:** No Tavus/Convex credentials exist; a live sync and --check against a live PAL cannot run here.

### 2. Live call behaviour

**Test:** Place a real call via the new PAL; confirm Ming's introduction, guardrail/edge-case behaviour, draft card and recap.
**Expected:** Ming presents as Ming, declines/prices/redirects per guardrails, card and recap flow to Ove.
**Why human:** Real-time behaviour on a live call cannot be verified programmatically.

### Gaps Summary

No gaps. All seven success criteria are met in the codebase with test and dry-run evidence re-run by the verifier. Status is `human_needed` solely for the two credential-gated live steps the plan itself defers to a human.

---

_Verified: 2026-10-08T22:00:00Z_
_Verifier: Claude (gsd-verifier)_
