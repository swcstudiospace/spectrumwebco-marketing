# Phase 37: Voice Consent Payload and Pre-Provisioning Gate - Pattern Map

**Mapped:** 2026-10-13
**Files analyzed:** 12 (3 new, 9 modified)
**Analogs found:** 12 / 12 (every analog below is git-tracked; checked with `git ls-files`)

## File Classification

| New/Modified File | Plan | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|---|
| `app/api/tavus/tools/voice-followup/route.test.ts` (modify) | 01 | test | request-response | same file, lines 108-124 (forward table) + 192-241 (AST eval) | exact |
| `lib/tavus-drift.ts` (modify) | 01 | utility (pure compare) | transform | same file, `oneToolRows` lines 111-172 (`parameters`/`required` rows) | exact |
| `lib/tavus-drift.test.ts` (modify) | 01 | test | transform | same file, lines 327-359 (parameter/required row tests) | exact |
| `.planning/REQUIREMENTS.md` (modify, line 19) | 01 | docs | - | n/a (text replacement, D-07) | n/a |
| `.planning/ROADMAP.md` (modify, line 137) | 01 | docs | - | n/a (text replacement, D-07) | n/a |
| `MEETINGS-SETUP.md` (modify lines 90, 271 in plan 01; 60-66, 93 in plan 02) | 01 + 02 | docs | - | same file, "Checking the live PAL" (line 90) and "Preview the whole payload" (lines 60-64) | exact |
| `lib/preflight.ts` (new) | 02 | utility (node-only helpers) | transform | `lib/webhook.ts` (exported constant + pure functions), `lib/ming-kb.ts` (node-only lib loaded by the script via `tsImport`) | role-match |
| `lib/preflight.test.ts` (new) | 02 | test | transform | `lib/webhook.test.ts` (pure helper unit test, relative import) | role-match |
| `lib/tavus-pal-script.test.ts` (modify lines 66-124) | 02 | test | subprocess / file-I/O | same file | exact |
| `scripts/preflight.mjs` (new) | 02 | operator CLI script | batch (sequential child processes) | `scripts/build.mjs` (spawnSync + win32 shell), `scripts/convex-env.mjs` (per-step `set`/`FAIL` lines + exit code), `scripts/tavus-pal.mjs:1-14` (`tsImport`) | role-match (composite) |
| `package.json` (modify `scripts`) | 02 | config | - | existing `"build": "node scripts/build.mjs"` / `"convex:env": "node scripts/convex-env.mjs"` | exact |
| `scripts/tavus-pal.mjs` | - | NOT modified (D-04) | - | read-only source for the AST eval and the dry run | - |

`app/api/tavus/tools/voice-followup/route.ts`, `lib/tavus-tool-body.ts` and `convex/voice.ts` do not change (D-05).

## Pattern Assignments

### `app/api/tavus/tools/voice-followup/route.test.ts` (test, request-response) - plan 01, D-06

**Analog:** the same file. Reuse its imports, its `call()` request builder, its `callTool` mock and its AST-eval block. Add no imports: `readFileSync`, `runInNewContext`, `ts`, `SAY`, `POST`, `callTool` are already in scope.

**Imports and request builder** (lines 1-26), copy nothing, already present:
```ts
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/voice-followup");
  url.searchParams.set("key", siteKey("tavus"));
  return new Request(url, { method: "POST", body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});
```

**AST evaluation of the authored tool** (lines 193-226). Today it is inline inside the single `it`. Lift lines 195-226 into a describe-local helper (e.g. `authoredVoiceTool(): unknown`) and call it from both the existing pinning test and the new render tests. The existing `toMatchObject` and `not.toHaveProperty(...default)` assertions (lines 227-239) stay byte-identical.
```ts
    // Evaluate only the factory and this tool expression, never the script's live sync entry point.
    const path = `${process.cwd()}/scripts/tavus-pal.mjs`;
    const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const factory = source.statements.find(
      (node): node is ts.FunctionDeclaration => ts.isFunctionDeclaration(node) && node.name?.text === "midCallTool",
    );
    let voiceTool: ts.CallExpression | undefined;
    for (const statement of source.statements) {
      ... // finds the midCallTool({ name: "swc_prepare_voice_followup", ... }) element of meetingTools
    }
    if (!factory || !voiceTool) throw new Error("Voice tool definition missing");
    const generated: unknown = runInNewContext(
      `${factory.getText(source)}\nJSON.stringify(${voiceTool.getText(source)})`,
      { siteUrl: "https://example.test", hookKey: "fixture-key" },
      { timeout: 1000 },
    );
    if (typeof generated !== "string") throw new Error("Tool configuration was not serialized");
    const tool: unknown = JSON.parse(generated);
```

