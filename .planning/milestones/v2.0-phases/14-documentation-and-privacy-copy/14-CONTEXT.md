# Phase 14: Documentation and Privacy Copy - Context

**Gathered:** 2026-10-09
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss)

<domain>
## Phase Boundary

Everything an operator or visitor reads matches the enterprise PAL: the knowledge documents teach Ming the new tools, perception, memory, web search and connector rules; MEETINGS-SETUP.md and the runbook explain the capabilities, env switches, connector linking and the Meet limits; the confirmation email and the intro-call guide tell visitors honestly what Ming sees, remembers and sends. Code changes are limited to copy strings in emails/MeetingConfirmed.tsx and lib/content.ts (and their tests).
</domain>

<decisions>
## Implementation Decisions

### User decisions (2026-10-09)

- Honesty over marketing: the visitor copy must say that Ming can see a shared screen, keeps notes between calls booked with the same email, can look things up on the web about their business, and can email a chapter deck during the call; video is still not recorded; the transcript still goes to Ove.
- The Linear connector example uses the Spectrum Web Co team and scopes the PAL to `save_issue` only.

### Claude's Discretion

Document wording (match docs/ming voice: short, spoken, second person for the host), where the new MEETINGS-SETUP.md sections sit, and how the runbook sequences connector linking relative to the PAL create.
</decisions>

<code_context>
## Existing Code Insights

- Phase 12 delivers: model default, perception queries, dictionary, capabilities with TAVUS_SKILLS_OFF and TAVUS_SLIDES_TRIGGER, TAVUS_CONNECTORS and --connector-add, header tool auth, tools swc_send_resource / swc_followup_preference / swc_screen_observed, guardrails web_search_scope, memory_transparency, screen_share_consent, multi_participant_etiquette, meeting_control, data_minimisation, connector_actions_confirmed, tool_failure_honesty, wider --check and --dry-run. Read `.planning/phases/12-enterprise-pal-configuration/12-01-SUMMARY.md` and the script before writing.
- Phase 13 delivers: participant tags (TAVUS_MEMORY), draft fields observedOnScreen / preferredContact / preferredTimes, meeting fields resourcesSent / perceptionAnalysis, the three routes, mailResource, the recap "What Ming noticed" block. Read `.planning/phases/13-meeting-pipeline-wiring/13-01-SUMMARY.md`.
- docs/ming/09-tools-slides-and-voice.md describes the tools today; docs/ming/08-speech-and-edge-cases.md holds edge cases; docs/ming/00-ming-brief.md lists may-nots; docs/ming/README.md lists documents.
- MEETINGS-SETUP.md sections: Tavus: Ming's PAL, Checking the live PAL, Cutting over to a new PAL, Draft card and mid-call tools, Voice follow-up.
- `local://tavus-api-facts.md` lists what works in Google Meet versus a Tavus room.
</code_context>

<specifics>
## Specific Ideas

- The runbook (.planning/phases/05-verification/05-USER-SETUP.md) gains, after the create: `--connector-add Linear https://mcp.linear.app/mcp --auth oauth2`, open the authorize_url, set TAVUS_CONNECTORS, re-run the script, `--check`; and in the live test: share a screen, ask for a deck by email, state a follow-up preference, book a second call with the same email to see memory, and try "show me the slides" to record whether presentation reaches Meet.
</specifics>

<deferred>
## Deferred Ideas

- A visitor-facing privacy page beyond the guide and email.
</deferred>
