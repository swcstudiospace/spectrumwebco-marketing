# Phase 37: Voice Consent Payload and Pre-Provisioning Gate - Research

**Researched:** 2026-10-13
**Domain:** Tavus API tool delivery (`body_template` typing), Next.js route test, PAL drift check, offline release gate (Node script)
**Confidence:** HIGH for the repo facts and the documented Tavus rule; MEDIUM for Tavus runtime behaviour, which no live call has observed

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- D-01 [owner]: Code fixes land before the live call. Phase 37 is the last code phase, and its gate (FIX-08) is the entry criterion for live re-provisioning (phase 38).
- D-02 [owner]: No live Tavus call in this phase. `scripts/tavus-pal.mjs` runs only with `--dry-run`.
- D-03 [owner]: No new dependency.
- D-04 to D-14 [research]: see `aimee-37-CONTEXT.md`. In short:
  - D-04: keep `consent: "{consent}"` as the exact single placeholder.
  - D-05: the route stays strict.
  - D-06: render-to-route proof test.
  - D-07: correct the FIX-01 wording (owner to confirm).
  - D-08: `tools.<name>.types` drift row.
  - D-09 to D-14: the `npm run preflight` gate, its steps, offline env, shared `lib/preflight.ts`, MEETINGS-SETUP section and evidence.

### Claude's Discretion
- The plan split. Suggested: 01 FIX-01, then 02 FIX-08; they share `MEETINGS-SETUP.md`, and the gate runs last.
- Test names, the renderer helper name, and the gate's console wording.
- Whether the strip list is exported.

### Deferred Ideas (OUT OF SCOPE)
- Live proof of native-boolean delivery (CALL-05, phase 40).
- `body_template` text comparison in `--check`.
- A CI workflow.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FIX-01 | The `swc_prepare_voice_followup` request carries `consent` as native boolean `true`; a string, missing or false `consent` is refused before provider work (F6) | The Tavus exact-placeholder rule (Finding 1). The route is already strict (Finding 2). The render-to-route test (Pattern 1). The wording correction (Open Question 1). The drift `types` row (Pattern 2). |
| FIX-08 | Tests, lint, build and both `--dry-run` profiles pass, with both prompts under 5,000 tokens, before re-provisioning | The gate script and its steps (Pattern 3). The offline env (Pitfalls 1-2). Shared helpers reused from `lib/tavus-pal-script.test.ts` (Pattern 4). The current budget, measured (Finding 5). |
</phase_requirements>

## Summary

The F6 premise is wrong per the Tavus documentation. The audit and FIX-01 assume that `consent: "{consent}"` in `body_template` renders as a string. The Tavus Tool Delivery page says the opposite: "If a string is **exactly** one placeholder (`"{count}"`), the substituted value preserves its native type - so `"{count}"` with `count: 10` produces `10` (number), not `"10"` (string). Non-string values in the template (numbers, bools, `null`) pass through unchanged." [CITED: https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery, read through the tavus-docs MCP filesystem `/sections/conversational-video-interface/pal/llm-tool-delivery.mdx`, "Example - reshape flat tool args"].

There is no unquoted-placeholder form: `body_template` is a JSON object, and placeholders live only in string values [CITED: same page; `/api-reference/tools/create-tool.mdx:78`: "String values support `{placeholder}` substitutions referencing keys declared in the tool's `parameters.properties`"]. So the authored template already delivers a native boolean when the model passes `consent: true`. The voice route is already strict (`args.consent !== true` → refused before any Convex call). No script or route change is needed for FIX-01. The phase must instead prove the template-to-route path in a test, make `--check` notice the one live change that would break it (`consent` re-typed as `string`), and correct the FIX-01/ROADMAP parenthetical, which an exact verifier would otherwise fail against the unchanged template.

