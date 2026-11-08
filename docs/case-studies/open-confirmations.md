# Open confirmations: Purple Team and Autonogrammer case studies

Pages: `content/case-studies/purple-team.md` (`published: true`, line 50), `content/case-studies/autonogrammer.md` (`published: true`, line 43). Publication status is an OD-11 owner decision and is not changed here.
Ledgers: `docs/case-studies/ledger-purple-team.md`, `docs/case-studies/ledger-autonogrammer.md`.
SEO artifacts: `docs/case-studies/seo/`.

"Blocks" uses three labels: drafting, publication, metadata. Each NEEDS CONFIRMATION item appears once below, under one owner, with every location where it occurs.

## Decisions already made

- **Framing:** both pages address authorized offensive-security practitioners who test systems they own or are authorized to test.
- **Public name:** Autonogrammer (product owner decision). The repository README and package name still say OpenFlow; see item 5.
- **Publication:** `published: false` on both pages. Neither page is to be published until the blocking items below are cleared.
- **SoftwareApplication category:** `DeveloperApplication` on both. Purple Team is a developer-run CLI, local HTTP API, and MCP server (`package.json`, README). Autonogrammer runs coding-agent sessions over a project folder. Neither is a consumer or business-process application.
- **Overlapping unpublished page:** `content/case-studies/openflow.md` covers the same product, engine, and sources as the Autonogrammer page. Owner decision on removal; see item 10.

## NEEDS CONFIRMATION items, by owner

### Purple Team maintainers (`swcstudiospace/purple-team`)

1. **Signing outside the reviewed paths.** Claim: no approval, scope receipt, evidence entry, or finding is cryptographically signed anywhere outside the paths reviewed. Evidence so far is a negative text search (`createHmac`, `createSign`, `signature`) in `src/server.ts` and `src/arsenal/` only.
   - Locations: `content/case-studies/purple-team.md:128` (What is signed); `docs/case-studies/ledger-purple-team.md:161` (IP-07).
   - Blocks: publication.

### Autonogrammer engineering lead

2. **Free tier on the Omp engine.** Claim: whether the root README's free model tier (no key) still works on the Omp engine. The package README lists a login in the app's profile as a requirement (`packages/flow/README.md:291-295`), so the two sources conflict.
   - Locations: `content/case-studies/autonogrammer.md:37` (FAQ frontmatter, answer 3); `content/case-studies/autonogrammer.md:182` (FAQ body); `docs/case-studies/ledger-autonogrammer.md:156` (F14); `:172` (D3).
   - Blocks: publication and metadata. The FAQPage in `seo/schema-autonogrammer.jsonld` carries the placeholder text verbatim, because the brief requires FAQ text to match frontmatter exactly. When this is resolved, update the frontmatter, the body, and the JSON-LD together.

### Agent-swarm extension maintainer

3. **Swarm signing call site.** The Ed25519 signing call site lives in the external agent-swarm checkout (`SWARM_ROOT`), which the review did not read.
   - Locations: `content/case-studies/autonogrammer.md:111` (What is signed); `docs/case-studies/ledger-autonogrammer.md:94` (I6).
   - Blocks: publication.

### Autonogrammer product owner

4. **Work after milestone v1.4.0.** The roadmap lists no work after phase 7, and `autonogrammer.md` has no Planned section, so no owner-approved item exists.
   - Locations: `docs/case-studies/ledger-autonogrammer.md:133` (C17). The earlier Planned citation in `content/case-studies/autonogrammer.md` is void: that file has no Planned section.
   - Blocks: drafting (the Planned section cannot be completed) and publication.

5. **Product name.** The repository README (`README.md:1,3`), the flow package README (`packages/flow/README.md:1`), and `.planning/PROJECT.md:1` say OpenFlow. The owner has chosen Autonogrammer for this case study. The owner must decide whether the README and package name change. The page mentions OpenFlow once (`autonogrammer.md:61`).
   - Locations: `docs/case-studies/ledger-autonogrammer.md:170` (D1).
   - Blocks: publication (naming consistency).

### Repository maintainers (`autonogrammer-ship`)

6. **Stale root README.** The root README describes the earlier engine, `opencode serve` (`README.md:11,129,191,205`). The code runs one omp process per card, and a search of `packages/flow/src` and `packages/flow/lib` found no `opencode serve`.
   - Locations: `content/case-studies/autonogrammer.md:155` (the page states the README is stale); `docs/case-studies/ledger-autonogrammer.md:171` (D2).
   - Blocks: publication. Either the README is fixed or the page statement is kept on the owner's approval.

