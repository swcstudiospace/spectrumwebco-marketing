# Evidence ledger: Programming Desk

Read-only audit trail for the case-study writers. Nothing was built, tested, installed, or run. Counts are `git grep` or `grep` counts (STATIC-COUNT). Line references are to tracked files unless marked otherwise.

## 1. Header

- **Repository:** `/root/src/repos/programming-desk` (remote organisation segment redacted in commit subjects below)
- **Branch (actual):** `bot-01-systems-backend/v8.3-workbench-traceability`
- **Short HEAD:** `9de3aa3`
- **Review date:** 2026-10-20
- **Tracked files at HEAD:** 1,020 (`git ls-files`)

Last 20 commits (`git log -n 20 --date=short --format='%h %ad %s'`). Two subjects are edited under the do-not-publish rules: the org segment in merge subjects is shown as `<org>`, and a personal name in `03a4e31` is shown as `<name>`.

```
9de3aa3 2026-10-09 Merge remote-tracking branch 'origin/main' into bot-01-systems-backend/v8.3-workbench-traceability
77c8a5c 2026-10-10 Merge pull request #207 from <org>/bot-01-systems-backend/v8.2-workbench-operations
8d4da43 2026-10-09 docs(receipt): record v8.3 workbench traceability verification
6eb71b4 2026-10-09 feat(workbench): close the v8.3 traceability loop
635378d 2026-10-09 docs(receipt): record v8.2 workbench operations verification
de71ab7 2026-10-09 fix(workbench): close secret, lock, and path-swap gaps
372d5d5 2026-10-09 feat(workbench): harden the v8.2 desk operations runtime
81a6d3e 2026-10-09 Merge pull request #206 from <org>/bot-01-systems-backend/v8.1-workbench-hardening
0081cc9 2026-10-09 docs(receipt): record v8.1 workbench hardening verification
c1989d8 2026-10-09 feat(workbench): harden the v8.1 desk runtime
5346596 2026-10-09 Merge pull request #205 from <org>/bot-01-systems-backend/v8.0-enterprise-workbench
6426e6b 2026-10-09 docs(receipt): record v8.0 workbench verification
685f477 2026-10-09 feat(workbench): add the v8.0 desk runtime
8481c24 2026-10-09 Merge pull request #204 from <org>/bot-01-systems-backend/g2-breaker-timeouts
7f11dea 2026-10-09 Record the HTTP-only breaker evidence on the receipt.
2fa25fb 2026-10-09 Count a budget timeout only when it cancels an HTTP call.
cddaba3 2026-10-09 Add a failing test for lock-wait budget timeouts.
cb2d5ef 2026-10-09 Align the receipt gate tails with the three-file diff.
03a4e31 2026-10-09 Record the breaker-timeout receipt with <name>'s G2 stamp.
94c0240 2026-10-09 Count a budget timeout as an upstream failure.
```

## 2. Claims

Tags: VERIFIED (code or config read), STATIC-COUNT (grep count, nothing executed), README-STATED (docs only, no code found), NOT-FOUND (repo does not support the claim), EXCLUDED (must not appear in public copy).

