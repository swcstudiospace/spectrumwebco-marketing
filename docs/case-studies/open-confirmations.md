# Open confirmations: Purple Team and Autonogrammer case studies

Pages: `content/case-studies/purple-team.md`, `content/case-studies/autonogrammer.md` (both `published: false`).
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

4. **Work after milestone v1.4.0.** The roadmap lists no work after phase 7, so the Planned list has no owner-approved item.
   - Locations: `content/case-studies/autonogrammer.md:160` (Planned); `docs/case-studies/ledger-autonogrammer.md:133` (C17).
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
