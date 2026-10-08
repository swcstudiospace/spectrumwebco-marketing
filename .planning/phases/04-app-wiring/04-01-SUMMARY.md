---
phase: 04-app-wiring
plan: 01
subsystem: meetings
tags: [convex, recap, react-email, tavus, site-copy, docs]
provides:
  - "candidateArchitecture and firstSlice in convex/lib/recap.ts (RECAP_TEXT_KEYS, RECAP_PARAMS, recapFields), parsed by lib/recap.ts and rendered as the 'Draft proposal' block in emails/MeetingRecap.tsx"
  - "convex/lib/tavus.ts callContext 'Your role on this call' Solutions Architect briefing and AI Solutions Architect greeting"
  - "lib/content.ts FAQ, contact card, booking SEO, intro and host copy naming Aimee an AI Solutions Architect host with the no-quote sentence verbatim"
  - "MEETINGS-SETUP.md sections: Aimee's knowledge base, Skills policy, Recap: draft architecture and first slice, env TAVUS_PAL_ID/TAVUS_FACE_ID"
affects: [05-verification, scripts/tavus-pal.mjs, emails]
actuals:
  tokens: 1500
  tasks: 4
  commits: 2
tech-stack:
  added: []
  patterns: ["Single recapFields validator reused by convex/schema.ts and meetings:tavusEvent", "parseRecap iterates RECAP_TEXT_KEYS so new fields need no parser change", "Email block rendered only when a field is present"]
key-files:
  created: []
  modified: [convex/lib/recap.ts, lib/recap.ts, emails/MeetingRecap.tsx, convex/lib/tavus.ts, lib/content.ts, MEETINGS-SETUP.md, lib/recap.test.ts, convex/meetings.test.ts]
key-decisions:
  - "Recap fields added at the convex/lib/recap.ts source so schema, webhook mutation, parser and PAL script all pick them up"
  - "No-quote and scope-from-Ove sentences in lib/content.ts kept verbatim; no 'AI Meetings' phrasing"
  - "Convex production env (APP-03) left as a human step: no deployment auth on the executing machine"
duration: 45min
completed: 2026-10-08
status: complete
---

# Phase 4: App wiring — Summary

**Commit:** `69c2c72` — feat(meetings): brief Aimee as Solutions Architect and carry draft architecture into the recap

## What changed

- `convex/lib/recap.ts`: `candidateArchitecture` and `firstSlice` added to `RECAP_TEXT_KEYS`, `RECAP_PARAMS` (`candidate_architecture`, `first_slice`) and the `recapFields` validator. `convex/schema.ts` and `meetings:tavusEvent` reuse that validator, so storage and the webhook mutation accept the fields without further edits. `scripts/tavus-pal.mjs` imports `RECAP_PARAMS` from this module, so the post-call action picks up the same keys.
- `lib/recap.ts`: no code change needed; `parseRecap` iterates `RECAP_TEXT_KEYS`, so the new fields are cleaned, length-capped and empty-marker-filtered like the rest.
- `emails/MeetingRecap.tsx`: new "Draft proposal" block with "Candidate architecture (draft)" and "First slice (draft)" rows plus a one-line note that Ove confirms the architecture and scope in writing. Rendered only when at least one field is present.
- `convex/lib/tavus.ts`: `callContext` gains a "Your role on this call" section (AI Solutions Architect; discovery and qualification first; then a 2–3 sentence candidate stack and first slice framed as a draft Ove Govender confirms in writing; never price, effort, dates, team size or binding scope). The `<visitor_form>` untrusted fence and TRACKS are unchanged. `greeting` now introduces her as the AI Solutions Architect at Spectrum Web Co.
- `lib/content.ts`: intro-call FAQ, contact "book" card, booking SEO description, booking intro and host panel now describe her as an AI Solutions Architect host. The sentences stating that she never quotes prices or makes commitments and that scope and pricing come from Ove in writing are kept verbatim. No "AI Meetings" phrasing added.
- `MEETINGS-SETUP.md`: briefing and recap descriptions updated; new sections "Aimee's knowledge base" (`docs/aimee/`, `/aimee/kb/<slug>.md`, `/aimee/kb` manifest, tag `swc-aimee`, re-run `node scripts/tavus-pal.mjs`, `--dry-run`, `--skip-documents`), "Skills policy" (memory, internet_search, magic_canvas detached and why) and "Recap: draft architecture and first slice"; env block now lists `TAVUS_PAL_ID=pf4fee2148aa` and `TAVUS_FACE_ID=r2821874203e`.

## Tests

- `lib/recap.test.ts`: fixture carries `candidate_architecture` / `first_slice`; `parseRecap` asserts the round-trip; new `MeetingRecap email` block renders the email with `@react-email/components` `render` and checks both draft rows and the written-confirmation note appear, and that a recap without the fields renders without the block.
- `convex/meetings.test.ts`: join test asserts the Solutions Architect briefing, the draft/no-pricing lines, that the role section precedes `<visitor_form>`, and the new greeting; the recap round-trip test stores and returns `candidateArchitecture` / `firstSlice` through `meetings:tavusEvent`.
- `npm test`: 11 files, 142 tests passed. `npm run lint`: clean.
- `convex/_generated` is not committed in this repo, so no codegen output to commit.

## Not done

- Convex production env could not be verified or set: `npx convex env list` (with and without `--prod`) fails with "No CONVEX_DEPLOYMENT set", there is no `~/.convex` auth file and no `CONVEX_DEPLOY_KEY` in the environment. Run on an authenticated machine: `npx convex env set --prod TAVUS_PAL_ID pf4fee2148aa` and `npx convex env set --prod TAVUS_FACE_ID r2821874203e`, then confirm `TAVUS_API_KEY` and `SITE_SERVER_SECRET` are set (names only).
- After the other agents' `docs/aimee/**` and `scripts/tavus-pal.mjs` changes land, re-run the PAL script against production so the post-call action's schema includes the two new recap parameters.
