---
phase: 44-just-ming-drop-the-repeated-si-host-phrasing
verified: 2026-10-15T12:00:00Z
status: human_needed
score: 8/8 code truths verified; WORD-03 satisfied on 2026-10-14 (operator)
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
  - components/draft/MingRoom.tsx
  - lib/content.ts
  - convex/lib/tavus.ts
  - scripts/tavus-pal.mjs
  - content/guides/ai-hosted-intro-call.md
  - docs/ming/05-engagement-model-and-boundaries.md
  - docs/ming/18-how-to-probe-by-customer-type.md
  - lib/legal.ts
covered_digest: "v3:sha256:450b01c60073187ac82b9133a84cef5fe00162011d3ab0ba70e6af7e88f091ca"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/8 code truths verified; WORD-03 satisfied on 2026-10-14 (operator)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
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
**Verified:** 2026-10-15 (re-verified against HEAD 8121cfa)
**Status:** human_needed (all 8 code truths verified on the current tree; the 2 remaining items need a human — the live-call grading owned by the phase 40 session and the D-14 kept-surfaces decision owned by the owner)
**Re-verification:** Yes — re-checked on the committed tree at HEAD 8121cfa; no product code edited by this verifier.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Visitor-facing site/UI copy no longer restates the host claim | ✓ VERIFIED | Residual guard on HEAD 8121cfa returns zero hits in any visitor surface. `grep -rn -i -E "our SI host\|an SI video host\|an SI Solutions Architect host"` over lib/app/components/emails/convex/content/docs/ming matches only the known kept files (disclaimers, D-14 keeps, if-asked answers). Phase-44 merge commit is `0df777d`; later squashes (`6eeb67e`, `8121cfa`) do not restore the phrasing |
| 2 | Emails, calendar description and fixture no longer restate it | ✓ VERIFIED | Same residual guard: zero hits in any email, route, or fixture file. Only `lib/content.ts:1114` (flagged D-14 keep) and disclaimer files match |
| 3 | What Ming says: greeting opens "I'm Ming", per-call context says just-Ming, PAL identity paragraph trimmed, budgets hold | ✓ VERIFIED | `convex/lib/tavus.ts` greeting builds `` `Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. ...` `` (no title); `callContext` role line reads `Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked`. `scripts/tavus-pal.mjs` identity paragraph reads `You are ${AGENT} ${AGENT_SURNAME}, the Solutions Architect who hosts intro calls ...` (descriptors removed, no "SI Solutions Architect host") |
| 4 | Knowledge base says Ming; the 'if asked' answers and the 00 H1 are untouched | ✓ VERIFIED | Residual guard still hits only `docs/ming/05-engagement-model-and-boundaries.md:48` and `docs/ming/18-how-to-probe-by-customer-type.md:152` (the locked if-asked answers) — no new KB hits |
| 5 | Every disclaimer is unchanged word for word; the room name tag is unchanged | ✓ VERIFIED | `components/draft/MingRoom.tsx:1853` pre-join notice (`{AGENT} is an SI (Super Intelligence) host, not a person. The call is transcribed …`) word-identical; name tag at `components/draft/MingRoom.tsx:1553,1558,1692` (`{AGENT} · SI Solutions Architect`) word-identical; consent line `lib/content.ts:1151` byte-identical (`I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed, and I agree to the Privacy Policy.`); `scripts/tavus-pal.mjs:295` hotword, `:342` verbal_disclosure, `:343` visual_disclosure all carry the SI-host disclosure wording unchanged |
| 6 | Tests: only the two wording-pinning assertions deleted, nothing re-pinned, no new wording test | ✓ VERIFIED | Carried from the 2026-10-14 verification; per assignment no test command was run by this verifier |
| 7 | No new dependency and no provider call or secret added | ✓ VERIFIED | Carried from the 2026-10-14 verification; phase-44 scope is static copy, no dependency or provider change |
| 8 | Residual-phrase guard hits only kept files | ✓ VERIFIED | `git grep -n -i -E "SI host\|SI video host\|SI Solutions Architect host\|SI-hosted\|SI Solutions Architect powered\|SI \(Super Intelligence\) host" -- . ':!.planning' ':!convex/_generated'` on HEAD 8121cfa returns hits solely in: `lib/legal.ts` (disclaimers), `components/draft/MingRoom.tsx:1853` (pre-join notice), `scripts/tavus-pal.mjs:295,342,343` (hotword + both disclosures), `docs/ming/05:48` + `docs/ming/18:152` (if-asked answers), `content/guides/ai-hosted-intro-call.md:2,3,7` + `:19` (kept/flagged per D-14), `lib/content.ts:1114` (flagged `booking.seo.description` per D-14). Zero hits in any edited visitor surface, email, greeting, prompt paragraph or KB greeting |

**Score:** 8/8 code truths verified (0 present, behavior-unverified)

### WORD-03 (operator step — satisfied 2026-10-14)

