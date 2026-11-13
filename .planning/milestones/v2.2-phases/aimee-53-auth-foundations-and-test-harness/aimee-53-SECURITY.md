---
phase: aimee-53-auth-foundations-and-test-harness
audited: 2026-10-28
status: no critical or high finding; one low finding fixed; residual risks listed
---

# Phase 53: Security

Sources: `review-security.md` (checklist items 5 and 8), `hardening-a-1.1.md`, `review-lenses-1.1.md`, and the code opened for this document: `app/api/auth/event/route.ts`, `lib/auth/core/{log,pending,methods,body,rate-limit}.ts`.

## Trust boundary

1. `POST /api/auth/event`: public, unauthenticated telemetry sink. Anyone can post.
2. Log redaction (`authLog`, `redact`): every string that reaches the log line.
3. Pending-flow record `auth.flow.v1` in browser storage.
4. Availability model: server-side fetches of `/auth/v1/settings`, `/auth/v1/authorize?provider=x` and `/auth/v1/token?grant_type=web3` using the publishable key.

## Assets

Members' privacy (emails, phone numbers, wallet addresses, signatures, tokens); log integrity; the shared Supabase project's rate limits; availability of the login screen.

## Threat table

| # | Boundary | Threat (STRIDE) | Mitigation | Evidence | Residual |
|---|---|---|---|---|---|
| 1 | Event route | Spoofing: fake but well-formed events | None possible without auth; fields are enums and a pattern, so no data is injected | `route.ts:15-24` strict schema | Metric noise; accepted by owner of the log |
| 2 | Event route | Tampering: client forces the user-agent class | `uaClass` derived from the header, never the body; a body `uaClass` is rejected by `.strict()` | `route.ts:62`; test "rejects a uaClass sent by the client" | None |
| 3 | Event route | Tampering: log injection by newline or hostile code | `JSON.stringify` of a closed key list; `code` is an enum | `log.ts:72-81`; test "never logs the client address or a hostile code" | None |
| 4 | Event route | DoS: oversize or chunked body | 1024-byte cap via `readBoundedText` (stream, cancel past limit); 413 no body | `route.ts:10,32-33`, `body.ts:7`; SEC-03 fixed `da4e80c` | None known |
| 5 | Event route | DoS: request flood | 30 per minute per salted-hash client key, 5000-key map with oldest-first eviction, checked before the body is read; 429 no body | `route.ts:11-13,27-28` | Per instance only; off Vercel a spoofed `x-forwarded-for` could rotate keys and evict counters [UNVERIFIED that Vercel overwrites the header] |
| 6 | Event route | Information disclosure: client address in logs | Address is not logged; limiter keys are salted hashes | `rate-limit.ts` (createHash) | None known |
| 7 | Logging | Information disclosure: PII or credential in a log line | Redaction of JWT, email, `0x` + 40 hex, 64-hex runs, 32+ char opaque runs, then phone-like digit runs; `note` redacted then cut to 48; call sites pass reason codes | `log.ts:33-49,52,72-81`; `log.test.ts` | 6-digit codes and short numbers are not redacted; no call site passes one. Free text exists only as `profile <pgrst code>` and masked phone steps (review-security.md, checklist 5) |
| 8 | Pending record | Information disclosure: tokens, signatures, nonces, addresses, phone numbers in storage | Shape, not a blocklist: keys limited to `chain wallet step provider attempt`; values boolean, integer 0-1000 or `^[a-z][a-z0-9_-]{0,23}$`; unknown keys reject the record | `pending.ts:10-12,31-48` | XSS on the origin could still read routing facts |
| 9 | Pending record | Tampering: edited record redirects after sign-in | `returnTo` must equal its own `safeReturnPath`; unexpected keys, bad TTL (`end <= start` or longer than 600 000 ms) reject | `pending.ts:1,54-57` (`returnTo` check per review-security.md, checklist 8) | Same-origin script can still write a valid record |
| 10 | Pending record | Repudiation/staleness: old record resurrects a flow | TTL 10 minutes validated on read and write; corrupt or expired record removed from the store that held it | `pending.ts:148-162` | None known |
| 11 | Availability | Information disclosure: publishable key | The key is public by design (`apikey` header, already in the client); used server-side in probes | `methods.ts:41,57,81` | None; service-role key is not used by this model |
| 12 | Availability | DoS/abuse: the web3 probe spends the Supabase `rate_limit_web3` | Runs only when settings omit `web3*` keys; 3xx counts as live only with an absolute `Location` without `error` | `methods.ts:55`; plan 53-01 threat row (accept), D-12 | Unchanged from before; accepted in the plan |
| 13 | Availability | Spoofing/fail-open: a settings parse error flips methods | Failure branches fall back to email only [INFERENCE from the 46e4b51 report; branch tests in `methods.test.ts`] | `methods.test.ts` | Misreporting costs a wrong key state, not data |

## Security-review checklist (items that apply)

| # | Item | Result | Notes |
|---|---|---|---|
| 5 | Telemetry endpoint and redaction | FINDING, fixed | SEC-03 (low), fixed in `da4e80c`. Schema is strict, `uaClass` header-only, output is a closed-key JSON line, limiter bounded |
| 8 | Client storage | CLEAN | `auth.flow.v1` verdict as rows 8-10; SEC-14 (WalletConnect leftovers) is phase 55 code, closed in `0c870d0` and `3d52053` with a residual for a killed tab never signed out from that browser (`aimee-55-SECURITY.md`, T-55-09) |
| 9 | Secrets exposure | CLEAN | SEC-15 hygiene: untracked `.claude/`, `.vitest/json/output.json`, `convex/_generated/`; no secret-shaped text found; do not `git add -A` |

## Not verified

- Vercel's `x-forwarded-for` handling [UNVERIFIED in the review session].
- No production log inspection; no real-device or real-network test of the endpoint.
- The redaction patterns were reviewed and unit-tested; no fuzzing or adversarial corpus run.
- `npm audit` could not run in the review (no network); not specific to this phase.
- Behaviour of the availability probes against the live project beyond the settings payload cited in the X regression report.

## Acceptance

Residual risks in rows 1, 5, 7 and 12 are accepted by the project owner as recorded by the security review; none was escalated as a blocker. [INFERENCE: the review's verdict lists owner decisions for CAPTCHA, phone provider and wallet disclosures; none of them is in this phase]