FIX-08 is best delivered as a committed `scripts/preflight.mjs` (`npm run preflight`). It runs both offline dry runs with a budget check, then lint, tests and build. Every child gets an env stripped of provider credentials. That matters most for the build: `scripts/build.mjs` runs `npx convex deploy` whenever `CONVEX_DEPLOY_KEY` is set, and `.env.vercel-prod` carries that key. The dry-run invocation, env stripping and budget parse already exist inline in `lib/tavus-pal-script.test.ts`. They move into a shared `lib/preflight.ts` that both the test and the gate import (the gate uses `tsImport`, as `scripts/tavus-pal.mjs` does).

**Primary recommendation:** Keep `consent: "{consent}"` and prove it with a render-to-route test, add a parameter-type drift row, amend the FIX-01 wording, and ship `npm run preflight` built on a shared `lib/preflight.ts`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Rendering `consent` into the HTTP body | External (Tavus API delivery) | Script (`scripts/tavus-pal.mjs` authors the template) | Tavus renders `body_template` at dispatch; the repo only authors it |
| Consent enforcement | API / Backend (`app/api/tavus/tools/voice-followup/route.ts`) | Convex action `voice:startVoice` (validator `v.boolean()`, then `!== true`) | Two independent server-side checks, both before provider work |
| Live payload drift detection | Operator CLI (`scripts/tavus-pal.mjs --check`, pure `lib/tavus-drift.ts`) | — | Read-only comparison; the pure library stays unit-tested |
| Pre-provisioning gate | Operator CLI (`scripts/preflight.mjs`) | Shared helpers `lib/preflight.ts` (also used by vitest) | Runs local tools only; never a provider |
| Gate documentation | Docs (`MEETINGS-SETUP.md`) | Planning (`ROADMAP.md` phase 38 entry criterion) | The operator-facing source of truth |

## Key Findings

### Finding 1: How Tavus renders typed parameters

Sources: [CITED: docs.tavus.io llm-tool-delivery], [CITED: /api-reference/tools/create-tool.mdx, /api-reference/pal-tools/list-pal-tools.mdx].
- `body_template` is a "JSON object with `{placeholders}` in its string values. Renders to the request body and overrides the default auto-routing."
- An exact single-placeholder string keeps the native type. A placeholder inside a longer string is plain text substitution. Non-string template values pass through unchanged.
- `parameters` is "Standard JSON Schema. Same shape as the OpenAI `function.parameters` object" (llm-tool.mdx:26). Create-time validation errors are 400s (llm-tool.mdx:311: "bad `name`, missing `on_call` …, unknown enum value, etc.").
- Reserved system placeholders, including `{tavus_conversation_id}`, are available in the URL, `query_params` and `body_template`.
- With `auth.type: hmac`, Tavus ignores `body_template` and sends a fixed envelope with `arguments` as a JSON string. This repo uses `api_key` (`scripts/tavus-pal.mjs:718`), so the template applies. `readToolBody` would also accept that envelope (`lib/tavus-tool-body.ts:8-17`).
- **No observation** for three things: what Tavus does when the model omits a required argument; whether it validates or coerces runtime arguments against the schema; and whether it ever stringifies a boolean. The docs say nothing on any of them [ASSUMED: none of these is documented]. The route refuses every non-`true` outcome, so the system fails closed.

### Finding 2: The current code (verbatim)

- `scripts/tavus-pal.mjs:785-798` [VERIFIED: read this session]:
  ```js
  name: "swc_prepare_voice_followup",
  ...
  properties: {
    consent: {
      type: "boolean",
  ...
  required: ["consent"],
  path: "voice-followup",
  timeout: 20,
  body: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" },
  ```
- `midCallTool` copies `body` into `delivery.api.body_template`, with `method: "POST"` and `auth: { type: "api_key", location: "header", name: "x-site-key", value: hookKey }` (`scripts/tavus-pal.mjs:712-719`) [VERIFIED].
- `app/api/tavus/tools/voice-followup/route.ts:8-10` [VERIFIED]:
  ```ts
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  if (args.consent !== true) return speak({ ok: false, reason: "consent", say: SAY.voiceConsent });
  ```
