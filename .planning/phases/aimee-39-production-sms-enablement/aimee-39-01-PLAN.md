---
phase: aimee-39-production-sms-enablement
plan: aimee-39-01
type: execute
wave: 1
depends_on: []
files_modified:
  - .planning/phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md
autonomous: false
requirements:
  - SMS-01
  - SMS-02
must_haves:
  truths:
    - The phase directory records the production deployment commit and whether each of the three TWILIO_* names is in Vercel production env, per D-02.
    - The owner holds a dedicated Australian mobile on the Twilio account and enters the three values himself, with the agent verifying names only, per D-03 and D-04.
    - The keyless inbound webhook URL is set on the Twilio number; Twilio signs it with TWILIO_AUTH_TOKEN, so there is no separate webhook secret, per D-05.
    - No secret value, phone number or email address appears in any plan, file, log or artifact, per D-03 and D-09.
    - This phase spends no Tavus allocation and needs only phase 37 code live, so it can run alongside phase 38, per D-01.
  artifacts:
    - .planning/phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md records the commit and the three TWILIO_* names.
  key_links:
    - Starting-point record to the plan 02 re-check, which expects the same three names present.
    - Owner-entered values to behavioural proof in plan 02, since Vercel hides Secret values and there is no read-back, per D-03.
---

