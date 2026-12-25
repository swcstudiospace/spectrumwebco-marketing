# Phase 9: New PAL Hardening - Context

**Gathered:** 2026-10-08
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

A fresh Tavus PAL can be created from the script and cut over safely: voice-room conversations resolve to their meeting and produce a labelled recap, live PAL drift from the script is detectable without a dashboard, the create path explains the conferencing-username collision, every tool route proves its key check, the banned-content guard catches currency and effort phrasing, booking status reports voice readiness, and the runbook describes the cutover from pf4fee2148aa.
</domain>

<decisions>
## Implementation Decisions

### User decisions

- A new PAL will be created rather than updating pf4fee2148aa in place (user, 2026-10-08). The old PAL stays until the new one passes a live call; the only switch is TAVUS_PAL_ID in the Convex production env.
- Keep both webhook keys, keep recording disabled, accept on tests and typecheck only (clarifications q2-q4).

### Claude's Discretion

Everything else follows the ROADMAP success criteria and the conventions already in the codebase: raw fetch to tavusapi.com, Convex owns meeting state, tool routes answer with a spoken `say` line, planning docs are inert for verification digests.
</decisions>

<code_context>
## Existing Code Insights

- convex/draft.ts byConversation and meetings:tavusEvent only use the by_conversation index on tavusConversationId; voiceConversationId (set by convex/voice.ts saveVoice) has no index and no lookup, so voice-room tool calls and webhook events are dropped.
- scripts/tavus-pal.mjs main() already checks /v2/pals/check-username when the username differs from the current PAL's; for a new PAL (current = null) the default spectrumweb-aimee is held by pf4fee2148aa.
- lib/meetings.ts sendRecap -> mailMeetingRecap(recapEmail(meeting)) -> meetings:markRecapSent is the Meet recap path to mirror for voice.
- convex/lib/draft.ts BANNED is the only banned-content guard; lib/aimee-plans.test.ts carries a narrower copy.
- meetings:status returns { calendar, tavus, agent }; lib/meetings.ts bookingStatus consumes it.
</code_context>

<specifics>
## Specific Ideas

No specific requirements beyond the ROADMAP phase description and success criteria.
</specifics>

<deferred>
## Deferred Ideas

None.
</deferred>