- `convex/voice.ts:102,105` [VERIFIED]: `args: { secret: v.string(), id: v.string(), consent: v.boolean() },` and `if (args.consent !== true) return { ok: false as const, reason: "consent" as const };`
- The refusal table in `route.test.ts:62-74` already covers `undefined`, `false`, `null`, `"true"`, `"false"`, `"yes"`, `1`, `0`, `""`, `{}`, `[true]` and `"{consent}"` [VERIFIED].
- The source test pins `body_template: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" }` and no default (`route.test.ts:235,239`) [VERIFIED].
- `consent` is the only non-string parameter across the eleven meeting tools. The other templates carry only string placeholders [VERIFIED: grep of the `body:` lines in `scripts/tavus-pal.mjs:725-848`].

### Finding 3: What `--check` compares today

The comment in `lib/tavus-drift.ts:105-110` reads [VERIFIED]: "Only documented GET /v2/pals/{pal_id}/tools response fields enter the comparison: name, delivery.api.{url, method, auth.{name, location}} and the parameter and required name sets. body_template text and schema ordering never count". `oneToolRows` returns five rows (url, method, auth, parameters, required). `lib/tavus-drift.test.ts:327-345` asserts that a template-text difference is not drift.

So a live `consent` re-typed as `string`, for example by a PAL Maker edit, passes `--check` today. The documented response does carry the field: `data[].parameters: type object; description JSON Schema describing the tool's arguments` [CITED: /api-reference/pal-tools/list-pal-tools.mdx].

### Finding 4: The build can deploy

`scripts/build.mjs` [VERIFIED]:
```js
const deploy = Boolean(process.env.CONVEX_DEPLOY_KEY);
...
process.exit(deploy ? run("npx", ["convex", "deploy", "--cmd", "next build", ...]) : run("npx", ["next", "build"]));
```
`.env.vercel-prod` contains a `CONVEX_DEPLOY_KEY` entry (key names listed only, values never read). `.env.local` does not. Next loads `.env.local` itself during `next build`, but that file has no deploy key. `next build` fails on TypeScript errors by default [CITED: node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/typescript.md:28: "Next.js fails your **production build** (`next build`) when TypeScript errors are present in your project."]. `next.config.ts` does not set `ignoreBuildErrors` [VERIFIED].

### Finding 5: The budget today (measured)

Both profiles were run offline this session: `env -u TAVUS_API_KEY -u TAVUS_PAL_ID -u TAVUS_OUTBOUND_PAL_ID -u CONVEX_DEPLOY_KEY node scripts/tavus-pal.mjs --dry-run --skip-documents [--outbound]` (no `TAVUS_*` keys were present in the shell).
- Meet: `System prompt: 19948 characters, about 4987 tokens (Tavus recommends staying under 5,000).`, exit 0.
- Voice: `System prompt: 19916 characters, about 4979 tokens (...)`, exit 0.

The prompt does not depend on any env var: `systemPrompt` interpolates only `lib/content.ts` facts, `site.url` and `PLAN_IDS` (`scripts/tavus-pal.mjs:120,170-300`). A keyless measurement therefore equals the operator's.

## Standard Stack