7. **Roadmap status inconsistency.** `ROADMAP.md` shows "Plans: TBD" for each phase and "1/0" plan counts, while the phases are marked complete. `STATE.md` reports completion. The page's status claim relies on the completion marks.
   - Locations: `docs/case-studies/ledger-autonogrammer.md:173` (D4); the page's "roadmap marks all seven phases complete" claim at `content/case-studies/autonogrammer.md:137`.
   - Blocks: publication.

8. **Key decisions marked "Pending".** `.planning/PROJECT.md:59-68` lists every key decision as pending while the phases are complete.
   - Locations: `docs/case-studies/ledger-autonogrammer.md:174` (D5).
   - Blocks: none. The page does not cite `PROJECT.md`. This is repository hygiene.

### Site owner (Spectrum Web Co, founder)

9. **Early access and contact route.** The page asks readers to request a technical briefing or early access through the contact page. The route exists (`app/contact/page.tsx`), but the repository has no evidence that early access is offered.
   - Locations: `content/case-studies/purple-team.md:195` (Next step); `docs/case-studies/ledger-purple-team.md:236` (NS-01). The Autonogrammer Next step (`autonogrammer.md:190`) uses the same route.
   - Blocks: publication (call to action).

10. **Overlapping unpublished page.** `content/case-studies/openflow.md` (`published: false`, product "OpenFlow") covers the same product, engine, and sources as the Autonogrammer page. Keeping both creates duplicate content. The owner decides whether to remove, merge, or retitle it. The orchestrator executes the decision.
    - Locations: `docs/case-studies/ledger-autonogrammer.md:178` (D9, listed with owner "orchestrator").
    - Blocks: publication of both pages.

## Other owner notes (not tagged NEEDS CONFIRMATION)

These come from ledger discrepancy rows that are not tagged NEEDS CONFIRMATION. They are listed so they are not lost. Each is a wording or accuracy check before publication.

- **Purple summary versus status (owner: Purple Team maintainers and page owner).** The frontmatter summary (`purple-team.md:4`) says the framework "runs recon, exploit, and report as one mission." The status section (`purple-team.md:153-157`) lists the Exploiter, Infiltrator, Exfiltrator, and Ghost operators as in progress and says the swarm is not yet proven. The SoftwareApplication `description` copies the summary, so the schema inherits this wording. Blocks: metadata and publication. Not changed in this pass.
- **Keyless claim attribution (owner: Purple Team maintainers; ledger D-03).** The README says "no new API keys, no cloud tenant, no second bill" (`README.md:24`). The keyless path relies on the operator's existing agent accounts, and hosted keys and subscription sign-ins also exist. The page attributes the claim to the README (`purple-team.md:70`). Blocks: publication.
- **Audience line (owner: Purple Team maintainers; ledger D-02).** `docs/SCOPE_AND_AUTHORIZATION.md:3` calls the tool built for "evidence-backed defensive reporting," while `README.md:38` calls it an offensive security tool. The page follows the owner's offensive-practitioner framing. Owner to confirm the wording. Blocks: publication.
- **Archetype naming (owner: Purple Team maintainers; ledger D-05).** Docs call the archetypes black, blue, and white (`docs/GETTING_STARTED.md:180`). `src/cli.ts:617-620` lists Red, Blue, White, and Black. The page uses black, blue, and white (`purple-team.md:81`). Blocks: publication.
- **SECURITY.md date (owner: Purple Team maintainers; ledger D-06).** `SECURITY.md:82` records an npm audit verified 2026-07-02, while recent commits are from 2026-10. The page does not use the date. Blocks: none.
- **Ledger B-01 needs correcting (owner: orchestrator).** The Purple ledger says the H1 and the 46-word direct answer sit before the first H2 and are lost to the loader. In the current file, the direct answer (`purple-team.md:48`) sits under `## What is Purple Team, and who is it for?` (`purple-team.md:46`). `splitSections` (`lib/blog.ts:50-60`) places only the H1 before the first H2, and `bodySections` drops that index-0 part. So the direct answer is kept in section 1. Only the H1 is dropped. The owner decision in B-01 is therefore not needed unless the page changes. Blocks: none, once the ledger note is corrected.

## Metadata facts used by the SEO artifacts