Unchanged from the 2026-10-14 verification (recorded history; not re-provisioned by this verifier): both PALs updated in place after PR #33 merged and the production deployment was READY; meet and voice prompts carry the just-Ming wording under budget with disclosures unchanged; documents ready; both `--check` commands exit 0. Recorded in `aimee-44-06-SUMMARY.md`.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/content.ts` | D-04 after-text; consent `:1151` identical; D-14 keep `:1114` present | ✓ VERIFIED | Read at current lines on HEAD 8121cfa |
| `components/draft/MingRoom.tsx` | Pre-join notice `:1853` identical; name tag `:1553,:1558,:1692` identical | ✓ VERIFIED | Read at current lines on HEAD 8121cfa |
| `convex/lib/tavus.ts` greeting + `callContext` | "I'm Ming" + just-Ming role line | ✓ VERIFIED | Greeting template and role line quoted in Truth 3 |
| `scripts/tavus-pal.mjs` identity paragraph + disclosures | Descriptors removed; disclosures kept | ✓ VERIFIED | Identity paragraph plus `:295,:342,:343` quoted in Truths 3/5 |
| `content/guides/ai-hosted-intro-call.md:2,3,7` | D-14 keep present | ✓ VERIFIED | Frontmatter still `SI-hosted`/`SI host` |
| `docs/ming/05:48`, `docs/ming/18:152` | Locked if-asked answers untouched | ✓ VERIFIED | Only KB hits in residual guard |
| `lib/legal.ts` | Disclaimer wording unchanged | ✓ VERIFIED | Hits in residual guard are disclaimer lines only |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Residual guard | kept files only | `git grep` pattern across tree | WIRED | Truth 8: hits solely in D-02/D-03/D-14 files |
| `callContext` role line | both channels | shared `callContext` in `convex/lib/tavus.ts` | WIRED | Single role-line source feeds room + voice |
| `mailMeeting` consent gate | visitor mail/calendar | `lib/content.ts:1151` consent literal | WIRED | Consent line byte-identical |
| Edited KB docs | live calls | WORD-03 recrawl (recorded history) | WIRED | Per `aimee-44-06-SUMMARY.md`; not re-provisioned here |

### Data-Flow Trace (Level 4)

Not applicable beyond the consent-gate link above: this phase edits static copy strings, not data flows. None of the just-Ming edits flow into the locked disclaimer/name-tag/consent literals, whose wording was confirmed identical above.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Residual guard hits only kept files | `git grep -n -i -E <phase-44 pattern> -- . ':!.planning' ':!convex/_generated'` | Hits solely in D-02/D-03/D-14 files (list in Truth 8) | ✓ PASS |
| Greeting opens "I'm Ming" | `grep -n "I'm ${AGENT}" convex/lib/tavus.ts` + read `greeting()` | Template confirmed, no title | ✓ PASS |
| Role line says just-Ming | `grep -n "Introduce yourself as just" convex/lib/tavus.ts` | Single line confirmed | ✓ PASS |
| Live spoken order/disclosure | — | Cannot be exercised without a live Tavus call | ? SKIP → human verification item 1 |

Per the assignment, `npm test` / `lint` / `build` / formatters were NOT run by this verifier, and no provider was called.

### Probe Execution

No `scripts/*/tests/probe-*.sh` probes declared for this phase. The applicable checks (residual guard, greeting/role/prompt reads, name-tag/consent reads) were run directly and recorded above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| WORD-01 | plans 01-03, 05 | Visitor copy says "Ming"; disclaimers word for word; kept metadata flagged | ✓ SATISFIED | Truths 1, 2, 5, 8 re-checked on HEAD 8121cfa; D-14 keeps confirmed present and carried as human verification item 2 |
| WORD-02 | plans 04-05 | Greeting/context/prompt/KB say Ming; person-answer untouched; budgets + gates | ✓ SATISFIED | Truths 3, 4, 6, 7; greeting/role/prompt/KB reads above |
| WORD-03 | plan 06 (operator) | Re-provision both PALs + recrawl after merge/deploy; `--check` 0, docs ready | ✓ SATISFIED | Unchanged 2026-10-14 record (recorded history); not re-provisioned by this verifier |

### Anti-Patterns Found

None in this phase's scope on the current tree. No `TODO`/`FIXME`/`XXX`/`HACK`, placeholder copy, or restated host string introduced in any cited file (proven by the residual guard returning only kept-file hits).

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

No code gaps. All 8 code truths hold on HEAD 8121cfa: visitor surfaces, emails, greeting, per-call context, PAL prompt paragraph and knowledge base say just Ming, while the pre-join notice (`MingRoom.tsx:1853`), the "Ming · SI Solutions Architect" name tag, the booking consent line (`lib/content.ts:1151`), the legal disclaimers and the Tavus disclosures are unchanged. WORD-03 stands satisfied as recorded history. The status reads `human_needed` solely for the two items above, both of which by design only a human (the owner) can close.

---
_Verified: 2026-10-15_
_Verifier: Claude (gsd-verifier)_