### Core (all present; no install)
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| vitest | 5.0.3 [VERIFIED: `npx vitest --version`] | Route, drift and helper tests | Repo test runner (`vitest.config.mts`) |
| typescript | ^5 (devDep) | AST evaluation in script guards | Existing idiom in `route.test.ts:192-241` |
| tsx | ^4.23.15 (devDep) [VERIFIED: package.json] | `tsImport` of `lib/preflight.ts` from the `.mjs` gate | Same loader `scripts/tavus-pal.mjs:2` uses |
| next | 16.3.6 [VERIFIED] | `next build` (with type check) | Repo framework |
| eslint | 9.39.5 [VERIFIED] | `npm run lint` | Repo linter |
| node | v24.18.0 [VERIFIED] | Runs the gate and the PAL script | — |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `consent: "{consent}"` (exact placeholder) | No `body_template`; the arguments auto-route as the JSON body; `query_params: { conversation_id: "{tavus_conversation_id}" }` | Satisfies the literal FIX-01 wording, but needs a route change (read the conversation id from the query), puts the id in request URLs and logs, breaks the shape the other twelve tools share, and the docs only imply native typing for auto-route. This is the fallback if the owner rejects D-07. |
| `consent: "{consent}"` | Literal `consent: true` | Rejected: it forges consent whatever the model passed. |
| `scripts/preflight.mjs` | An `npm` chain (`npm test && npm run lint && ...`) | Cannot strip env portably or parse the budget line. |
| Shared `lib/preflight.ts` | Duplicating the regex and env loop in the gate | Duplication drifts. The test and the gate must agree on the same budget rule. |

## Package Legitimacy Audit

No external package is installed in this phase (D-03). Every tool above is already in `package.json`.

**Packages removed due to [SLOP] verdict:** none.
**Packages flagged as suspicious [SUS]:** none.

## Architecture Patterns

### System Architecture Diagram

```
Visitor says yes ──> Tavus LLM emits tool call swc_prepare_voice_followup {consent: <value>}
                          │
                          ▼
            Tavus API delivery renders body_template
            {"conversation_id": "{tavus_conversation_id}", "consent": "{consent}"}
            exact placeholder ──> native value (true | "true" | false | ? when omitted)
                          │  POST + x-site-key header
                          ▼
   /api/tavus/tools/voice-followup ── authorised()? ──no──> 401 (body unread)
                          │ yes
                   readToolBody (top-level + arguments/args envelopes, nested wins)
                          │
                 consent === true ? ──no──> 200 {ok:false, reason:"consent"}  (no Convex call)
                          │ yes
            draft:meetingForVoice ──> voice:startVoice (v.boolean, !== true) ──> Tavus audio-only room

Operator: npm run preflight
   offlineEnv(process.env) ──> dry-run meet ─> budget < 5000 ─> dry-run voice ─> budget < 5000
        ─> npm run lint ─> npm test ─> npm run build (next build only) ─> exit 0 + gated commit
   any failure ──> FAIL <step>, exit 1 (stop)
   exit 0 ──> phase 38 may provision ──> --check (now including tools.<name>.types)
```

### Recommended Project Structure
```
lib/preflight.ts                 # node-only helpers: PROMPT_TOKEN_LIMIT, offlineEnv, dryRunArgs, promptTokens
lib/preflight.test.ts            # unit tests of the helpers
scripts/preflight.mjs            # the gate (tsImport ../lib/preflight.ts)
lib/tavus-pal-script.test.ts     # dry-run tests switch to the helpers
lib/tavus-drift.ts (+ .test.ts)  # tools.<name>.types row
app/api/tavus/tools/voice-followup/route.test.ts  # render-to-route proof
```

### Pattern 1: Render-to-route proof (FIX-01)
**What:** Evaluate the authored tool with the existing AST idiom. Render its template by the documented rule, then POST the result to the real route handler with `convexCall` mocked.
**Example:**
```ts
// Models https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery ("Request body").
const PLACEHOLDER = /^\{([A-Za-z_][A-Za-z0-9_]*)\}$/;
function render(template: unknown, values: Record<string, unknown>, dropMissing = false): unknown {
  if (typeof template === "string") {
    const exact = PLACEHOLDER.exec(template);
    if (exact) return exact[1] in values ? values[exact[1]] : dropMissing ? undefined : template;
    return template.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (all, key) => (key in values ? String(values[key]) : all));
  }
  if (template && typeof template === "object" && !Array.isArray(template)) {
    return Object.fromEntries(
      Object.entries(template).map(([k, v]) => [k, render(v, values, dropMissing)]).filter(([, v]) => v !== undefined),
    );
  }
  return template; // numbers, bools, null pass through unchanged
}
// tool = the existing runInNewContext result; then:
const body = render(tool.delivery.api.body_template, { tavus_conversation_id: "conv1", consent: true });
// POST(call(body)) -> SAY.voiceReady; startVoice called with consent: true
```
The values used (`"conv1"`, `SAY.voiceReady`, `{ secret: "route-test-secret", id: "meet1", consent: true }`) are the ones `route.test.ts:109-124` already uses [VERIFIED].

