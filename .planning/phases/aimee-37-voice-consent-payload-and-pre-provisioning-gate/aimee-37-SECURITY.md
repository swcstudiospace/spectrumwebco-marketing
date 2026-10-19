---
phase: "37"
slug: "voice-consent-payload-and-pre-provisioning-gate"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-13"
---

# Phase 37 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Tavus LLM argument → body_template render → voice route | Model-supplied consent value crosses from provider delivery into the route | `{tavus_conversation_id}` and `{consent}` placeholders; only native `true` passes |
| live PAL payload → --check comparison | Operator-edited tool schema crosses into drift detection | Live tool parameters and their declared types |
| planning docs → verifier | Wording crosses into acceptance judgment | Plan, CONTEXT and SUMMARY text |
| operator shell env → gate child processes | Live credentials in the shell cross into lint, tests and build | Shell env after `offlineEnv` strips provider and deploy credentials |
| dry-run stdout → gate console output | Prompt and tool payloads cross into operator-visible output | Captured stdout; only step names, token counts and the commit are printed |
| gate exit code → phase 38 provisioning | A false green crosses into live PAL writes | Gate exit status |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-37-01-01 | Spoofing / Elevation of privilege | voice tool body_template | medium | mitigate | Exact single placeholder kept: `scripts/tavus-pal.mjs:798` `body: { conversation_id: "{tavus_conversation_id}", consent: "{consent}" }`, with schema `consent` `type: "boolean"` (`:790-791`); pinned template assertion `route.test.ts:257-273` (exact `body_template`, `required: ["consent"]`, no `consent.default`); render-to-route proof via the test-local renderer (`route.test.ts:199`, `renderedVoiceBody` `:250`): native true reaches `voice:startVoice` (`:275-281`) and rendered refusals hold (`:284-298`); the template is untouched by 4c5138e, 1b7e428 and dfdcfd1 (D-04) | closed |
| T-37-01-02 | Tampering | voice route consent check | medium | mitigate | Route `app/api/tavus/tools/voice-followup/route.ts:10` `if (args.consent !== true)` runs before the conversation lookup and any `loadTool`; Convex `convex/voice.ts:102` `consent: v.boolean()` and `:105` `if (args.consent !== true)`; refusal tables `route.test.ts:62-85` (absent, false, null, "true", "false", "yes", 1, 0, "", {}, [true], "{consent}", none calling `callTool`), `:87-105` unusable bodies, `:127-136` envelope overrides, `convex/meetings.test.ts:1161-1190,1210-1211`; route, `lib/tavus-tool-body.ts` and `convex/voice.ts` unchanged in all four commits | closed |
| T-37-01-03 | Tampering | live tool schema drift | medium | mitigate | `tools.<name>.types` row (`lib/tavus-drift.ts:189-240`, `set(...)` over typed carried names at `:240`); `hasDrift` (`:357`); `--check` exits 1 on drift (`scripts/tavus-pal.mjs:1392`); the voice tool is in the compared set (`tools: [recapTool, lookupTool, ...meetingTools]`, `:1366`); tests `lib/tavus-drift.test.ts:371-387` (re-typed parameter drifts), `:389-401` (missing type is unknown, not drift), `:416-435`, `:437-458`. Review fix WR-01 (dfdcfd1): the row compares only typed authored names, so an untyped property never prints `key:null` (see Advisory A3) | closed |
| T-37-01-04 | Spoofing | unauthenticated tool POST | high | mitigate | `route.ts:8` `if (!authorised(request)) return unauthorised();` runs before `request.json()` (`:9`); `authorised` (`lib/tavus-tool-body.ts:31-41`) and the 401 path (`:43-45`) are unchanged; test `route.test.ts:139-151`: with no key or a wrong key, every consent shape gets an empty 401 with no `request.json` or `callTool` call; no phase commit touches the route or `tavus-tool-body.ts` | closed |
| T-37-01-SC | Tampering (supply chain) | npm installs | low | accept | `git diff 4c5138e^ cb7a15d -- package.json package-lock.json` shows only the added `"preflight"` script line, with no dependency or lockfile change; `tsx` was already a dependency (`package.json:42`) (see Accepted Risks Log AR-37-01) | closed |
| T-37-02-01 | Tampering | gate build step | high | mitigate | `scripts/preflight.mjs:12` `const env = offlineEnv(process.env)`, passed to every child: dry runs (`:25-26`), lint/test/build (`:39`), git (`:46`, `:53`); strip list `lib/preflight.ts:12-21` covers `TAVUS_`, `MOBILE_MESSAGE_`, `HINDSIGHT_` plus CONVEX_DEPLOY_KEY, RESEND_API_KEY, SUPABASE_SERVICE_ROLE_KEY, AI_GATEWAY_API_KEY, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN and CONTACT_WEBHOOK_URL; exact-match pin `lib/preflight.test.ts:5-24` (includes CONVEX_DEPLOY_KEY), no input mutation `:26-32`; `scripts/build.mjs` picks the deploy branch only from `Boolean(process.env.CONVEX_DEPLOY_KEY)`, else `npx next build`; no dotenv loader in scripts, lib or the vitest config. Review fix IN-02 (dfdcfd1): the gate sets `env["NEXT_TELEMETRY_DISABLED"] = "1"` for its children (D-11; see Advisories A1, A2) | closed |
| T-37-02-02 | Tampering | gate dry-run steps | high | mitigate | One helper, `dryRunArgs` (`lib/preflight.ts:35-37`), always returns `--dry-run --skip-documents` (plus `--outbound` for voice), used by the gate (`preflight.mjs:25`) and both dry-run tests (`lib/tavus-pal-script.test.ts:72,94`), pinned at `lib/preflight.test.ts:35-40`; the dry-run branch (`tavus-pal.mjs:862-926`) calls `fetchManifest` only when `!skipDocuments` and exits at `:926` before `api()` at `:934`; `--connector-add` (`:104-112`) is never passed; vitest includes only `lib/`, `app/` and `convex/` tests (`vitest.config.mts:13,21`) and no test imports or spawns `scripts/preflight.mjs` | closed |
| T-37-02-03 | Information disclosure | gate console output | medium | mitigate | The dry-run `spawnSync` (`preflight.mjs:25-30`) sets no `stdio`, so output is piped, never echoed; the gate prints only `ok ${step}: about ${tokens} tokens` (`:35`), `FAIL <step> (exit N)` (`:19`), `ok ${step}` (`:41`), `gated commit ${commit}` (`:50`) and a fixed dirty-tree note (`:57`); lint/test/build inherit stdio (`:39`) as the plan allows; the dry-run hook key is redacted by `redactTool` (`tavus-pal.mjs:851-860`). Review fix WR-02 (dfdcfd1): the closing git calls are guarded and fail through `FAIL gated-commit` / `FAIL dirty-tree` lines, not a stack | closed |
| T-37-02-04 | Tampering | prompt budget overrun | low | mitigate | `PROMPT_TOKEN_LIMIT = 5000` (`lib/preflight.ts:7`, pinned at `lib/preflight.test.ts:44`); the gate fails on `tokens === null \|\| tokens >= PROMPT_TOKEN_LIMIT` (`preflight.mjs:34`); shared test `expect(tokens).toBeLessThan(PROMPT_TOKEN_LIMIT)` (`lib/tavus-pal-script.test.ts:82`), with a missing budget line throwing at `:81`; no other prompt-budget check or `<=` variant in the repo; headroom recorded in CONTEXT D-12 and the 02-SUMMARY run (meet 4,987, voice 4,979, exit 0 at 1b7e428; see Advisory A4) | closed |
| T-37-02-SC | Tampering (supply chain) | npm installs | low | accept | Same dependency diff as T-37-01-SC: no dependency, devDependency or lockfile change across 4c5138e^..cb7a15d (see Accepted Risks Log AR-37-02) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