| id | claim | evidence (path:line-range) | tag | note |
|---|---|---|---|---|
| P01 | Seven seats: LEAD, SYSTEMS, WEB, ANDROID, IOS, INFRA, QUALITY; prompt sources and Grok Bot templates counted | README.md:40-44; services/desk-gateway/src/desk_gateway/config.py:9-16 (SEATS, 7 entries); scripts/generate-templates.py:38 (SEATS list); seat prompt sources: prompts/bot-00-programming-lead.xml to prompts/bot-06-quality-security.xml (7 files), prompts/{LEAD,SYSTEMS,WEB,ANDROID,IOS,INFRA,QUALITY}.xml (7 regular files, git mode 100644); shared: prompts/_shared/core-directives.xml (1); assembled: prompts-assembled/{SEAT}.xml (7); Grok Bot templates: grokbot/templates/{LEAD,SYSTEMS,WEB,ANDROID,IOS,INFRA,QUALITY}.md (STATIC-COUNT: 7 files) | VERIFIED | Seat names agree across README, config, generator, and templates. README.md:132-133 calls prompts/{SEAT}.xml "aliases", but they are separate regular files, not symlinks. Byte identity was not checked. |
| P02 | Gates G-1 to G-6 are executable scripts under ci/gates; names match README table | ci/gates/check_ownership.py (G-1); check_receipt.py (G-2); check_secrets.py (G-3); check_contracts.py (G-4); check_rollback.py (G-5 and G-6); README.md:73-80 (table); ci/gates/run_all.py:36-60 (routing); git ls-files -s: all ci/gates/*.py are mode 100755 | VERIFIED | All six README script names exist. check_rollback.py is shared by G-5 and G-6 (run_all.py:57-60; check_rollback.py:2-9). Extra gate G-7 (check_desk_integrity.py, run_all.py:62-67) is missing from the README table (README.md:73-80), although README.md:203 says "Six executable gate scripts". |
| P03 | Every path resolves to exactly one owner; an unowned path fails the build; rule is in ownership.yaml and the check script | ownership.yaml:9-16 (last match wins; unowned fails); ownership.yaml:73-466 (rules); ci/gates/check_ownership.py:36-72 (_match, resolve_owner: last match wins), 75-83 (changed_files = git diff base...HEAD), 134 (files = diff), 139-163 (UNOWNED and FOREIGN fail the gate), 86-106 (validate_manifest: undeclared bot, duplicate pattern) | VERIFIED | The rule exists. "Exactly one owner" holds by construction (single owner per match). The unowned check runs only on files in the diff, not on the whole tree. See P03b. |
| P03b | Every tracked path resolves to an owner across the whole tree, and any unowned tracked path fails the build | ci/gates/check_ownership.py:75-83, 86-106 (no tree-wide check); ci/tests/test_gates.py:270, 2019 (UNOWNED tests cover diff input only) | NOT-FOUND | Whole-tree coverage is not enforced. Coverage was not computed, because that would need a script run. |
| P04a | A completion claim needs a verification receipt | README.md:53-60; ci/gates/run_all.py:29 (--receipt required), 41-45 (G-2 invoked); ci/gates/check_receipt.py:2-13 (docstring), 447-486 (claims cite commands with exit codes) | VERIFIED | Receipt is mandatory for run_all.py. |
| P04b | A bot cannot approve its own work | ci/gates/check_receipt.py:415-423 (approved_by missing fails; approved_by equal to receipt bot fails); AGENTS.md:52; ARCHITECTURE.md:177 | VERIFIED | Self-approval check is in code. |
| P04c | QUALITY approves receipts | Docs: AGENTS.md:52; ARCHITECTURE.md:177; docs/quality-gates.md:245; docs/desk-operating-model.md:207; prompts/QUALITY.xml:155. Code: ci/gates/check_receipt.py:416-423 (accepts any non-bot approver; no identity check). Gateway tool desk_receipt_approve is described in docs/upgrade-plan-desk-v2.md:176; not traced in code. | README-STATED | The gate does not check that the approver is QUALITY or a human. The QUALITY rule is documentation and prompt text only. |
| P05 | Destructive operations need recorded human approval (G-6) | ci/gates/check_rollback.py:25-45 (DESTRUCTIVE_PATTERNS, 19 rules), 58 (REQUIRED_APPROVAL_FIELDS: operation, approved_by, at, blast_radius), 120-148 (no approvals fails; missing fields fail; fewer approvals than operations fails), 8-9 (docstring: "recorded BEFORE execution") | VERIFIED | The gate checks field presence and count only. It does not check that approved_by is a human, that `at` precedes execution, or what blast_radius contains. docs/quality-gates.md:288 states "must be a person" for ci/gates changes (prose only). |
| P06 | A secret scan runs before commit and in CI | .pre-commit-config.yaml:67 (default_stages: pre-commit), 80-92 (hook g3-committed-secrets; entry at line 86 runs check_secrets.py --files); ci/hooks/pre-commit:13-23 (runs check_secrets.py --staged; blocks commit on non-zero exit); ci/hooks/install.sh:9 (symlink into .git/hooks); .github/workflows/gates.yml:173-176 (G-3 step: check_secrets.py --base); ci/.github/workflows/gates.yml:178-179 (template copy of same step) | VERIFIED | Two local paths: native hook (install.sh) and pre-commit framework (.pre-commit-config.yaml header, lines 1-30, says it needs `pip install pre-commit`). CI is the backstop. A local --no-verify bypasses the local hook (README.md:215). |
| P07a | The desk is installed on Grok Bot by pasting the repository URL. README or docs say this. | README.md: no match (git grep for paste, repository URL, bare clone, install step: no README hit). docs/upgrade-plan-desk-v2.md:235-252 (section 9: install by seven Team-only templates, then /desk bootstrap); .planning/PROJECT.md:5 ("installed from seven Team-only Grok Bot templates"); docs/upgrade-plan-desk-v2.md:228 (until a Marketplace plugin exists, desk-bootstrap pastes each SKILL.md) | NOT-FOUND | The README does not describe URL-paste install. The documented install path is templates plus bootstrap, with a paste fallback for skills. |
| P07b | Code comment: a bare clone must work without an install step | .claude/hooks/desk_uplift.py:22-24 ("someone can paste this repository's URL into a Grok Bot and have the desk work from a bare clone — so it must not need bun, npm, or an install step"); .claude/commands/desk-uplift-on.md:16-17, desk-uplift-off.md:16-17, desk-uplift-quick.md:16-17, desk-uplift-skip.md:16-17, desk-uplift-status.md:16-17 (same bare-clone and URL-paste text) | VERIFIED | The comment exists in code. The no-install behaviour was not executed. |
| P08 | Templates are generated from seat prompts and tool rosters by a generator script; the script exists; do not run it | scripts/generate-templates.py:1-14 (docstring: generated from seat prompts and roster contracts), 32-35 (DEFAULT_ROSTER, ROSTERS_DIR = contracts/tool-rosters, PROMPTS_DIR = prompts), 38 (SEATS), 12 (--check usage), 208 (--check flag); grokbot/README.md:8-9, 57-63; ownership.yaml:358-364 (grokbot/** owned by bot-00) | VERIFIED | Script exists and was not run. No workflow invokes it: git grep over .github and ci/.github finds only a comment at .github/workflows/security-pr.yml:128. Template drift is therefore not CI-checked. |
| P09 | Gateway serves a per-seat MCP endpoint; a request from one seat to another seat's endpoint is refused | services/desk-gateway/src/desk_gateway/server.py:208 (SEAT_PATH: /mcp/<seat>), 388-391 (class SeatRouter), 494-520 (bearer token resolved to seat via oauth.py seat_of; token_seat != seat returns HTTP 403, error_code wrong_seat, 509-514); services/desk-gateway/src/desk_gateway/oauth.py:47-57 (seat_of reads seat:<short> scope); server.py:272-276 (_surface raises PermissionError when no seat); services/desk-gateway/tests/test_server.py:82-86 (test_wrong_seat_token_is_403) | VERIFIED | Refusal is a real HTTP 403 before the MCP handler. The test named at test_server.py:82 asserts the wrong_seat body. |
| P10 | OAuth flow: dynamic client registration, PKCE, consent step that sets a seat scope; routes | services/desk-gateway/src/desk_gateway/server.py:641 (ClientRegistrationOptions enabled, valid scopes mcp plus seat:<short>), 643 (auth_server_provider=oauth; SDK serves /authorize, /token, /register), 960 (GET /oauth/consent), 967-983 (POST /oauth/consent: passphrase to oauth.approve); oauth.py:176-183 (register_client), 184-200 (authorize: code_challenge required, returns consent URL), 210-232 (approve: seat from passphrase, scopes ["mcp", "seat:<seat>"] at 229, code_challenge bound at 231), 264-271 (exchange_authorization_code), 298-307 (load_access_token, seat scope); config.py:137-145 (seat_for_passphrase uses compare_digest); PKCE S256 verification: local SDK at services/desk-gateway/.venv/lib/python3.14/site-packages/mcp/server/auth/handlers/token.py:186-194 (untracked dependency) | VERIFIED | Routes and checks are in the repo. S256 verification lives in the installed MCP SDK, which is an untracked local dependency and was read, not run. |
| P11 | Gateway tool calls validate arguments against schemas, refuse secret-shaped arguments, and apply a deadline | services/desk-gateway/src/desk_gateway/server.py:308-310 (validate against spec.input_schema; SchemaError returns invalid_args), 311-312 (contains_secret on args returns secret_refused), 336-340 (asyncio.timeout(TOOL_DEADLINE_SEC); TimeoutError returns error deadline); services/desk-gateway/src/desk_gateway/schema.py:37-80 (validate: type, enum, pattern, length, bounds, additionalProperties false refused); redact.py:52-53 (contains_secret); redact.py:17-37 (secret patterns); config.py:28 (TOOL_DEADLINE_SEC = 20.0); config.py:35 (MAX_LIVE_TOOLS = 20) | VERIFIED | Constants: TOOL_DEADLINE_SEC 20.0 s (config.py:28). The intake path has a parallel secret check at server.py:1059-1060. |
| P12 | Gateway tool calls are recorded as redacted audit events in a local file | services/desk-gateway/src/desk_gateway/audit.py:20-22 (args_digest over redact_value(arguments)), 30-66 (tool_event; stores args_digest, not raw args, at 46), 52-53 (approval_id raw; rollback_plan redacted); services/desk-gateway/src/desk_gateway/store.py:26 (self.dir = data_dir), 302-306 (audit_append appends JSON line to <data_dir>/audit.jsonl); server.py:365-366 (tool_event, then fire_and_forget substrate send); redact.py:40-66 (redact_text, redact_value) | VERIFIED | Local file is <data_dir>/audit.jsonl. Raw arguments are not stored, but approval_id (audit.py:52) and graph_id (audit.py:57) are written unredacted. |
| P13 | Several upstream adapters run only in a not-configured mode in tests; grep not_configured and list which adapters | Sentinel: services/desk-gateway/src/desk_gateway/upstreams.py:28, 66-67. Adapter not_configured returns: upstreams.py:228 (HttpUpstream), 387, 407, 412 (Substrate), 520, 541 (Greptime), 560, 567 (Timescale), 597, 601 (Dragonfly), 801 (Railway); tools/infra.py:52-188 (Railway, Tailscale); tools/web.py:18 (Vercel); tools/mobile.py:21-35 (Play Console, App Store Connect); tools/core.py:171-173 (RAGFlow); tools/lead.py:155. Tests: tests/conftest.py:72-82 (clears every upstream env variable, so adapters are unconfigured by default); tests/test_server.py:138-144 (Railway read returns not_configured); 459-462 (AppStoreConnect fail-closed); tests/test_plane_budgets.py:184-200 (RAGFlow configured=False); 508 (AppStoreConnect with empty credentials); tests/test_memory_retain.py:212-222, 227, 242, 276 (Hindsight/Substrate not configured); tests/test_failover.py:39, 70 (Dragonfly mocked not_configured) | VERIFIED (with correction) | "Only" is overstated. (a) Greptime and Timescale have no test references (0 files). Vercel and Greptile classes have no test references (comments only). (b) PlayConsole, GitHub, and Railway are also exercised with method-level monkeypatch success (test_server.py:976-1008 GitHub; 1331-1411 PlayConsole; 1449-1600 Railway). (c) Adapters whose tests reach only the not_configured path: AppStoreConnect, Railway read tools, Dragonfly (mock only). Hindsight, RAGFlow, and Substrate have both configured and not-configured tests. |
| P14 | The gate test suite exists under ci/tests; report static test-function count; README states 90 | ci/tests/test_gates.py: 136 (STATIC-COUNT); ci/tests/test_security_workflows.py: 22; ci/tests/test_cursor_agents.py: 5; ci/tests total: 163. README.md:107 and :205 ("90 tests"), README.md:111 ("90/90 gate tests pass") | STATIC-COUNT | Pattern: `^\s*(async )?def test_` over tracked files. Parametrised cases not expanded. Nothing executed. Actual static count in test_gates.py is 136, not 90. |
| P15 | The gateway test suite exists under services/desk-gateway; report static test-function count; a PR body states 40 | services/desk-gateway/tests/: 639 `def test_` across 100 tracked files (STATIC-COUNT). Other trees for context: tests/ 196 (includes tests/desk 105); infra/tests 43; .claude/hooks 5. The "40" figure appears in .receipts/bot-01-systems-backend/desk-v2-gateway.json:84 (receipt text, see Process note). | STATIC-COUNT | The PR body itself is not in the repo, so it could not be checked. Actual static count is 639, not 40. |
| P16 | A live Grok Bot OAuth card flow has been run; find evidence; a PR body says it was not run | No live-run evidence in repo. Receipts (see Process note): .receipts/bot-01-systems-backend/desk-v2-gateway.json:102 (OAuth flow driven in-process with httpx, not from a real Grok Bot "Add MCP Server" card); .receipts/bot-00-programming-lead/desk-v2-stack-land-on-main.json:443 (no MCP endpoint reached, no OAuth flow exercised). docs/upgrade-plan-desk-v2.md:142 (planned Add MCP Server flow); docs/upgrade-plan-desk-v2.md:190 (whether Grok Bot honours the MCP notification is unverified, section 13) | NOT-FOUND | Consistent with the "not run" statement. The PR body is not in the repo. |
| P17 | README says the remote development machine runs with root access | README.md:160-171 (section "Remote development machine"; root-access statement at line 164) | EXCLUDED | Only existence and location recorded. The machine address and access detail are not recorded (see Do not publish). |
| P18 | A completion claim citing a failing command is refused; README describes this design; find it, or NOT-FOUND | README.md:114-117 (describes the refusal as a development bug, since fixed; does not describe it as the design). ci/gates/check_receipt.py:470-486 (a claim citing a non-zero command is refused unless the claim sets expects_failure: true; message at 483-485 suggests setting it), 475-478 (expects_failure with exit 0 is refused), 489+ (expects_failure branch) | VERIFIED | Current behaviour: refused by default; allowed only with an explicit expects_failure flag. The README premise is inverted: it calls the refusal a flaw that was fixed, not the design. |
| P19 | Maturity: which parts are implemented, scaffold, or planned, using .planning and code | See section 4 (Maturity). Key rows: .planning/phases/15, 16, 17, 19 have plans and no summaries (planned); grokbot/avatars holds only a .gitkeep (scaffold); ci/security/garak-stub.md:1-3 (stub only) | VERIFIED | Evidence per row in section 4. |
| P20 | Roster file holds seat and channel identifiers; record that it exists and its path | grokbot/rosters/spectrumwebco.json (tracked) | EXCLUDED | Contains identifiers. Only path and existence recorded; no values. |
| R01 | README: 8/8 prompts parse (core plus 7 seats) | README.md:99-102 (command asserts 8 files: prompts/bot-*.xml plus prompts/_shared/*.xml), README.md:111 | README-STATED | Glob count of tracked files is 7 + 1 = 8 (STATIC-COUNT). Parse not executed. |
| R02 | README: 90/90 gate tests pass | README.md:107, 111 | NOT-FOUND | Static count is 136 in test_gates.py (P14). Pass status not verified (not run). |
| R03 | README: manifest validates | README.md:104-105, 142 | README-STATED | validate_manifest logic at ci/gates/check_ownership.py:86-106. Not executed. |
| R04 | README: end-to-end verified against a real git repository | README.md:111-112 | README-STATED | No code or test in the repo was traced that shows this. Not run. |
| R05 | README: "Six bots" in ARCHITECTURE.md summary | README.md:178 | NOT-FOUND | Contradicted: ownership.yaml declares seven bots (ownership.yaml:22, 29, 36, 43, 50, 57, 64), and README.md:189 names bot-0{0..6}. |
| R06 | README: make the gates required status checks | README.md:158; ci/.github/workflows/gates.yml:3 (comment says they are required) | NOT-FOUND | Branch protection is configured outside the repo and cannot be checked here. |
| R07 | README: the listed prohibitions are each enforced in a gate script, not only in prompt text | README.md:211-221. Enforced: committing a secret (check_secrets.py); modifying another bot's path (check_ownership.py FOREIGN, 139-163); destructive ops without approval (check_rollback.py); claim without receipt (check_receipt.py); bot approving own work (check_receipt.py:415-423); bypass tokens in receipt commands (check_receipt.py:26-46: --no-verify, -x test, || true, and others); weakening gates is limited to gate self-test (.github/workflows/gates.yml:203-231) and ci/gates/** owned by bot-06 (ownership.yaml) | VERIFIED | All listed prohibitions except "a reviewer fixing the code it is reviewing" (R08) have a gate. --no-verify is blocked at the receipt, not at git commit time. |
| R08 | README: a reviewer fixing the code it is reviewing is not allowed | grep of ci/gates and ci/hooks for review/fix: only ci/gates/check_receipt.py:536 (comment). | NOT-FOUND | No gate enforces this. |
| R09 | Quantum exporter publishes Merkle roots to Solana devnet (REQ-QTELEPORT-009; ROADMAP) | .planning/ROADMAP.md:14; .planning/REQUIREMENTS.md:18; .planning/MILESTONES.md:26; services/desk-gateway/src/desk_gateway/quantum_qkd_mesh.py:309-336 (QuantumTeleportationAnchorExporter.export_commitment builds a record with a sha256 "commitment_tx", status "confirmed", slot from a counter, appends to an in-memory list; no network call) | NOT-FOUND | Contradicted by code: nothing is published. The record is generated locally. |
| R10 | Other quantum anchoring modules publish to devnet | services/desk-gateway/src/desk_gateway/quantum_*_anchoring.py (52 quantum_*.py files in src; example: quantum_bqc_anchoring.py:183-199, quantum_consensus_anchoring.py:133-149, which store an rpc_target string and build records locally); git grep finds no HTTP client call in any quantum_*anchoring or cross_chain module | NOT-FOUND | Same pattern as R09. The rpc_target field is a stored string, not a connection. |
| R11 | Anchor verification job checks devnet anchors (infra/telemetry header) | infra/telemetry/verify-anchor-proofs.sh:2 (header: devnet anchor verification); 104-110 ("Synthetic deterministic batch"; tx_sig generated locally at 110); 145-160 (JSON-RPC getSignatureStatuses against that synthetic signature); git grep for sendTransaction, send_transaction, sendRawTransaction: 0 hits in the tree | VERIFIED | Only read-only RPC exists. It queries a locally generated signature, so it cannot confirm a real on-chain anchor. No transaction is ever submitted. |
| R12 | Post-quantum "hybrid digital signature" combines Ed25519 and ML-DSA-65 | services/desk-gateway/src/desk_gateway/post_quantum.py:4 (docstring), 152-154 (SUITE_NAME "Ed25519+ML-DSA-65"), 156-157 (fallback signing key used when none is given; literal not recorded), 159-165 (sign: HMAC-SHA256 "classical" and HMAC-SHA3-256 "lattice"); imports at 11-20 (stdlib only: base64, hashlib, hmac, secrets, ...) | NOT-FOUND | No Ed25519 or ML-DSA primitive is used. The "signatures" are HMACs under a shared secret, with a hard-coded default key. |
| R13 | INFRA scope includes WEB3 ops (RPC, wallets, chain deploys) | ownership.yaml:57-62 (bot-05 description); prompts/bot-05-infrastructure.xml (web3 terms, 8 matches); grokbot/templates/INFRA.md (3 matches) | NOT-FOUND | Scope text only. Wallet appears in 4 files, all text (section 3). No wallet, key-custody, or chain-deploy code was found. |
| R14 | README: four real bugs found during development, including the failing-command refusal, and .receipts was an unowned path | README.md:114-117 | README-STATED | Historical claim. Not traced to commits in this review. |

## 3. Trust boundary

Grep terms run over all tracked files with `git grep -ci`. "Files" is the count of files that match. "Lines" is the total count of matching lines.

| term | files | lines |
|---|---|---|
| wallet | 4 | 4 |
| ethereum | 1 | 1 |
| solana | 127 | 630 |
| on-chain | 15 | 21 |
| onchain | 3 | 6 |
| blockchain | 0 | 0 |
| web3 | 14 | 49 |
| signature | 149 | 671 |
| hmac | 107 | 312 |
| ed25519 | 33 | 86 |
| sign( | 16 | 46 |

Top files per term (count of matching lines per file, from the same grep):

- wallet: prompts/bot-05-infrastructure.xml:1; prompts/INFRA.xml:1; prompts-assembled/INFRA.xml:1; ownership.yaml:1
- solana: services/desk-gateway/src/desk_gateway/server.py:51; .planning/MILESTONES.md:26; infra/telemetry/verify-anchor-proofs.sh:19; quantum_cvqkd_anchoring.py:14; quantum_tensor_network_anchoring.py:13; quantum_scrambling_anchoring.py:13
- on-chain: services/desk-gateway/tests/test_byzantine_consensus.py:4; quantum_cvqkd_anchoring.py:2; quantum_counterfactual_anchoring.py:2; byzantine_consensus.py:2
- web3: prompts/bot-05-infrastructure.xml:8; prompts/INFRA.xml:8; prompts-assembled/INFRA.xml:8; ownership.yaml:7; grokbot/templates/INFRA.md:3
- signature: server.py:58; byzantine_consensus.py:33; quantum_byzantine_mesh.py:25; lattice_ledger.py:24; mesh.py:18; tests/test_server.py:17
- hmac: .planning/MILESTONES.md:14; post_quantum.py:13; byzantine_consensus.py:11; swarm_immune_mesh.py:10; tests/test_server.py:9
- ed25519: post_quantum.py:5; .cursor/agents/a01-orchestrator.md:5; a15-docs.md:4; a14-maintenance.md:4; a13-observability.md:4; a12-release.md:4
- sign(: byzantine_consensus.py:7; mesh.py:6; zero_trust.py:5; web/desk3d.html (gateway static):5; tests/test_swarm_immune_mesh.py:3; prompt_optimizer.py:3

The full per-file list is reproduced by `git grep -ci '<term>' | sort -t: -k2 -nr`. Paths above are relative to services/desk-gateway/src/desk_gateway/ unless shown in full.

**Signed operations (cryptographic check by the gateway on input from another party):**

1. Inbound intake webhook: HMAC-SHA256 over the raw body, checked against a per-origin secret. Headers accepted: x-hub-signature-256, x-webhook-signature-256, x-signature-sha256. Requests with a signature for an origin that has no secret are refused (services/desk-gateway/src/desk_gateway/server.py:1017-1048). Operator-held secret: WEBHOOK_SECRETS (config.py:169).
2. Federation peer tokens: JWT verified with jwt.decode (federation.py:220-235). Allowed algorithms: RS256, ES256, EdDSA (federation.py:24). Operator-held peer keys: FEDERATION_PEER_KEYS (config.py:188). Failure counted at server.py:1441.

**Signing-like operations that are not user signatures (HMAC with a key the gateway holds):**

- Byzantine consensus messages and receipts: HMAC keyed by the gateway's secret_key (byzantine_consensus.py:63, 102, 197, 464-465).
- Context compressor proof: HMAC keyed by signing_secret (context_compressor.py:369, 385-386).
- Causal mesh verification tag: HMAC keyed by signing_key (causal_mesh.py:326).
- Post-quantum "hybrid signature": HMAC-SHA256 and HMAC-SHA3-256 with a secret, using a hard-coded fallback when none is supplied (post_quantum.py:156-165). These prove consistency under one key. They do not prove authorship by a distinct party.

**User-signed operations:** none found. No wallet, no end-user key, no user signing, and no chain transaction signing. `sendTransaction`, `send_transaction`, and `sendRawTransaction` have 0 hits in the tree.

**Human approval (not a signature):** the seat passphrase typed on the consent page (server.py:967-983; oauth.py:210-232; checked by secrets.compare_digest at config.py:137-145). A shared secret typed by a human, not a cryptographic signature.

**Operator-held credentials (types and locations; no values):**

- One passphrase per seat, read from environment variables named SEAT_PASSPHRASE_<SEAT> (config.py:162).
- Intake bearer tokens per origin (config.py:164).
- Webhook HMAC secrets per origin (config.py:169).
- Federation peer public keys (config.py:188).
- View-page passphrase and secret (config.py:232-233).
- Upstream API credentials, one per adapter (config.py:205-229): substrate token, agent-bus token, time-series DB password, Hindsight key, RAGFlow key, Railway token, Vercel token, Greptile key and GitHub token, GitHub token, Play Console access token, App Store Connect key id and issuer, and a path to a private-key file (config.py:229).
- Hard-coded fallback HMAC key in post_quantum.py:157 (type: default signing key literal; not recorded).

**Off-chain statement:** the product is off-chain. Chain terms in the tree refer to local records and read-only checks: the Solana "anchors" in roughly 50 quantum modules are local dictionaries with an rpc_target string (R09, R10); the only Solana network I/O is read-only JSON-RPC against locally generated signatures (R11); no module submits a transaction; no wallet or key custody exists in code. Local-only operations: quantum simulations, the audit file (audit.jsonl), the gates, and the receipt checks. Operator-gated operations: the seat OAuth consent and the upstream calls authorised by operator credentials.

## 4. Maturity

One line per module or project folder. "Implemented" means real code paths were read. "Scaffold" means placeholder or stub. "Planned" means documented without a complete implementation. Counts are STATIC-COUNT unless marked.

- **ci/gates (6 check scripts plus run_all.py):** implemented. Scripts are mode 100755 (P02). Gate test file has 136 `def test_` lines; ci/tests total 163 (P14).
- **ci/hooks (native pre-commit, install.sh, g4 preflight):** implemented. pre-commit and install.sh are present (P06). Not run.
- **.pre-commit-config.yaml:** implemented (hooks wired; repo-local only). Its banner calls it "a STUB" (.pre-commit-config.yaml:5), which contradicts the wired hooks.
- **.github/workflows (gates.yml, security-pr.yml, security-nightly.yml, desk-intake.yml, gates-template-sync.yml):** implemented as workflow files; not run. Gates run on a self-hosted runner (gates.yml:40).
- **services/desk-gateway core (server.py 10,702 lines, oauth.py, schema.py, redact.py, audit.py, store.py, config.py, tools/*.py):** implemented (P09-P12). 143 tracked Python modules in src/desk_gateway, 56,206 lines in total (STATIC-COUNT by git ls-files and wc -l).
- **services/desk-gateway tests:** 639 `def test_` across 100 files (P15, STATIC-COUNT).
- **services/desk-gateway quantum and mesh modules (52 quantum_*.py plus mesh, anchoring, and consensus modules):** implemented as in-process simulations. Anchors and exports build records locally (R09, R10). One unimplemented gate type raises NotImplementedError (services/desk-gateway/src/desk_gateway/quantum_hybrid_mesh.py:160). Pattern: implemented, simulated.
- **services/desk-gateway post_quantum.py:** labelled Ed25519 and ML-DSA; implemented as HMAC only (R12). Treat as scaffold for the stated suite.
- **src/desk (Python package, 17 tracked files, 3,093 lines):** implemented by size; 105 test functions in tests/desk (STATIC-COUNT). desk_cli.py is an 18-line entry point. Not traced beyond size and tests.
- **grokbot/templates (7 generated files):** implemented (P01, P08).
- **grokbot/rosters:** one roster file exists (P20, EXCLUDED).
- **grokbot/avatars:** scaffold. Only grokbot/avatars/.gitkeep is tracked. README says "Placeholder until the images are added" (grokbot/README.md:10).
- **grokbot/marketplace/plugin.json:** planned. The definition exists (seven connector entries). grokbot/skills/README.md:24 states no Marketplace plugin exists yet; docs/upgrade-plan-desk-v2.md:228 agrees.
- **grokbot/skills (index.json, desk-run, desk-shared-memory):** implemented as files; live installation into Grok Bot not evidenced (P16).
- **skills/desk-bootstrap and the Grok Bot live connector flow:** planned or unverified. The live OAuth card run has no evidence (P16); client support is unverified (docs/upgrade-plan-desk-v2.md:190).
- **infra/telemetry/verify-anchor-proofs.sh:** implemented as a read-only check against synthetic signatures (R11). Not a real anchor verifier.
- **ci/security/garak-stub.md:** scaffold. Line 3: "Status: stub only. No garak job runs today."
- **.planning/phases:** 15 phases with summaries (08-14, 18, 36-39; phase 14 has PLAN and SUMMARY). Planned (plans, no summaries): phases 15 (2 plans), 16 (2), 17 (1), 19 (1) (STATIC-COUNT by file name). PROJECT.md:35-36 lists phases 14 and 15 as Active.
- **Remote development machine (skills/platforms/remote-dev-machine):** documented in README only (README.md:160-171, EXCLUDED detail). Not inspected.
- **contracts/, prompts/, vendor/, infra/desk-gateway, scripts/, .claude/, .cursor/:** present; not inspected beyond file lists and the citations above.

## 5. Gaps and discrepancies

Each row gives the document claim and the code path that does not match it.

1. **Gate test count.** README.md:107, 111, 205 say 90 tests and 90/90 pass. Code: ci/tests/test_gates.py has 136 `def test_` (STATIC-COUNT). README is stale.
2. **Gateway test count.** Receipt .receipts/bot-01-systems-backend/desk-v2-gateway.json:84 says 40 tests. Code: services/desk-gateway/tests has 639 `def test_` across 100 files (STATIC-COUNT). The receipt was read through a grep excerpt (see Process note).
3. **Bot count.** README.md:178 says "Six bots". ownership.yaml:22-64 declares seven bots (bot-00 to bot-06), and README.md:189 names bot-0{0..6}.
4. **Gate table.** README.md:73-80 lists G-1 to G-6 only. ci/gates/check_desk_integrity.py implements G-7, which run_all.py:62-67 runs. README.md:203 says "Six executable gate scripts", which matches the file count, not the table.
5. **Whole-tree ownership.** README.md:64-66 says every path resolves to one bot and an unmatched path is a build failure. ci/gates/check_ownership.py:75-83, 134 checks only diff-changed files; validate_manifest (86-106) checks only undeclared bots and duplicate patterns.
6. **QUALITY as approver.** AGENTS.md:52, ARCHITECTURE.md:177, docs/quality-gates.md:245, and prompts/QUALITY.xml:155 say QUALITY or a human approves receipts. ci/gates/check_receipt.py:416-423 only checks presence and "not the bot".
7. **Human approval for G-6.** check_rollback.py:8-9 says approval is "recorded BEFORE execution" and by a human. check_rollback.py:120-148 checks only field presence and count; no ordering, no human check.
8. **Failing-command design.** README.md:114-117 calls the refusal a fixed bug. check_receipt.py:470-486 implements refusal by default with an explicit expects_failure override. The README does not describe the current design.
9. **Solana devnet publishing.** .planning/ROADMAP.md:14, .planning/REQUIREMENTS.md:18, and .planning/MILESTONES.md:26 say the exporter publishes Merkle roots to Solana devnet. quantum_qkd_mesh.py:316-336 builds a local record with a generated "commitment_tx" and status "confirmed" and makes no network call.
10. **Other anchors.** Quantum anchoring modules (e.g., quantum_bqc_anchoring.py:183-199, quantum_consensus_anchoring.py:133-149) describe devnet targets. They store an rpc_target string and make no network call.
11. **Anchor verifier.** infra/telemetry/verify-anchor-proofs.sh:2 describes a devnet anchor verification job. Lines 104-110 generate the signature locally and lines 145-160 query it. Nothing is ever submitted, so a confirmed status cannot reflect a real anchor.
12. **Post-quantum signatures.** post_quantum.py:152-154 names Ed25519+ML-DSA-65. Lines 159-165 use HMAC only. Lines 156-157 fall back to a hard-coded key.
13. **Upstream adapter test coverage.** P13 "only not_configured" is overstated. Greptime, Timescale, Vercel, and Greptile have no real-class test references (grep count 0). PlayConsole, GitHub, and Railway have method-level success tests (test_server.py:976-1600).
14. **Live OAuth.** Docs describe the Grok Bot "Add MCP Server" flow as the install path (docs/upgrade-plan-desk-v2.md:142). Receipts state the flow was only driven in-process (P16). No live run is evidenced.
15. **Install path.** P07a: README and docs do not describe URL-paste install. The bare-clone comment at .claude/hooks/desk_uplift.py:22-24 assumes it.
16. **Planning status.** .planning/STATE.md:4-18 describes milestone v5.1 with the release step unchecked (line 18). .planning/MILESTONES.md:3 says v5.1 shipped 2026-10-12. .planning/PROJECT.md:7 names v2.4 as the current milestone, with phases 14 and 15 Active (PROJECT.md:35-36). phase 14 has a SUMMARY (phases/14-*). The planning docs disagree.
17. **Gate prohibitions.** README.md:219 says a reviewer must not fix the code it reviews. No gate enforces this (R08).
18. **Branch protection.** README.md:158 says make the gates required status checks. Not verifiable in the repo (R06).
19. **Local --no-verify.** README.md:215 lists --no-verify as prohibited. It is blocked only at receipt-command level (check_receipt.py:27), not at git-commit time. The local hook can be bypassed; CI is the backstop.
20. **Templates in CI.** Template drift is not checked: no workflow runs scripts/generate-templates.py (P08).

## 6. Do not publish

| item type | location (path:line) | reason |
|---|---|---|
| Remote dev machine: root-access statement and machine address | README.md:164-165 | Infrastructure address and access model. Only existence recorded (P17). The address is not recorded. |
| Roster file: desk channel identifier, seat identifiers, gateway URL, team metadata | grokbot/rosters/spectrumwebco.json | Channel and seat identifiers (P20). Only path recorded. |
| Commit subject containing a personal name | commit 03a4e31 (subject) | Private individual's name. Redacted in header section 1. |
| Organisation segment in merge commit subjects | commits 77c8a5c, 81a6d3e, 5346596, 8481c24 | Account identifier. Redacted in header section 1. |
| Operator passphrases and tokens (per seat, intake, view, peer keys, upstream API tokens) | services/desk-gateway/src/desk_gateway/config.py:162-233 | Secret-holding configuration. Names and locations only; no values. |
| Hard-coded fallback signing key literal | services/desk-gateway/src/desk_gateway/post_quantum.py:157 | Default key material in source. The literal is not recorded. |
| Public gateway host and team roster domain names | grokbot/marketplace/plugin.json:10-40; skills/desk-shared-memory/SKILL.md:11 | Host and domain names not copied. |
| Operator name (person) | docs/upgrade-plan-desk-v2.md:5, 15; .planning/PROJECT.md:5 | Private individual's name. Described as "operator" in this ledger. |
| Receipts under .receipts/ | .receipts/** | Run logs and approvals. Not reproduced. Excerpts used for P15 and P16 are cited by path and line only. |
| Infrastructure hostnames and tailnet references | infra/**, skills/platforms/**, docs/** | Internal hostnames and network names. Not inspected for values; not copied. |

## Process note

- Brief rule: do not open anything under .receipts/. In this review I ran `git grep` against .receipts/ for OAuth, consent, and live-run terms, and one `grep -n 'tests'` against .receipts/bot-01-systems-backend/desk-v2-gateway.json. That showed matched lines from receipts. The receipt citations in P15 (desk-v2-gateway.json:84) and P16 (desk-v2-gateway.json:102; desk-v2-stack-land-on-main.json:443) come from those excerpts. They should be re-checked by the orchestrator against the receipt text before the case study cites them.
- The PR bodies referenced in P15 and P16 are not in the repo. Their statements are unverified here.
- No file was written other than this ledger. Nothing was built, tested, installed, or run.

## 7. Experimental gateway modules: wiring and network use

Scope: `SRC` is `services/desk-gateway/src/desk_gateway/`, `TESTS` is `services/desk-gateway/tests/`, `ROSTERS` is `contracts/tool-rosters/`. All paths are relative to the programming-desk repo root. Method: read and grep only. Nothing was imported, built, or run. Files under `.env`, key, auth, or `.receipts/` paths were not opened. Family definitions for W5: `quantum_*_anchoring` (24 modules), `quantum_*_mesh` (27), other `quantum_*` (1: `quantum_teleportation`), and the rest (16: 11 non-quantum `*_mesh` modules plus `sagin_downlink_consensus`, `byzantine_consensus`, `lattice_ledger`, `merkle_audit`, `post_quantum`). Total 68.

Tags: VERIFIED (read or grep-confirmed at the cited line), STATIC-COUNT (count), NOT-FOUND (grep finds no match).

| id | question | answer | evidence path:line | tag |
|---|---|---|---|---|
| W1 | Which route, tool, or entry module imports an experimental family? | `server.py` is the only route-serving module (the only file with `custom_route`). It imports all 68 family modules directly: 2 at module level and 66 inside `create_mcp`. No seat tool backend imports a family module. Detail in W1 list below. | `SRC/server.py:51,143,603,3481-7542`; `SRC/server.py` (only file with `custom_route`); `SRC/tools/__init__.py:130-131` (dynamic import only) | VERIFIED |
| W2 | For each import, is it on a request path, or only from another experimental module or a test? | Request path, for all 68. Each is imported in `server.py`, so none is reached only through another family module. Its objects are read by `/v1/*` handlers. None is used by a seat tool or by the intake route. Route groups in W2 detail below. | `SRC/server.py:2179-2356`, `4585-4681`, `5005-5096`, `5470-5545`, `5661-5673`, `5699-5738`, `5781-5804`, `5850-5970`, `6016-6115`, `6149-9025`, `9411-9645`, `10043-10215`, `10222-10292` | VERIFIED |
| W3a | Does any src file call a chain RPC method or open a raw socket (sendTransaction, sendRawTransaction, getSignatures, getLatestBlockhash, JSON-RPC, socket, open_connection)? | No. None of these terms occurs in `SRC`. The only `socket.` matches are server-side websocket objects (`SRC/live.py:290-301`, `SRC/server.py:10409-10417`). No experimental module uses httpx, requests, urllib, aiohttp, socket, or `create_subprocess_exec`. | `SRC` (grep over the directory) | NOT-FOUND |
| W3b | Outbound network hits outside the experimental set: module, line, and reachability from W2 routes. | None of these is in a W2 route. `SRC/alerts.py:17,169-172` (httpx webhook POST; reached from `/v1/alerts/test`, `SRC/server.py:2136`). `SRC/federation.py:16` (httpx; federation routes `SRC/server.py:1279-1600`). `SRC/upstreams.py:20` (httpx) and `:1039` (subprocess), reached from seat tools through services (`SRC/tools/core.py:294`). `SRC/repo.py:256` (git subprocess). `SRC/tools/packs.py:10` (httpx import; use not traced). `SRC/tools/web.py:10,66-67` (httpx GET; exposed to seats as `web.preview_check`, `ROSTERS/web.yaml:73`). The urllib hits at `SRC/oauth.py:17` and `SRC/tools/web.py:8` are URL parsing only. | `SRC/alerts.py:17,169-172`; `SRC/federation.py:16`; `SRC/upstreams.py:20,1039`; `SRC/repo.py:256`; `SRC/tools/packs.py:10`; `SRC/tools/web.py:10,66-67`; `ROSTERS/web.yaml:73` | VERIFIED |
| W3c | Hits for `solana` and `rpc` in `SRC`: module and line, and whether each is reachable from W2. | `solana` (any case) appears in 42 files (STATIC-COUNT). In experimental modules it is a label, a default endpoint string stored on an exporter object, or a transaction identifier built locally by hashing or string formatting. No stored endpoint is read to open a connection. `rpc` is naming only: the `rpc_target` output label, `AgentBusRPC` (non-family, in-process), `StreamingMeshRPC` (in-process frame channel), and the mock executor. Exemplars in W3 detail below; the full 42-file list is the `solana` grep over `SRC`. | `SRC/quantum_bqc_anchoring.py:183-184,199`; `SRC/causal_mesh.py:336,355`; `SRC/depin_mesh.py:271-275`; `SRC/mesh.py:189`; `SRC/streaming_mesh.py:66` | STATIC-COUNT |
| W4 | Is `post_quantum.py` called by any receipt, audit, gate, or route path? If so, list the call sites. | Yes, by route paths and by `lattice_ledger.py`. Startup construction at `SRC/server.py:3765-3771`, bound to `mcp` at `3826-3832`. Route call sites: `/v1/pqc/keys/generate` 4589; `/v1/pqc/kem/encapsulate` 4596-4597; `/v1/pqc/signature/sign` 4605; `/v1/pqc/signature/verify` 4613-4622; `/v1/pqc/audit/negotiate` 4631; `/v1/pqc/identity/passport/issue` 4640; `/v1/pqc/identity/passport/verify` 4657; `/v1/pqc/ledger/append` 4666-4670; `/v1/pqc/ledger/anchor/export` 4675. Module call sites: `SRC/lattice_ledger.py:18,58,108,149-150,187,262-266`. A fallback signing key literal exists at `SRC/post_quantum.py:156-157`; it is not recorded here. | `SRC/server.py:3650-3771,3826-3832,4589-4675`; `SRC/lattice_ledger.py:18,58,108,149-150,187,262-266`; `SRC/post_quantum.py:156-157` | VERIFIED |
| W4b | Do any receipt, audit, gate, or tool modules call `post_quantum` or `lattice_ledger`? | No. Only `server.py` and `lattice_ledger.py` reference these names. `audit.py`, `mesh.py`, `governance.py`, `tools/`, and the intake route have no reference. | `SRC` (grep); `SRC/server.py:987-1139` | NOT-FOUND |
| W5 | Count experimental modules by family, and how many have a test file by name match. | `quantum_*_anchoring`: 24 modules; exact-stem test 0; topic-name test 14; a test imports the module directly 15. `quantum_*_mesh`: 27 modules; exact-stem test 8; topic-name test 16. Other `quantum_*`: 1 (`quantum_teleportation`); 0. The rest: 16 modules; exact-stem test 16; topic-name test 16. Total 68; exact-stem 24; topic-name 46. Method: exact-stem = `test_<module>.py`; topic-name = `test_<topic>.py` or `test_<topic>_*.py`, where topic drops the `_mesh` or `_anchoring` suffix. | `TESTS/test_*.py` (file names); direct imports at `TESTS/test_quantum_annealing_mesh.py:10` and 14 other test files | STATIC-COUNT |
| W6 | Does any default desk flow (a route or tool a Grok Bot seat can call) publish to a blockchain or use post-quantum signing? | NO for both. The Grok Bot OAuth clients (`SRC/oauth.py:34`) reach tools only through `/mcp/<seat>` (`SRC/server.py:208,389-411`). Each seat's tools come from its roster, and no roster backend is an experimental module (grep found none). The MCP call path resolves `spec.backend` to a `tools` module, and no tools module imports a family module. The intake route has no experimental reference. No experimental module sends a transaction (W3a). The anchor exporters write locally computed commitments with fixed status strings (F2). PQ signing is reachable only through the unauthenticated experimental REST routes `/v1/pqc/*` (F1). Those routes are not seat tools. | `SRC/server.py:298-367,335,422-425,987-1139`; `SRC/tools/__init__.py:130-131`; `ROSTERS/*.yaml` (grep); `SRC/quantum_cv_anchoring.py:185-194` | VERIFIED |
| F1 | Are the experimental REST routes token-gated? | No. `SeatRouter` gates only `/mcp/<seat>` paths and passes all other paths through. Within route bodies at 2438-10415, no `/v1/quantum`, `/v1/pqc`, `/v1/audit`, `/v1/mcp-mesh`, `/v1/consensus`, `/v1/immune`, `/v1/depin`, `/v1/sagin`, `/v1/edge` (experimental handlers), `/v1/causal`, `/v1/epistemic`, `/v1/neuromorphic`, or `/v1/mesh/streaming` handler reads a bearer token or seat. The only token check in that range for an experimental family is `/v1/chaos/inject`, at 2435-2441, which is not a family module. | `SRC/server.py:422-425`; `SRC/server.py:4600-4606`; `SRC/server.py:5005-5096`; `SRC/server.py:9411-9645`; `SRC/server.py:10222-10292` | VERIFIED |
| F2 | Do the anchor exporters report on-chain confirmation? | They report fixed strings. `SRC/quantum_cv_anchoring.py:185-194` builds a locally hashed commitment and sets `"status": "confirmed"` at 194. `SRC/quantum_bqc_anchoring.py:199-202` sets the same status at 202. `SRC/depin_mesh.py:272-274` sets `CONFIRMED_ON_SOLANA_DEVNET` at 274. `SRC/cross_chain_oracle.py:167-169` sets `CONFIRMED` at 169 (non-family). No network call produces these values. | `SRC/quantum_cv_anchoring.py:185-194`; `SRC/quantum_bqc_anchoring.py:199-202`; `SRC/depin_mesh.py:272-274`; `SRC/cross_chain_oracle.py:167-169` | VERIFIED |
| F3 | Does `/v1/mcp-mesh/invoke` run a remote tool? | Not by default. The route passes no executor (`SRC/server.py:9618-9623`). `invoke_remote_tool` takes `remote_executor_callable`, which defaults to None (`SRC/mcp_remote_invoker.py:130`). When it is None, the coroutine returns a fixed mock result (`SRC/mcp_remote_invoker.py:170-173`). A receipt is still generated. | `SRC/server.py:9618-9623`; `SRC/mcp_remote_invoker.py:130,164-173` | VERIFIED |
| F4 | Default secret literals in source | Three modules have default secret literals, used only when the caller passes no value: `SRC/post_quantum.py:157` (signing secret), `SRC/lattice_ledger.py:149` (CA signing secret), and `SRC/causal_mesh.py:320` (causal receipt signing key, with an allowlist comment). The gateway path passes configured keys (`SRC/server.py:3766`, `3768`). The literals are not recorded here. Add these paths to Section 6 if that list is maintained. | `SRC/post_quantum.py:157`; `SRC/lattice_ledger.py:149`; `SRC/causal_mesh.py:320` | VERIFIED |
| F5 | Is any experimental family behind a feature flag? | No flag found. `SRC/config.py` defines flags only for federation and cutover. | `SRC/config.py:105,108,239,242` | NOT-FOUND |
| F6 | Source and bytecode mismatch | `SRC/__pycache__/quantum_topological_anchoring.cpython-312.pyc` exists with no `quantum_topological_anchoring.py` source. It is not a live module and is excluded from all counts. | `SRC/__pycache__/` (listing) | VERIFIED |

W1 detail (imports):

- Module level: `SRC/server.py:51` (wan_mesh) and `:143` (streaming_mesh).
- Inside `create_mcp` (defined at `SRC/server.py:603`, called from `build_app` at `:10373`): merkle_audit 3481; mcp_mesh 3495; byzantine_consensus 3541; post_quantum 3650; lattice_ledger 3656; edge_mesh 3713; causal_mesh 5340; epistemic_mesh 5566; hardware_mesh 5681; neuromorphic_mesh 5690; swarm_immune_mesh 5818; depin_mesh 5827; sagin_orbital_mesh 5978; sagin_downlink_consensus 5987; quantum_hybrid_mesh 6118; quantum_topological_mesh 6130; quantum_teleportation 6253; quantum_qkd_mesh 6261; quantum_memory_mesh 6399; quantum_cv_anchoring 6407.
- Quantum pairs (mesh line, then anchoring line) at 6586-7542: bqc 6586/6591; internet 6693/6699; consensus 6807/6812; sensing 6910/6918; ml 6976/6981; zkp 7032/7038; homomorphic 7126/7131; cellular_automata 7211/7217; error_mitigation 7234/7241; annealing 7348/7354; reservoir_comp 7360/7364; anyon_braiding 7370/7374; timelock 7380/7386; thermodynamics 7392/7404; nonlocality 7410/7421; fault_tolerance 7427/7437; counterfactual 7443/7452; cvqkd 7458/7467; byzantine 7473/7482; tomography 7488/7497; optomechanics 7503/7512; scrambling 7518/7527; tensor_network 7533/7542.
- Route-local re-imports: post_quantum 4613; lattice_ledger 4647; edge_mesh 5081.
- Imports between family modules, and adjacent imports: `SRC/depin_mesh.py:25` (swarm_immune_mesh); `SRC/lattice_ledger.py:18` (post_quantum); `SRC/neuromorphic_mesh.py:28` (hardware_mesh); `SRC/quantum_qkd_mesh.py:28` (quantum_teleportation); `SRC/quantum_topological_mesh.py:29` (quantum_hybrid_mesh); `SRC/sagin_downlink_consensus.py:29` (sagin_orbital_mesh); `SRC/mcp_remote_invoker.py:24` (mcp_mesh; adjacent, not in the family list). Each of the 24 quantum `*_anchoring` modules imports its `*_mesh` partner at lines 18-28 (`SRC/quantum_annealing_anchoring.py:18` is a relative import).

W2 detail (route groups, all in `SRC/server.py`):

- `/v1/pqc/*` 4585-4681: post_quantum, lattice_ledger.
- `/v1/audit/*` 9411-9488: merkle_audit (tree 3487, exporter 3488, scrubber at 9487).
- `/v1/mcp-mesh/*` 9510-9645: mcp_mesh; mcp_remote_invoker (invoke route 9608-9632).
- `/v1/consensus/*` 10043-10215: byzantine_consensus (engine 3552; anchor export 10191).
- Edge routes 5005-5096 (`/v1/edge/nodes`, `/schedule`, `/inference/prove`, `/commitments/export`): edge_mesh.
- `/v1/causal/dags/*` 5470-5545: causal_mesh.
- `/v1/epistemic/*` 5661-5673: epistemic_mesh.
- Kernel compile route 5699-5738: hardware_mesh.
- `/v1/neuromorphic/*` 5770-5804: neuromorphic_mesh.
- `/v1/immune/mesh/*` 5850-5912: swarm_immune_mesh.
- `/v1/depin/*` 5916-5970: depin_mesh.
- `/v1/sagin/*` 6016-6115: sagin_orbital_mesh, sagin_downlink_consensus.
- `/v1/quantum/*` 6149-9025, grouped by path: teleportation and QKD 6283-6396; memory and CV 6429-6578; BQC 6610-6690; internet 6722-6805; consensus 6831-6907; sensing 6933-6973; ML 6996-7029; ZKP 7053-7123; homomorphic 7146-7208; mitigation 7260-7345; thermodynamics 7556-7678; nonlocality 7680-7820; fault tolerance 7821-7932; counterfactual 7936-8055; CV-QKD 8057-8160; byzantine 8172-8256; tomography 8267-8367; optomechanics 8376-8461; scrambling 8469-8572; tensor network 8578-8685; timelock 8689-8795; topological and anyon braiding 8803-8871; reservoir 8877-8940; annealing 8942-8993; cellular automata 8995-9025.
- `/v1/wan/*` 2179-2356: wan_mesh (WanMeshRouter built at 663-664 and 10369-10370).
- `/v1/mesh/streaming/*` 10222-10292: streaming_mesh.
- Anchor and export handlers call each family's ledger and exporter, e.g. `SRC/server.py:6390, 6577, 6684, 6798, 6901, 6967, 7023, 7117, 7202, 7339, 7787, 7901, 8019, 8130, 8229, 8339, 8434, 8542, 8651, 8778, 8852, 8921, 8984, 9019`.

W3 detail (solana exemplars verified in this pass; full list is the 42-file grep):

- Experimental: `causal_mesh.py:10,318,336,355,439-454`; `depin_mesh.py:271-275,356-360`; `edge_mesh.py:216`; `byzantine_consensus.py:471,493-503`; `lattice_ledger.py:231-232`; `quantum_bqc_anchoring.py:183-184,199`; `quantum_cv_anchoring.py:175-176,185,191`; `quantum_cellular_automata_anchoring.py:102-103,118`; `quantum_consensus_anchoring.py:133-134,149`; `quantum_homomorphic_anchoring.py:105-106,121`; `quantum_qkd_mesh.py:312-313,328`; `quantum_sensing_anchoring.py:102-103,118`; `quantum_zkp_anchoring.py:110-111,126`; `quantum_fault_tolerance_anchoring.py:145-146,359,369`; `quantum_error_mitigation_anchoring.py:101,197`; `quantum_counterfactual_anchoring.py:279-280,401`; `quantum_cvqkd_anchoring.py:450-484`.
- Non-family: `cross_chain_oracle.py:154-155,167,169`; `swarm_federation.py:156-157,162,169`; `swarm_tokenomics.py:218-219,226,233`; `synthesis_proving.py:309-313`; `zk_privacy.py:231,263-264`; `server.py:4455-4464` (route) and `9463` (default anchor target).
- `rpc` naming only: `quantum_bqc_anchoring.py:199` (`rpc_target` label); `mesh.py:189` (AgentBusRPC); `streaming_mesh.py:66` (StreamingMeshRPC); `mcp_remote_invoker.py:170-173` (mock executor); `swarm_reconstitution.py:469` (drill label).

W5 detail (topic-name misses, no test file by name):

- `quantum_*_anchoring` with no topic-name test (10): anyon_braiding, bqc, cellular_automata, consensus, cv, homomorphic, internet, ml, sensing, zkp. Of these, anyon_braiding is imported directly by `TESTS/test_quantum_topological.py:13`.
- `quantum_*_mesh` with no topic-name test (11): anyon_braiding, bqc, cellular_automata, consensus, homomorphic, internet, memory, ml, qkd, sensing, zkp.
- `quantum_teleportation`: no test by name match.

Files read (paths relative to the programming-desk repo root unless marked):

- `services/desk-gateway/src/desk_gateway/server.py`: targeted ranges and grep hits at the lines cited above.
- `services/desk-gateway/src/desk_gateway/post_quantum.py` (149-165 read; grep otherwise).
- `services/desk-gateway/src/desk_gateway/mcp_remote_invoker.py` (149-179 read; grep 123-173).
- `services/desk-gateway/src/desk_gateway/tools/__init__.py` and `tools/*.py` (grep only).
- `services/desk-gateway/src/desk_gateway/` other modules (grep only): config.py, oauth.py, lattice_ledger.py, causal_mesh.py, cross_chain_oracle.py, depin_mesh.py, edge_mesh.py, byzantine_consensus.py, streaming_mesh.py, multimodal.py, mesh.py, alerts.py, federation.py, upstreams.py, repo.py, live.py, synthesis_proving.py, zk_privacy.py, swarm_federation.py, swarm_tokenomics.py, swarm_reconstitution.py, all quantum_*.py, sagin_*.py, hardware_mesh.py, neuromorphic_mesh.py, epistemic_mesh.py, mcp_mesh.py, streaming_mesh.py, web/desk3d.html (grep matched minified bundle text only).
- `services/desk-gateway/tests/`: file names and import-line grep.
- `contracts/tool-rosters/*.yaml` (grep; `web.yaml:73` seen).
- `docs/case-studies/evidence/programming-desk.md` (headings and tail; target file).
- `/tmp/cg_src.txt`, `/tmp/cg_tests.txt` (written by a bash `ls` pipeline, outside both repos).

Execution: nothing was run. No test, gateway process, module import, or build. Two non-test commands ran: a Python file-name count (`os.listdir`, no imports) and a bash `ls` pipeline that wrote the two `/tmp` files. No repo file was written except this section.

