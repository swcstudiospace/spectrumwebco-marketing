# Phase 37: Voice Consent Payload and Pre-Provisioning Gate - Context

**Gathered:** 2026-10-13
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss). Decisions marked [owner] come from the owner's v2.2 choices; decisions marked [research] are made at Claude's discretion from the Tavus tool-delivery documentation, the v2.0 audit item F6 (`.planning/milestones/v2.0-MILESTONE-AUDIT.md:264-266`) and a read-only scouting pass. File:line evidence and the cited Tavus pages are in `aimee-37-RESEARCH.md`.

<domain>
## Phase Boundary

Close FIX-01 (audit F6: the voice follow-up tool's `consent` payload) and FIX-08 (the gate that must be green before any PAL is re-provisioned). Phase 37 is the last code phase of v2.2; its gate is the entry criterion of phase 38 (live re-provisioning).

In scope: `app/api/tavus/tools/voice-followup/route.test.ts`, `lib/tavus-drift.ts` (+ test), a new `lib/preflight.ts` (+ test), `lib/tavus-pal-script.test.ts` (helper reuse only), a new `scripts/preflight.mjs`, one `package.json` script, `MEETINGS-SETUP.md`, and the FIX-01 wording in `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md`.

Out of scope:
- Any live provider action: no Tavus call, no provisioning or `--check` run, no Convex deploy, no recrawl, email, SMS or Hindsight call. `scripts/tavus-pal.mjs` runs only with `--dry-run`.
- The voice route's behaviour, `readToolBody`, `voice:startVoice` and the PAL prompt. None of them changes.
- Phases 34-36 work (prompt, presentation cues, Hindsight writer, SMS opt-in). The gate only runs against it.
</domain>

<decisions>
## Implementation Decisions

### Owner decisions

- **D-01 [owner]:** Code fixes land before the live call. Phase 37 is the last code phase, and its gate (FIX-08) is the entry criterion for live re-provisioning (phase 38).
- **D-02 [owner]:** No live Tavus call in this phase. `scripts/tavus-pal.mjs` runs only with `--dry-run`.
- **D-03 [owner]:** No new dependency.

### Voice consent payload (FIX-01)

- **D-04 [research]:** Keep the voice tool's payload shape: `body: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" }` in `scripts/tavus-pal.mjs:797`. `scripts/tavus-pal.mjs` does not change.
  - Tavus documents the rule (Tool Delivery, "Request body"): a string that is exactly one placeholder keeps the argument's native type. `"{count}"` with `count: 10` gives `10`, not `"10"`. Non-string template values pass through unchanged. So a `consent: true` argument renders as JSON `true`.
  - There is no unquoted-placeholder form. `body_template` is a JSON object, and placeholders exist only inside string values.
  - The schema stays as it is: `consent` is `type: "boolean"`, `required: ["consent"]` and has no default.
  - Rejected:
    - The literal `consent: true`. It would forge consent: every call would attest yes, whatever the model passed.
    - A placeholder inside a longer string, such as `"consent={consent}"`. That renders a string.
    - Dropping `body_template` so the arguments auto-route as the JSON body, with the conversation id sent through `query_params`. The docs allow it, but it changes the route contract, puts the conversation id into request URLs and logs, breaks the shape the other twelve tools share, and the docs only imply that it keeps native types. This stays the fallback if the owner rejects D-07.
- **D-05 [research]:** The voice route stays strict and unchanged. `args.consent !== true` is refused before any Convex call (`app/api/tavus/tools/voice-followup/route.ts:10`). Nothing is coerced: the docs show Tavus can deliver a native boolean, so the "Tavus can only send strings" exception does not apply.
  - The docs do not say what Tavus does when the model omits a required argument, or whether it validates or coerces arguments against the schema. Each outcome is refused anyway: a literal `"{consent}"`, an absent key, `null`, the string `"true"` and `false`. All of them are already in the route tests.
- **D-06 [research]:** A render-to-route proof in `app/api/tavus/tools/voice-followup/route.test.ts`, inside the existing "source voice tool configuration (no PAL execution)" describe:
  - Read the authored tool with the existing AST-evaluation idiom (no script import, no copied template).
  - Render its `delivery.api.body_template` with a test-local renderer that implements the documented rule:
    - a string that is exactly one `{name}` becomes the native value;
    - a placeholder inside a longer string becomes `String(value)`;
    - non-string values pass through;
    - `{tavus_conversation_id}` comes from the system values.
  - POST the rendered body to `POST` with `convexCall` mocked.
    - Argument `consent: true`: `voice:startVoice` is called with `consent: true`, and the reply is `SAY.voiceReady`.
    - Arguments `"true"`, `false`, `"yes"`, a missing argument with the placeholder left verbatim, and a missing argument with the key dropped: each gets `{ ok: false, reason: "consent", say: SAY.voiceConsent }`, and `convexCall` is not called.
  - The existing assertion that pins the template, type, required list and absent default stays as it is.
- **D-07 [research, owner to confirm]:** Correct the FIX-01 wording, which rests on F6's premise that `"{consent}"` renders as a string. The Tavus documentation refutes that premise.
  - `.planning/REQUIREMENTS.md:19`: replace "(the script no longer templates it as the string `"{consent}"`)" with "(the body template carries `consent` only as the exact `"{consent}"` placeholder, which Tavus renders as the argument's native boolean)".
  - `.planning/ROADMAP.md:137`: replace "(no `"{consent}"` string template)" with the same parenthetical.
  - In `MEETINGS-SETUP.md:271`, replace "Its body template is `consent: "{consent}"`; the delivered value must remain native boolean …" with the documented rule, a link to https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery and the D-06 test. Keep the statement that live delivery is unproven until CALL-05.
- **D-08 [research]:** `--check` picks up FIX-01 through one new row per tool, `tools.<name>.types`. It compares each declared parameter's `type` with the live `parameters.properties[name].type` (GET `/v2/pals/{id}/tools` documents `parameters` as the JSON Schema of the arguments).
  - The row is drift when a type differs. A PAL Maker edit that turned `consent` into a string would make the model send `"true"`, which the route refuses.
  - The row is unknown when the live properties are unreadable or a live property has no string `type`. A missing field is never drift (the library invariant).
  - `body_template` stays out of the comparison: phase 33 D-13 stands, and D-04 leaves the template unchanged.
  - Update the comparison comment in `lib/tavus-drift.ts:105-110` and the "Per tool it compares" sentence in `MEETINGS-SETUP.md:90`.
  - Tests in `lib/tavus-drift.test.ts`:
    - a matching type map is ok;
    - live `consent` typed `string` is drift;
    - a live property with no `type` is unknown;
    - a tool without a typed parameter stays ok.

### Pre-provisioning gate (FIX-08)

- **D-09 [research]:** The gate is a committed script, `scripts/preflight.mjs`, run as `npm run preflight` (new `package.json` script `"preflight": "node scripts/preflight.mjs"`). The operator runs it on the commit that will be deployed and provisioned, before any `node scripts/tavus-pal.mjs` without `--dry-run`. It takes no flags.
- **D-10 [research]:** The gate runs these steps in order and stops at the first failure:
  1. `node scripts/tavus-pal.mjs --dry-run --skip-documents` (meet). It must exit 0, and the budget line must parse and be below 5,000.
  2. The same command with `--outbound` (voice), under the same rule.
  3. `npm run lint`.
  4. `npm test`.
  5. `npm run build`. With `CONVEX_DEPLOY_KEY` stripped, `scripts/build.mjs` runs `next build` only, and `next build` type-checks.

  Output and exit codes:
  - Each step prints `ok <step>` or `FAIL <step> (exit N)`.
  - The dry-run stdout is captured, and only the two budget lines are printed; the dry-run's own redactions stay in force. Lint, test and build inherit stdio.
  - At the end the gate prints the commit it gated (`git rev-parse --short HEAD`) and a note when tracked files are modified. The note is informational, not a failure.
  - Exit 0 when every step passes. Exit 1 on the first failed step, a missing budget line or a prompt at or over 5,000; later steps do not run.
  - No separate typecheck step: FIX-08 names tests, lint and build, and `next build` fails on TypeScript errors.
- **D-11 [research]:** The gate never calls a provider. Every child process gets `offlineEnv(process.env)`: a copy without:
  - any `TAVUS_*`, `MOBILE_MESSAGE_*` or `HINDSIGHT_*` key;
  - `CONVEX_DEPLOY_KEY`, `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_GATEWAY_API_KEY`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` and `CONTACT_WEBHOOK_URL`.

  How each leg stays offline:
  - The dry run has no Tavus key and uses `--skip-documents`, so it does not fetch the site manifest.
  - The build cannot run `convex deploy`.
  - Tests run keyless, as the existing dry-run guard already does for `TAVUS_*`.

  The gate is never run from vitest, because it runs `npm test` itself.
- **D-12 [research]:** Reuse, not duplication. A new node-only `lib/preflight.ts` exports:
  - `PROMPT_TOKEN_LIMIT = 5000`;
  - `offlineEnv(base)`;
  - `dryRunArgs(outbound)`, which returns `["scripts/tavus-pal.mjs", "--dry-run", "--skip-documents", ...(outbound ? ["--outbound"] : [])]`;
  - `promptTokens(output)`, which parses `System prompt: N characters, about T tokens` and returns `T` or `null`.

  Who uses it:
  - `scripts/preflight.mjs` loads it with `tsImport`, as `scripts/tavus-pal.mjs:2-14` loads its TypeScript modules.
  - The two dry-run tests in `lib/tavus-pal-script.test.ts` (lines 66-84 and 86-124) replace their local `TAVUS_` loops, argument arrays and regex with these helpers. The second test still sets the retired conferencing switches on top of `offlineEnv`.
  - A new `lib/preflight.test.ts` covers the strip list (and that it keeps unrelated keys such as `SITE_URL`), checks that both argument lists always carry `--dry-run` and `--skip-documents`, and checks the parse and the no-match case.

  The budget rule becomes strictly below 5,000 in both the test and the gate, to match FIX-08 and ROADMAP SC3 ("under 5,000"). Today it is ≤ 5,000 at `lib/tavus-pal-script.test.ts:82`. Measured today: meet 4,987 and voice 4,979.
- **D-13 [research]:** `MEETINGS-SETUP.md` documents the gate as phase 38's entry criterion:
  - A new `### Pre-provisioning gate` subsection directly after the "Preview the whole payload" block (line 60), before "Create Ming". It gives the command, the five steps, the exit codes, the offline guarantees (stripped keys, `--skip-documents`, build without a deploy key) and what the gate does not prove (live tool delivery, recrawl, live calls). It states that re-provisioning, the recrawl and `--check` against live PALs start only after `npm run preflight` exits 0 on the merged and deployed commit.
  - In "Cutting over to a new PAL", step 1 (line 93) starts with "After `npm run preflight` exits 0,".
- **D-14 [research]:** The phase's FIX-08 evidence is one `npm run preflight` run with exit 0, after FIX-01 to FIX-07 and OPTIN-01 to OPTIN-05 are merged into the branch. The verification records both budget lines and the gated commit.

### Claude's Discretion

- Plan split. The suggestion is two plans in two waves, because both touch `MEETINGS-SETUP.md` and the gate must run last:
  - **01, FIX-01:** route test (D-06), drift row (D-08), the wording (D-07) and the voice and `--check` paragraphs in MEETINGS-SETUP.
  - **02, FIX-08:** `lib/preflight.ts` and its test, the `lib/tavus-pal-script.test.ts` reuse, `scripts/preflight.mjs`, the `package.json` script, the MEETINGS-SETUP gate section, and the gate run (D-14).
- Exact test names, the renderer's helper name inside the test file, and the gate's console wording.
- Whether `offlineEnv` takes the strip list as a constant export (`PROVIDER_ENV`) or keeps it private, as long as `lib/preflight.test.ts` pins its contents.
</decisions>

<code_context>
## Existing Code Insights

### Files by item
- FIX-01:
  - `scripts/tavus-pal.mjs:785-798` (voice tool), `:701-723` (`midCallTool`);
  - `app/api/tavus/tools/voice-followup/route.ts` (strict check, line 10) and `route.test.ts` (the refusal table at lines 62-85, the envelopes at lines 108-137, the source configuration test at lines 192-241);
  - `lib/tavus-tool-body.ts` (`readToolBody`);
  - `convex/voice.ts:102-105` (`consent: v.boolean()`, then `!== true`);
  - `lib/tavus-drift.ts:105-172` (per-tool rows), `lib/tavus-drift.test.ts:327-345` (template text not drift).
- FIX-08:
  - `lib/tavus-pal-script.test.ts:66-124` (dry-run and budget patterns);
  - `scripts/build.mjs` (deploys Convex only when `CONVEX_DEPLOY_KEY` is set);
  - `scripts/tavus-pal.mjs:861-926` (dry-run output, budget line at 924);
  - `package.json` scripts;
  - `MEETINGS-SETUP.md:50-105` (PAL section), `:267-271` (voice follow-up).

### Established Patterns
- Scripts load TypeScript modules with `tsImport` from `tsx/esm/api` (`scripts/tavus-pal.mjs:2-14`). `tsx` is already a devDependency.
- Script guards never import `scripts/tavus-pal.mjs`, because importing it runs it. They read it as text and evaluate single AST nodes with `runInNewContext`.
- `lib/tavus-drift.ts` reports anything the live payload does not carry as `unknown`, never `drift`.
- vitest collects `convex/**`, `lib/**` and `app/**` tests only (`vitest.config.mts`).
</code_context>

<specifics>
## Specific Ideas

- Tavus Tool Delivery doc, "Request body": "If a string is **exactly** one placeholder (`"{count}"`), the substituted value preserves its native type - so `"{count}"` with `count: 10` produces `10` (number), not `"10"` (string). Non-string values in the template (numbers, bools, `null`) pass through unchanged." https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery
- Prompt budget today, from the offline dry runs: meet 19,948 characters, about 4,987 tokens; voice 19,916 characters, about 4,979 tokens. Phase 34 prompt edits have 12 and 20 tokens of headroom under the strict rule.
- `.env.vercel-prod` carries `CONVEX_DEPLOY_KEY` (key name only checked). An operator who sources it before `npm run build` would deploy Convex; the gate strips the key.
</specifics>

<deferred>
## Deferred Ideas

- Live proof that Tavus delivers native `true` and the audio-only room opens: CALL-05 (phase 40), after PROV-02 (phase 38).
- Comparing `body_template` text in `--check`, which phase 33 D-13 excluded. Revisit only if a live check shows Tavus rewrites templates.
- A CI workflow running the gate. The repo has no `.github/workflows`, and adding one is outside v2.2.
</deferred>

---

*Phase: 37-voice-consent-payload-and-pre-provisioning-gate*
*Context gathered: 2026-10-13*
