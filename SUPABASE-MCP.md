# Supabase MCP setup (spectrumwebco-marketing)

Connects AI tooling (Muse, Claude Code, Cursor, any MCP host) directly to our
Supabase projects, so project info, schemas, and rows can be pulled live
instead of copied by hand from the dashboard. Read-only by default.

## 1. Create a Personal Access Token (one time, ~2 min)

1. Sign in at <https://supabase.com/dashboard> as the org owner.
2. Click your avatar (bottom-left) → **Access Tokens** → **Generate new token**.
3. Name it `mcp-marketing-read` (so it is identifiable later) and copy the
   `sbp_…` value. It is shown once.

## 2. Export the token on your machine (never commit it)

```bash
# ~/.bashrc or ~/.zshrc (pick the file your shell loads)
export SUPABASE_ACCESS_TOKEN="sbp_paste_token_here"
```

Then reload (`source ~/.bashrc`) and confirm the current shell has it
without printing the secret:

```bash
[ -n "$SUPABASE_ACCESS_TOKEN" ] && echo "token present"
```

Then **launch your AI host from that same terminal** (`muse`, `claude`,
`cursor .`, …) so the host process inherits the variable, and restart it if
it is already running. The token stays on your machine: `.mcp.json` carries
no secret — the server inherits it from the host process env.

> Put the export *above* the `[ -z "$PS1" ] && return` early-return line near
> the top of `~/.bashrc`. Anything below it loads only in interactive shells.
> Hosts started from a GUI launcher/dock never source `~/.bashrc` at all, so
> always start the host from a terminal after reloading. (A `${VAR}` reference
> with no default inside `.mcp.json` is a hard startup error in Muse when the
> var is missing from the parent env — it disables *all* MCP servers, not just
> `supabase`. That is why this repo keeps `.mcp.json` free of `env`.)

## 3. Register the server, then verify

`.mcp.json` is gitignored, so a fresh clone has no server until you copy the
secret-free template. The template passes `--read-only` and does not contain
a token; the process inherits `SUPABASE_ACCESS_TOKEN` from §2.

```bash
cp mcp.example.json .mcp.json
```

Or register it without a file, still read-only:

```bash
claude mcp add supabase -- npx -y @supabase/mcp-server-supabase@latest --read-only
```

Do that before the check below. Exporting the token and restarting does not
create a server entry on its own.

Ask the agent, or run in the host:

> "List our Supabase projects."

You should see your Supabase projects with their refs/regions. If the host
reports no `supabase` server, it did not load `.mcp.json` — restart it from
the repo root (from a terminal where the token check in §2 prints
`token present`).

If `claude mcp list` shows `supabase ... ⏸ Pending approval`, run `claude`
from the repo root and approve the project `.mcp.json` servers (also via
`/mcp` inside the session). Project servers stay disconnected until approved —
this is the usual reason the server looks "disabled".

## 4. What to pull (for the ClippyOS consolidation)

Once connected, these are the pulls that feed `SUPABASE-CONSOLIDATION.md`:

| # | Pull | Why |
|---|------|-----|
| 1 | `list_projects` → ClippyOS ref + URL | New `NEXT_PUBLIC_SUPABASE_URL` for Vercel |
| 2 | ClippyOS API keys (publishable/secret) | Reads are key-masked over MCP; copy secrets from Dashboard → Project Settings → API |
| 3 | Recruitment Desk table inventory | Confirms which `site_*` tables/data move over |
| 4 | Recruitment Desk `site_newsletter_recipients` RPC/function list | Confirms the broadcast function exists before migration |
| 5 | ClippyOS table inventory | Collision check — nothing may share a `site_*` name |

Note: MCP masks secret keys in results, so step 2 is always a dashboard copy.
Reads are live; writes stay in the dashboard/psql per the consolidation
runbook.

## 5. Our projects

- **ClippyOS** — target. First database, already connected in Vercel. All
  marketing-site data moves here.
- **Recruitment Desk** — current accidental host (auto-selected because empty
  when the app reused an existing project). Goes back to being empty and
  reserved for the later Recruitment Desk build. Do not delete it.

## 6. Safety notes

- `--read-only` in `.mcp.json` blocks all MCP-side writes (no dropped tables
  via a mistyped prompt). Migration writes use the runbook, not MCP.
- The token acts as **you** with full Management API scope: if it leaks,
  revoke it at Dashboard → Access Tokens and generate a new one.
- App runtime env (`NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `lib/supabase/config.ts`) is
  unchanged by this setup; only the Vercel *values* rotate at migration time.