Review fixes: the code-review fixes landed in dfdcfd1 ("fix(37): review fixes: typed-only carried names, guarded git steps, telemetry off"). WR-01: typed-only carried names (T-37-01-03). WR-02: guarded git steps (T-37-02-03). IN-02: Next telemetry disabled in the gate (T-37-02-01).

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-37-01 | T-37-01-SC | Per D-03, plan 01 runs no package-manager install, so the package-legitimacy gate does not trigger; `package.json` and `package-lock.json` have no dependency changes across the phase commits | Plan threat model (aimee-37-01-PLAN.md), confirmed by gsd-security-auditor | 2026-10-13 |
| AR-37-02 | T-37-02-SC | Per D-03, plan 02 runs no package-manager install, so the package-legitimacy gate does not trigger; only the `preflight` script entry was added to `package.json`, and `tsx` was already present | Plan threat model (aimee-37-02-PLAN.md), confirmed by gsd-security-auditor | 2026-10-13 |

---

## Advisories

Disposition: noted, not blocking. Recorded verbatim from the gsd-security-auditor report.

- **A1 (strip list vs `.env.example`):** Four app-internal shared secrets reach every child: `SITE_SERVER_SECRET`, `SEND_EMAIL_HOOK_SECRET`, `SEND_SMS_HOOK_SECRET` and `CRON_SECRET`. This is intentional: PATTERNS gotcha 11, and `lib/preflight.test.ts:23` pins `SITE_SERVER_SECRET` as kept. None is an outbound provider or deploy credential. The dry run redacts the derived key, and the tests stub their own values. So "every credential named in `.env.example`" holds for provider and deploy credentials, not literally for every secret. `GOOGLE_CLIENT_ID` and `NEXT_PUBLIC_*` are public config.
- **A2 (dotenv auto-load):** `next build` loads `.env.local` and `.env.production` after the gate strips the env, so a provider key placed there would reach the build child despite `offlineEnv`. This does not reopen T-37-02-01: `scripts/build.mjs` picks the deploy branch from `process.env` before Next loads dotenv, and no build-time provider write exists (RESEARCH A6). Locally `.env.local` holds none of the stripped names; only `.env.vercel-prod` does, and Next does not auto-load it.
- **A3 (T-37-01-03 test fixture):** The drift test proves the re-type on the recap tool (`summary` changed to `number`), not on a `consent`-named fixture. The mechanism is generic and the voice tool is compared (`tavus-pal.mjs:1366`). For the voice tool, a live extra untyped property makes the `types` row `unknown`, but it drifts on the `parameters` row instead, so `--check` still exits 1.
- **A4 (evidence currency):** The recorded exit-0 gate run is at 1b7e428. dfdcfd1 then changed `scripts/preflight.mjs` (telemetry off, guarded git steps), and no later `npm run preflight` run is recorded in the SUMMARY. The orchestrator may want a fresh zero-exit run at HEAD before phase 38.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 10 | 10 | 0 | gsd-security-auditor (ASVS level 1, block_on high; phase commits 4c5138e, 1b7e428 and dfdcfd1 through cb7a15d; 8 mitigate verified in code, 2 accept logged above as AR-37-01 and AR-37-02; review fixes WR-01, WR-02 and IN-02 from dfdcfd1; four non-blocking advisories, A1 to A4) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-13
