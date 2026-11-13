---
phase: "37.1"
slug: "memory-identity-verification"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-13"
---

# Phase 37.1 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| booker browser → meetings:book | Anyone can book with anyone else's email address and receive that booking's reply | Email and slot in; reply with the plain `cardUrl` (no key) out |
| visitor browser → room:joinRoom | The cardToken link is a bearer capability; the emailKey fragment is the possession proof | `cardToken` plus optional `emailKey`; the join result never echoes the key |
| stored meetings rows → summon, writer, recall | Legacy keyless rows from QA history sit beside new keyed rows | `emailKey` (insert-only) and `emailVerifiedAt`; keyless rows fail closed |
| booking route → visitor inbox | The keyed fragment crosses into a mailbox the provider may wrap or rewrite | Keyed card link in the visitor mail only |
| visitor address bar → Vercel telemetry | The first pageview ships location.href including any fragment | Page URL with the fragment stripped by `beforeSend` |
| visitor inbox → owner reply-to | A quoted reply shows the owner the keyed link | Quoted keyed link in a reply |
| shipped copy → visitor expectations | A stale same-email promise teaches visitors the reply link remembers them | Page, email and knowledge-base wording |
| PAL prompt → Ming's spoken claims | The provisioned prompt is what Ming asserts about her own memory | Prompt and guardrail lines |
| operator doc → live grading | CALL-07 is graded by a human following MEETINGS-SETUP | Grading instructions |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-37.1-01 | Spoofing | book with victim email, join from reply link | high | mitigate | Key minted at insert (`convex/meetings.ts:268`, `emailKey: newToken()`, 16 bytes from `crypto.getRandomValues` at `:139-142`); the mark is set only on a matching key (`convex/room.ts:80` `emailKeyMatches`, then rejoin `:82-84` and claim `:94`), while `early`, `over` and `pending` return first (`:87-93`); the voice room never marks (`voice.ts:21-23,73`); tag gates `convex/lib/tavus.ts:141` (`startRoom`) and `:217` (`startConsentedVoice`) send no tags unless `visit.verified === true`; callers pass `verified` (summon `meetings.ts:473`, join `room.ts:111,199`, voice `voice.ts:73,132`); writer gate `convex/memory.ts:29`; recall gate `convex/draft.ts:235`; the recall route reads only `visitorTag` (`app/api/tavus/tools/recall-hindsight/route.ts:18-19`) (D-06 to D-10) | closed |
| T-37.1-02 | Tampering | impersonator call plants notes under victim tag | high | mitigate | The writer gate reads the mark when it runs (`memory.ts:29`, called from `retainNotes` at `memory.ts:49`) (D-09); the Pitfall 4 residual is documented in `MEETINGS-SETUP.md:143` and RESEARCH Pitfall 4 (`aimee-37.1-RESEARCH.md:519-522`), widened per Advisory A2 and accepted as AR-37.1-02 | closed |
| T-37.1-03 | Elevation of privilege | legacy rows made verifiable by backfill | medium | mitigate | The key is written only at insert (`meetings.ts:268`); the repeat path patches only `cardToken` and `smsOptIn` (`meetings.ts:236-246`), with no `emailKey` backfill; no other `emailKey` writer in `convex/`, `app/`, `lib/` or `scripts/`; a keyless legacy row fails closed (`convex/lib/room.ts:20`); the schema field is optional (`convex/schema.ts:90-93`) (D-02) | closed |
| T-37.1-04 | Information disclosure | timing attack on the key compare | low | mitigate | `convex/lib/room.ts:17-25`: `EMAIL_KEY = /^[a-f0-9]{32}$/` shape check on both sides, then an XOR loop over a fixed length returning a boolean that never throws; pinned at `convex/lib/room.test.ts:66-91` | closed |
| T-37.1-05 | Tampering (supply chain) | npm installs | high | mitigate | `git diff 914f815 -- package.json package-lock.json \| wc -l` returned `0` | closed |
| T-37.1-06 | Information disclosure | Analytics and Speed Insights pageview URL | high | mitigate | `stripFragment` (`lib/meeting-link.ts:35-38`) is the `beforeSend` on both `<Analytics/>` and `<SpeedInsights/>` (`components/Telemetry.tsx:15-16`), mounted at `app/layout.tsx:10,88`, the only `@vercel/analytics` and `@vercel/speed-insights` imports; `takeEmailKey` reads and clears the key with `replaceState` (`components/draft/LiveCompanionDraft.tsx:400-404`, `lib/meeting-link.ts:26-30`) before the `!ready` early return; `/meeting/:token` is a rewrite (`next.config.ts:18`), so the fragment never reaches the server; orchestrator Chrome and analytics evidence agrees (D-13) | closed |
| T-37.1-07 | Information disclosure | key in reply, SMS, owner mail, ICS or PDF | high | mitigate | Single keyed producer `emailCardPath` (`convex/lib/draft.ts:144-146`) called only at `app/api/meetings/route.ts:109`, feeding only the visitor mail (`route.ts:117` to `lib/mailers.tsx:83-88`, no bcc); plain `cardPath` everywhere else: reply `route.ts:177`, ICS `route.ts:120-127`, owner mail (no `cardUrl`), send-resource `app/api/tavus/tools/send-resource/route.ts:53`, attendee PDF `lib/meetings.ts:178`, plan SMS `lib/meetings.ts:291`, invite SMS `lib/meetings.ts:511`, PDF route `app/meeting/[token]/plan.pdf/route.ts:34`; a repeat booking replies without `cardUrl` (`route.ts:173`) (D-04) | closed |
| T-37.1-08 | Information disclosure | key echo in validator errors or logs | medium | mitigate | Loose validators (`room.ts:74,148`, `v.optional(v.string())`) cannot produce an error echoing the value; `claimRoom` and `joinRoom` log only `id` and `errorText` (`room.ts:170,203`); the route logs `id`, `state` and `error` (`route.ts:110,140`); `convexCall` does not log (`lib/convex/server.ts:56-60`); the client throws a constant `WHY.failed` (`MingRoom.tsx:995`); no log call dumps a whole meeting or result object | closed |
| T-37.1-09 | Spoofing | brute-forcing keys through joinRoom | low | accept | 128-bit key (`meetings.ts:139-142`); the compare requires a resolvable `cardToken` first (`room.ts:76-77`, then `room.ts:80`); no rate limit added, matching the disposition (see Accepted Risks Log AR-37.1-01) | closed |
| T-37.1-10 | Tampering (supply chain) | npm installs | high | mitigate | Same `git diff 914f815` dependency check returned 0 lines; `components/Telemetry.tsx` imports only `@vercel/*` packages that were already installed | closed |
| T-37.1-11 | Information disclosure | stale same-email copy on page, inbox or KB | medium | mitigate | `git grep -i "same email"` over `docs/ming`, `lib/content.ts`, `emails`, `scripts/tavus-pal.mjs` and `MEETINGS-SETUP.md` returns only the exempt link-delivery line `docs/ming/26-meeting-invites.md:31`; emailed-link wording at `lib/content.ts:1121,1126`, `emails/MeetingConfirmed.tsx:62`, `emails/MeetingInvite.tsx:47`, `docs/ming/21-privacy-memory-and-data.md:9,13,17,31`, `docs/ming/09-tools-slides-and-voice.md:146`, `docs/ming/00-ming-brief.md:21,35`, `scripts/tavus-pal.mjs:274,575`; no stale cross-call memory claims (D-11) | closed |
| T-37.1-12 | Information disclosure | prompt over budget silently dropping the memory line | low | mitigate | Prompt and guardrail lines at `scripts/tavus-pal.mjs:274,575`; orchestrator gate evidence: `npm run preflight` exits 0 with meet at 4,990 and voice at 4,982 tokens, both under 5,000 (D-11; see Advisory A4) | closed |
| T-37.1-13 | Repudiation | CALL-07 graded against the wrong memory mechanism | medium | mitigate | `MEETINGS-SETUP.md:143` grades CALL-07 on Hindsight: join twice through the emailed link, compared with a Join-now or other-address join; `MEETINGS-SETUP.md:284` says the text-link join is unverified | closed |
| T-37.1-14 | Tampering (supply chain) | npm installs | high | mitigate | Same `git diff 914f815` dependency check returned 0 lines | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