### Pattern 2: `tools.<name>.types` drift row (FIX-01, `--check`)
**What:** a sixth row in `oneToolRows`.
- Expected: the sorted `name:type` pairs of the authored properties that declare a string `type`.
- Live: the same pairs from `parameters.properties`.
- Unknown when the live properties are not an object, or any live property lacks a string `type`; then the existing `set`/`unknown` helpers decide.
- Drift otherwise when the sets differ.
- When both sides declare no property, it is ok with `(none)`, mirroring the existing `parameters` row (`lib/tavus-drift.ts:165-167`).

### Pattern 3: The gate (FIX-08)
```js
// scripts/preflight.mjs (shape; tsImport mirrors scripts/tavus-pal.mjs:2-4)
import { execFileSync, spawnSync } from "node:child_process";
import { tsImport } from "tsx/esm/api";
const { PROMPT_TOKEN_LIMIT, offlineEnv, dryRunArgs, promptTokens } = await tsImport("../lib/preflight.ts", import.meta.url);
const env = offlineEnv(process.env);
const fail = (step, code) => { console.error(`FAIL ${step} (exit ${code})`); process.exit(1); };
for (const outbound of [false, true]) {
  const step = `dry-run ${outbound ? "voice" : "meet"}`;
  const run = spawnSync("node", dryRunArgs(outbound), { env, encoding: "utf8", timeout: 120_000 });
  if (run.status !== 0) fail(step, run.status ?? 1);
  const tokens = promptTokens(run.stdout);
  if (tokens === null || tokens >= PROMPT_TOKEN_LIMIT) fail(`${step} budget (${tokens ?? "no budget line"})`, 1);
  console.log(`ok ${step}: about ${tokens} tokens`);
}
for (const [step, args] of [["lint", ["run", "lint"]], ["test", ["test"]], ["build", ["run", "build"]]]) {
  const code = spawnSync("npm", args, { env, stdio: "inherit" }).status ?? 1;
  if (code !== 0) fail(step, code);
  console.log(`ok ${step}`);
}
// then print git rev-parse --short HEAD and a note if `git status --porcelain --untracked-files=no` is non-empty; exit 0
```

### Pattern 4: Shared helpers (reuse of `lib/tavus-pal-script.test.ts`)
The existing inline pieces (`lib/tavus-pal-script.test.ts:69-82,89-97`) [VERIFIED] are:
- a `TAVUS_` delete loop;
- `["--dry-run", "--skip-documents"]` with or without `"--outbound"`;
- `/System prompt:\s+(\d+)\s+characters,\s+about\s+(\d+)\s+tokens/`;
- `toBeLessThanOrEqual(5000)`.

They become `offlineEnv`, `dryRunArgs`, `promptTokens` and `PROMPT_TOKEN_LIMIT` (strict `<`). The two tests keep `execFileSync` with `cwd: process.cwd()` and `timeout: 120_000`. Only the inputs change.