- Canonical URLs follow `lib/seo.ts` `pageMetadata` (`https://www.spectrumweb.co/case-studies/<slug>`). The slug is the filename without `.md`.
- Organization `name` (`Spectrum Web Co`) and `url` (`https://www.spectrumweb.co/`) match `lib/schema.ts` (`site.brand`, `abs("/")`). The URL comes from `lib/content.ts` (`site.url`) and can be overridden by `NEXT_PUBLIC_SITE_URL`. Update the Organization file if the production URL changes.
- `og_title` equals `seo_title`, and `og_description` equals `seo_description`, as `pageMetadata` sets them. `twitter_card` is `summary_large_image`.
- Measured with `node -e` on the CSV contents: purple-team `seo_title` 49, `seo_description` 148; autonogrammer `seo_title` 45, `seo_description` 156. Both descriptions are within the 140–160 range.
- Rendered titles: `fullTitle` appends ` — Spectrum Web Co` only when the result is 62 characters or fewer. Both raw titles already exceed that limit, so both render without the suffix.

## Open confirmations: Business Automation Suites and OmpOS case studies

Pages: `content/case-studies/business-automation-suites.md` (`published: false` as previously recorded; the file is not in this tree, OD-11), `content/case-studies/ompos.md` (`published: true` at line 61; the publication decision is OD-11 and is not changed here).
Ledgers: `docs/case-studies/ledger-business-automation-suites.md`, `docs/case-studies/ledger-ompos.md`.
SEO artifacts: `docs/case-studies/seo/`.

### Recruitment Desk maintainers (`swcstudiospace/recruitment-swarm`)

1. **Dial route approval access.** The dial route (`src/recruitment_swarm/api.py:400`) accepts `operator_approved` from the request body. The swarm's dial tool signature also accepts it. Access control is not confirmed for the desk routes (AgentOS JWT coverage is unresolved). Who may send the approval flag and whether AgentOS authorization covers the desk routes is unresolved.
   - Locations: `content/case-studies/business-automation-suites.md:NC-01`; `docs/case-studies/ledger-business-automation-suites.md:NC-01`.
   - Blocks: publication.

2. **Automated scoring and recruiter confirmation.** The code scores call transcripts and computes resume keyword overlap. The code surfaces a recommendation. Whether a recruiter must confirm a recommendation before it is acted on is not shown in the code.
   - Locations: `content/case-studies/business-automation-suites.md:NC-02`; `docs/case-studies/ledger-business-automation-suites.md:NC-02`.
   - Blocks: publication and legal review.

3. **Voice stream Twilio signature check.** The streaming route (`/voice/stream/{call_id}`) is not covered by the Twilio signature validator when an auth token is configured. Signature checks are also skipped when no auth token is set (local preview mode).
   - Locations: `content/case-studies/business-automation-suites.md:NC-03`; `docs/case-studies/ledger-business-automation-suites.md:NC-03`.
   - Blocks: publication and security review.

4. **LinkedIn desktop automation.** The application code does not log into or crawl LinkedIn. A Cua desktop manifest (`company/cua/cua-capabilities.yaml`) lists LinkedIn among browser origins it may navigate, click, and download under an operator's profile. This configuration is under review.
   - Locations: `content/case-studies/business-automation-suites.md:NC-04`; `docs/case-studies/ledger-business-automation-suites.md:NC-04`.
   - Blocks: publication.

4b. **Grok Bot packaging.** The Recruitment Desk is not packaged as Grok Bot Team templates in this repository. The page describes it as a separate service using Grok models through the operator's login. Ledger row R09 has no matching evidence.
   - Locations: `content/case-studies/business-automation-suites.md:NC-05`; `docs/case-studies/ledger-business-automation-suites.md:L-15`.
   - Blocks: drafting and publication.

5. **Compliance disclaimer.** The desk makes outbound calls and records transcriptions. No TCPA, GDPR, or SOC certification is claimed. Legal review is pending.
   - Locations: `content/case-studies/business-automation-suites.md:NC-06`; `docs/case-studies/ledger-business-automation-suites.md:NC-07`.
   - Blocks: publication.

### Programming Desk maintainers (`swcstudiospace/programming-desk`)

7. **Research route access control.** The Programming Desk gateway exposes experimental modules (quantum anchoring, mesh, DePIN, etc.) at `/v1/*` routes that do not check seat credentials. The page marks this as a blocker.
   - Locations: `content/case-studies/business-automation-suites.md:NC-06`; `docs/case-studies/ledger-business-automation-suites.md:NC-06`; `docs/case-studies/evidence/programming-desk.md` section 7.
   - Blocks: publication.

