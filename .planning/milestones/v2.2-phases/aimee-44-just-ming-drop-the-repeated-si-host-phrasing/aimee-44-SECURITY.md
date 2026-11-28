---
phase: "44"
slug: "just-ming-drop-the-repeated-si-host-phrasing"
status: gaps_found
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 3
threats_open_note: "T-44-12..14 OPEN: plan 06 provider controls verified only against the 2026-10-14 restricted run record; live PAL/KB state not re-verified at HEAD. Fresh authorisation required before any re-provision/recrawl --apply; --apply not run by this audit."
refreshed: 2026-11-26T15:47:07Z
refreshed_head: 220ce92
asvs_level: 2
block_on: high
register_authored_at_plan_time: true
scope: "WORD-01..03 (plans 01-06)"
---

# Phase 44 Security Audit: Just Ming, drop the repeated SI host phrasing

**Verdict:** OPEN_THREATS (plans 01 to 05 CLOSED at HEAD; plan 06 / T-44-12..14 OPEN on restricted evidence)
**ASVS level:** 2 (not given; assumed). **block_on:** high (default). **threats_open:** 3
**Method (read-only):** `git show HEAD:<path>`, `git grep` at HEAD, offline `env -u CONVEX_DEPLOY_KEY -u TAVUS_API_KEY node scripts/tavus-pal.mjs --dry-run --skip-documents [--outbound]`. No provider call, no `.env*`. **No `--apply` was run.**

## Threat register (all plans)