### Anti-Patterns to Avoid
- **Literal `consent: true` in the template:** it forges consent.
- **Coercing `"true"` in the route:** the docs show Tavus can send native types. Coercion would accept a model that never produced a boolean.
- **Running the gate from vitest:** the gate runs `npm test`, so it would recurse.
- **`npm run build` with the operator's shell env:** it deploys Convex if `CONVEX_DEPLOY_KEY` is exported.
- **A dry run without `--skip-documents`:** it fetches `${SITE_URL}/ming/kb` over the network (`scripts/tavus-pal.mjs:864-871`). It is still exit 0 on failure, but non-deterministic.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Loading TS helpers from the `.mjs` gate | A transpile step or a duplicated JS copy | `tsImport` from `tsx/esm/api` | Already used by `scripts/tavus-pal.mjs` |
| Reading the authored tool in tests | Copying the template into the test | The AST plus `runInNewContext` idiom (`route.test.ts:193-224`) | Stays in sync with the script without running it |
| Drift row plumbing | New compare helpers | The existing `set`, `compare` and `unknown` in `lib/tavus-drift.ts` | Keeps the unknown-not-drift invariant |
| Type-checking in the gate | A separate `tsc` step | `next build` (fails on TS errors) | FIX-08 names tests, lint and build only |

## Common Pitfalls

### Pitfall 1: The build deploys Convex
**What goes wrong:** `npm run build` runs `npx convex deploy` when `CONVEX_DEPLOY_KEY` is in the env, which is a provider write.
**How to avoid:** `offlineEnv` strips it. A `lib/preflight.test.ts` case pins it.
**Warning signs:** the gate's build output lacks "CONVEX_DEPLOY_KEY not set: building Next.js only".

### Pitfall 2: Credentials in the operator's shell
**What goes wrong:** an operator who has sourced `.env.vercel-prod` (Resend, Supabase service role, Convex deploy key) runs the gate, and a test or the build sees live keys.
**How to avoid:** strip the D-11 list for every child. Tests stub their own env.

### Pitfall 3: The budget is nearly spent
**What goes wrong:** phase 34 prompt edits push meet past 4,999 (12 tokens of headroom).
**How to avoid:** the gate and the test fail. Trim wording; never raise the limit.

### Pitfall 4: Wording versus code at verification
**What goes wrong:** the verifier reads "no `"{consent}"` string template" and fails SC1 against the unchanged template.
**How to avoid:** D-07 amends REQUIREMENTS:19 and ROADMAP:137 in plan 01, citing the docs.

### Pitfall 5: Generated harness files break lint
**What goes wrong:** leftover `qa-harness` `dist/`, `results/` or `shell.html` make `npm run lint` fail (aimee-33 specifics).
**How to avoid:** delete them before the gate. MEETINGS-SETUP's gate section says so.

### Pitfall 6: A known boundary flake
**What goes wrong:** `app/api/sms/inbound/route.test.ts` "future timestamps" can flake under load (aimee-33-CONTEXT specifics). Phase 36 rewrites that route, so it may be gone.
**How to avoid:** if the gate fails only there, re-run the gate once and record both runs.

### Pitfall 7: A placeholder inside a longer string
**What goes wrong:** a future edit such as `consent: "consent:{consent}"` silently stringifies.
**How to avoid:** the pinned template assertion (`route.test.ts:235`) and the render test catch it.

## Code Examples

