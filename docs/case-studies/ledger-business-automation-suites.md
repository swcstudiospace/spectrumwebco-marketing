# Claims ledger: Business Automation Suites

Page: `content/case-studies/business-automation-suites.md` (unpublished, `published: false`). Review date: 2026-10-20.

Evidence keys used in the Evidence column:

- `RS Rnn`, `RS Xnn`, `RS Gnn`: rows of `docs/case-studies/evidence/recruitment-swarm.md` (repository `swcstudiospace/recruitment-swarm`). `RS §3`, `RS §4`, `RS §6`: its trust boundary, maturity, and do-not-publish sections.
- `PD Pnn`, `PD Rnn`: rows of `docs/case-studies/evidence/programming-desk.md` (repository `swcstudiospace/programming-desk`). `PD §3`, `PD §4`, `PD §5 item n`, `PD §6`: its trust boundary, maturity, gaps, and do-not-publish sections. `PD Wnn`, `PD Fnn`: section 7 rows (experimental gateway modules).
- Paths after a colon are repo-relative to the repository named by the prefix.

Tags: VERIFIED (code or config read), README-STATED (docs only), STATIC-COUNT (count, not executed), NOT-FOUND (repository does not support the claim, or no evidence exists), PROJECTED (intended outcome, basis given), ILLUSTRATIVE (invented scenario), EXCLUDED (must not appear or only as an exclusion record).