Review fixes: IN-01 (subscriber keyed per token), IN-02 (pending test narrowed, plus the uncertain-lookup case) and IN-03 (token validated in `emailCardPath`).

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-37.1-01 | T-37.1-09 | Brute-forcing keys through `joinRoom`: a 128-bit `crypto.getRandomValues` key (`convex/meetings.ts:139-142`) plus the `cardToken` bearer requirement (`convex/room.ts:76-80`) make guessing infeasible; no rate-limit change in this phase | Plan threat model (aimee-37.1-02-PLAN.md:128), confirmed in code by gsd-security-auditor | 2026-10-13 |
| AR-37.1-02 | T-37.1-02 (Pitfall 4 residual, widened by Advisory A2) | Any keyed join inside the window verifies the whole meeting for every holder of its card link, including a recipient who joins an invite for a call they did not book; from then on recall (`draft.ts:235`), the end-of-call write (`memory.ts:29`) and a later consented voice follow-up serve whoever holds that meeting's `cardToken`. Mitigations in place: the invite and confirmation emails tell recipients "Didn't book this call? Ignore this email and don't join it." (`emails/MeetingInvite.tsx:65`, `emails/MeetingConfirmed.tsx:91`), and `MEETINGS-SETUP.md:143` documents the residual. The owner's open option to close it fully is hiding `cardUrl` from the booking reply. Listed for owner review | Orchestrator (plan threat model aimee-37.1-01-PLAN.md:130; RESEARCH Pitfall 4 `aimee-37.1-RESEARCH.md:519-522`) | 2026-10-13 |
| AR-37.1-03 | Pitfall 7 (not in the register) | A visitor who replies to the invite quotes the keyed link to `reply_to` (`lib/email.ts:38`), which is the owner's inbox; operator note in `MEETINGS-SETUP.md:144` says never to open meeting links from replies | Orchestrator (RESEARCH Pitfall 7, `aimee-37.1-RESEARCH.md:538`) | 2026-10-13 |