The drift row test shape follows the existing `lib/tavus-drift.test.ts:327-345` style:
```ts
const parameters = recapParameters(current); // existing helper in lib/tavus-drift.test.ts
(parameters.properties as Record<string, { type?: string }>).summary.type = "number";
expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.types`)).toMatchObject({ status: "drift" });
```
`recapParameters`, `RECAP`, `expected` and `live()` are existing fixtures in that file. Their exact shapes need a re-read at plan time [ASSUMED: fixture names seen at lines 327-353 only].

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Audit F6: `"{consent}"` renders a string | Tavus documents native-type preservation for exact placeholders | Current docs (read 2026-10-13) | No payload change is needed; the requirement wording changes |
| `--check` compares tool names only | Per-tool url, method, auth, parameter and required name sets (phase 33 D-13) | 2026-10-12 | This phase adds declared types |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Tavus runtime behaves as documented: the exact placeholder delivers the native boolean | Finding 1 | The route refuses `"true"` and Ming says the consent line. CALL-05 would show it. Fallback: the D-04 alternative (auto-route body plus `query_params`), still strict. |
| A2 | Behaviour for an omitted required argument (literal placeholder, absent key or null) | Finding 1 | None: every variant is refused and tested |
| A3 | Tavus does not validate or coerce runtime arguments against the schema | Finding 1 | None for safety (fail closed). It only affects how often a yes is lost. |
| A4 | GET `/v2/pals/{id}/tools` returns `parameters.properties[*].type` as authored | Pattern 2 | When absent, the row is unknown, not drift, so `--check` still exits 0 |
| A5 | `npm test` and `next build` need none of the stripped credentials | Pitfall 2 | The gate fails locally; fix by narrowing the strip list, never by passing live keys |
| A6 | `next build` makes no provider write without `CONVEX_DEPLOY_KEY` (only request-time Convex reads exist, e.g. `app/meetings/[token]/page.tsx:35`) | Finding 4 | A write would breach D-02. No build-time write path was found by grep. |
| A7 | Drift test fixture names | Code Examples | A plan-time re-read fixes it |

## Open Questions (RESOLVED)

1. **FIX-01 wording (owner).**
   - What we know: the docs say the exact `"{consent}"` placeholder is the native-type form, so the literal requirement ("no longer templates it as the string `"{consent}"`") would force the less consistent auto-route shape.
   - What's unclear: whether the owner accepts the corrected parenthetical (D-07).
   - Recommendation: proceed with D-04 and D-07. If the owner insists on the literal wording, plan 01 switches to the auto-route alternative, adds a query-param conversation-id read to the route, and keeps the strict check.
   - RESOLVED: D-07 wording approved by the orchestrator as a factual correction grounded in the Tavus tool-delivery docs.
2. **`types` row noise on the live PAL.** Unknown until PROV-05. The row is unknown, not drift, when the field is missing, so it cannot block phase 38 spuriously.
   - RESOLVED: types-row noise disposed as unknown until PROV-05, with the unknown-never-drift default.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| node | gate, PAL script | ✓ | v24.18.0 | — |
| npm | gate steps | ✓ | 11.16.0 | — |
| vitest | tests | ✓ | 5.0.3 | — |
| next | build | ✓ | 16.3.6 | — |
| eslint | lint | ✓ | 9.39.5 | — |
| tsx | `tsImport` | ✓ (devDep ^4.23.15) | — | — |
| git | gated-commit line | ✓ | — | Omit the line |
| Tavus API | — | not used | — | — |

**Missing dependencies with no fallback:** none.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 5.0.3 (projects `convex` edge-runtime, `node`) |
| Config file | `vitest.config.mts` |
| Quick run command | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts lib/tavus-drift.test.ts lib/tavus-pal-script.test.ts lib/preflight.test.ts` |
| Full suite command | `npm test` |
| Phase gate | `npm run preflight` (runs lint, `npm test` and build itself) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FIX-01 SC1 | Authored template plus `consent: true` renders native `true`, which the route forwards to `voice:startVoice` | unit (render-to-route) | `npx vitest run app/api/tavus/tools/voice-followup/route.test.ts` | ✅ file; ❌ new case |
| FIX-01 SC2 | Rendered `"true"`, `false`, `"yes"` and missing (verbatim or dropped) are refused with no Convex call | unit | same | ✅ file; ❌ new cases |
| FIX-01 SC2 | Direct non-`true` bodies refused before backend work | unit | same | ✅ (`route.test.ts:62-137`) |
| FIX-01 (check) | Live `consent` typed `string` is drift; a missing type is unknown | unit | `npx vitest run lib/tavus-drift.test.ts` | ✅ file; ❌ new cases |
| FIX-08 | Helpers strip provider keys, keep `--dry-run --skip-documents`, parse the budget | unit | `npx vitest run lib/preflight.test.ts` | ❌ Wave 0 (new file) |
| FIX-08 SC3 | Both dry runs exit 0 with tokens < 5,000 | subprocess | `npx vitest run lib/tavus-pal-script.test.ts` | ✅ (refactored) |
| FIX-08 SC3 | Tests, lint, build and both dry runs pass together | gate | `npm run preflight` (exit 0) | ❌ (new script) |