**Accept assertion to mirror** (lines 108-124, forward table) for the `consent: true` render case:
```ts
    callTool.mockImplementation(async (kind) => (kind === "query" ? { id: "meet1" } : { ok: true }));
    const res = await POST(call(body));
    expect(await res.json()).toEqual({ ok: true, say: SAY.voiceReady });
    expect(callTool.mock.calls).toEqual([
      ["query", "draft:meetingForVoice", { secret: "route-test-secret", conversationId: "conv1" }],
      ["action", "voice:startVoice", { secret: "route-test-secret", id: "meet1", consent: true }],
    ]);
```

**Refusal assertion to mirror** (lines 62-85, refusal table) for the `"true"`, `false`, `"yes"`, verbatim-placeholder and dropped-key render cases. Keep the "existing room" mock so a leak would be visible:
```ts
    callTool.mockImplementation(async (kind) =>
      kind === "query"
        ? { id: "meet1", email: "private@example.test", phone: "+61400000000" }
        : { ok: true, duplicate: true, url: "https://tavus.daily.co/private-room" },
    );
    const res = await POST(call({ conversation_id: "conv1", consent }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false, reason: "consent", say: SAY.voiceConsent });
    expect(callTool).not.toHaveBeenCalled();
```

**Renderer** (no repo analog; take it from RESEARCH Pattern 1, test-local, with a comment citing https://docs.tavus.io/sections/conversational-video-interface/pal/llm-tool-delivery). Use `it.each` tables like the file already does, with `"conv1"` as `tavus_conversation_id`.

---

### `lib/tavus-drift.ts` (utility, transform) - plan 01, D-08

**Analog:** `oneToolRows` in the same file (lines 111-172). Add a sixth row, `tools.${name}.types`, after `required`, built only from the existing helpers `compare`, `unknown`, `set`, `show`, `isStringList` (lines 82-104). No new compare helper.

**Live/authored property extraction to reuse** (lines 145-152):
```ts
  const wantProperties =
    tool.parameters?.properties && typeof tool.parameters.properties === "object" && !Array.isArray(tool.parameters.properties)
      ? Object.keys(tool.parameters.properties)
      : [];
  const properties: unknown =
    parameters && typeof parameters === "object" && "properties" in parameters ? parameters.properties : undefined;
  const gotProperties =
    properties && typeof properties === "object" && !Array.isArray(properties) ? Object.keys(properties) : properties;
```

**Empty-both-sides ok and unknown-not-drift idiom to mirror** (lines 165-170):
```ts
    // A name set where both sides agree on empty stays ok; anything the live
    // payload does not report stays unknown, never drift.
    gotProperties === undefined && wantProperties.length === 0
      ? compare(`tools.${name}.parameters`, true, "(none)", "(none)")
      : set(`tools.${name}.parameters`, wantProperties, gotProperties),
    required === undefined && wantRequired.length === 0
      ? compare(`tools.${name}.required`, true, "(none)", "(none)")
      : set(`tools.${name}.required`, wantRequired, required),
```

**Helpers** (lines 82-104):
```ts
const show = (values: string[]) => (values.length ? [...values].sort().join(", ") : "(none)");
const unknown = (field: string, expected: string, live = UNREPORTED): DriftRow => ({ field, status: "unknown", expected, live });
const compare = (field: string, same: boolean, expected: string, live: string): DriftRow => ({ field, status: same ? "ok" : "drift", expected, live });
const set = (field: string, expected: string[], live: unknown): DriftRow =>
  isStringList(live) ? compare(field, sameSet(expected, live), show(expected), show(live)) : unknown(field, show(expected));
```
Build `name:type` pair lists, then pass the live list (or a non-list sentinel such as `undefined` when any live property lacks a string `type`) to `set`, so the unknown path is the existing one.

**Comments to update:** the block at lines 105-110 ("Only documented ... the parameter and required name sets") must name the declared parameter types; "Five definition rows" becomes six. The `AuthoredTool.parameters` doc comment (line 12: "only the property and required name sets enter the comparison") also needs the types clause.

---

### `lib/tavus-drift.test.ts` (test, transform) - plan 01, D-08

**Analog:** the same file, lines 327-359 (parameter and required name tests).

**Fixture helpers to reuse** (lines 111-157): `RECAP`, `LOOKUP`, `expected`, `live()`, `recapApi()`, `recapParameters()`. Fixture tools (lines 18-55): recap has `summary`/`constraints` (`type: "string"`), lookup has `plan` (`type: "string"` + `enum`). Neither fixture has a parameterless tool.

**Test shape to copy** (lines 347-358):
```ts
  it("flags missing and extra required names", () => {
    const current = live();
    const parameters = recapParameters(current);
    parameters.required = ["summary"];
    expect(diffPal(expected, current).find((row) => row.field === `tools.${RECAP}.required`)).toMatchObject({
      status: "drift",
      expected: "constraints, summary",
      live: "summary",
    });
    ...
    expect(hasDrift(diffPal(expected, current))).toBe(true);
  });
```
Mutate a live type via `(parameters.properties as Record<string, { type?: string }>).summary.type = "number"` (FixtureTool types properties as `Record<string, unknown>`); delete `type` for the unknown case.

**Unknown-never-drift shape** (lines 361-374): assert `status: "unknown"` and `hasDrift(rows)).toBe(false)`.

---

### `lib/preflight.ts` (utility, transform; node-only) - plan 02, D-12

**Analog:** `lib/webhook.ts` (exported constant beside pure exported functions, no framework imports):
```ts
export const WEBHOOK_TOLERANCE_SECONDS = 5 * 60;

export function webhookKeys(secret: string | undefined) {
  return (secret ?? "")
    .split("|")
    ...
}
```
and `lib/ming-kb.ts` (a `lib/*.ts` module the script loads through `tsImport`, `scripts/tavus-pal.mjs:13`). The module needs no imports: `NodeJS.ProcessEnv` comes from `@types/node`. Keep it free of `@/` path aliases so `tsImport` from the `.mjs` gate resolves it without relying on tsconfig paths.

**Code to move here** (from `lib/tavus-pal-script.test.ts:69-82`): the `TAVUS_` delete loop, the two arg arrays, and the regex `/System prompt:\s+(\d+)\s+characters,\s+about\s+(\d+)\s+tokens/` (group 2 is the token count). The line it parses is printed once per run at `scripts/tavus-pal.mjs:924`:
```js
  console.log(`\nSystem prompt: ${systemPrompt.length} characters, about ${Math.round(systemPrompt.length / 4)} tokens (Tavus recommends staying under 5,000).`);
```

---

### `lib/preflight.test.ts` (test, transform) - plan 02, D-12

**Analog:** `lib/webhook.test.ts:1-4` (relative import of the module under test, vitest only):
```ts
import { describe, expect, it } from "vitest";
import { verifyWebhook, WEBHOOK_TOLERANCE_SECONDS } from "./webhook";
```
Collected by the `node` project (`vitest.config.mts`: `include: ["lib/**/*.test.ts", "app/**/*.test.ts"]`). Pure inputs only; no subprocess, no `process.env` mutation (pass a literal object to `offlineEnv`).

---

### `lib/tavus-pal-script.test.ts` (test, subprocess) - plan 02, D-12

**Analog:** the same file. Current inline code to replace (lines 66-84):
```ts
  it("keeps both dry-run prompts within the 5,000-token budget", () => {
    const env = { ...process.env };
    for (const key of Object.keys(env)) {
      if (key.startsWith("TAVUS_")) delete env[key];
    }
    for (const args of [["--dry-run", "--skip-documents"], ["--dry-run", "--skip-documents", "--outbound"]]) {
      const output = execFileSync("node", ["scripts/tavus-pal.mjs", ...args], {
        cwd: process.cwd(),
        env,
        encoding: "utf8",
        timeout: 120_000,
      });
      const match = output.match(/System prompt:\s+(\d+)\s+characters,\s+about\s+(\d+)\s+tokens/);
      if (!match) throw new Error(`budget line missing for ${args.join(" ")}`);
      expect(Number(match[2])).toBeLessThanOrEqual(5000);
    }
  });
```
and lines 86-97 (second test: same loop, then `env.TAVUS_CONFERENCING = "on"` etc. on top, then `const args = ["scripts/tavus-pal.mjs", "--dry-run", "--skip-documents", ...(outbound ? ["--outbound"] : [])];`). Target: `env = offlineEnv(process.env)`, `args = dryRunArgs(outbound)`, `tokens = promptTokens(output)`, `expect(tokens).toBeLessThan(PROMPT_TOKEN_LIMIT)`. Keep `execFileSync("node", ..., { cwd: process.cwd(), env, encoding: "utf8", timeout: 120_000 })`. Rename the first test (it now says "under", not "within"). Import with `@/lib/preflight` or `./preflight` (the file already mixes: `@/convex/lib/draft`).

---

### `scripts/preflight.mjs` (operator CLI, batch) - plan 02, D-09 to D-11

**Analog 1 - TS loading:** `scripts/tavus-pal.mjs:1-14`:
```js
import { tsImport } from "tsx/esm/api";

const load = (path) => tsImport(path, import.meta.url);
const [ ..., { attachedSkills, diffPal, hasDrift }, ... ] =
  await Promise.all([
    ...
    load("../lib/tavus-drift.ts"),
    ...
  ]);
```

**Analog 2 - spawning npm/npx portably:** `scripts/build.mjs` (whole file):
```js
import { spawnSync } from "node:child_process";

const run = (cmd, args) => spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" }).status ?? 1;

const deploy = Boolean(process.env.CONVEX_DEPLOY_KEY);
if (!deploy) console.warn("CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed.");

process.exit(deploy ? run("npx", ["convex", "deploy", ...]) : run("npx", ["next", "build"]));
```
Copy the `run` shape (add `env`), including `shell: process.platform === "win32"` for `npm`, and `.status ?? 1`.

**Analog 3 - per-step status lines and exit code:** `scripts/convex-env.mjs:28-38`:
```js
let failed = 0;
for (const key of KEYS) {
  ...
  const res = spawnSync("npx", ["convex", "env", "set", ...prod, key, values[key]], { stdio: ["ignore", "ignore", "inherit"] });
  console.log(res.status === 0 ? `set   ${key}` : `FAIL  ${key}`);
  if (res.status !== 0) failed++;
}
process.exit(failed ? 1 : 0);
```
The gate differs: stop at the first failure (D-10), print `ok <step>` / `FAIL <step> (exit N)`.

**Core flow:** RESEARCH Pattern 3. Dry runs use `spawnSync("node", dryRunArgs(outbound), { env, encoding: "utf8", timeout: 120_000 })` (captured, never echoed); lint/test/build use `stdio: "inherit"`. Final lines: `git rev-parse --short HEAD` and a note when `git status --porcelain --untracked-files=no` is non-empty (informational).

---

### `package.json` (config) - plan 02, D-09

**Analog** (current `scripts`):
```json
    "build": "node scripts/build.mjs",
    ...
    "convex:env": "node scripts/convex-env.mjs"
```
Add `"preflight": "node scripts/preflight.mjs"`. No dependency change (D-03).

---

### `MEETINGS-SETUP.md` (docs)

- Plan 01, line 90 ("Checking the live PAL"): extend the per-tool comparison sentence with declared parameter types; keep the "unknown, never drift" wording style already used there.
- Plan 01, line 271 (Voice follow-up): replace "Its body template is `consent: "{consent}"`; the delivered value must remain native boolean ..." per D-07; keep "live delivery unproven until CALL-05".
- Plan 02, insert `### Pre-provisioning gate` after the "Preview the whole payload" fenced block (lines 60-64) and before "Create Ming" (line 66). House style for commands: a sentence ending in a colon, then a bare fenced block with no language tag:
```
Preview the whole payload without calling Tavus:

```
node scripts/tavus-pal.mjs --dry-run
```
```
- Plan 02, line 93 ("Cutting over to a new PAL", step 1): prefix "After `npm run preflight` exits 0,".

### `.planning/REQUIREMENTS.md:19` and `.planning/ROADMAP.md:137` (docs, plan 01, D-07)

Exact current strings to replace:
- REQUIREMENTS:19: `(the script no longer templates it as the string `"{consent}"`)`
- ROADMAP:137: `(no `"{consent}"` string template)`

## Shared Patterns

### Script guards never import `scripts/tavus-pal.mjs`
**Source:** `lib/tavus-pal-script.test.ts:8-15`, `route.test.ts:193-224`
**Apply to:** route.test.ts render test. Read as text, evaluate one AST node with `runInNewContext`; importing the script runs it.
```ts
// The PAL script runs on import (top-level await, argv handling, main()),
// so these guards read it as text and evaluate single AST nodes, never the module.
```

### Unknown, never drift
**Source:** `lib/tavus-drift.ts:3-4`
**Apply to:** the `types` row and its tests.
```ts
// Missing or unreadable live data is reported as "unknown", never as drift, so a partial API response cannot fail --check.
```

### Offline child processes
**Source:** `lib/tavus-pal-script.test.ts:67-75` (keyless env + `--skip-documents`), `scripts/build.mjs` (deploy only with `CONVEX_DEPLOY_KEY`)
**Apply to:** `lib/preflight.ts`, `scripts/preflight.mjs`, `lib/tavus-pal-script.test.ts`.

### Env-name guard
**Source:** `lib/env-example.test.ts:33-40` scans every non-test `.ts`/`.tsx`/`.mjs` under `lib`, `app`, `components`, `emails`, `convex`, `scripts` for `process.env.NAME`, `env.NAME` and `env("NAME")`, and fails on any name missing from `.env.example`.
**Apply to:** `lib/preflight.ts`, `scripts/preflight.mjs`. Keep the strip list as string literals / prefixes in an array, never `env.CONVEX_DEPLOY_KEY`-style member reads. (All D-11 names are already in `.env.example` lines 17-67, so a member read would pass today, but string lists keep the scanner out of it.)

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| render helper inside `route.test.ts` | test helper | transform | No Tavus template renderer exists in the repo; use RESEARCH Pattern 1 |
| `scripts/preflight.mjs` stop-at-first-failure orchestration | CLI | batch | No multi-step gate exists; compose build.mjs + convex-env.mjs + tavus-pal.mjs header |

## Planner Gotchas

1. **Drift test field lists are ordered and duplicated.** `FIELDS` (`lib/tavus-drift.test.ts:114-145`) and the unknown list in "marks a missing live field unknown, never drift" (lines 196-215) each enumerate every per-tool row in order. A sixth row means inserting `tools.${RECAP}.types` and `tools.${LOOKUP}.types` after each `.required` in both arrays, and with `liveTools: null` the new row must come out `unknown`.
2. **Double-counting with the `parameters` row.** RESEARCH Pattern 2 compares full `name:type` pair sets, so a missing or extra parameter name would drift on both `.parameters` and `.types`. D-08 says "each declared parameter's type"; decide explicitly. Comparing only declared names that the live payload carries (missing/extra names left to `.parameters`) avoids the double row. Also decide whether an extra live property without `type` makes the row unknown (D-08 says "a live property").
3. **Real parameterless tool exists.** `swc_readback` has `properties: {}` (`scripts/tavus-pal.mjs:740`); live Tavus may return `{}` or omit `properties`. Mirror the `(none)`/`(none)` ok branch. The fixtures have no such tool, so add one to the D-08 "no typed parameter stays ok" test without breaking `FIELDS` (or build a local `expected` copy).
4. **Recap has a non-string type.** The recap questions parameter is `type: "array"` (`scripts/tavus-pal.mjs:631`), so "consent is the only non-string parameter" is true only for the meeting tools; the row must not special-case strings.
5. **`AuthoredTool.parameters.properties` is `unknown`** (`lib/tavus-drift.ts:13`); narrow each property before reading `.type`. `strict` TS plus `eslint-config-next/typescript` (no `any`) apply, and `next build` type-checks every `**/*.ts` including tests (`tsconfig.json` include).
6. **Lift, don't copy, the AST eval.** The render tests and the pinning test must share one helper from `route.test.ts:195-226`; the pinning assertions (lines 227-239) stay unchanged. `const path` is local there (the file has no `path` import), keep it that way.
7. **Dropped-key and verbatim-placeholder cases are already covered** by the refusal table (`"absent"` and `"unresolved placeholder"`, lines 63 and 74); the new cases still go through the renderer so the template is what is proven.
8. **Budget rule tightens.** `toBeLessThanOrEqual(5000)` (line 82) becomes `< PROMPT_TOKEN_LIMIT`. Measured 4,987 (meet) and 4,979 (voice): phase 34 prompt edits have 12 and 20 tokens of headroom. Never raise the limit.
9. **Second dry-run test sets `TAVUS_CONFERENCING*` after `offlineEnv`** (lines 94-96). Keep that order; `offlineEnv` must return a fresh copy, not mutate `process.env`.
10. **Gate spawn details.** Use `shell: process.platform === "win32"` for `npm` (as `scripts/build.mjs`). `spawnSync(...).status` is `null` on timeout or signal, so use `?? 1` and check `run.error`. The captured dry-run stdout is the full prompt plus every tool JSON; `spawnSync` default `maxBuffer` is 1 MiB, so set a generous `maxBuffer` (an overflow returns `ENOBUFS` with a null status).
11. **Never print the dry-run stdout.** It contains the prompt and tool payloads; only the two budget lines are echoed (D-10). `SITE_SERVER_SECRET` is not stripped (tests stub it; the dry run redacts the derived key at `scripts/tavus-pal.mjs:856`).
12. **The gate is not a vitest file and must not be imported by one** (it runs `npm test`). `scripts/` is outside the vitest include, but it IS linted (`eslint.config.mjs` has no `scripts/**` ignore), so `scripts/preflight.mjs` must pass `npm run lint`; top-level `await` is fine in `.mjs` (precedent: `scripts/tavus-pal.mjs:5`).
13. **Env-name scanner** (`lib/env-example.test.ts`): avoid `env.NAME` / `process.env.NAME` member reads in `lib/preflight.ts` and `scripts/preflight.mjs`; use string lists and prefix checks.
14. **`MEETINGS-SETUP.md` is edited by both plans**, so plan 02 depends on plan 01 (wave 2). Line numbers shift after plan 01's edits at lines 90 and 271; anchor plan 02's edits on headings/text ("Preview the whole payload without calling Tavus:", "### Cutting over to a new PAL"), not line numbers.
15. **D-07 is owner-to-confirm.** If the owner rejects it, plan 01 switches to the auto-route fallback (route reads the conversation id from `query_params`), which touches `scripts/tavus-pal.mjs`, `route.ts` and the pinning test; the current pattern map assumes D-07 is accepted.
16. **Gate run (D-14) must happen last**, after FIX-01..07 and OPTIN-01..05 are merged; delete leftover `qa-harness` `dist/`, `results/`, `shell.html` first (they break lint), and if only `app/api/sms/inbound/route.test.ts` "future timestamps" fails, re-run once and record both runs.

## Metadata

**Analog search scope:** `app/api/tavus/tools/voice-followup/`, `lib/`, `scripts/`, `package.json`, `vitest.config.mts`, `tsconfig.json`, `eslint.config.mjs`, `.env.example`, `MEETINGS-SETUP.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`
**Files scanned:** 20
**Pattern extraction date:** 2026-10-13