<objective>
Record the true SMS starting point with read-only checks, then hand every credential, number and dashboard step to the owner for SMS-01 and SMS-02. Purpose: prove production texts are off today and put the dedicated sender, credentials and signed webhook in place without any secret value ever touching the agent, chat, file or log. Output: aimee-39-STARTING-POINT.md and the owner's recorded confirmations that the values are set.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/REQUIREMENTS.md
@.planning/phases/aimee-39-production-sms-enablement/aimee-39-CONTEXT.md
@MEETINGS-SETUP.md
@lib/sms.ts
@app/api/sms/inbound/route.ts
@lib/meetings-optin.test.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Read-only starting-point record</name>
  <files>.planning/phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md</files>
  <read_first>CONTEXT D-02 names the three env vars, the Vercel Production scope and the merged commit; STATE.md confirms production deployed from 302895c with preflight green; MEETINGS-SETUP.md SMS provider setup lists the same unrun operator steps; lib/sms.ts smsConfig and app/api/sms/inbound/route.ts show the process.env names the record checks</read_first>
  <action>Run vercel env ls production read-only and read the commit the production deployment was built from out of Vercel (the deployment's githubCommitSha meta field, through vercel inspect output or the Vercel get-deployment tool), then write aimee-39-STARTING-POINT.md recording that production deployment commit, the local checkout commit from git rev-parse HEAD on its own line (the code under test, which may be ahead of production), and, for each of TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM, whether its name appears in the production list. Record names and absent or present only, never any value. The 2026-10-14 record lists the four MOBILE_MESSAGE_* names; those are superseded by the Twilio migration and smsConfig no longer reads them, so the record is redone for the TWILIO_* names. Per D-02 the expected result is a production deployment built from the merged code with the three names absent, which is why production texts are off today. Change no source, config or env value in this task. Per D-10, if vercel env ls production cannot run, stop and report that the owner must supply dashboard access instead of working around it.</action>
  <acceptance_criteria>aimee-39-STARTING-POINT.md exists in the phase directory, names the production deployment's commit as read from Vercel and the local checkout commit as separate lines, lists all three TWILIO_* names each marked absent or present, and contains no secret value, phone number or email address.</acceptance_criteria>
  <verify>
    <automated>test -f .planning/phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md && grep -cE 'TWILIO_(ACCOUNT_SID|AUTH_TOKEN|FROM)' .planning/phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md</automated>
    <fails_when>the file is missing, or the count is not exactly 3, meaning a name is missing from the record</fails_when>
  </verify>
  <done>The true starting point is on record with names only.</done>
</task>

<task type="checkpoint:human-action">
  <name>Task 2: Owner provisions the dedicated number and three Twilio names (SMS-01)</name>
  <files></files>
  <read_first>CONTEXT D-03 locks owner entry with names-only agent verification, D-04 locks the dedicated number over an alphanumeric sender, and MEETINGS-SETUP.md SMS provider setup step 1 explains why an alphanumeric sender can never receive YES; lib/meetings-optin.test.ts refuses an alphanumeric sender before claiming shows the code consequence</read_first>
  <action>The owner, in the Twilio console and Vercel, does exactly this: buy one Australian mobile on the Twilio account and complete the regulatory bundle, because an alphanumeric sender cannot receive YES or STOP and sendOptinText in lib/meetings.ts refuses it before claiming per D-04, then enter the values himself with the vercel env add TWILIO_ACCOUNT_SID production prompt, the vercel env add TWILIO_AUTH_TOKEN production prompt and the vercel env add TWILIO_FROM production prompt (TWILIO_FROM is that number), or the Vercel dashboard equivalent, all in the Production scope. Twilio expands no opt-out token: every consent text already ends with the literal suffix ` Reply STOP to opt out` from lib/sms.ts per SMS-01. The owner observes Vercel confirm each name stored as Secret, and records in chat only the words done plus the three names, never any value. The owner never pastes a secret value, number or email into the chat, a file or a log per D-03. Per D-10, if there is no dedicated number, no credentials or no dashboard access, the owner says so and the phase stops here.</action>
  <acceptance_criteria>The owner reports done with the three names TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM, confirms the sender is a dedicated number, and no value, number or email was pasted anywhere.</acceptance_criteria>
  <verify>
    <automated>vercel env ls production</automated>
    <fails_when>the three names are not all listed under Production, meaning the owner step is incomplete</fails_when>
  </verify>
  <done>SMS-01 values are owner-entered in Production scope from a dedicated number, names only on record.</done>
</task>

<task type="checkpoint:human-action">
  <name>Task 3: Owner registers the keyless inbound webhook on the Twilio number (SMS-02)</name>
  <files></files>
  <read_first>CONTEXT D-05 locks the exact webhook URL and the no-key rule; app/api/sms/inbound/route.ts checks X-Twilio-Signature (base64 HMAC-SHA1 of the exact URL plus the sorted form params, keyed with TWILIO_AUTH_TOKEN) and answers an empty 401 when the token is unset or the signature fails, which is why both YES and STOP depend on this step; MEETINGS-SETUP.md SMS provider setup steps 3 and 4 describe the same registration</read_first>
  <action>The owner, in the Twilio console under the number's Messaging configuration, sets A message comes in to Webhook, HTTP POST, https://www.spectrumweb.co/api/sms/inbound with no key in the URL, per D-05. There is no separate signing secret: Twilio signs with the auth token already stored as TWILIO_AUTH_TOKEN, and the route checks the signature against that exact URL. The owner observes the console show the keyless URL saved and records in chat only the word done, never any value. The owner never pastes a secret value into the chat, a file or a log per D-03. Per D-10, if console access is unavailable, the owner says so and the phase stops here.</action>
  <acceptance_criteria>The owner reports done, confirms the registered URL is exactly https://www.spectrumweb.co/api/sms/inbound with HTTP POST and no key, and no secret value was pasted anywhere.</acceptance_criteria>
  <verify>
    <automated>vercel env ls production</automated>
    <fails_when>TWILIO_AUTH_TOKEN is not listed under Production, meaning the inbound route answers 401 to every reply</fails_when>
  </verify>
  <done>SMS-02 webhook registration is owner-done, names only on record.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Agent output and artifacts → chat, files, logs | Secret values must never cross into anything the agent writes or reads back |
| Owner account → provider and Vercel dashboards | Only the owner touches credentials, numbers and dashboard settings |
| Vercel env scope → production runtime | Values must land in Production scope or production texts stay off |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-39-01 | Information disclosure | Starting-point record and chat | high | mitigate | Tasks 1 to 3 record env names and absent or present only; task actions forbid pasting or printing any secret value, number or email in chat, files, logs or artifacts per D-03 and D-09 |
| T-39-02 | Elevation of privilege | Owner-authorised scope | high | mitigate | Credential entry, number provisioning and dashboard registration are checkpoint:human-action tasks the executor must never perform; the agent runs only read-only git rev-parse, vercel env ls and a Vercel deployment read, never starts a Tavus conversation and never sends a text per D-01 and D-10 |
| T-39-03 | Tampering | Wrong-target write | medium | mitigate | Task 2 and 3 name the exact env names and the Production scope; the keyless URL is exact with no key; plan 02 re-checks the three names before any phone proof, so a typo or wrong-scope write fails closed |
</threat_model>

<verification>
Executor runs test -f plus the TWILIO_* count grep after task 1, and vercel env ls production after tasks 2 and 3 expecting the three names listed under Production. The orchestrator confirms no artifact contains a secret value, number or email before plan 02 starts.
</verification>

<success_criteria>
aimee-39-STARTING-POINT.md records the commit with the three TWILIO_* names absent per D-02; the owner reports the dedicated number, the three names and the keyless webhook set, with no value ever pasted; SMS-01 and SMS-02 are ready for the plan 02 redeploy and re-check.
</success_criteria>

<output>
Create `.planning/phases/aimee-39-production-sms-enablement/aimee-39-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- .planning/phases/aimee-39-production-sms-enablement/aimee-39-STARTING-POINT.md (new): the production commit and the three TWILIO_* names each marked absent or present, names only.
- .planning/phases/aimee-39-production-sms-enablement/aimee-39-01-SUMMARY.md (new): what the record showed and what the owner confirmed.
- Interface consumed downstream: plan aimee-39-02 re-checks the same three names present, then runs the SMS-03 real-phone proof; phases 40 to 42 reuse the confirmed tester number per D-09.

## Hard boundaries

- No task asks anyone to paste or print a secret value, phone number or email address.
- The agent runs read-only checks only: never enters a credential, never touches a dashboard, never sends a text, never starts a Tavus conversation, never deploys.
- No code, test, config or env value change in this plan.
- Missing prerequisites stop the phase at the checkpoint per D-10; they are reported, never worked around.
