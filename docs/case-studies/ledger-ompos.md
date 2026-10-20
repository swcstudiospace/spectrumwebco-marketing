# Claims ledger: OmpOS case study

Page: `content/case-studies/ompos.md` (published: false)
Evidence file: `docs/case-studies/evidence/ompos.md` (commit `14ca062`, read-only review, 2026-10-20). Evidence rows are cited as `O01`–`O20`, `X1`–`X11`, `E1`–`E5`, and `G1`–`G18`.
Code and doc paths are relative to the `ompos` repository (local checkout at `/root/src/repos/ompos`) unless prefixed `site:`, which means the marketing repo at `/root/src/repos/spectrumwebco-marketing`.

Tags:
- VERIFIED: read directly in code, config, or doc at the reviewed commit. Negative findings ("X does not exist") are VERIFIED only where the evidence file records a search.
- README-STATED: stated in the README or a design doc. It describes intent, not built behaviour.
- STATIC-COUNT: a grep or attribute count. Nothing was executed.
- PLANNED: design or roadmap item with no implementation. Each carries the roadmap phase.
- PROJECTED: forward-looking outcome, framing, or design rationale. The basis is cited.
- ILLUSTRATIVE: invented scenario, labelled as such on the page.
- EXCLUDED: claim that was considered and kept off the page, with the reason.

Status: `ok`, or `CHECK` with the item the orchestrator must decide before publication.

Commit state: the page is pinned to commit `14ca062`. The checkout HEAD is `b550d83`. Between those two commits, `git diff --name-only 14ca062 HEAD` lists only `.planning/` files, so the code state is the same at both. The working tree is not the same. See discrepancy D1.

