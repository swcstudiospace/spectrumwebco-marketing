# Login Entry Runbook

Owner runbook for login entry redundancy on https://www.spectrumweb.co. Facts are tied to the repository or to the baseline in section 2. Anything not checked is marked PENDING.

## 1. Status

In the repository (merged layer, inert by default):

- `proxy.ts`: the first step runs `entryRedirect`. A request whose host is listed in `loginEntry.aliases` is redirected to the canonical host. Alias list is empty today.
- `lib/login-entry.ts`: pure helpers. `entryRedirect`, `safeReturnPath`, `probeEntry`, `advance`, `chooseRoute`, `transitionLine`, `maintenanceResponse`.
- `scripts/login-health-check.mjs`: the health checker CLI. It was run against the live canonical host in five cases: fresh start, recovery transition, pin, unknown pin or invalid override, and state-write failure. The unhealthy transition is covered by unit tests only, because the live host was not broken for the check.
- Maintenance route at `/login-unavailable` (`app/login-unavailable/route.ts`, with `route.test.ts`). It returns 503 with `Retry-After: 60` and no internal details. The 60 s value is `MAINTENANCE_RETRY_SECONDS` in `lib/login-entry.ts`.
- `config/login-entry.ts`: `canonical` is `https://www.spectrumweb.co`, `aliases` is `[]`, `entries` is only `primary`, `pinnedEntry` is `null`.
- `.login-entry-state.json` and `.login-entry-override.json` are in `.gitignore`.

Owner-side, not in the repository:

- VPS nginx (the template in section 5 is not applied anywhere known to this repo).
- DNS for any alias host.
- Vercel domain attachment for any alias host.
- The cron entry that runs the checker on the VPS.

The repo layer is inert until an alias is added to `aliases` in `config/login-entry.ts`. With the current empty list, no request is redirected and the checker has only the canonical entry to probe.

The VPS hostname is not in the repository. It is PENDING. Its redirect behaviour is unknown.

## 2. Baseline

Captured 2026-10-15 with read-only curl against https://www.spectrumweb.co:

- `/`, `/login`, and `/login?next=%2Fguides%2Fagents%3Fref%3Dmail` each returned HTTP 200 with zero redirects.
- The `next` parameter survived unchanged in the effective URL.
- `ssl_verify_result` was 0.
- The string `Sign in` is present in the `/login` HTML.
- The VPS URL is PENDING, so its redirect behaviour is unknown.

## 3. How the layers fit

1. Alias redirect (`proxy.ts`, runs first). A GET or HEAD on an alias host gets 302 to the canonical host. Other methods get 307. The path and query are copied byte-for-byte. The target host comes only from config, never from the request. The canonical host is never treated as an alias, so the hop count is one.
2. Strict return-path validator. `safeReturnPath` rejects values that are not a leading-slash path, that start with `//`, that contain a backslash, whitespace or control characters, or that exceed 512 characters. It checks again after percent-decoding and confirms the result resolves on a fixed probe origin. `safeNext` in `lib/http.ts` delegates to it, so the login page, auth callback and confirm routes share one rule.
3. Health checker (`scripts/login-health-check.mjs`). Probes `GET /login` on each entry. Expects status 200 or 302. The marker `Sign in` is checked only on 200. Timeout is 3 s, interval is 10 s. An entry becomes unhealthy after 3 consecutive failures and recovers after 5 consecutive successes. Prints one `route=<name>` or `route=none` line per cycle.
4. Maintenance route (`/login-unavailable`). Returns 503 with `Retry-After: 60` and no internal details. Used when no entry is healthy, and by nginx error pages in section 5.

## 4. Owner steps, in order

a. Attach the alias hostname to the Vercel project.

b. Add that host (with `:port` if non-default) to `aliases` in `config/login-entry.ts`, then deploy.

c. On the VPS, from a checkout, run `node scripts/login-health-check.mjs --once` and read the `route=` line. Then add the same command to cron. The cron entry is owner-owned and PENDING.

d. Apply the nginx template in section 5. It is owner-applied and UNTESTED from this repository.

e. Make DNS changes with a TTL of 60 to 300 s. Keep both the canonical and alias hosts live during cutover.

## 5. nginx template (UNTESTED, owner-applied)

UNTESTED: this block was not run, validated or applied from this repository. Replace `<PRIMARY_UPSTREAM>` and `<ALIAS_HOST>` before use. Run `nginx -t` before reload.

```nginx
# UNTESTED. Owner-applied. Placeholders: <PRIMARY_UPSTREAM>, <ALIAS_HOST>.

limit_req_zone $binary_remote_addr zone=login_entry:10m rate=5r/s;

server {
    listen 443 ssl;
    server_name <ALIAS_HOST>;

    # TLS certificate paths are owner-managed (PENDING).

    proxy_connect_timeout 3s;
    proxy_read_timeout 5s;
    proxy_next_upstream error timeout http_502 http_503 http_504;

    error_page 502 503 504 /login-unavailable;

    location = /login-unavailable {
        internal;
        limit_req zone=login_entry burst=10 nodelay;
        proxy_pass <PRIMARY_UPSTREAM>/login-unavailable;
    }

    location = /login {
        limit_req zone=login_entry burst=10 nodelay;
        proxy_pass <PRIMARY_UPSTREAM>;
    }

    location / {
        proxy_pass <PRIMARY_UPSTREAM>;
    }
}
```