7b. **Live Grok Bot connector.** No live OAuth run against a Grok Bot card has been recorded in this repository. The page states this.
   - Locations: `content/case-studies/business-automation-suites.md:NC-07`; `docs/case-studies/ledger-business-automation-suites.md:NC-08`.
   - Blocks: publication.

7b. **Ownership gate scope.** The ownership check (`ci/gates/check_ownership.py`) validates only files in the diff, not every path in the tree. The page describes this accurately.
   - Locations: `content/case-studies/business-automation-suites.md:NC-07`; `docs/case-studies/ledger-business-automation-suites.md:NC-09`.
   - Blocks: publication.

7b. **QUALITY approver identity.** The receipt gate checks that an approver is recorded and is not the bot. It does not verify the approver holds the QUALITY seat.
   - Locations: `content/case-studies/business-automation-suites.md:NC-07`; `docs/case-studies/ledger-business-automation-suites.md:NC-10`.
   - Blocks: publication.

7b. **Live Grok Bot connector run.** No live OAuth run against a Grok Bot card has been recorded in this repository.
   - Locations: `content/case-studies/business-automation-suites.md:NC-07`; `docs/case-studies/ledger-business-automation-suites.md:NC-08`.
   - Blocks: publication.

7b. **Grok Bot packaging.** The documented install path is seven Grok Bot Team templates plus a bootstrap step. The paste-the-URL install is only in code comments, not in the README.
   - Locations: `content/case-studies/business-automation-suites.md:NC-09`; `docs/case-studies/ledger-business-automation-suites.md:NC-11`.
   - Blocks: publication.

7c. **Research routes.** Experimental modules (quantum anchoring, mesh, DePIN, etc.) are reachable only through `/v1/*` HTTP routes that have no token check. These routes are outside the seat tool path. The page marks this as NC-06.
   - Locations: `content/case-studies/business-automation-suites.md:NC-06`; `docs/case-studies/evidence/programming-desk.md` section 7; `docs/case-studies/ledger-business-automation-suites.md:NC-06`.
   - Blocks: publication.

### OmpOS maintainers (`swcstudiospace/ompos`)

9. **Uncommitted code in the checkout.** The page is pinned to commit `14ca062`, but the working tree (`b550d83`) has uncommitted parser, harness, in-memory adapter, and test project code. This contradicts the "marker-only" finding for those projects.
   - Locations: `docs/case-studies/ledger-ompos.md:D1`; page references commit `14ca062`.
   - Blocks: publication (the page must match the published commit or the checkout must be cleaned).

10. **Railway hosting phase.** ROADMAP.md does not schedule a Railway hosting step. The page placed it in Phase 2 (Core) because that phase builds the API.
    - Locations: `docs/case-studies/ledger-ompos.md:S7-PL9`.
    - Blocks: drafting (Railway phase placement needs owner confirmation).

11. **Planning status conflict.** `ROADMAP.md` shows no completed phases. `STATE.md` frontmatter says phase 1 complete and current phase 2, but its body still says Phase 1 is executing. The page notes the conflict.
    - Locations: `docs/case-studies/ledger-ompos.md:D6` (the page says they disagree and cites both).
    - Blocks: publication (the page must not assert a phase status that is contradicted by the planning files).

11b. **No adapter, no launch.** No code in the pinned commit launches the omp engine. The only `Process.Start` is in a test running `git ls-files`. The adapter interface is absent. The page says the adapter is planned (Core phase).
   - Locations: `docs/case-studies/ledger-ompos.md:D2`; page says "planned" and cites Core.
   - Blocks: publication (if the page claims the adapter exists).

11b. **Deployment config absent.** No Vercel or Railway config, no MAUI project, and the API project is a plain class library, not ASP.NET Core. The README claims the solution includes the MAUI head.
   - Locations: `docs/case-studies/ledger-ompos.md:D3`; the page avoids the claim.
   - Blocks: publication (if the page claims implementation).

11c. **Test count discrepancy.** The architecture suite has 9 `[Fact]` attributes, not 8 as the verification report states. The "35/35" figure cannot be reproduced statically. The page avoids the figure.
   - Locations: `docs/case-studies/ledger-ompos.md:D4`; the page avoids the figure.
   - Blocks: none (avoided).