| ID | Sev | Disp | Status | Evidence |
|----|-----|------|--------|----------|
| T-44-01 consent line / disclaimers edited (content.ts, BookingFlow) | high | mitigate | CLOSED | Consent line unchanged at HEAD: `lib/content.ts:1296` "hosted by an SI video agent (powered by Tavus) and transcribed ... Privacy Policy". `components/booking/BookingFlow.tsx:342-349` consent checkbox/label intact. |
| T-44-02 new SI-host phrase (plan 01) | med | mitigate | CLOSED | Residual-phrase guard at HEAD returns only D-02/D-14 kept surfaces (see below); no new restatement on Group A surfaces. `lib/content.ts:1259` booking SEO now softened per the 2026-11-19 decision. |
| T-44-03 consent gate in `app/api/meetings/route.ts` | high | mitigate | CLOSED | Gate intact at HEAD: `app/api/meetings/route.ts:50` (`consent = ["yes","true","on"]...`), `:53` (`|| !consent` rejects). Only change: calendar description `:138` "Hosted by Ming". |
| T-44-04 new phrase in emails / fixture drift | med | mitigate | CLOSED | `emails/MeetingConfirmed.tsx:54` Host value `AGENT`, `:60` "hosted by Ming"; `MeetingInvite.tsx:39` Host value `AGENT`; `MeetingNotification.tsx:58`; `scripts/render-emails.tsx:83` "I'm Ming." Guard over the five files returns no D-04 phrase match. |
| T-44-05 guide frontmatter / line 19 | high | mitigate | CLOSED | `content/guides/ai-hosted-intro-call.md:13` body without "SI video agent". Line 19 disclosure unchanged ("powered by Tavus ... SI host, not a person, and she'll say so whenever you ask"). Frontmatter title/description/seo_title now softened ("with Ming") per the 2026-11-19 soften decision (#265) — file name and line 19 untouched. |
| T-44-06 new phrase in guide / blog / README | med | mitigate | CLOSED | `git grep "SI video host" HEAD -- content/` returns no match. README reads "with Ming as the Tavus PAL". |
| T-44-07 disclosure / hard rule / guardrail / hotwords / trailing sentence in `scripts/tavus-pal.mjs` | high | mitigate | CLOSED | At HEAD: hard rule `:240` ("Never claim or imply you're human ... not a person"), hotwords `:314`, `disclosure_type: "always"` `:360`, `verbal_disclosure` `:361`, `visual_disclosure` `:362`, guardrail `honest_ai_disclosure` `:516-517`, trailing "If asked whether you're a person ..." inside `:240`. `--check` still compares live disclosure fields `:1445-1447`. |
| T-44-08 prompt over 5,000 tokens | high | mitigate | CLOSED | Offline dry runs at HEAD: meet 19,768 chars / ~4,942 tokens; `--outbound` 19,739 / ~4,935 (both exit 0, both under 5,000). |
| T-44-09 new phrase in greeting / context / prompt | med | mitigate | CLOSED | `convex/lib/tavus.ts` role line "You are the Solutions Architect for this call. Introduce yourself as just Ming ..."; `greeting()` opens "I'm Ming" with no SI-host restatement. Guard over the three files hits only D-02 hotwords / honest-answer guardrail. |
| T-44-10 if-asked answers / H1 | high | mitigate | CLOSED | `docs/ming/00-ming-brief.md` disclosure section (lines 60-66: "Tavus plays a verbal disclosure before her greeting ... never implies she is human") intact; H1 intact. `05`, `08`, `18` if-asked answers have no restatement diff. |
| T-44-11 new phrase in KB | med | mitigate | CLOSED | Guard over the `docs/ming/` files returns only the D-02 if-asked answers `05-engagement-model-and-boundaries.md:48` and `18-how-to-probe-by-customer-type.md:152`. |
| T-44-12..14 | high | mitigate | OPEN (blocking) | See "Open (blocking)" below. |

### Residual-phrase guard at HEAD (T-44-02/T-44-04/T-44-06/T-44-09/T-44-11)

`git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" HEAD -- . ':!.planning'` returns only: `components/draft/MingRoom.tsx:1896` (pre-join notice, D-02), `content/guides/ai-hosted-intro-call.md:19` (D-02 disclosure), `lib/legal.ts:72,90,109,233,235,266` (D-02), `lib/voice-agent.ts:54` (if-asked answer, D-02), `scripts/tavus-pal.mjs:314,361,362` (hotwords + disclosure fields, D-02), `docs/ming/05:48` + `18:152` (if-asked answers, D-02), `docs/OWNER-ACTIONS-v2.2.md:111,124` (owner instruction doc, not visitor-facing). No new restatement surfaces.

## Open (blocking — severity ≥ block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-44-12 | Elevation of privilege | high | Provider writes only inside fresh owner authorisation (plan 06 D-09 gate) | restricted evidence: `aimee-44-06-SUMMARY.md` 2026-10-14 run record only; HEAD guard `scripts/tavus-pal.mjs:32-37` (`--apply` required for writes). Live re-verification NOT performed — no `--apply` run by this audit. |
| T-44-13 | Tampering | high | Exact PAL-id assertion + pal_name confirmation before any write; no `TAVUS_FACE_ID` on writes | restricted evidence: `aimee-44-06-SUMMARY.md` (meet `p3d4964b89c3`, voice `p59f24f7ac73`, both `--check` exit 0) from 2026-10-14. Live PAL read-back at HEAD NOT performed. |
| T-44-14 | Information disclosure | high | Single-shell secret capture, child-only env, redacted records | restricted evidence: `aimee-44-06-SUMMARY.md` (names/ids only, no `env`/`printenv`, no `TAVUS_FORCE`). Live `tavus-pal.mjs --check` at HEAD NOT run (needs `TAVUS_API_KEY`). |

*Only blocking-open threats count toward `threats_open` in frontmatter (3).*

**Why OPEN and not CLOSED:** this retro-verification is read-only and must not run `--apply`. The 2026-10-14 run record proves the controls were followed for that run, but content has moved since (e.g. guide frontmatter softened 2026-11-19 in #265, `lib/content.ts` consent now at `:1296`) and `aimee-44-VERIFICATION.md` records the live PALs/KB as not re-checked at HEAD. Verifying live PAL/KB state at HEAD requires a fresh authorisation and a provider `tavus-pal.mjs --apply` + `--check` pass, which this audit did not perform. Re-run `/gsd:secure-phase` after the operator re-provision.

## Restricted evidence (do NOT treat as passed)

- **WORD-03 operator item:** re-provisioning both PALs and recrawling the knowledge base (`tavus-pal.mjs --apply`) needs **fresh authorisation** before any run. At HEAD, live PAL/KB state is evidenced only by the 2026-10-14 plan-06 record. This audit ran no `--apply`, no `--check`, and no provider call.
- **D-14 keep-decision (owner item):** the final closeout confirmation of the "soften" decision remains an owner sign-off. The soften itself is implemented at HEAD (guide frontmatter `content/guides/ai-hosted-intro-call.md:2,3,7` reads "with Ming"; `lib/content.ts:1259` reads "our Solutions Architect, takes the brief"), but the owner closeout is not complete and no completion is claimed here.
- **Live greeting grade** remains an owner item (phase 40 session).

## Open (non-blocking — severity below block_on threshold)

None. No open threat is below the high threshold.

## Unregistered flags

None — no `## Threat Flags` section exists in `aimee-44-SUMMARY.md` or the per-plan summaries.

## Carried-forward findings (informational, none blocking)

- **F-1:** in-call statement relies on the PAL-level `verbal_disclosure` (`tavus-pal.mjs:361`); per-call greeting is now just "I'm Ming." (`convex/lib/tavus.ts`). Whether Tavus suppresses the PAL disclosure when a `custom_greeting` is supplied is provider behaviour not observable in-repo. Mitigated by the consent line and pre-join notice.
- **F-2:** confirmation/invitation emails and the calendar description no longer state what Ming is; closed by the consent line and pre-join notice (`MingRoom.tsx:1896`).
- **F-5 updated:** the earlier kept SEO hit (`booking.seo.description`) is now softened at HEAD (`lib/content.ts:1259`); guide frontmatter likewise softened. No residual kept restatement on visitor-facing SEO surfaces.

**threats_open:** 3