Notes on the block:

- `limit_req` covers `/login` and the maintenance location. The health checker runs on the VPS, not through nginx, so this block does not rate-limit it.
- Whether nginx should proxy to the canonical host or serve the alias redirect itself is PENDING. The repo redirect in `proxy.ts` already handles alias requests once the alias reaches Next.js.

## 6. Session and cookie limits

- Cookies are host-only. They do not follow users across hostnames.
- Sign-in completes only on the canonical host. A user who starts on an alias is sent to the canonical host before sign-in.
- The Supabase redirect allowlist and the OAuth callbacks stay registered for the canonical host only. Do not add an alias to them.

## 7. Manual override

To pin the primary entry, write this to `.login-entry-override.json` at the repository root on the VPS:

```json
{"pinnedEntry":"primary"}
```

The checker re-reads the file every cycle, so no redeploy is needed. Remove the file to resume automatic routing. Confirm the change with the next `route=` line. The file is gitignored.

If the file is present but invalid, the checker logs `reason=override_invalid` and uses `pinnedEntry` from config.

## 8. Verification commands (read-only)

Unit tests:

```sh
npx vitest run lib/login-entry.test.ts lib/proxy-login-entry.test.ts app/login-unavailable/route.test.ts
```

Checker, read-only against the live canonical host, with temp files so the repository is not written:

```sh
node scripts/login-health-check.mjs --once --state /tmp/login-entry-state.json --override /tmp/login-entry-override.json
```

Redirect and TLS check. Never add `-k`:

```sh
curl -sS -o /dev/null -w 'code=%{http_code} hops=%{num_redirects} effective=%{url_effective} ssl=%{ssl_verify_result}\n' 'https://<ALIAS_HOST>/login?next=%2Fguides'
```

Public DNS:

```sh
dig +short @1.1.1.1 <ALIAS_HOST> A
```

## 9. Rollback

For every infrastructure change:

- Alias: remove the alias from `aliases` in `config/login-entry.ts` and deploy. The repo layer returns to inert.
- nginx: restore the saved nginx file, run `nginx -t`, then reload.
- DNS: restore the saved DNS record and its TTL.
- Code: `git revert` the redundancy commit.

## 10. Known dependency

STATE.md records that the Supabase project "Spectrum Web Co" read INACTIVE on 2026-10-14, and that sign-in depends on it. Redirect redundancy does not restore sign-in while auth is down. The maintenance page is the honest fallback.

Re-verify the Supabase project status before relying on sign-in. Current status is PENDING.

## 11. Checking a new hostname (read-only)

Procedure from the `verify-public-hostname-readiness-vps` skill. Local `getent hosts` can return nothing for working hostnames, so do not use it as evidence.

1. Public DNS: `dig +short @1.1.1.1 <host> A`. Compare the answer to the VPS IP. A Cloudflare range (for example 104.21.x or 172.67.x) means the record is proxied, not pointing at the origin.
2. Origin: `ls /etc/nginx/sites-enabled`, `grep server_name` on those files, `ls /etc/letsencrypt/live/<host>`, and `ss -ltnp` to confirm the expected loopback port.
3. Origin TLS: `curl --resolve <host>:443:<VPS_IP> https://<host>/`. A certificate subject mismatch means the vhost and certificate are missing.
4. Edge: `curl -I --resolve <host>:443:<CF_IP> https://<host>/`. A 302 to `/login` with `server: cloudflare` comes from the edge (Access, Worker or redirect rule), not from nginx. It does not prove the origin works.

If the record is proxied, the origin needs a certificate and the Cloudflare SSL mode must be Full (strict), or the record must be switched to DNS-only. The Cloudflare zone is not visible from the box. Ask the owner which SSL mode applies. The Cloudflare SSL mode is PENDING.

## 12. Operator tooling on the VPS

`scripts/xai-login.mjs` listens on 127.0.0.1:56121. A browser on the operator's laptop cannot reach that loopback address. Use one of these:

- Forward the port before opening the printed URL: `ssh -L 56121:127.0.0.1:56121 <vps>`.
- Or paste the full callback URL and run curl on the VPS while the script is still listening: `curl 'http://127.0.0.1:56121/callback?...'`. Keep the query exactly as printed.

Do not paste callback URLs into the repository, a ticket or a log, because they carry sign-in parameters.

## 13. Secrets

- No secret, token or DNS credential goes into the repository, a redirect URL or a log.
- The checker logs only fixed fields: timestamp, level, entry name, transition and fixed reason codes. It never logs a URL, query string, cookie or token.
- `.login-entry-state.json` and `.login-entry-override.json` are gitignored.