---

## Advisories

Recorded verbatim from the gsd-security-auditor report, each with its disposition.

**A1 — Can a `cardToken`-only holder get the key or the verified mark? No concrete path found.** Disposition: confirmed, no path.
- **Token-addressed public functions return no key:**
  - `publicCard` returns `PUBLIC_KEYS` plus `voiceUrl` (`convex/draft.ts:240-256`); pinned at `convex/draft.test.ts:489-508`.
  - `buildPlanForToken` returns name, plan id, draft and site URL (`meetings.ts:295-307`).
  - `roomInfo` returns `factsOf`: status, times and `hasRoom` (`room.ts:28-33,225-231`).
  - `joinRoom` returns url, name, conversation id and the chapter map (`room.ts:158,215`).
- **Paths that do carry `emailKey` are secret-guarded:**
  - `meetings:book` is guarded (`meetings.ts:532`).
  - `meetings:get` is guarded (`meetings.ts:286`) and read only on the server.
  - The tool-route projections exclude the key: `readCard` `draft.ts:80-96`, `contactForResource` `draft.ts:149-165`, `meetingForVoice` `draft.ts:219-226`.
- **The mark is only set in `claimRoom`, behind `emailKeyMatches`.** No other mutation writes `emailVerifiedAt`. The Join is a user click (`MingRoom.tsx:1770`, then `openRoom` at `MingRoom.tsx:993-995`), so mail link scanners that run JS cannot verify a meeting.

**A2 — The Pitfall 4 residual is wider than the documented "mid-call" wording.** Disposition: accepted as AR-37.1-02; wording fixed and email mitigation added.
- **Setup:** an impostor makes a fresh booking with the victim's email and receives `cardUrl` in the reply (`route.ts:177`). The victim, sent an invite for a call they never booked, clicks Join at any point in the open or rejoin window. This can happen before the impostor joins, and the victim can leave having seen no one.
- **Result:** the victim's click stamps `emailVerifiedAt` (`room.ts:82-84` or `room.ts:94`). The impostor's later join then gets:
  - live Hindsight recall of the victim's notes (`draft.ts:235` reads the mark at query time);
  - the end-of-call retain under the victim's tag (`memory.ts:29`);
  - a consented voice follow-up created after the mark, which carries native `participant_tags` (`voice.ts:73`, `tavus.ts:217`). Its `voiceUrl` is exposed to `cardToken` holders by `publicCard` (`draft.ts:254`).
- **Why it matters:** RESEARCH's justification ("the victim then sees the stranger in the shared room") does not hold in this ordering.
- **Precondition:** the victim's own click. This is not a `cardToken`-only path, and it does not break the T-37.1-02 disposition.
- **Recommendation:** widen the `MEETINGS-SETUP.md:143` residual sentence to "any keyed join inside the window", or make a future decision to scope verification to the joining session or to bookings without a `cardUrl` reply.

**A3 — Resend click tracking is enforced only in documentation.** `MEETINGS-SETUP.md:143` says to keep it off, but the code does not enforce it (`lib/email.ts` sets no tracking option). If click tracking is on for the sending domain, the keyed URL passes through Resend's redirector. This cannot be checked from the repo; check the Resend domain setting. Disposition: operator check before phase 40, now in MEETINGS-SETUP (`MEETINGS-SETUP.md:144`).

**A4 — The prompt budget margin is thin.** Meet is 10 tokens under the 5,000 limit and voice is 18 under (orchestrator preflight). Any later prompt edit risks the silent-drop failure that T-37.1-12 guards. Disposition: noted; preflight guards the budget.

**A5 — The keyed URL stays in the browser's global history.** `replaceState` (`lib/meeting-link.ts:29`) rewrites only the session-history entry. This is low risk and limited to shared devices; it is not in the register. Disposition: noted, low.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 14 | 14 | 0 | gsd-security-auditor (ASVS level 1, block_on high; 13 mitigate verified in code, 1 accept logged above as AR-37.1-01; Pitfall 4 and Pitfall 7 residuals logged as AR-37.1-02 and AR-37.1-03; five non-blocking advisories, A1 to A5) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-13
