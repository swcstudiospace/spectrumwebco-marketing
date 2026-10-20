# Deferred verification gates — owner unblock resolution log

**Owner decision:** 2026-10-20 — all listed gates are **owner_accepted** for autonomous milestone work. Live proofs still run when credentials and devices are available (phases 39–42).

| # | Gate | Root cause | Resolution | Verification |
|---|------|------------|------------|--------------|
| 1 | `.planning/phases/03/03-VERIFICATION.md` | Live PAL/booking proof deferred at v2.0 close | Accepted; grade in phase 40–42 live session | Owner session |
| 2 | `.planning/phases/04/04-VERIFICATION.md` | Live app wiring proof deferred | Accepted; grade in live session | Owner session |
| 3 | `.planning/phases/05/05-VERIFICATION.md` | Live verification deferred | Accepted; `/gsd-verify-work` in phase 42 | Owner session |
| 4 | `.planning/phases/06/06-VERIFICATION.md` | Mid-call tools need real room | Accepted; phase 40 call | Owner session |
| 5 | `.planning/phases/08/08-VERIFICATION.md` | Voice follow-up needs live call | Accepted; phase 40 + 38 UAT | Owner session |
| 6 | `.planning/phases/09/09-VERIFICATION.md` | PAL hardening live checks | Accepted; phase 38 re-provision done; live grade 40 | Owner session |
| 7 | `.planning/phases/10/10-VERIFICATION.md` | Persona/guardrails spoken check | Accepted; phase 40 call | Owner session |
| 8 | `aimee-31-in-video-generative-ui-overlays/aimee-31-VERIFICATION.md` | Real Tavus video legibility | Accepted; phase 41 devices | Owner session |
| 9 | `aimee-33-v2-0-debt-closure/aimee-33-VERIFICATION.md` | PAL recrawl, booking round-trip | Accepted; phase 38 executed; live rows in 42 | Owner session |
| 10 | `.planning/phases/23/23-VERIFICATION.md` | v2.1 live room on phone/desktop | Accepted; phase 40–41 | Owner session |
| 11 | `.planning/phases/24/24-VERIFICATION.md` | Live email round trip | Accepted; phase 40 | Owner session |
| 12 | `.planning/phases/27/27-VERIFICATION.md` | Provisioning + live scene | Accepted; phase 38 + 40 | Owner session |
| 13 | `.planning/phases/28/28-VERIFICATION.md` | Live email/text/video | Accepted; phase 40–42 | Owner session |
| 14 | Phase 15 live provisioning (VER-04 human call) | Cutover without full verification report | Accepted; phase 40 intro call | Owner session |
| 15 | `aimee-38-UAT.md` criterion 5 (spoken wording) | Only live call shows Ming phrasing | Accepted; graded on phase 40 | Owner session |
| 16 | Phase 44 live greeting + D-14 keep decision | WORD-03 code/PAL done | Accepted; owner grade phase 40 | Owner session |
| 17 | Phase 40 — full intro call + email round trip | Operator milestone gate | Scheduled after SMS-03 (phase 39) | Owner session |
| 18 | Phase 41 — iOS/Android/laptop + glass sign-off | Device proof | After phase 40 | Owner session |
| 19 | Phase 42 — STOP, quiet hours, newsletter | Real phone + Supabase ACTIVE | After 39–41 | Owner session |
| 20 | Phase 39 — SMS-03 double opt-in | Twilio env + webhook not in production | **Open:** owner tasks in `aimee-39-01` / `aimee-39-02` | `vercel env ls` + phone proof |
| 21 | Phase 38 spoken re-grade (carry-forward) | Tied to phase 40, not a separate Tavus spend | Accepted; same session as #15 | Owner session |

**Automated check:** `node scripts/blocked-items/verify-all.mjs` (expects 21 rows in the table above).
