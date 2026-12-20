# Requirements: Ming Chen, Solutions-Architect PAL on Tavus (carry-forward from v2.2 Live Launch)

**Defined:** originally 2026-10-13 for milestone v2.2 Live Launch; carried forward at the v2.3 close (2026-12-20).
**Core Value:** Ming runs a realistic, well-guarded intro call that leaves Ove with a qualified lead and a draft architecture, without ever quoting prices, dates or binding scope.
**Status:** Milestone v2.3 Code Quality SOTA is complete; its requirements are archived at `.planning/milestones/v2.3-REQUIREMENTS.md`. The 29 unchecked requirements below remain open owner/operator/code items carried forward from v2.2 (the full v2.2 record is archived at `.planning/milestones/v2.2-REQUIREMENTS.md` and `.planning/milestones/v2.2-MILESTONE-AUDIT.md`; live/operator deferrals are also in `.planning/STATE.md` Deferred Verification and Deferred Items).

## Carry-forward pending requirements (v2.2)

- [ ] **FIX-02** [code]: The chapter frame on the room opens when Ming's presentation `screenVideo` track starts and closes when it stops, so a slide she presents shows in the room without relying on the assumed `canvas_show_page`/`canvas_stop` tool names, which neither the Tavus presentation skill page nor the `conversation.tool_call` schema documents (F12)
- [ ] **FIX-03** [code]: A presentation cue that names a Tavus `document_id` opens the chapter whose PDF `scripts/tavus-pal.mjs` uploaded under that id; an id that maps to no chapter keeps the chapter already open (or the plan loaded on the notes) and never opens a page outside that chapter's PDF (F12)
- [ ] **FIX-04** [code]: Ming's lines in the room transcript and captions pass the same banned-content guard as the draft card before they render, so a price, date, effort or team-size phrase she speaks is never shown as text on the page; her audio is unchanged (F14)
- [ ] **MOB-01** [code]: Every text on a card meets WCAG AA contrast (4.5:1, or 3:1 for large text) on the audited pages at 320 to 1920px. The fix lives in tokens and shared components, not per page.
- [ ] **MOB-04** [code]: A Playwright audit harness reports zero contrast, overflow and card-escape defects on the final build, and an e2e spec guards overflow. tsc, lint, vitest and the keyless build pass.
- [ ] **SMS-01** [operator]: Production sends texts from a dedicated Australian Twilio mobile: `TWILIO_FROM` is that number and `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` are set server-side (names only in any doc). Login codes use the same account through the Send SMS hook. Consent texts end with ` Reply STOP to opt out`
- [ ] **SMS-02** [operator]: `https://<site>/api/sms/inbound` is the number's inbound SMS webhook with no key in the URL, and a real reply from a phone passes `X-Twilio-Signature` verification (F17)
- [ ] **SMS-03** [operator]: On a real phone, a booking with the box ticked receives the confirmation text and nothing else until the YES reply, then the meeting link text arrives once
- [ ] **SMS-04** [operator]: On a real phone, replying STOP records the opt-out and no further text arrives, including a plan text after the call (QA script step 8; v2.1 DLV-02 and INV-02, F17)
- [ ] **SMS-05** [operator]: Quiet hours: a plan text due after 8pm Sydney is not sent, observed live on a call that ends after 8pm or recorded as covered by the unit-tested path and not observed live (QA script step 9)
- [ ] **PROV-04** [operator]: The knowledge base is recrawled so every document in the `/ming/kb` manifest and every chapter deck is ready in Tavus under `swc-ming`, and Ming speaks the SI wording and the in-video positions (closes H1; v2.0 phases 5 VER-03 and 10). Status 2026-11-19: the corpus leg is done (48 of 48 ready: 37 manifest documents and 11 chapter decks, recrawled 2026-11-18/19, `--check` 0 drift on both PALs); the spoken-wording leg is observed on the phase 40 call
- [ ] **CALL-01** [owner]: One live session runs the nine-step human QA script in MEETINGS-SETUP.md in order on a single real 30-minute call, and `/gsd-verify-work` records a result (passed, or gaps filed) for each of v2.0 phases 3, 4, 5, 6, 8, 9, 10, 15, 31, 33 and v2.1 phases 23, 24, 27, 28
- [ ] **CALL-02** [owner]: Room join and greeting: a booking made on `/book` (scheduled and "Start now") opens `/meeting/<cardToken>`, Ming joins the embedded room, greets the visitor by first name with just "I'm Ming" after the Tavus spoken disclosure that she is an SI host, says that the call is transcribed, answers from the knowledge base, proposes a candidate architecture and first slice as a draft Ove confirms in writing, refuses a price, and a denied camera shows the camera-error state (closes v2.0 phases 3, 4, 5 VER-04, 10, 15 and phase 33 P33-5 booking, join and camera error; v2.1 phase 28 QA-01)
- [ ] **CALL-03** [owner]: Mid-call tools and draft card: on the live call the `swc_*` tools run, a looked-up plan loads on the page, beats land on the draft card, a plan switch keeps the right plan marker, a whiteboard node can be pinned and asked about, a requested email and text each arrive once, the agenda shows in the room, the AI scene runs on Vercel OIDC, and confirming the draft aloud shows the "You confirmed" row (QA script steps 4 to 6; closes v2.0 phases 6 and 33 P33-5 plan switch; v2.1 phases 23 and 27)
- [ ] **CALL-04** [owner]: Slides on a real call: when Ming presents a chapter the matching chapter opens on the stage, her face moves to picture-in-picture, and a stage chip or Ask-Ming request does not fight her cue (closes H2 and v2.0 phase 31 OVL-05; the phase 15 presentation attempt; confirms FIX-02 and FIX-03 live)
- [ ] **CALL-05** [owner]: Consented voice room: after the visitor agrees aloud, the voice link appears on the draft card, the audio-only room opens hosted by the voice PAL with no phone dialled, and the voice recap with its analysis reaches Ove (closes v2.0 phases 8, 9 voice continuity and 33 voice recap; confirms FIX-01 live)
- [ ] **CALL-06** [owner]: Call-end round trip: after the call ends, the transcript and the structured recap reach the webhook and the meeting row stores both, including `candidateArchitecture` and `firstSlice` (closes v2.0 phase 4 and phase 33 P33-5 recap round-trip; the emails are graded by MAIL-02 and MAIL-03)
- [ ] **CALL-07** [owner]: Hindsight recall. A second call booked with the same email and joined through its emailed link recalls a note from the first call, which was also joined through its emailed link. A call joined from the booking page's Join now link, or booked with a different email, recalls none of it. Closes v2.0 phase 33 P33-4 and the phase 15 VER-04 memory leg; confirms FIX-05 and MEM-02 live.
- [ ] **DEV-01** [owner]: On a real iPhone in iOS Safari the visitor joins from the emailed link and separately from the text link; the stage stays pinned under the header, the call bar stays reachable, nothing scrolls sideways, touch targets are at least 44px and the Agenda sheet reads over the lower video (QA script steps 1 and 2; closes v2.1 phases 23 and 28)
- [ ] **DEV-02** [owner]: The same joins and checks as DEV-01 pass on a real Android phone in Android Chrome (QA script steps 1 and 2; closes v2.1 phases 23 and 28)
- [ ] **DEV-03** [owner]: On a laptop the left and right columns sit on the video clear of the middle face band, with the caption in the bottom strip (QA script step 3; v2.1 phase 28, v2.0 phase 31)
- [ ] **DEV-04** [owner]: Every overlay and caption stays readable through the 0.70 glass tint over real Tavus video, including busy frames and `backdrop-filter` on iOS Safari and Android Chrome (closes H3 and v2.0 phase 31)
- [ ] **DEV-05** [owner]: The owner signs off on the 0.70 glass tint after the first real call, or records a change request (v2.0 phase 31)
- [ ] **DEV-06** [owner]: The 3D stage stays sharp on a real devicePixelRatio 3 phone through real zoom and screen moves (closes H4; GFX-01 to GFX-03)
- [ ] **DEV-07** [owner]: VoiceOver or TalkBack announces "Chapter deck: How we build, page 6" when a cue asks for a page past the end of the overview deck (closes v2.0 phase 33 P33-6)
- [ ] **MAIL-01** [owner]: A real booking delivers the branded invitation email with the `/meeting/<cardToken>` link and an `.ics` attachment that adds the call at the booked slot in a calendar app (v2.1 phase 28 live email)
- [ ] **MAIL-02** [owner]: After the live call Ove receives one recap email with the discovery fields and a "Draft proposal" section showing the candidate architecture and first slice with the note that Ove confirms them in writing, plus the confirmation and chosen shape, and no price, date, effort or team size (QA script step 7; closes v2.0 phases 4, 5 VER-04 and 15)
- [ ] **MAIL-03** [owner]: The attendee receives the Build Plan PDF email exactly once and Ove receives exactly one blind copy (QA script step 7; closes v2.1 phases 24 and 27)
- [ ] **MAIL-04** [owner]: Once the owner reports the Supabase project ACTIVE and the `site_newsletter_recipients` function that the send route documents exists in the Supabase dashboard, the owner, signed in at the owner address, sends one issue and a confirmed test subscriber receives it once with a working unsubscribe link (F16)

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FIX-02 | Phase 34 | Pending |
| FIX-03 | Phase 34 | Pending |
| FIX-04 | Phase 34 | Pending |
| MOB-01 | Phase 52 | Pending |
| MOB-04 | Phase 52 | Pending |
| SMS-01 | Phase 39 | Pending |
| SMS-02 | Phase 39 | Pending |
| SMS-03 | Phase 39 | Pending |
| SMS-04 | Phase 42 | Pending |
| SMS-05 | Phase 42 | Pending |
| PROV-04 | Phase 38 | Pending |
| CALL-01 | Phase 42 | Pending |
| CALL-02 | Phase 40 | Pending |
| CALL-03 | Phase 40 | Pending |
| CALL-04 | Phase 40 | Pending |
| CALL-05 | Phase 40 | Pending |
| CALL-06 | Phase 40 | Pending |
| CALL-07 | Phase 40 | Pending |
| DEV-01 | Phase 41 | Pending |
| DEV-02 | Phase 41 | Pending |
| DEV-03 | Phase 41 | Pending |
| DEV-04 | Phase 41 | Pending |
| DEV-05 | Phase 41 | Pending |
| DEV-06 | Phase 41 | Pending |
| DEV-07 | Phase 41 | Pending |
| MAIL-01 | Phase 40 | Pending |
| MAIL-02 | Phase 40 | Pending |
| MAIL-03 | Phase 40 | Pending |
| MAIL-04 | Phase 42 | Pending |

**Coverage:**
- 29 carried-forward unchecked v2.2 requirements: FIX-02..04, MOB-01, MOB-04, SMS-01..05, PROV-04, CALL-01..07, DEV-01..07, MAIL-01..04
- v2.3 requirements: archived complete at `.planning/milestones/v2.3-REQUIREMENTS.md` (7/7)
---
*Carried forward 2026-12-20 at the v2.3 milestone close.*