Status: Closed (wording or evidence settles the sentence), or Open with the owner named. Every NEEDS CONFIRMATION marker in the page has a row (L-NC rows). The page has 26 marker occurrences: body copies plus frontmatter copies of the three FAQ markers.

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| L-01 | Frontmatter summary | Two desks exist as code: Recruitment Desk (jobs, resumes, calls) and Programming Desk (seven seats behind review gates) | RS R01; PD P01, P02 | VERIFIED | Closed |
| L-02 | Frontmatter summary; H2 1 | Some operations are gated by approval flags | RS R05a, R06, R22; PD P05 | VERIFIED | Closed |
| L-03 | Frontmatter summary; H2 1 | Several items are under review before publication | Open markers listed in L-NC01 to L-NC14; no repository claim | NOT-FOUND | Open: page editor, until each marker closes |
| L-04 | Frontmatter problem | Automated actions need a bounded role, an approval step, and a record, or they are hard to check afterward | Framing; controls in L-40 to L-46 and L-80 to L-95 | PROJECTED | Closed (basis rows given) |
| L-05 | Frontmatter seoTitle, seoDescription | Titles and descriptions name the two desks; description says open review items are listed | Page metadata (lengths: title 55, description 149 characters) | VERIFIED | Closed |
| L-06 | H2 1 direct answer | Two desks built as code | RS R01; PD P01 | VERIFIED | Closed |
| L-07 | H2 1 direct answer | Recruitment Desk handles jobs, resumes, and calls | RS R01 (web/components/Shell.tsx:7-10) | VERIFIED | Closed |
| L-08 | H2 1 direct answer | Programming Desk runs seven engineering seats behind review gates | PD P01, P02 | VERIFIED | Closed |
| L-09 | H2 1 direct answer | Desks are for operators who want approval gates and recorded events before outside action | RS R05a, X11; PD P04a, P05 | VERIFIED | Closed (DSPy path exception in L-86) |
| L-10 | H2 1 direct answer | Several items remain under review before publication | As L-03 | NOT-FOUND | Open: page editor |
| L-11 | H2 1 para 1 | Operator is the person or team that runs a desk, holds its accounts, and sets its approval flags | Glossary; approval flag per RS R05a and PD P05 | VERIFIED | Closed |
| L-12 | H2 1 para 2 | Recruitment Desk is a FastAPI service with a Next.js web app | RS R16 (src/recruitment_swarm/api.py:202); RS R18 (web/package.json:2-18) | VERIFIED | Closed |
| L-13 | H2 1 para 2 | FastAPI is a Python web framework | Definition; RS R16 | VERIFIED | Closed |
| L-14 | H2 1 para 2 | Recruitment Desk uses Grok models through the operator's own sign-in | RS R09 (src/recruitment_swarm/runtimes/auth.py:100-153) | VERIFIED | Closed |
| L-15 | H2 1 para 2 | This page does not describe the Recruitment Desk as a Grok Bot desk | Brief, discrepancy 5. RS R09 is the only Grok access row; the evidence has no Grok Bot packaging row for this repository | NOT-FOUND | Closed (wording limited to R09) |
| L-16 | H2 5 Programming (seats, gateway, gates) | Programming Desk is seven seat templates, a gateway endpoint per seat, and gates run in CI with a secret scan in a local hook | PD P01, P09, P02, P06 | VERIFIED | Closed |
| L-17 | H2 5 Programming (seats) | Seven seats are installed through Grok Bot templates, per the documented install | PD P07a (docs/upgrade-plan-desk-v2.md:235-252) | README-STATED | Closed |
| L-18 | H2 2 bullet 1 | Three lanes: Jobs, Resumes, Calls | RS R01 | VERIFIED | Closed |
| L-19 | H2 2 bullet 2 | Outbound call placed only after approval flag and telephony checks pass | RS R05a, R06, R22 | VERIFIED | Closed |
| L-20 | H2 2 bullet 3 | Each outbound call opens with a disclosure that Grok transcribes it | RS R04 | VERIFIED | Closed |
| L-21 | H2 2 bullet 4 | SEEK listings stay drafts until posting settings are complete | RS R08 | VERIFIED | Closed |
| L-22 | H2 2 bullet 5 | Each seat has its own endpoint; another seat's credential is refused | PD P09 | VERIFIED | Closed |
| L-23 | H2 2 bullet 6 | Completion claim needs a receipt; a bot cannot approve its own work | PD P04a, P04b | VERIFIED | Closed |
| L-24 | H2 2 para 1 | Recruiting and engineering work includes repeated steps (copy job, rewrite resume wording, arrange screening call, check change before merge) | Framing; step paths in L-48 to L-74 | PROJECTED | Closed |
| L-25 | H2 2 para 1 | Recruitment Desk handles the first three steps in one service | RS R01, R16 | VERIFIED | Closed |
| L-26 | H2 2 para 1 | Recruitment Desk decisions are left with people | RS R13 (src/recruitment_swarm/calling.py:178, :185 "a person decides") | VERIFIED | Closed |
| L-27 | H2 2 para 1 | Programming Desk decisions are left with people | PD P04c, P05 (human approval documented; code checks presence only) | README-STATED | Closed (gap in L-84, L-85) |
| L-28 | H2 2 para 1 | Section 5 shows where a person acts | Page cross-reference | VERIFIED | Closed |
| L-29 | H2 2 para 2 | The core problem is trust: the team must see what ran and who allowed it | Framing | PROJECTED | Closed (basis L-30, L-31) |
| L-30 | H2 2 para 2 | Each desk records its steps and checks some outside effects in code | RS R04 (dial record), X11; PD P12, P04a | VERIFIED | Closed |
| L-31 | H2 2 para 2 | Some checks exist only as instructions to an agent | RS R05 (src/recruitment_swarm/swarm.py:149); RS X21 and G15 (compliance) | VERIFIED | Closed |
| L-32 | H2 2 para 2 | Section 7 names those checks | Page cross-reference | VERIFIED | Closed |
| L-33 | H2 3 intro | The page does not compare other products; it lists failure modes the code is written against | Page scope rule (brief) | VERIFIED | Closed |
| L-34 | H2 3 bullet 1 | A keyword is rewritten only when the source resume already says the same thing | RS R03 (src/recruitment_swarm/keywords.py:116-130; resume_bridge.py:36-52) | VERIFIED | Closed |
| L-35 | H2 3 bullet 2 | Each call opens with a disclosure and moves on only after a clear yes | RS R04, R12 (calling.py:87-103) | VERIFIED | Closed |
| L-36 | H2 3 bullet 3 | A dial needs a true approval flag; a destructive Programming Desk operation needs approval fields | RS R05a (desk.py:133-136); PD P05 (check_rollback.py:58, :120-148) | VERIFIED | Closed |
| L-37 | H2 3 bullet 4 | A claim needs a receipt; a claim citing a failing command is refused unless it sets an explicit flag | PD P04a, P18 (check_receipt.py:470-486) | VERIFIED | Closed |
| L-38 | H2 3 bullet 5 | A request to another seat's endpoint is refused with HTTP 403 | PD P09 (server.py:494-520) | VERIFIED | Closed |
| L-39 | H2 3 closing | Each item is a control in code, not a promise; several controls are partial | RS R05a, G1; PD P05 (presence checks only) | VERIFIED | Closed |
| L-40 | H2 4 para 1 | One rule: an outside effect passes a check in code and leaves a record | RS R04, R05a; PD P04a, P12 | VERIFIED | Closed |
| L-41 | H2 4 para 1 | A check that exists only as an instruction is labelled that way | RS R05, X21 | VERIFIED | Closed |
| L-42 | H2 4 para 1 | The desks live in separate repositories, with separate setup, records, and status | RS §1 header; PD §1 header | VERIFIED | Closed |
| L-43 | H2 4 para 2 | Recruitment Desk keeps three lanes behind one API | RS R01, R16 | VERIFIED | Closed |
| L-44 | H2 4 para 2 | Every outbound call uses the same approval flag, telephony checks, and opening disclosure | RS R05a, R06, R04 | VERIFIED | Closed |
| L-45 | H2 4 para 2 | Programming Desk keeps each seat in its own lane: prompt, template, endpoint, tool roster | PD P01, P09; PD §7 W3b (contracts/tool-rosters) | VERIFIED | Closed |
| L-46 | H2 4 para 2 | Repository gates run in CI, and a secret scan also runs in a local hook | PD P02, P06 (.github/workflows/gates.yml:173-176; ci/hooks/pre-commit:13-23) | VERIFIED | Closed |
| L-47 | H2 5 intro | Flows follow the code; module paths are relative to each repository | Page convention | VERIFIED | Closed |
| L-48 | H2 5 Jobs | An operator-run endpoint supplies job records, fetched with one GET request | RS R02 (src/recruitment_swarm/clients.py:92-104) | VERIFIED | Closed |
| L-49 | H2 5 Jobs | Each job maps into a SEEK listing draft | RS R02 (desk.py:62-78; job_bridge.py) | VERIFIED | Closed |
| L-50 | H2 5 Jobs | The code does not log in to LinkedIn or crawl it | RS R02 (job_bridge.py:5-6; grep over src: docstrings only) | VERIFIED | Closed |
| L-51 | H2 5 Jobs | The source constructor refuses LinkedIn and SEEK hosts | RS R02 (clients.py:80-87) | VERIFIED | Closed |
| L-52 | H2 5 Jobs | Posting waits for posting settings in config | RS R08 (config.py:40-41, :75-77; clients.py:168-171) | VERIFIED | Closed |
| L-53 | H2 5 Resumes | Rewrite only when the bullet already holds a same-group alias | RS R03 (keywords.py:116-130) | VERIFIED | Closed |
| L-54 | H2 5 Resumes | Unsupported keywords are listed as missing | RS R03 (resume_bridge.py:94-97, :120) | VERIFIED | Closed |
| L-55 | H2 5 Resumes | An engine named dspy runs the same check through DSPy, a Python library for prompt programs | RS R03 (runtimes/dspy_phrase.py:21-32, :111-112); RS R11 (api.py:343-350); definition of DSPy | VERIFIED | Closed |
| L-56 | H2 5 Resumes | The DSPy path writes no desk event | RS R11 (api.py:343-348); RS X11 | VERIFIED | Closed |
| L-57 | H2 5 Calls | The Calls lane sends a dial with the approval flag set | RS R05a (web/app/calls/page.tsx:98-106) | VERIFIED | Closed |
| L-58 | H2 5 Calls | The server refuses unless the flag is true | RS R05a (desk.py:133-136; api.py:400-403) | VERIFIED | Closed |
| L-59 | H2 5 Calls | Phone number must be E.164 (international phone format) | RS R06 (desk.py:138-140; calling.py:18, :24-25); E.164 definition | VERIFIED | Closed |
| L-60 | H2 5 Calls | The three Twilio settings must exist before the dialer is built | RS R06 (config.py:35-37; clients.py:186-193) | VERIFIED | Closed |
| L-61 | H2 5 Calls | Disclosure text as quoted | RS R04 (calling.py:28-34) | VERIFIED | Closed |
| L-62 | H2 5 Calls | The call moves to in progress only after a clear yes | RS R12 (calling.py:87-103; api.py:445) | VERIFIED | Closed |
| L-63 | H2 5 Calls | Realtime session transcribes with the model grok-transcribe | RS R07, G5 (runtimes/grok_voice.py:58-61) | VERIFIED | Closed |
| L-64 | H2 5 Calls | Fallback recording goes to a Grok speech-to-text endpoint with model grok-voice-transcribe-2.0 | RS R07 (clients.py:116-144; config.py:70-71; api.py:538-549) | VERIFIED | Closed |
| L-65 | H2 5 Calls | score_transcript counts keyword presence | RS R13b (calling.py:134-189) | VERIFIED | Closed |
| L-66 | H2 5 Calls | Five recommendations: progress, hold, stop, declined, not reviewed | RS R13b (calling.py:138-188) | VERIFIED | Closed |
| L-67 | H2 5 Calls | Each recommendation is labelled an initial screen | RS R13 (calling.py:178, :185) | VERIFIED | Closed |
| L-68 | H2 5 Calls | Recruiter confirmation of a recommendation | See L-NC02a | NOT-FOUND | Open: product owner |
| L-69 | H2 5 Example | The scenario is invented and uses a hypothetical customer support lead role | Page convention | ILLUSTRATIVE | Closed |
| L-70 | H2 5 Example | Import stored as a SEEK draft; nothing posted while posting settings are incomplete | RS R08 (desk.py:62-78) | ILLUSTRATIVE | Closed |
| L-71 | H2 5 Example | Resume phrasing uses job wording when a same-group alias exists; an unmentioned platform is listed missing | RS R03 (keywords.py:30; resume_bridge.py:94-97) | ILLUSTRATIVE | Closed |
| L-72 | H2 5 Example | Operator sets the approval flag before any dial; dial only when telephony settings and phone pass | RS R05a, R06 (web/app/calls/page.tsx:98-106) | ILLUSTRATIVE | Closed |
| L-73 | H2 5 Example | Yes moves the call to in progress; transcript scored; a hold recommendation labelled initial screen | RS R12, R13b, R13 | ILLUSTRATIVE | Closed |
| L-74 | H2 5 Example | The operator then decides the next step | RS R13 (calling.py:178, :185) | ILLUSTRATIVE | Closed |
| L-75 | H2 5 Programming | Seven seats are defined: LEAD, SYSTEMS, WEB, ANDROID, IOS, INFRA, QUALITY | PD P01 (services/desk-gateway/src/desk_gateway/config.py:9-16) | VERIFIED | Closed |
| L-76 | H2 5 Programming | Each seat has a prompt under prompts/ | PD P01 (seven prompt files) | VERIFIED | Closed |
| L-77 | H2 5 Programming | scripts/generate-templates.py produces seven Grok Bot templates; the generator was not run | PD P01 (STATIC-COUNT of templates), P08 (scripts/generate-templates.py:1-14, :38) | VERIFIED | Closed |
| L-78 | H2 5 Programming | Documented install is seven Team-only templates and a bootstrap step | PD P07a (docs/upgrade-plan-desk-v2.md:235-252) | README-STATED | Closed |
| L-79 | H2 5 Programming | This page does not describe a paste-the-URL install | PD P07a (NOT-FOUND in README); brief, discrepancy 6 | NOT-FOUND | Closed (wording) |
| L-80 | H2 5 Gateway | The gateway serves one MCP endpoint per seat | PD P09 (server.py:208, :388-391) | VERIFIED | Closed |
| L-81 | H2 5 Gateway | MCP is the Model Context Protocol, the interface agents use to call tools | Definition; PD P09 | VERIFIED | Closed |
| L-82 | H2 5 Gateway | Seat signs in with OAuth and PKCE; the consent page asks for the seat passphrase | PD P10 (oauth.py:176-232; server.py:960-983; config.py:137-145) | VERIFIED | Closed |
| L-83 | H2 5 Gateway | PKCE is a code challenge that ties the sign-in to one client | Definition; PD P10 (S256 challenge bound at oauth.py:231) | VERIFIED | Closed |
| L-84 | H2 5 Gateway / H2 7 | A request with another seat's credential gets HTTP 403 | PD P09 (server.py:509-514; test_server.py:82-86) | VERIFIED | Closed |
| L-85 | H2 5 Gateway | Each tool call is checked against its input schema | PD P11 (server.py:308-310; schema.py:37-80) | VERIFIED | Closed |
| L-86 | H2 5 Gateway | Arguments that look like a secret are refused; calls stop after 20 seconds | PD P11 (server.py:311-312, :336-340; redact.py:52-53; config.py:28) | VERIFIED | Closed |
| L-87 | H2 5 Gateway | Each call writes an audit line storing a digest, not the arguments | PD P12 (audit.py:20-22, :46; store.py:302-306) | VERIFIED | Closed |
| L-88 | H2 5 Gates | run_all.py runs the repository gates | PD P02 (ci/gates/run_all.py:36-60) | VERIFIED | Closed |
| L-89 | H2 5 Gates | G-1 checks one owner per changed file | PD P03 (check_ownership.py:139-163; diff only) | VERIFIED | Closed |
| L-90 | H2 5 Gates | G-2 requires a receipt and a recorded approver who is not the bot | PD P04a, P04b (check_receipt.py:415-423) | VERIFIED | Closed |
| L-91 | H2 5 Gates | G-3 runs in a pre-commit hook and in CI | PD P06 (.pre-commit-config.yaml:67-92; ci/hooks/pre-commit:13-23) | VERIFIED | Closed |
| L-92 | H2 5 Gates | G-4 is the contracts gate | PD P02 (ci/gates/check_contracts.py) | VERIFIED | Closed |
| L-93 | H2 5 Gates | G-5 and G-6 require approval fields for destructive operations | PD P05 (check_rollback.py:25-45, :58, :120-148) | VERIFIED | Closed |
| L-94 | H2 5 Gates | G-7 runs but is absent from the README table | PD P02 and §5 item 4 (run_all.py:62-67; README.md:73-80) | VERIFIED | Closed |
| L-95 | H2 5 Across | The gates read records attached to a change; for approvals they check that a record exists, not who the approver is | PD P04c (check_receipt.py:416-423), P05 (check_rollback.py:120-148) | VERIFIED | Closed |
| L-96 | H2 6 Integrations | Recruitment Desk uses Twilio, Grok, SEEK, and a Claude login | RS R06, R07, R08, R10; RS X06 (runtimes/auth.py:21-39) | VERIFIED | Closed |
| L-97 | H2 6 Integrations | Deepgram is a fallback voice provider when the Grok sign-in is missing | RS X16 (api.py:497-506; runtimes/auth.py:166-172) | VERIFIED | Closed |
| L-98 | H2 6 Integrations | The API runs on the AgentOS library; its JWT checks stay off until a verification key is set | RS X09 (agentos_factory.py:55; runtimes/status.py:46-47); JWT is a signed JSON format (definition) | VERIFIED | Closed |
| L-99 | H2 6 Integrations | Telemetry is optional, and a failing sink does not fail a call | RS R19, X12 (telemetry.py:197-216; desk.py:46-52) | VERIFIED | Closed |
| L-100 | H2 5 Programming; H2 7 PD | Programming Desk is built from Grok Bot templates, the gateway, and repository gates | PD P01, P02, P09 | VERIFIED | Closed |
| L-101 | H2 6 Webhook | Twilio request validator runs on voice webhook, consent, and recording routes when an auth secret is set | RS §3 (api.py:188-198; :425, :439, :532) | VERIFIED | Closed |
| L-102 | H2 6 Webhook | Without a secret the check is skipped, which is the local preview mode | RS §3 (api.py:191-192) | VERIFIED | Closed |
| L-103 | H2 6 Webhook | The stream route runs no signature check | RS G12 (api.py:509-521) | VERIFIED | Closed |
| L-104 | H2 6 Access | Desk routes have no authentication dependency; cross-origin requests allowed from any origin | RS R05a (api.py:203-208 CORS "*"; no Depends in api.py) | VERIFIED | Closed |
| L-105 | H2 6 Sign-ins | Grok and Claude sign-ins are read from local stores | RS R09 (runtimes/auth.py:100-153); X06 (auth.py:21-25) | VERIFIED | Closed |
| L-106 | H2 6 Sign-ins | Code reviewed does not write a sign-in value to a log or response | RS R09 (no logging call in src; tests assert absence) | VERIFIED | Closed |
| L-107 | H2 6 Sign-ins | The Grok value can come from more than one location, and the README names only one | RS R09, G9 (auth.py:143-153; README.md:35, :72) | VERIFIED | Closed |
| L-108 | H2 6 Desktop | The application has no LinkedIn login | RS R02, G3 (src grep: docstrings only) | VERIFIED | Closed |
| L-109 | H2 6 Desktop | A desktop automation config lists LinkedIn origins it may navigate and download from, under the operator's signed-in profile | RS R02a (company/cua/cua-capabilities.yaml:3-8, :19-31, :41-49); RS X20 | VERIFIED | Closed |
| L-110 | H2 6 Desktop | Captured documents go to a local folder | RS §3 Local-only (config.py:32, :82; api.py:272-298) | VERIFIED | Closed |
| L-111 | H2 6 Review path | Claude review route runs one turn with shell, file, and web tools blocked | RS R10 (runtimes/claude_review.py:15-25, :61-72) | VERIFIED | Closed |
| L-112 | H2 6 Legal | Operators are responsible for consent to calls and recordings, and for applicable law | Brief, discrepancy 11 (policy statement); no code evidence | NOT-FOUND | Closed (policy wording) |
| L-113 | H2 6 Legal | Automated scoring of candidates may carry legal obligations in some jurisdictions | Brief, discrepancy 2; no legal evidence in repositories | NOT-FOUND | Open: see L-NC03a |
| L-114 | H2 6 Legal | No compliance, certification, or audit is claimed for either desk | Brief, discrepancy 11; no evidence of any such claim | NOT-FOUND | Open: see L-NC03b |
| L-115 | H2 6 Legal | The pre-call compliance step is an instruction to an agent; no code checks it | RS X21, G15 (desk.py:120-125; swarm.py:133-145; api.py:377-387) | VERIFIED | Open: see L-NC09a |
| L-116 | H2 6 Programming checks | Intake webhooks use a keyed hash (HMAC-SHA256) over the raw body, one secret per origin; refused without a secret | PD §3 item 1 (server.py:1017-1048; config.py:169) | VERIFIED | Closed |
| L-117 | H2 6 Programming checks | Federation peer credentials are verified as signed JWTs | PD §3 item 2 (federation.py:220-235; config.py:188) | VERIFIED | Closed |
| L-118 | H2 6 Programming checks | Each seat has its own passphrase | PD §3 (config.py:162) | VERIFIED | Closed |
| L-119 | H2 6 Web3 | Neither desk's seat or call operations use a blockchain | RS §3 (scan: zero blockchain, ethereum, solana, or on-chain matches in code); PD §3 off-chain statement; PD W6; PD R09-R11 | VERIFIED | Closed |
| L-120 | H2 6 Web3 | Neither desk's operations use a wallet | RS §3 (wallet 0 in scanned files); PD §3 (wallet appears in text only; no key custody); PD R13 | VERIFIED | Closed |
| L-121 | H2 6 Web3 | Both desks run off-chain; records are local files and databases; outside calls go only to named services or operator-configured upstreams | RS §3 Local-only and Off-chain; PD §3 Off-chain statement | VERIFIED | Closed |
| L-122 | H2 6 Web3 | Recruitment operator-held credentials: Grok, Claude, Twilio, SEEK, LinkedIn endpoint, Deepgram, AgentOS verification key, database and telemetry settings | RS §3 (operator-held list: runtimes/auth.py, clients.py, api.py, agentos_factory.py, telemetry.py) | VERIFIED | Closed |
| L-123 | H2 6 Web3 | Programming operator-held credentials: seat passphrases, intake and webhook secrets, federation peer keys, upstream credentials | PD §3 operator-held credentials list (config.py:162-233) | VERIFIED | Closed |
| L-124 | H2 6 Web3 | The ledger maps each statement in the Web3 boundary to evidence | Page cross-reference (this file) | VERIFIED | Closed |
| L-125 | H2 6 Research | The gateway holds 68 research modules in an experimental group | PD §7 W5 (STATIC-COUNT) | STATIC-COUNT | Closed |
| L-126 | H2 6 Research | The seat tools and the intake route do not use the research modules | PD §7 W4b, W6 (tools/__init__.py:130-131) | VERIFIED | Closed |
| L-127 | H2 6 Research | No seat path submits a chain transaction | PD §7 W3a, W6 (no sendTransaction or equivalent in src) | VERIFIED | Closed |
| L-128 | H2 6 Research | Modules are reachable only through separate HTTP routes this page does not describe | PD §7 W1, W2 (server.py route groups) | VERIFIED | Closed (route detail omitted) |
| L-129 | H2 6 Research | Some modules build records locally and set status labels; the labels do not show that a record reached a network | PD §7 F2 (quantum_cv_anchoring.py:185-194; depin_mesh.py:272-274); PD R09, R10 (no network call) | VERIFIED | Closed |
| L-130 | H2 6 Research | One module names post-quantum signatures | PD R12 (post_quantum.py:152-154) | VERIFIED | Closed |
| L-131 | H2 6 Research | That module's code uses keyed hashes under a secret, not a post-quantum signature | PD R12 (post_quantum.py:159-165); PD §5 item 12 | NOT-FOUND | Closed (wording) |
| L-132 | H2 6 Research | Three modules contain default secret values used when a caller passes none; values not recorded | PD §7 F4 (post_quantum.py:157; lattice_ledger.py:149; causal_mesh.py:320) | VERIFIED | Closed |
| L-133 | H2 6 Research | Default secret values are not recorded on the page | PD §6 (do not publish: fallback signing key literal) | EXCLUDED | Closed |
| L-134 | H2 7 RS Implemented | Three lanes in the web app and API | RS R01 (web/app/jobs, resumes, calls pages; api.py) | VERIFIED | Closed |
| L-135 | H2 7 RS Implemented | Approval check on the dial path | RS R05a (desk.py:133-136) | VERIFIED | Closed |
| L-136 | H2 7 RS Implemented | Telephony configuration check before any dial | RS R06 (config.py:35-37; clients.py:186-193) | VERIFIED | Closed |
| L-137 | H2 7 RS Implemented | Disclosure, consent gate, and transcript scoring | RS R04, R12, R13b | VERIFIED | Closed |
| L-138 | H2 7 RS Implemented | Keyword check and resume keyword overlap | RS R03; R13b (resume_bridge.py:107, :121) | VERIFIED | Closed |
| L-139 | H2 7 RS Implemented | Draft-first SEEK listings | RS R08 (clients.py:27-35; desk.py:94-102) | VERIFIED | Closed |
| L-140 | H2 7 RS Implemented | Claude review route with no shell or file tools | RS R10 | VERIFIED | Closed |
| L-141 | H2 7 RS Implemented | Optional telemetry | RS R19 | VERIFIED | Closed |
| L-142 | H2 7 RS In progress | Live calls and transcription are not recorded; the README reports a live check and no test replays it | RS R21, G13 (README.md:84; tests grep: 0 hits) | README-STATED | Open: see L-NC07 |
| L-143 | H2 7 RS In progress | SEEK submission shape not verified; the repository has no SEEK API format | RS R08 (clients.py:45-55) | NOT-FOUND | Open: see L-NC08 |
| L-144 | H2 7 RS In progress | Auth coverage on desk routes is under review | RS R05a, G2 (api.py, no Depends) | VERIFIED | Open: see L-NC01b |
| L-145 | H2 7 RS In progress | Stream signature check is not run on the stream route | RS G12 (api.py:509-521) | VERIFIED | Open: see L-NC04b |
| L-146 | H2 7 RS In progress | Empty stream address in the consent route; reachability is inference; no test covers it | RS G11 (api.py:459-462; calling.py:238-243); [INFERENCE] per RS G11; tests/test_calling_and_api.py:119-133 | VERIFIED | Open: see L-NC10 |
| L-147 | H2 7 RS In progress | Pre-call compliance check exists only as an instruction | RS X21, G15 | VERIFIED | Open: see L-NC09b |
| L-148 | H2 7 RS In progress | Desktop automation on LinkedIn origins is under review | RS R02a, G3 | VERIFIED | Open: see L-NC05b |
| L-149 | H2 7 RS Planned | Team's calling tool accepts the approval flag as an argument; the rule is an instruction; code enforcement exists only in another runtime | RS R05, G1 (swarm.py:147-153; runtimes/agent_package.py:31-32, :86-88) | NOT-FOUND | Open: see L-NC11 |
| L-150 | H2 7 RS Planned | Event row for each import, phrase, call, and heartbeat, as README describes; DSPy phrase path writes none | RS X11, G8 (api.py:343-348) | NOT-FOUND | Closed (gap stated) |
| L-151 | H2 7 RS Planned | README install line omits the DSPy and Claude Agent SDK packages; the Dockerfile installs them | RS X07, G7 (README.md:16; Dockerfile:15-27) | NOT-FOUND | Closed (gap stated) |
| L-152 | H2 7 RS Maturity | 30 core source files (4,337 lines), 12 runtime files (1,443 lines), 15 web source files (1,031 lines) | RS §4 (STATIC-COUNT by file and line count) | STATIC-COUNT | Closed |
| L-153 | H2 7 RS Maturity | 100 test functions in 12 test files; not executed | RS R14 (STATIC-COUNT; not executed) | STATIC-COUNT | Closed |
| L-154 | H2 7 PD Implemented | Seven seat definitions, prompt files, and generated templates | PD P01, P08 | VERIFIED | Closed |
| L-155 | H2 7 PD Implemented | One MCP endpoint per seat, OAuth consent with seat passphrase, HTTP 403 for mismatch | PD P09, P10 | VERIFIED | Closed |
| L-156 | H2 7 PD Implemented | Schema checks, secret refusal, a deadline, and a redacted audit file | PD P11, P12 | VERIFIED | Closed |
| L-157 | H2 7 PD Implemented | Gates G-1 to G-7, run by the gate runner | PD P02 | VERIFIED | Closed |
| L-158 | H2 7 PD Implemented | Receipt rules: receipt required; self-approval refused; failing-command claim refused unless flagged | PD P04a, P04b, P18 | VERIFIED | Closed |
| L-159 | H2 7 PD Implemented | Secret scan before commit and in CI | PD P06 | VERIFIED | Closed |
| L-160 | H2 7 PD In progress | Live Grok Bot connector run is not recorded; the gateway is not described as tested live through a Grok Bot card | PD P16 (NOT-FOUND for live run); PD §5 item 14; docs/upgrade-plan-desk-v2.md:142 | NOT-FOUND | Open: see L-NC12 |
| L-161 | H2 7 PD In progress | Upstream adapters: several run not-configured in tests; some adapter classes have no test reaching them | PD P13 (VERIFIED with correction) | VERIFIED | Closed |
| L-162 | H2 7 PD In progress | Template regeneration is run by hand; no workflow checks drift | PD P08; PD §5 item 20 | VERIFIED | Closed |
| L-163 | H2 7 PD Planned | Whole-tree ownership is not enforced; the check examines files in each change | PD P03, P03b | NOT-FOUND | Closed (gap stated) |
| L-164 | H2 7 PD Planned | Receipt gate does not check that the approver holds the QUALITY seat | PD P04c; PD §5 item 6 (check_receipt.py:416-423) | NOT-FOUND | Open: see L-NC13 |
| L-165 | H2 7 PD Planned | Rollback gate checks approval fields are present and counted; it does not check a person, event order, or blast radius | PD P05; PD §5 item 7 (check_rollback.py:8-9, :120-148) | NOT-FOUND | Open: see L-NC14 |
| L-166 | H2 7 PD Planned | README says a reviewer may not fix the code it reviews; no gate enforces it | PD R08; PD §5 item 17 | NOT-FOUND | Closed (gap stated) |
| L-167 | H2 7 PD Planned | Avatars are a placeholder folder only | PD §4 (grokbot/avatars/.gitkeep; grokbot/README.md:10) | VERIFIED | Closed |
| L-168 | H2 7 PD Planned | Roadmap text describes publishing records to a public test network; the code reviewed submits nothing | PD R09, R10, R11; PD §5 items 9-11 (.planning/ROADMAP.md:14) | NOT-FOUND | Closed (gap stated; no network naming) |
| L-169 | H2 7 PD Planned | Research modules sit outside the seat path and this page's scope | PD §7 W6 | VERIFIED | Open: see L-NC06c |
| L-170 | H2 7 PD Planned | Paste-the-URL install is not described; documented install is templates plus bootstrap | PD P07a; PD §5 item 15 | NOT-FOUND | Closed |
| L-171 | H2 7 RS Maturity note | Gateway and recruitment maturity counts are static and were not executed | RS §4, PD §4 | STATIC-COUNT | Closed |
| L-172 | H2 7 PD Maturity | 143 Python modules in the gateway package (56,206 lines) | PD §4 (STATIC-COUNT by git ls-files and wc) | STATIC-COUNT | Closed |
| L-173 | H2 7 PD Maturity | 639 gateway test functions in 100 files | PD P15 (STATIC-COUNT) | STATIC-COUNT | Closed |
| L-174 | H2 7 PD Maturity | 136 gate test functions; the README's 90 is not used | PD P14 (ci/tests/test_gates.py: 136; README.md:107 states 90, not used) | STATIC-COUNT | Closed |
| L-175 | H2 8 | Operators can trace each outside call, listing post, and seat tool call to a recorded event or audit line | PROJECTED; basis RS X10, X11; PD P12 | PROJECTED | Closed (exception L-56) |
| L-176 | H2 8 | Each candidate call opens with the disclosure and continues only after a clear yes | PROJECTED; basis RS R04, R12 | PROJECTED | Closed |
| L-177 | H2 8 | Resume wording stays within what the source resume supports | PROJECTED; basis RS R03 (keywords.py:116-130) | PROJECTED | Closed |
| L-178 | H2 8 | Engineering changes pass ownership, receipt, and secret checks before merge | PROJECTED; basis PD P02, P03, P04a, P06 | PROJECTED | Closed |
| L-179 | H2 8 | The live voice path is checked against a real session before wider use | PROJECTED; basis RS R21 (no reproducing test) | PROJECTED | Open: see L-NC07 |
| L-180 | FAQ 1 | Recruitment Desk needs API and web host, Grok sign-in or API key, Twilio account settings, operator-run job endpoint | RS R16, R18, R09, R06, R02 | VERIFIED | Closed |
| L-181 | FAQ 1 | Programming Desk needs seven Team-only templates, bootstrap step, gateway with a passphrase per seat | PD P01, P07a, P09, P10 | README-STATED | Closed |
| L-182 | FAQ 2 | Dial route refuses unless approval flag is true; flag read from request body | RS R05a (api.py:88-89; desk.py:133-136; api.py:400-403) | VERIFIED | Closed |
| L-183 | FAQ 2 | Team's calling tool also accepts the flag as an argument | RS R05 (swarm.py:147-153) | VERIFIED | Closed |
| L-184 | FAQ 3 | Scores call transcripts by keyword presence; computes resume keyword overlap | RS R13b (calling.py:134-189; resume_bridge.py:107, :121) | VERIFIED | Closed |
| L-185 | FAQ 3 | Shows a recommendation labelled an initial screen; code records no hire or reject outcome | RS R13 (calling.py:178, :185; no hire or reject field) | VERIFIED | Closed |
| L-186 | FAQ 4 | Seat and call operations use no blockchain or wallet | As L-119, L-120 | VERIFIED | Closed |
| L-187 | FAQ 4 | No seat path submits a chain transaction | PD §7 W3a, W6 | VERIFIED | Closed |
| L-188 | FAQ 4 | Research modules sit outside the seat path | PD §7 W6 | VERIFIED | Open: see L-NC06b |
| L-189 | H2 10 | Request a technical briefing through the site's contact page; no pricing or commercial terms | Projected channel (brief); no commercial evidence in repositories | PROJECTED | Closed |
| L-190 | H2 11 | Recruitment source paths are as listed (each cited path) | RS rows listed in L-06 to L-168 | VERIFIED | Closed |
| L-191 | H2 11 | Programming source paths are as listed (each cited path) | PD rows listed in L-75 to L-174 | VERIFIED | Closed |
| L-192 | H2 11 / Frontmatter sources | Sources exclude sibling recruitment repositories and internal URLs; no internal hostnames appear | Brief scope rule; RS §6; PD §6 | EXCLUDED | Closed |
| L-193 | Page-wide | No person is named; no candidate, personal name, contact detail, account identifier, or secret value appears | RS §6; PD §6 | EXCLUDED | Closed |
| L-194 | Page-wide | Banned quality adjectives and banned words do not appear in the body | Copy rules (brief) | VERIFIED | Closed |
| L-EX | Scope (no section) | The trading desk is out of scope; this page does not describe it or mention it in any text | Owner scope answers (brief) | EXCLUDED | Closed |
| L-NC01a | H2 6 Access | Marker: who may send the approval flag on the dial route, and whether AgentOS authorization covers the desk routes | RS R05a, G2 (api.py, CORS "*"; no Depends); RS X09 | NOT-FOUND | Open: owner = security review |
| L-NC01b | H2 7 RS In progress | Marker: access control on desk routes | RS R05a, G2 | NOT-FOUND | Open: owner = security review |
| L-NC01c | FAQ 2 (frontmatter and body) | Marker: as L-NC01a | RS R05a, G2 | NOT-FOUND | Open: owner = security review |
| L-NC02a | H2 5 Calls | Marker: whether a recruiter must confirm each recommendation before action | RS R13b (scoring; no confirm step in code); RS G6 | NOT-FOUND | Open: owner = product owner (desk process) |
| L-NC02b | FAQ 3 (frontmatter and body) | Marker: as L-NC02a | RS R13b; RS G6 | NOT-FOUND | Open: owner = product owner |
| L-NC03a | H2 6 Legal | Marker: legal review of automated scoring obligations | Brief, discrepancy 2; no legal evidence | NOT-FOUND | Open: owner = legal review |
| L-NC03b | H2 6 Legal | Marker: legal review of compliance, certification, and audit statement | Brief, discrepancy 11 | NOT-FOUND | Open: owner = legal review |
| L-NC04a | H2 6 Webhook | Marker: signature check on the voice stream route | RS G12 (api.py:509-521) | VERIFIED | Open: owner = security review |
| L-NC04b | H2 7 RS In progress | Marker: as L-NC04a | RS G12 | VERIFIED | Open: owner = security review |
| L-NC05a | H2 6 Sign-ins and desktop | Marker: desktop automation configuration on LinkedIn origins | RS R02a, G3 (cua-capabilities.yaml:19-31, :41-49) | VERIFIED | Open: owner = security review |
| L-NC05b | H2 7 RS In progress | Marker: as L-NC05a | RS R02a, G3 | VERIFIED | Open: owner = security review |
| L-NC06a | H2 6 Research | Marker: owner decision on research routes and access control before publication | PD §7 F1 (server.py:422-425, :4600-4606; no credential check on experimental routes); PD §5 item 10 | VERIFIED | Open: owner = product owner (decision), with security review on access control |
| L-NC06b | FAQ 4 (frontmatter and body) | Marker: as L-NC06a | PD §7 F1, W6 | VERIFIED | Open: owner = product owner, with security review |
| L-NC06c | H2 7 PD Planned | Marker: as L-NC06a | PD §7 F1, W6 | VERIFIED | Open: owner = product owner, with security review |
| L-NC07 | H2 7 RS In progress; H2 8 | Marker: live call and live transcription run | RS R21, G13 (README.md:84; no test replays) | README-STATED | Open: owner = desk maintainer |
| L-NC08 | H2 7 RS In progress | Marker: SEEK submission format | RS R08 (no SEEK API shape in repository) | NOT-FOUND | Open: owner = integration owner |
| L-NC09a | H2 6 Legal | Marker: whether a compliance check is required in code before a call is placed | RS X21, G15 | VERIFIED | Open: owner = product owner |
| L-NC09b | H2 7 RS In progress | Marker: as L-NC09a | RS X21, G15 | VERIFIED | Open: owner = product owner |
| L-NC10 | H2 7 RS In progress | Marker: reachability of an empty stream address in the consent route | RS G11 | VERIFIED | Open: owner = desk maintainer |
| L-NC11 | H2 7 RS Planned | Marker: code enforcement of the approval rule for the agent team | RS R05, G1 | NOT-FOUND | Open: owner = security review |
| L-NC12 | H2 7 PD In progress | Marker: live Grok Bot connector run | PD P16 | NOT-FOUND | Open: owner = platform owner |
| L-NC13 | H2 7 PD Planned | Marker: whether QUALITY seat approval is enforced in code | PD P04c; PD §5 item 6 | NOT-FOUND | Open: owner = product owner |
| L-NC14 | H2 7 PD Planned | Marker: whether a person must approve destructive operations, enforced in code | PD P05; PD §5 item 7 | NOT-FOUND | Open: owner = product owner |