11d. **Railway phase placement.** The page places Railway hosting in Core. ROADMAP.md has no such phase.
   - Locations: `docs/case-studies/ledger-ompos.md:S7-PL9`.
   - Blocks: drafting (owner must confirm phase placement).

11e. **Open questions register.** `docs/open-questions.md` lists 26 owned rows (14 research gaps, 4 extras, 8 ultrathink ambiguities). The page counts them.
   - Locations: `docs/case-studies/ledger-ompos.md:O17`.
   - Blocks: drafting (owner must review for completeness).

11f. **Harness and workflow projects.** The harness and workflows projects are markers or scaffolding. The page marks them as planned or scaffold.
   - Locations: `docs/case-studies/ledger-ompos.md:H18`.
   - Blocks: publication (if the page claims implementation).

11g. **Vendor sandbox providers are stubs.** OpenShell, agentOS, Railway Swarm, and attested enclave are interface-conforming stubs with open questions.
   - Locations: `docs/case-studies/ledger-ompos.md:O14`.
   - Blocks: publication (if the page claims implementation).

### Legal / Security review (Spectrum Web Co)

13. **Legal review for automated scoring.** The Recruitment Desk scores call transcripts and computes resume keyword overlap. Automated candidate scoring may carry legal obligations in some jurisdictions. Legal review is pending.
   - Locations: `content/case-studies/business-automation-suites.md:NC-02`; `docs/case-studies/ledger-business-automation-suites.md:NC-02`.
   - Blocks: publication.

14. **Security review for experimental gateway routes.** The Programming Desk `/v1/*` experimental routes have no token check, anchor exporters return fixed "confirmed" strings, and three modules contain default secret literals. Security review is required before publication.
   - Locations: `docs/case-studies/evidence/programming-desk.md` section 7; `docs/case-studies/ledger-business-automation-suites.md:NC-06`.
   - Blocks: publication.

15. **Compliance review for call recording.** The Recruitment Desk records calls and transcriptions. Legal review for TCPA/GDPR/SOC is pending.
   - Locations: `content/case-studies/business-automation-suites.md:NC-06`; `docs/case-studies/ledger-business-automation-suites.md:NC-07`.
   - Blocks: publication.

16. **OpenFlow page disposition.** `content/case-studies/openflow.md` has `published: true` and overlaps the Autonogrammer page. The owner must decide whether to remove, unpublish, or retitle it.
   - Locations: `content/case-studies/openflow.md:24`; `docs/case-studies/ledger-autonogrammer.md:D9`.
   - Blocks: publication of both pages.

17. **Trading desk key exposure.** The trading desk record (`desk.md`) records a main-wallet private key exposure. The key must be rotated and the exposure treated as compromised. This is outside the case studies but requires owner action.
   - Locations: `/root/src/repos/trading-desk/desk.md:11`.
   - Blocks: security hygiene (outside case studies, but raised for owner).

18. **Untracked gate.key.** `autonomy/gate.key` in the trading-desk repo is not tracked and not gitignored. Should be ignored or removed.
   - Locations: `/root/src/repos/trading-desk/autonomy/gate.key`.
   - Blocks: security hygiene.

19. **Omega Labs attribution.** The brief requests Omega Labs attribution, but the site organization is Spectrum Web Co. Neither page mentions Omega Labs. Owner must decide publisher attribution.
   - Locations: `content/case-studies/business-automation-suites.md`; `content/case-studies/ompos.md`; `docs/case-studies/seo/schema-organization.jsonld` has `Spectrum Web Co`.
   - Blocks: publication.

19b. **Requester naming.** The brief names a private individual as the requester. Neither page names them, consistent with policy. Owner to confirm this remains correct.
   - Locations: `content/case-studies/business-automation-suites.md`; `content/case-studies/ompos.md`.
   - Blocks: publication (if the owner wants the name included).

20. **OmpOS checkout drift.** The page is pinned to commit `14ca062`, but the working tree is at `b550d83` with uncommitted parser, harness abstractions, in-memory adapter, and four test projects. The page does not use the uncommitted code and records the discrepancy.
   - Locations: `docs/case-studies/ledger-ompos.md:D1`.
   - Blocks: publication (owner must choose the publication source commit).

21. **OpenFlow page overlap.** `content/case-studies/openflow.md` has `published: true` and overlaps the Autonogrammer page. Owner decision on removal or unpublishing.
   - Locations: `content/case-studies/openflow.md:24`; `docs/case-studies/ledger-autonogrammer.md:D9`.
   - Blocks: publication of both pages.