## Frontmatter

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| FM-01 | frontmatter summary | OmpOS is a chat-style workspace built around the omp engine. | README.md:3 ("chat-style agent workspace whose engine is **omp**") | README-STATED | ok |
| FM-02 | frontmatter summary | The foundation is in place: contracts, architecture and contract tests, CI and container configuration, and a Blazor WebAssembly template. | O06, O08, O09, O12, O10, O15a; .planning/phases/01-foundation/01-VERIFICATION.md:4-5 | VERIFIED | ok |
| FM-03 | frontmatter summary | The runtime that launches omp sessions is planned. | O02, O03, O16; .planning/ROADMAP.md:46 | PLANNED (Phase 2, Core) | ok |
| FM-04 | frontmatter problem | Teams want CLI-native programming on any surface. | Requester's problem statement (brief). Repository search: the phrase "command-line-native" does not appear (O16). README.md:5 uses "any surface". | PROJECTED | CHECK (D4): problem framing only, not a product claim |
| FM-05 | frontmatter problem | The omp engine runs on the command line. | docs/open-questions.md:25 (OQ-19: `omp acp` and `omp --mode rpc`); O03 (no launch code) | PLANNED (Phase 2, Core) | ok |
| FM-06 | frontmatter problem | People want to start the same work from a browser, a desktop, or a phone, and keep a record of each session. | README.md:3 (web, desktop and mobile surfaces named); framing of the problem | PROJECTED | ok |
| FM-07 | frontmatter seoTitle | "OmpOS: a chat workspace built around the omp engine" names the product and its engine. | README.md:3 | README-STATED | ok (D5: brief's example seoTitle replaced) |
| FM-08 | frontmatter seoDescription | The contracts, tests, and CI exist. | O06, O08, O09, O12 | VERIFIED | ok |
| FM-09 | frontmatter seoDescription | The runtime that launches omp sessions is planned. | O02, O03 | PLANNED (Phase 2, Core) | ok |
| FM-10 | frontmatter sources | Every path in the frontmatter sources list exists in the checkout. | Existence check run at review: README.md, .planning/ROADMAP.md, .planning/STATE.md, .planning/phases/01-foundation/01-VERIFICATION.md, src/OmpOS.Contracts, tests/OmpOS.ArchitectureTests, .github/workflows/ci.yml, global.json, deploy/compose.yaml, docs/open-questions.md, docs/decisions/ADR-0002-surface-technology.md, bootstrap.sh | VERIFIED | ok (D25: two entries beyond the brief's ten) |
| FM-11 | frontmatter faq | The four FAQ items in frontmatter and body are identical, and each answer is 30 to 60 words. | Word count run on the page: 45, 42, 42, 41 words; text compared with body | VERIFIED | ok |

## Direct answer (H2 1)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S1-01 | H2 1 direct answer | OmpOS is a chat-style agent workspace whose engine is omp. | README.md:3 | README-STATED | ok |
| S1-02 | H2 1 direct answer | It is for developers who want one workspace for omp that works from a browser, a desktop, or a phone. | README.md:3 (intended surfaces); audience framing from the README's surface list | README-STATED | ok |
| S1-03 | H2 1 direct answer | The foundation is in place. | O06, O08, O09, O12 | VERIFIED | ok |
| S1-04 | H2 1 direct answer | The runtime that launches omp sessions is planned. | O02, O03; .planning/ROADMAP.md:46 | PLANNED (Phase 2, Core) | ok |
| S1-05 | H2 1 para 1 | The README describes a desktop harness that speaks ACP, a protocol that uses JSON-RPC 2.0 over standard input and output through `omp acp`. | README.md:3 ("Desktop ACP Harness built in C#"); docs/decisions/ADR-0002-surface-technology.md:17 ("`omp acp`, JSON-RPC 2.0 over stdio") | README-STATED | ok |
| S1-06 | H2 1 para 1 | The README also describes a Blazor WebAssembly web app, .NET MAUI shells for macOS, Windows, iOS, and Android, and one ASP.NET Core backend. | README.md:3 | README-STATED | ok (D7: backend is not ASP.NET Core in code, O15c) |
| S1-07 | H2 1 para 1 | MAUI is Microsoft's .NET Multi-platform App UI framework. | README.md:3 names MAUI. Expansion is general terminology, not a repository claim. | README-STATED | ok |
| S1-08 | H2 1 para 1 | This page separates what the repository contains from what the README describes. | Page method; status section H2 7 | PROJECTED | ok |

## What problem does it solve? (H2 2)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S2-01 | H2 2 at a glance | The problem is CLI-native programming on any surface. | Requester's problem statement; see FM-04 | PROJECTED | CHECK (D4) |
| S2-02 | H2 2 at a glance | The omp engine runs on the command line, and people want to start the same work from any screen. | docs/open-questions.md:25; O03; second clause is framing (see FM-06) | PLANNED (Phase 2, Core) | ok |
| S2-03 | H2 2 at a glance | The README says a prompt typed on any surface becomes an omp session. | README.md:5 | README-STATED | ok |
| S2-04 | H2 2 at a glance | This path is planned, not built. | O02 (parser, session service and API are marker-only) | PLANNED (Phase 2, Core) | ok |
| S2-05 | H2 2 at a glance | The design reaches omp through `omp acp` and `omp --mode rpc`, over standard input and output. | docs/open-questions.md:25 (OQ-19); docs/decisions/ADR-0002-surface-technology.md:17 | PLANNED (Phase 2, Core) | ok |
| S2-06 | H2 2 at a glance | No code launches either process. | O03 (`Process.Start` absent from `src/`, `services/`, `apps/`; the one hit is `tests/OmpOS.ArchitectureTests/RepoHygieneTests.cs:54`, which runs `git`) | VERIFIED | ok (negative search) |
| S2-07 | H2 2 at a glance | A planned event log numbers each event, so a client can resume a stream. | O04; .planning/STATE.md:75; .planning/ROADMAP.md:53-54 | PLANNED (Phase 2, Core) | ok |
| S2-08 | H2 2 at a glance | The event contract exists; the log does not. | src/OmpOS.Contracts/Streaming/StreamEvent.cs:3-10 (contract); O04 (`src/OmpOS.Sessions/` marker-only) | VERIFIED | ok |
| S2-09 | H2 2 at a glance | The repository has contracts, architecture and contract tests, CI and container configuration, and a Blazor WebAssembly template. | O08; O09; O12; deploy/compose.yaml; O15a | VERIFIED | ok |
| S2-10 | H2 2 para 1 | A command-line engine works well in a terminal. | General framing, from the brief | PROJECTED | ok |
| S2-11 | H2 2 para 1 | Starting the same work from a browser or a phone needs a server, a stream of events, and a record of what the engine did. | Design rationale: docs/decisions/ADR-0002-surface-technology.md:16-17 (SSE, event model) | PROJECTED | ok |
| S2-12 | H2 2 para 1 | OmpOS is meant to supply those parts. | .planning/ROADMAP.md:46; README.md:5 | PROJECTED | ok |
| S2-13 | H2 2 para 1 | The repository holds shared shapes for them. | O08 (contract files) | VERIFIED | ok |
| S2-14 | H2 2 para 1 | It does not yet hold the code that runs them. | O02, O03, O04, O18 (negative findings) | VERIFIED | ok |
| S2-15 | H2 2 para 2 | The README says streamed output renders as Generative UI, meaning structured, interactive blocks rather than plain text. | README.md:3 | README-STATED | ok |
| S2-16 | H2 2 para 2 | The block contracts exist in `src/OmpOS.Contracts`. | O01 (nine block kinds under `src/OmpOS.Contracts/Ui/`), O08 | VERIFIED | ok |
| S2-17 | H2 2 para 2 | The UI project, `src/OmpOS.UI`, holds a placeholder marker class and an imports file. | O01, O18 (`src/OmpOS.UI/AssemblyMarker.cs`, `_Imports.razor`) | STATIC-COUNT | ok |

## Why do existing approaches fall short? (H2 3)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S3-01 | H2 3 | This page does not compare OmpOS with other products. | Page scope. Comparative positioning is excluded (E1). | EXCLUDED (E1) | ok |
| S3-02 | H2 3 bullet 1 | The decision record rejects community ACP packages for .NET. | docs/decisions/ADR-0002-surface-technology.md:17 ("Rejected: community ACP .NET packages") | VERIFIED | ok |
| S3-03 | H2 3 bullet 1 | The team wanted owned components, and none of the packages covers omp's RPC mode. | docs/decisions/ADR-0002-surface-technology.md:17 ("user asked for owned components; none covers omp RPC") | VERIFIED | ok |
| S3-04 | H2 3 bullet 2 | The record rejects wrapping omp as a generic chat client. | docs/decisions/ADR-0002-surface-technology.md:17 ("wrapping omp as `IChatClient`") | VERIFIED | ok |
| S3-05 | H2 3 bullet 2 | That approach hides the sequence-numbered event model that resume depends on. | docs/decisions/ADR-0002-surface-technology.md:16-17 | VERIFIED | ok |
| S3-06 | H2 3 bullet 3 | The record rejects rendering agent output as raw HTML, because the output is untrusted. | docs/decisions/ADR-0002-surface-technology.md:19 | VERIFIED | ok |
| S3-07 | H2 3 bullet 3 | The planned Markdown renderer, Markdig, runs with HTML disabled. | docs/decisions/ADR-0002-surface-technology.md:19; no renderer code; Markdig pinned in `Directory.Packages.props:19` but referenced by no project (X1) | PLANNED (Phase 4, Surfaces) | ok |
| S3-08 | H2 3 para 2 | Each rejected option is recorded with its reason. | docs/decisions/ADR-0002-surface-technology.md:14-20 | VERIFIED | ok |
| S3-09 | H2 3 para 2 | None of those choices has been tested by running code, because the runtime does not exist yet. | O02, O03, O18 (no harness, session or API tests exist) | VERIFIED | ok (negative) |

## The approach (H2 4)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S4-01 | H2 4 | OmpOS starts with contracts. | .planning/ROADMAP.md:7 (single-source-of-truth contracts in Phase 1); O08 | VERIFIED | ok |
| S4-02 | H2 4 | `src/OmpOS.Contracts` holds the shapes that the other layers share: sessions, intents, stream events, UI blocks, sandbox descriptors, and workflow runs. | O08 (folder list: Sessions, Intents, Streaming, Ui, Sandboxes, Workflows) | VERIFIED | ok |
| S4-03 | H2 4 | It has 37 C# source files. | O08 (`src/OmpOS.Contracts/`, 37 `.cs` files) | STATIC-COUNT | ok |
| S4-04 | H2 4 | It declares contract version 1.0.0. | src/OmpOS.Contracts/ContractVersion.cs:9 | VERIFIED | ok |
| S4-05 | H2 4 | Both figures are static counts. | Method of O08 and O20 | STATIC-COUNT | ok |
| S4-06 | H2 4 | Architecture tests check the rules between projects. | O09 (`tests/OmpOS.ArchitectureTests/`; tests not executed) | VERIFIED | ok (not executed) |
| S4-07 | H2 4 | A layer map places the contracts at the base, and the web app and API hosts at the top. | tests/OmpOS.ArchitectureTests/LayerMap.cs:15-30 (L0 Contracts; L3 Api; L4 Web) | VERIFIED | ok |
| S4-08 | H2 4 | Nine architecture test attributes, a static count, cover those rules. | O09, O20 (`[Fact]` count 9) | STATIC-COUNT | ok |
| S4-09 | H2 4 | The engine integration is planned as two owned clients: one for omp's ACP mode and one for its RPC mode. | docs/decisions/ADR-0002-surface-technology.md:17; docs/open-questions.md:25 | PLANNED (Phase 2, Core) | ok |
| S4-10 | H2 4 | Neither client exists yet. | O03 (`src/OmpOS.Harness.Acp/`, `src/OmpOS.Harness.Rpc/` marker-only) | VERIFIED | ok (negative) |
| S4-11 | H2 4 | Every planned behaviour on this page is marked Planned. | Page labels, checked against H2 2, H2 5, H2 6 and H2 7 | VERIFIED | ok |
| S4-12 | H2 4 | Every intended outcome is marked Projected. | Page labels, H2 8 | VERIFIED | ok |

## How does it work? (H2 5)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S5-01 | H2 5 | The planned flow has five stages. | Page structure; ROADMAP Phase 2 criteria (.planning/ROADMAP.md:46-54) | PLANNED (Phase 2, Core) | ok |
| S5-02 | H2 5 | Only the contract shapes for those stages exist today. | O02, O04, O18 | VERIFIED | ok |
| S5-03 | H2 5 step 1 | The planned prompt parser in `src/OmpOS.Parser` turns each prompt string into exactly one intent envelope and keeps the raw text. | .planning/ROADMAP.md:46; docs/open-questions.md:31 (OQ-25); X9 | PLANNED (Phase 2, Core) | ok |
| S5-04 | H2 5 step 2 | The planned session service in `src/OmpOS.Sessions` sends that envelope to a harness. | O02, O18 (`src/OmpOS.Sessions/` marker-only); .planning/ROADMAP.md:46 | PLANNED (Phase 2, Core) | ok |
| S5-05 | H2 5 step 2 | The planned ACP and RPC harnesses live in `src/OmpOS.Harness.Acp` and `src/OmpOS.Harness.Rpc`. | O03, O18 | PLANNED (Phase 2, Core) | ok |
| S5-06 | H2 5 step 3 | Each event from omp gets the next sequence number and is appended to the session log. | O04; .planning/STATE.md:75 | PLANNED (Phase 2, Core) | ok |
| S5-07 | H2 5 step 3 | The event shape is in `src/OmpOS.Contracts/Streaming/StreamEvent.cs`. | src/OmpOS.Contracts/Streaming/StreamEvent.cs:3-10 | VERIFIED | ok |
| S5-08 | H2 5 step 4 | The planned API in `services/OmpOS.Api` sends events to clients as server-sent events (SSE), a one-way stream over HTTP. | docs/decisions/ADR-0002-surface-technology.md:16 (SSE chosen); X2; `services/OmpOS.Api` marker-only (O15c). "One-way over HTTP" is standard SSE terminology. | PLANNED (Phase 2, Core) | ok |
| S5-09 | H2 5 step 4 | The sequence number is the event ID, so a client can ask for events after the last one it saw. | docs/decisions/ADR-0002-surface-technology.md:16 (`id:` = sequence number; `Last-Event-ID` and `?since=`); .planning/ROADMAP.md:53-54 | PLANNED (Phase 2, Core) | ok |
| S5-10 | H2 5 step 5 | The planned shared UI in `src/OmpOS.UI` maps each UI block to a view. | docs/decisions/ADR-0002-surface-technology.md:19; .planning/ROADMAP.md:75; O01 | PLANNED (Phase 4, Surfaces) | ok |
| S5-11 | H2 5 step 5 | Blocks the UI does not recognize fall back to a generic view. | docs/decisions/ADR-0002-surface-technology.md:19 ("unknown components render through the fallback") | PLANNED (Phase 4, Surfaces) | ok |
| S5-12 | H2 5 H3 | "Example workflow (illustrative scenario)" is the H3 title. | Page structure | ILLUSTRATIVE | ok |
| S5E-01 | H2 5 example | This scenario is invented to show how the planned modules would connect. | Page label | ILLUSTRATIVE | ok |
| S5E-02 | H2 5 example | It describes no real session, and nothing in the repository runs it. | O03, O18 (no launch or session code) | VERIFIED | ok (negative) |
| S5E-03 | H2 5 example | A developer opens the browser surface and types a prompt asking for one change in a source file. | Invented | ILLUSTRATIVE | ok |
| S5E-04 | H2 5 example | In the planned design, the parser in `src/OmpOS.Parser` wraps that text in an intent envelope and keeps the raw text unchanged. | S5-03 basis (.planning/ROADMAP.md:46; docs/open-questions.md:31) | ILLUSTRATIVE (basis PLANNED) | ok |
| S5E-05 | H2 5 example | The session service in `src/OmpOS.Sessions` opens a session and hands the envelope to the ACP harness in `src/OmpOS.Harness.Acp`. | S5-04, S5-05 basis | ILLUSTRATIVE (basis PLANNED) | ok |
| S5E-06 | H2 5 example | That harness would start `omp acp` over standard input and output. | docs/open-questions.md:25 (OQ-19) | ILLUSTRATIVE (basis PLANNED) | ok |
| S5E-07 | H2 5 example | No launch code exists, so this step is planned only. | O03 | VERIFIED | ok (negative) |
| S5E-08 | H2 5 example | Each event from omp is appended to the session log with the next sequence number, as `src/OmpOS.Contracts/Streaming/StreamEvent.cs` defines. | S5-06, S5-07 basis | ILLUSTRATIVE (basis PLANNED) | ok |
| S5E-09 | H2 5 example | When omp asks to run a tool, the planned approval hook denies the request by default. | .planning/ROADMAP.md:52-53; .planning/STATE.md:75; O05 | ILLUSTRATIVE (basis PLANNED) | ok |
| S5E-10 | H2 5 example | Halfway through the run, the developer's connection drops. | Invented | ILLUSTRATIVE | ok |
| S5E-11 | H2 5 example | On reconnect, the browser asks the API for events after the last sequence number it received, and the planned stream sends the rest. | S5-09 basis (ADR-0002:16) | ILLUSTRATIVE (basis PLANNED) | ok |
| S5E-12 | H2 5 example | The change then appears as a block in the view. | .planning/ROADMAP.md:75; S5-10 basis | ILLUSTRATIVE (basis PLANNED) | ok |

## What is the integration and security posture? (H2 6)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S6-01 | H2 6 | This section states what is signed, which operations use keys the operator holds, and what runs off-chain. | Evidence file, Trust boundary section | VERIFIED | ok |
| S6-02 | H2 6 Off-chain | OmpOS operations are off-chain. | Evidence file, Trust boundary ("Off-chain statement") | STATIC-COUNT | ok |
| S6-03 | H2 6 Off-chain | The product code has no wallet, chain, Web3, or blockchain code or dependency, and no signing or signature-verification code. | Evidence file, Trust boundary: 0 hits in `src/`, `services/`, `apps/` (non-vendored), `tests/`, `deploy/`, `docs/`, `.github/`, `bootstrap.sh`, `global.json`, props files | STATIC-COUNT | ok |
| S6-04 | H2 6 Off-chain | Vendored front-end library files contain matching words, but they are not product code. | Evidence file, Trust boundary: 27 hits in `apps/OmpOS.Web/wwwroot/lib/bootstrap/dist/` (minified Bootstrap JS and source maps) | STATIC-COUNT | ok (D22) |
| S6-05 | H2 6 Signed operations | None. | Evidence file, Trust boundary: `sign(` has 0 hits in product code | STATIC-COUNT | ok |
| S6-06 | H2 6 Signed operations | No operation in the foundation projects is signed by a user. | Evidence file, Trust boundary ("Operations that are user-signed: none") | STATIC-COUNT | ok |
| S6-07 | H2 6 Operator-held credentials | The CI workflow refers to operator-held secrets. | .github/workflows/ci.yml:65-67 (names not published; Evidence "Do not publish") | VERIFIED | ok |
| S6-08 | H2 6 Operator-held credentials | The repository holds no secret values. | Evidence file, Trust boundary; `.env.example:3-4` declares one non-secret variable | VERIFIED | ok |
| S6-09 | H2 6 Local stack | The Temporal development container publishes its two ports on the loopback address only. | deploy/compose.yaml:9-11 (host ports `127.0.0.1:7233` and `127.0.0.1:8233`; the container's own command binds `0.0.0.0` inside the container, which is not published); X4 | VERIFIED | ok |
| S6-10 | H2 6 Local stack | Its start command runs the dev server without authentication configuration. | deploy/compose.yaml:8 (`server start-dev`, no auth flags); Evidence file, Trust boundary | VERIFIED | ok |
| S6-11 | H2 6 Local stack | It starts only when the operator uses the `workflows` profile. | deploy/compose.yaml:20 (`profiles: ["workflows"]`); O13 | VERIFIED | ok |
| S6-12 | H2 6 Login | No login, session, or authentication code exists. | Evidence file, Trust boundary ("No login, session, or auth code exists. `IUserContext` is not defined.") | STATIC-COUNT | ok |
| S6-13 | H2 6 Login | The open-questions register records a planned single development user for the auth boundary (OQ-26). | docs/open-questions.md:32 | PLANNED (Phase 2, Core) | ok |
| S6-14 | H2 6 Approvals | The planned approval hook denies by default. | .planning/STATE.md:75; .planning/ROADMAP.md:52-53 | PLANNED (Phase 2, Core) | ok |
| S6-15 | H2 6 Approvals | The planned rule is that the hook may only deny earlier, never grant more. | .planning/STATE.md:75 | PLANNED (Phase 2, Core) | ok |
| S6-16 | H2 6 Approvals | No hook code exists. | O05 | VERIFIED | ok (negative) |
| S6-17 | H2 6 Installer | The bootstrap script downloads the .NET installer over HTTPS without a pinned digest. | bootstrap.sh:16-21; X10 | VERIFIED | ok |
| S6-18 | H2 6 Installer | The open-questions register tracks this as an open item (OQ-27). | docs/open-questions.md:33; O17 (OQ-27 listed as open) | VERIFIED | ok |
| S6-19 | H2 6 Container runtime | Podman is the only supported container runtime. | README.md:11; O10 | README-STATED | ok |
| S6-20 | H2 6 Container runtime | A repository test checks that Docker tooling is absent from the bootstrap, CI, and compose files. | tests/OmpOS.ArchitectureTests/RepoHygieneTests.cs:22-48 (test exists; not executed); O10 | VERIFIED | ok (not executed) |
| S6-21 | H2 6 Hosting | The repository tracks no Vercel or Railway configuration. | O15d (filename search: 0 hits) | STATIC-COUNT | ok |
| S6-22 | H2 6 Hosting | The README names both as hosting targets. | README.md:3 | README-STATED | ok |

## What is the current status? (H2 7)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S7-01 | H2 7 intro | Status is taken from commit `14ca062` on the `feat/ompos-scaffold` branch. | Evidence file header | VERIFIED | CHECK (D1, D2): checkout HEAD is `b550d83`; working tree has uncommitted runtime code |
| S7-02 | H2 7 intro | Later commits on that branch change planning documents only. | `git diff --name-only 14ca062 HEAD` (run at review): `.planning/STATE.md`, `.planning/phases/03-platform/03-RESEARCH.md`, `.planning/phases/04-surfaces/04-CONTEXT.md`, `.planning/phases/04-surfaces/04-RESEARCH.md`, `.planning/phases/05-verify/05-CONTEXT.md` | VERIFIED | ok |
| S7-03 | H2 7 status | Foundation automated checks are in place and human review is pending. | .planning/phases/01-foundation/01-VERIFICATION.md:4-5 (`human_needed`, 18/18); O06 | VERIFIED | ok |
| S7-04 | H2 7 status | The verification report lists three items for human review, and none has been observed yet: a green remote CI run, the macOS job for the native shell, and a compose config check with the real podman-compose binary. | .planning/phases/01-foundation/01-VERIFICATION.md:46-55 (O06); E3, E4; .planning/STATE.md:101-102 | VERIFIED | ok |
| S7-05 | H2 7 status | No code launches the omp engine. | O03, O16 (negative search over `src/`, `services/`, `apps/`) | VERIFIED | ok (negative) |
| S7-06 | H2 7 status | The planning files disagree on phase status. | .planning/ROADMAP.md:17-21, 38-40, 108 vs .planning/STATE.md:8, 15, 27, 31; G1 | VERIFIED | ok |
| S7-07 | H2 7 status | `.planning/ROADMAP.md` marks no phase complete and shows Phase 1 in progress, with three of three plans checked. | .planning/ROADMAP.md:17-21 (phase boxes unchecked), 38-40 (three plan boxes checked), 108 (progress row reads 3/3 and In Progress) | VERIFIED | ok |
| S7-08 | H2 7 status | `.planning/STATE.md` records one completed phase. | .planning/STATE.md:15 (`completed_phases: 1`); STATE:8 also says "Phase 1 closed" (not used on page, E5) | VERIFIED | ok |
| S7-09 | H2 7 status | The Phase 1 verification report has the status human_needed. | .planning/phases/01-foundation/01-VERIFICATION.md:4 | VERIFIED | ok |
| S7-I1 | H2 7 Implemented | Contract layer: 37 C# source files and contract version 1.0.0, in `src/OmpOS.Contracts`. | O08; src/OmpOS.Contracts/ContractVersion.cs:9 | STATIC-COUNT | ok |
| S7-I2 | H2 7 Implemented | Architecture tests for layer rules and the project graph, in `tests/OmpOS.ArchitectureTests`. | O09 (files `ArchUnitLayerTests.cs`, `ProjectGraphTests.cs`, `RepoHygieneTests.cs`); not executed | VERIFIED | ok |
| S7-I3 | H2 7 Implemented | Contract tests for versioning, serialization, streaming, and UI blocks, in `tests/OmpOS.Contracts.Tests`. | O20 (`ContractVersionTests.cs`, `Serialization/ReflectionDisabledTests.cs`, `Streaming/StreamEventJsonTests.cs`, `Streaming/StreamEventSeqComparerTests.cs`, `Ui/UiBlockJsonTests.cs`); not executed | STATIC-COUNT | ok |
| S7-I4 | H2 7 Implemented | CI workflow with build, test, format, vulnerable-package, secret-scan, and compose steps in one job, in `.github/workflows/ci.yml`. | O12; .github/workflows/ci.yml:24 (job `build-test`), :37-72 (steps) | VERIFIED | ok (D10) |
| S7-I5 | H2 7 Implemented | No remote run has been observed. | E3; .planning/STATE.md:101-102 ("no remote configured yet") | VERIFIED | ok |
| S7-I6 | H2 7 Implemented | Pinned .NET SDK 10.0.402, in `global.json`. | global.json:2 (O11) | VERIFIED | ok |
| S7-I7 | H2 7 Implemented | Local Temporal development container behind the `workflows` profile, in `deploy/compose.yaml`. | O13; deploy/compose.yaml:5-20 | VERIFIED | ok |
| S7-I8 | H2 7 Implemented | Its config has not been checked with the real podman-compose binary. | .planning/phases/01-foundation/01-VERIFICATION.md:53-55 (O06 item 3) | VERIFIED | ok |
| S7-I9 | H2 7 Implemented | Open-questions register with 27 rows, 17 of them open, in `docs/open-questions.md`. | O17 (`docs/open-questions.md:5-33`) | STATIC-COUNT | ok |
| S7-P1 | H2 7 In progress | Prompt parser, in `src/OmpOS.Parser`. Scaffold only, with a placeholder marker class. | O18 (`src/OmpOS.Parser/AssemblyMarker.cs`, lines 7-9) | STATIC-COUNT | ok |
| S7-P1b | H2 7 In progress | Phase 2, Core, for the parser. | .planning/ROADMAP.md:18 | VERIFIED | ok |
| S7-P2 | H2 7 In progress | Harness abstractions and clients, in `src/OmpOS.Harness.Abstractions`, `src/OmpOS.Harness.Acp`, `src/OmpOS.Harness.Rpc`, and `src/OmpOS.Harness.InMemory`. Scaffold only. | O18; O03 | STATIC-COUNT | ok (D1: working tree differs) |
| S7-P2b | H2 7 In progress | Phase 2, Core, for the harness. | .planning/ROADMAP.md:18 | VERIFIED | ok |
| S7-P3 | H2 7 In progress | Session service, in `src/OmpOS.Sessions`. Scaffold only. | O18 | STATIC-COUNT | ok |
| S7-P3b | H2 7 In progress | Phase 2, Core, for sessions. | .planning/ROADMAP.md:18 | VERIFIED | ok |
| S7-P4 | H2 7 In progress | API host, in `services/OmpOS.Api`. A class library with no endpoints. | O15c (plain `Microsoft.NET.Sdk`; marker only) | STATIC-COUNT | ok |
| S7-P4b | H2 7 In progress | Phase 2, Core, for the API. | .planning/ROADMAP.md:18, 54 | VERIFIED | ok |
| S7-P5 | H2 7 In progress | Shared chat UI, in `src/OmpOS.UI`. Scaffold only. | O01, O18 | STATIC-COUNT | ok |
| S7-P5b | H2 7 In progress | Phase 4, Surfaces, for the UI. | .planning/ROADMAP.md:20 | VERIFIED | ok |
| S7-P6 | H2 7 In progress | Generative UI renderer, in `src/OmpOS.GenUi`. Scaffold only. | O18 | STATIC-COUNT | ok |
| S7-P6b | H2 7 In progress | Phase 4, Surfaces, for the renderer. | .planning/ROADMAP.md:20 | VERIFIED | ok |
| S7-P7 | H2 7 In progress | Web head, in `apps/OmpOS.Web`. A Blazor WebAssembly template with a router shell and no product UI. | O15a (`OmpOS.Web.csproj:1, 9, 14-15`; `Program.cs:5-11`; `App.razor:1-9`) | VERIFIED | ok (D8: README:26 says added in Phase 4) |
| S7-P7b | H2 7 In progress | Phase 4, Surfaces, for the web head. | .planning/ROADMAP.md:20 | VERIFIED | ok |
| S7-P8 | H2 7 In progress | Sandbox, in `src/OmpOS.Sandbox` and `src/OmpOS.Sandbox.Abstractions`. Scaffold only. | O14, O18 | STATIC-COUNT | ok |
| S7-P8b | H2 7 In progress | Phase 3, Platform, for the sandbox. | .planning/ROADMAP.md:19, 61 | VERIFIED | ok |
| S7-P9 | H2 7 In progress | Workflows, in `src/OmpOS.Workflows` and `services/OmpOS.Workflows.Worker`. Scaffold only. | O18; O15c | STATIC-COUNT | ok |
| S7-P9b | H2 7 In progress | Phase 3, Platform, for workflows. | .planning/ROADMAP.md:19, 68 | VERIFIED | ok |
| S7-PL1 | H2 7 Planned | Adapters that launch `omp acp` and `omp --mode rpc` over standard input and output, plus the approval hook. | O03; docs/open-questions.md:25; .planning/ROADMAP.md:52 | PLANNED (Phase 2, Core) | ok |
| S7-PL2 | H2 7 Planned | An append-only, sequence-numbered session log for resume. The event contract exists; the log does not. | O04; src/OmpOS.Contracts/Streaming/StreamEvent.cs:3-10; .planning/STATE.md:75 | PLANNED (Phase 2, Core) | ok |
| S7-PL3 | H2 7 Planned | API endpoints for sessions and prompts, with server-sent events and resume. | .planning/ROADMAP.md:54; X2; O15c | PLANNED (Phase 2, Core) | ok |
| S7-PL4 | H2 7 Planned | An approval hook that denies by default. | O05; .planning/STATE.md:75; .planning/ROADMAP.md:52-53 | PLANNED (Phase 2, Core) | ok |
| S7-PL5 | H2 7 Planned | Sandbox providers: a fake provider and a local podman-compose provider, plus vendor stubs. | O14; .planning/ROADMAP.md:65-67; X3 | PLANNED (Phase 3, Platform) | ok |
| S7-PL6 | H2 7 Planned | Durable workflows: a direct session runner, with an optional Temporal worker behind a flag. | O13; .planning/ROADMAP.md:68; .planning/STATE.md:76 | PLANNED (Phase 3, Platform) | ok |
| S7-PL7 | H2 7 Planned | Web head hosted on Vercel. | O15d; .planning/ROADMAP.md:20, 82; docs/decisions/ADR-0001-monorepo-layout.md:14 (hosting configs not created until a service exists) | PLANNED (Phase 4, Surfaces) | ok |
| S7-PL8 | H2 7 Planned | Native shells for macOS, Windows, iOS, and Android, built with MAUI. | O15b; README.md:3; .planning/ROADMAP.md:20, 83 | PLANNED (Phase 4, Surfaces) | ok (D9) |
| S7-PL9 | H2 7 Planned | Backend hosted on Railway. | O15d; README.md:3; docs/decisions/ADR-0002-surface-technology.md:14. `.planning/ROADMAP.md` schedules no Railway hosting step (negative search). | PLANNED (Phase 2, Core: the phase that builds the API) | CHECK (D19): phase assigned by this ledger, not by the roadmap |
| S7-PL10 | H2 7 Planned | Clean-clone bootstrap test and finished docs. | .planning/ROADMAP.md:21 | PLANNED (Phase 5, Verify & Handoff) | ok |
| S7-M1 | H2 7 maturity | 37 contract source files. | O08 | STATIC-COUNT | ok |
| S7-M2 | H2 7 maturity | 27 test attributes in 8 test files. | O20 (9 in 3 architecture files; 18 in 5 contract test files; 0 `[Theory]`) | STATIC-COUNT | ok |
| S7-M3 | H2 7 maturity | 13 runtime projects with no product code beyond a placeholder marker class. | O18 and O15c: `src/OmpOS.UI`, `src/OmpOS.Parser`, `src/OmpOS.Harness.Abstractions`, `src/OmpOS.Harness.Acp`, `src/OmpOS.Harness.Rpc`, `src/OmpOS.Harness.InMemory`, `src/OmpOS.Sessions`, `src/OmpOS.GenUi`, `src/OmpOS.Sandbox`, `src/OmpOS.Sandbox.Abstractions`, `src/OmpOS.Workflows`, `services/OmpOS.Api`, `services/OmpOS.Workflows.Worker` (13). `src/OmpOS.UI` also has `_Imports.razor`. | STATIC-COUNT | ok |
| S7-M4 | H2 7 maturity | One Blazor WebAssembly template. | O15a | STATIC-COUNT | ok |

## What outcomes are intended? (H2 8)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S8-01 | H2 8 | One prompt typed on any surface becomes one omp session, and its events stream as they arrive. | Basis: README.md:5; .planning/ROADMAP.md:46 | PROJECTED | ok |
| S8-02 | H2 8 | A stored session can be replayed to rebuild the same block tree. | Basis: .planning/ROADMAP.md:53 (replay-equality criterion) | PROJECTED | ok |
| S8-03 | H2 8 | A tool request waits for a decision, and the default answer is no. | Basis: .planning/ROADMAP.md:52; .planning/STATE.md:75 | PROJECTED | ok |
| S8-04 | H2 8 | A sandboxed run tears down its resources, even when the run fails. | Basis: .planning/ROADMAP.md:65-68 (teardown criteria, `finally`) | PROJECTED | ok |
| S8-05 | H2 8 | Desktop, mobile, and web heads show one chat surface. | Basis: .planning/ROADMAP.md:75 and :83 (shared `OmpOS.UI`) | PROJECTED | ok |

## Frequently asked questions (H2 9)

The four answers are identical in frontmatter and body. The factual sentences below apply to both.

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| FQ1-01 | FAQ 1 | No, OmpOS is not available to use today. | O02, O03, O15d; .planning/phases/01-foundation/01-VERIFICATION.md:4 (`human_needed`) | VERIFIED | ok |
| FQ1-02 | FAQ 1 | The repository has a contract layer, architecture and contract tests, CI and container configuration, and a Blazor WebAssembly template. | See S2-09 | VERIFIED | ok |
| FQ1-03 | FAQ 1 | Its runtime projects hold placeholder marker classes, and no code launches the omp engine. | O18; O03 | VERIFIED | ok |
| FQ1-04 | FAQ 1 | Foundation automated checks are in place, and human review is pending. | .planning/phases/01-foundation/01-VERIFICATION.md:4-5, 46-55 | VERIFIED | ok |
| FQ2-01 | FAQ 2 | The design reaches omp through its command-line modes: `omp acp` over stdio, and `omp --mode rpc`. | docs/open-questions.md:25 (OQ-19); docs/decisions/ADR-0002-surface-technology.md:17 | PLANNED (Phase 2, Core) | ok |
| FQ2-02 | FAQ 2 | The adapter that launches those processes is planned for the Core phase. | .planning/ROADMAP.md:18, 52; O03 | PLANNED (Phase 2, Core) | ok |
| FQ2-03 | FAQ 2 | It is not built, so no command-line session can run from this repository today. | O03, O16 (negative findings) | VERIFIED | ok (negative) |
| FQ3-01 | FAQ 3 | The foundation projects contain no wallet, blockchain, or Web3 code, no signing code, and no user-signed operation. | Evidence file, Trust boundary (product code, STATIC-COUNT) | STATIC-COUNT | ok |
| FQ3-02 | FAQ 3 | Its operations are off-chain. | Evidence file, Trust boundary ("Off-chain statement") | STATIC-COUNT | ok |
| FQ3-03 | FAQ 3 | The repository holds no operator-held key values. | Evidence file, Trust boundary (secret values not in repo; `.env.example` declares no credential) | VERIFIED | ok |
| FQ3-04 | FAQ 3 | The approval hook that would gate tool requests is planned, not built. | O05; .planning/STATE.md:75 | PLANNED (Phase 2, Core) | ok |
| FQ4-01 | FAQ 4 | The README names Vercel for the web surface and Railway for the backend. | README.md:3 | README-STATED | ok |
| FQ4-02 | FAQ 4 | The repository has no deployment configuration for either yet. | O15d (no `vercel.json`, Railway config, Procfile, render.yaml, fly.toml, or netlify file) | STATIC-COUNT | ok |
| FQ4-03 | FAQ 4 | Its only deployment file is a local podman-compose stack that starts a Temporal development server under the workflows profile. | O15d (`deploy/compose.yaml` is the only deployment file by filename search); O13; deploy/compose.yaml:20 | STATIC-COUNT | ok |

## What is the next step? (H2 10)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S10-01 | H2 10 | Request a technical briefing through the site's contact page, and ask for the status list in writing. | Call to action. The contact page exists: `site:app/contact/page.tsx` (marketing repo). No pricing or commercial terms are stated. | VERIFIED | ok |

## Source notes (H2 11)

| id | page section | claim | evidence | tag | status |
|---|---|---|---|---|---|
| S11-01 | H2 11 | Paths are relative to the `ompos` repository unless noted. | Page convention. The GitHub organisation for `ompos` is not verifiable: the checkout has no git remote. The purple-team pattern uses `swcstudiospace/<repo>`; not applied here. | VERIFIED | CHECK (D26) |
| S11-02 | H2 11 | Every repo-relative path cited in the page exists in the checkout. | Existence check run at review, 28 paths, all present. The branch name `feat/ompos-scaffold` is not a path and is not listed. | VERIFIED | ok |

## Discrepancies (a)

- **D1. Working tree differs from the reviewed commit. Decision needed before publication.** `git status` in `/root/src/repos/ompos` shows 46 entries. Uncommitted changes and untracked files include real code: `src/OmpOS.Parser/` (`PromptParser.cs`, `PromptInput.cs`, `PromptContext.cs`, `RecognizerResult.cs`, `IPromptRecognizer.cs`, `ServiceCollectionExtensions.cs`, `Recognizers/`), `src/OmpOS.Harness.Abstractions/` (about 20 files, including `IOmpSession.cs`, `IAcpTransport.cs`, `HarnessStateMachine.cs`), `src/OmpOS.Harness.InMemory/` (`InMemoryOmpAdapter.cs`, `InMemoryScript.cs`, `WebSocketOmpTransportStub.cs`), and test projects `tests/OmpOS.Parser.Tests/`, `tests/OmpOS.Harness.InMemory.Tests/`, `tests/OmpOS.Harness.ContractTests/`, `tests/OmpOS.Harness.Abstractions.Tests/`. These contradict O03 and O18 for those projects. The page does not use them. It describes the committed state, and S7-P1 and S7-P2 say "scaffold only". If the working tree is the publication source, those two statuses must be rewritten and the new files reviewed. No code in the working tree launches an omp process: the only `Process.Start` remains `RepoHygieneTests.cs:54`.
- **D2. HEAD moved.** Evidence is pinned to `14ca062`. HEAD is `b550d83`. Five commits after `14ca062` change `.planning/` files only (S7-02).
- **D3. "Coding agent" is not in the repository.** The brief's suggested summary said "omp coding agent". No file in the repository uses that phrase. The page says "omp engine" and "agent workspace" (README.md:3).
- **D4. "CLI-native" is not in the repository.** O16. The phrase appears only as the requester's problem statement (FM-04, S2-01), as instructed.
- **D5. seoTitle.** The brief's example "OmpOS: CLI-native programming on any surface" would make the phrase the product frame. Replaced with "OmpOS: a chat workspace built around the omp engine" (51 characters).
- **D6. Comparative positioning.** README.md:3 says "a Grok Chat / Cursor Agent–class client". Excluded (E1). No parity claim appears on the page.
- **D7. Backend framework.** README.md:3 says "unified ASP.NET Core backend". `services/OmpOS.Api/OmpOS.Api.csproj` uses plain `Microsoft.NET.Sdk` (O15c, G5). The page attributes the ASP.NET Core wording to the README (S1-06) and describes the API as a class library.
- **D8. Web head timing.** README.md:26 says the web surface is "added in Phase 4". `apps/OmpOS.Web` exists as a Blazor WebAssembly template (O15a, G6). The page lists it as in progress.
- **D9. Native shells.** README.md:34 says `OmpOS.slnx` includes "the MAUI head". The solution has no App entry, and `apps/OmpOS.App` does not exist (O15b, G4). The page lists MAUI as Planned and cites no project path for it.
- **D10. CI gates.** README.md:50 lists seven gates. `ci.yml` has two jobs, `build-test` and `shells` (O12, G7). The page lists the steps inside `build-test` and does not claim a MAUI build.
- **D11. Configuration variables.** README.md:41 says `.env.example` documents "every configuration variable". `.env.example:3` says no runtime variables exist in Phase 1 and line 4 defines one (G12). The page does not describe configuration.
- **D12. Harness status.** `docs/decisions/ADR-0002-surface-technology.md:17` describes the clients as built. The harness projects are marker-only at the reviewed commit (G3).
- **D13. Markdig.** ADR-0002:19 says Markdig renders with HTML disabled. Markdig is pinned, not referenced (X1, G11). The page calls it planned.
- **D14. Sandbox providers.** `docs/runbooks/sandbox.md:26-28` and ADR-0002:20 say the fake and local providers "execute for real in this milestone". No provider files exist (X3, G10). The page lists sandboxing as Planned, Phase 3.
- **D15. Architecture test count.** `01-VERIFICATION.md:153` says "8 arch tests". The static count is 9 (G8). The page uses 9.
- **D16. Test total.** `01-VERIFICATION.md:75, 88, 139` cite an orchestrator-supplied test total. Excluded (E2, G13). The page uses static counts only: 27 attributes.
- **D17. Phase 1 status wording.** `STATE.md:8` says "Phase 1 closed". `01-VERIFICATION.md:4` says `human_needed` (E5, G15). Excluded.
- **D18. Phase status conflict.** `.planning/ROADMAP.md:17-21, 108` and `.planning/STATE.md:8, 15, 27, 31` disagree (G1). The page states the disagreement and cites both paths. It does not say which file is right.
- **D19. Railway.** README.md:3 and ADR-0002:14 name Railway for the backend. `.planning/ROADMAP.md` contains no Railway hosting step. S7-PL9 places the item in Phase 2, Core, because that phase builds the API. This phase assignment is the ledger's, not the roadmap's. Confirm before publication.
- **D20. Vercel.** ROADMAP.md:20 and :82 schedule the web head on Vercel in Phase 4. Consistent with README.md:3. ADR-0001:14 says hosting configs are not created until a service exists, which matches O15d.
- **D21. Temporal authentication.** `deploy/compose.yaml:8` starts the dev server with no auth flags. Stated on the page as a fact (S6-10). It is local-only (loopback, S6-09).
- **D22. Vendored JavaScript.** `apps/OmpOS.Web/wwwroot/lib/bootstrap/dist/` matches the signing grep (27 hits). The page says "product code" and states the vendored files explicitly (S6-04).
- **D23. Installer integrity.** `bootstrap.sh:16-21` fetches the installer without a digest pin. Disclosed in OQ-27. Stated as an open item (S6-17). E2 and X5 exit status were not observed.
- **D24. Frontmatter and body FAQ text.** Identical, verified by string comparison.
- **D25. Sources list.** The brief listed ten paths. The frontmatter adds `docs/decisions/ADR-0002-surface-technology.md` (rationale for S3, S5-08, FQ2-01) and `bootstrap.sh` (S6-17). Both exist.
- **D26. Organisation prefix.** The purple-team pattern is `swcstudiospace/<repo>`. The `ompos` checkout has no git remote, so the organisation is unverified. The page uses `ompos` alone (S11-01). Confirm the organisation before publication.
- **D27. Readability.** A rough Flesch-Kincaid estimate, using a heuristic syllable count, gives about 7 to 8, below the 10 to 12 aim. Plain sentences were kept as the copy rules require. Not changed.

## What was left out, and why (b)

- **E1 comparative positioning** (README.md:3, "Grok Chat / Cursor Agent–class"): no evidence of parity.
- **E2 orchestrator-supplied test total, warning count, and bootstrap exit status** (`01-VERIFICATION.md:73-75, 88, 139`): not reproduced. The static count is used instead.
- **E3 "CI is green"**: no remote run has been observed.
- **E4 "the macOS MAUI head builds in CI"**: the job is skipped; the project does not exist.
- **E5 "Phase 1 is closed"**: verification status is `human_needed`.
- **Open-questions owner column** (all 27 rows): team aliases; not published (per the evidence file's "Do not publish" list). The page gives only the count and status.
- **CI secret references** (`ci.yml:65-67`): names, purpose and the licence arrangement are not published. The page says only that operator-held secrets exist and that no values are in the repo.
- **Absolute host paths, tracker workspace links, and internal issue identifiers** (`.planning/ROADMAP.md:1`, `PROJECT.md`, and the research and plan files listed in the evidence file): not published.
- **Captured omp wire frames** (`.planning/phases/02-core/frames/*.ndjson`) and untracked capture logs: raw captures from a live binary, which may carry identifiers and host paths. Not quoted. Phase 2 research facts are not used.
- **Sandbox vendor names** (OpenShell, agentOS, Railway Swarm, attested enclave): the page names only the planned phase. Vendor APIs are unverified (O14).
- **Personal names**: none were found in the evidence file's keyword scan. None appear on the page. The person who requested the product is not named.
- **Omega Labs**: not named.
- **Percentages, prices, token, yield, and return language**: none used.
- **Internal hostnames, IPs, tailnet names, emails, account IDs**: none found (evidence file, "Do not publish"). None used.
- **Adapter, parser and harness code in the working tree** (D1): not described as built, because it is uncommitted and was not reviewed for this page.