### Sampling Rate
- **Per task commit:** the quick run command.
- **Per wave merge:** `npm test`.
- **Phase gate:** `npm run preflight` exits 0 once, recorded in VERIFICATION.md (D-14).

### Wave 0 Gaps
- [ ] `lib/preflight.ts` and `lib/preflight.test.ts`: cover FIX-08's helpers.
- [ ] `scripts/preflight.mjs` and the `package.json` `preflight` script.

## Security Domain

### Applicable ASVS Categories (Level 1)

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | `authorised()` (`x-site-key` or `key`, constant-time `sameKey`) before the body is parsed. Tested in `route.test.ts:139-151`. |
| V3 Session Management | no | — |
| V4 Access Control | yes | Consent gate in the route plus the Convex `secret` guard in `voice:startVoice` |
| V5 Input Validation | yes | Exact `=== true`, no coercion. `v.boolean()` in Convex. Nested envelopes cannot override a refusal. |
| V6 Cryptography | no | Unchanged key derivation (`siteKey`) |
| V14 Configuration | yes | The gate strips provider credentials, prints no secrets (dry-run stdout captured; the hook key is already redacted at `scripts/tavus-pal.mjs:856`), and never deploys |

### Known Threat Patterns

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Forged consent through a literal `true` in the template | Spoofing / Elevation | D-04 rejects it; the render test and the pinned template catch a regression |
| `"true"` string accepted as consent | Tampering | Strict `=== true` in the route and in Convex |
| Live tool re-typed so the model emits strings | Tampering (config drift) | D-08 `types` row in `--check` |
| Accidental provider write during the gate (Convex deploy, Tavus) | Tampering | `offlineEnv` plus `--dry-run --skip-documents`; a test pins the strip list |
| Secret leakage in gate output | Information disclosure | Only step names, budget lines and the commit are printed for the dry runs |

## Sources

### Primary (HIGH confidence)
- Repo files read this session: `scripts/tavus-pal.mjs`, `app/api/tavus/tools/voice-followup/route.ts`, `route.test.ts`, `lib/tavus-tool-body.ts`, `lib/tavus-drift.ts`, `lib/tavus-drift.test.ts:327-353`, `lib/tavus-pal-script.test.ts`, `convex/voice.ts:101-108`, `scripts/build.mjs`, `package.json`, `vitest.config.mts`, `tsconfig.json`, `next.config.ts`, `MEETINGS-SETUP.md`.
- Offline dry runs (Finding 5).

### Secondary (MEDIUM, official docs via the tavus-docs MCP)
- https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery: body rendering, native-type rule, system placeholders, hmac envelope.
- https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool: `parameters` JSON Schema and create-time 400s.
- https://docs.tavus.io/api-reference/tools/create-tool and https://docs.tavus.io/api-reference/pal-tools/list-pal-tools: `body_template`, `query_params` and `parameters` fields.
- `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/typescript.md`: build type-check.

### Tertiary (LOW)
- None. The undocumented runtime behaviours are logged as A1 to A3.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH. Everything is installed and versions were probed.
- Architecture: HIGH. It mirrors existing scripts and test idioms.
- Tavus runtime typing: MEDIUM. The rule is documented and the live proof is deferred to CALL-05.
- Pitfalls: HIGH. Each is grounded in a file read.

**Research date:** 2026-10-13
**Valid until:** 2026-11-12. Re-check the Tavus delivery page if phase 38 slips past that date.