## (a) Discrepancies resolved by wording

1. **Approval flag (brief 1).** The page does not say the swarm cannot set approval. It says the team's calling tool accepts the flag as an argument (L-183, L-149) and marks who may send the flag as open (L-NC01a, L-NC01c).
2. **Scoring (brief 2).** The page says the desk scores transcripts and resume overlap (L-65, L-184). It states the recruiter-confirmation question as open (L-NC02a, L-NC02b). Legal review of automated scoring is open (L-NC03a). The page does not say the desk does not score or rank.
3. **Twilio webhooks (brief 3).** The page says the check runs when an auth secret is set and is skipped otherwise (L-101, L-102). The voice stream route is marked open (L-103, L-NC04a, L-NC04b).
4. **LinkedIn (brief 4).** The page states both facts: the application has no LinkedIn login (L-108), and a desktop configuration lists LinkedIn origins (L-109). The desktop configuration is marked open (L-NC05a, L-NC05b).
5. **Grok Bot packaging (brief 5).** The page does not call the Recruitment Desk a Grok Bot desk (L-15). The evidence file contains no packaging row for this repository, so the wording rests on R09 and the brief. The brief's instruction is recorded here, not as an evidence finding.
6. **Install path (brief 6).** The page describes the seven templates plus bootstrap and says it does not describe a paste-the-URL install (L-78, L-79, L-170). The paste-URL wording appears only in code comments (PD P07b), and the page does not quote it.
7. **Gate scripts (brief 7).** The page says the ownership gate examines files in each change (L-89, L-163 wording in H2 7) and that the receipt gate checks a recorded non-bot approver but not QUALITY (L-90, L-164, L-NC13).
8. **Live Grok Bot run (brief 8).** The page says no live run is recorded and does not describe the connector as tested live (L-160, L-NC12).
9. **Test counts (brief 9).** The page uses static counts labelled static and not executed (L-152, L-153, L-172 to L-174). README counts (90 tests, 90/90, 40 in a receipt) are not used.
10. **Research modules (brief 10).** The page states that seat tools and the intake route do not use them, that no seat path submits a chain transaction, and that the routes are separate and not described (L-126 to L-128, L-187). The owner decision is marked open (L-NC06a to L-NC06c). No module is described as anchoring to a chain, signing post-quantum, or confirmed on a network (L-129 to L-131).
11. **Compliance (brief 11).** The page claims no compliance, certification, or audit (L-114). It states that operators are responsible for consent and law (L-112). Legal review is marked open (L-NC03a, L-NC03b).

Additional wording decisions:

- The consent-route empty address (RS G11) is shown as inference and open (L-146, L-NC10), not as a bypass.
- Both transcription paths are named (L-63, L-64), per RS G5.
- The DSPy path is named as the exception to the event claim (L-56, L-150), per RS G8.
- The agent-count README claim (RS G4) is not used. The page does not list an agent roster.
- Commit provenance for the recruitment product is unavailable from git (RS §1, G10). The page cites no commit identifiers.
- The gateway "tool roster" and "contracts" wording is taken from PD §7 W3b and PD P01 (file lists only).

## (b) Deliberately left out, and why

- **Personal names and candidate data.** Names in fixtures, sample candidate records, and commit subjects are excluded (RS §6; PD §6). No person is named.
- **Sign-in file locations, credential values, environment values, and key literals.** Excluded as secrets or secret locations (RS §6; PD §6, F4). The page names only the existence of default secret values in three research modules (L-132, L-133).
- **Internal hostnames, IP and network references, desktop sandbox and sandbox-host infrastructure, and the remote development machine.** Infrastructure detail (RS R17, R20, §6; PD P17, §6).
- **Internal agent configuration, deny rules, tool manifests, adapter settings, and the internal organisation roster.** Internal operating structure (RS R15, §6; RS G4; PD §6). The page cites only the desktop configuration path that bears on a marker (L-109).
- **Channel, seat, and roster identifiers, and the intake secrets list by name.** Identifiers (PD P20, §6). The page names the categories of operator-held credentials only (L-122, L-123).
- **Receipt files and PR bodies.** Not reproduced (PD §6; process note). No receipt is cited.
- **README test counts and the receipt count of 40.** Superseded by static counts (PD P14, P15).
- **Chain network names, anchor record fields, endpoint strings, and the names of the status labels.** The page states negatives only. Naming the labels or networks would present the modules as anchoring records (PD §7 F2, R09-R11).
- **Vendor control-plane domains and the AgentOS hosted host.** Vendor and infrastructure domains (RS X19, §6).
- **The organisation name.** Omitted from the ledger and the page.
- **Another suite.** Covered by its own page; not described here.
- **Sibling recruitment repositories and their content.** Outside the scope set by the owner.
- **Planned items that the evidence does not show as real code paths beyond the negative statements.** Included only where the page states the gap (L-150, L-151, L-163, L-166, L-168).
- **Excluded suite component.** Recorded only at L-EX.

## (c) Exclusion row

Row L-EX records the exclusion. The page contains no mention of the excluded component. No other ledger row refers to it.
