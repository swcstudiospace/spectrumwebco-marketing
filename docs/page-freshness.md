# Page freshness (detection tier)

The tool pages describe fast-moving projects (Ultrathink, Substrate, Swarm,
Realm, Omega Prime and the org-wide Muse Code Actions). This system watches
for the moment a page stops matching the project it describes. It is
**detection only**, by operator decision: it never edits a page, opens a PR, or
merges anything. A human reads the report and decides what copy to change.

## How it works

- `docs/page-freshness-baseline.json` pins the upstream state the current
  pages were written from: one entry per tool page, with the source repos and
  the pinned facts per repo (HEAD SHA, latest release tag and release line,
  latest merged PR number, plus the claim-tier notes the copy rests on). A
  `null` pinned value means "not tracked" — the live value is reported for
  information, never counted as drift.
- `scripts/page-freshness.mjs` reads the baseline, queries each upstream repo
  through the `gh` CLI (repo metadata, default-branch HEAD, latest release,
  latest merged PR), and prints a Markdown drift report. It exits 0 whether or
  not drift is found. A repo it cannot read is reported as **unreachable** in
  the report — never silently skipped, never allowed to fail the run.
- `.github/workflows/page-freshness.yml` runs the script weekly (Monday
  morning Sydney time), on `workflow_dispatch`, and on a
  `repository_dispatch` of type `project-released` (accepted for future wiring
  from the project repos' release workflows; nothing sends it yet). When the
  report shows drift or an unreachable repo, the workflow opens a single
  tracking issue titled **"Tool pages freshness: drift detected"** with the
  report as its body — or, if that issue is already open, comments the new
  report on it instead of opening a duplicate. Permissions are least
  privilege (`contents: read`, `issues: write`) and no secret beyond the
  default `GITHUB_TOKEN` is used.

Run it locally any time (needs an authenticated `gh`):

```bash
node scripts/page-freshness.mjs
node scripts/page-freshness.mjs --baseline <path> --out <report.md>
```

## How to read a drift issue

Each page gets a section. Per source repo:

- ✅ **in sync** — the pinned facts still match upstream; the live facts are
  shown in brackets.
- ⚠️ **drifted** — one or more pinned facts moved; each diff is listed (HEAD
  moved, latest release changed, new merged PRs). Judge by the claim-tier
  notes whether the page copy is actually wrong yet: a patch release inside
  the pinned release line, for example, rarely changes copy, while a new
  merged PR that ships a headline feature usually does.
- ❌ **unreachable** — the repo could not be read (renamed, made private, or
  a transient API failure). The error is shown; check the repo before
  assuming the page is fine.

Pages marked **pending integration** are reported for information; their
drift does not open the tracking issue on its own until they are live.

## How to re-baseline

When you update a page's copy to match new upstream state, update
`docs/page-freshness-baseline.json` **in the same PR**: set the pinned HEAD,
release tag and latest merged PR for the affected repos to the values the new
copy was written from, and refresh the claim-tier notes if they changed. The
next scheduled run should then report the page in sync. Never re-baseline
without a copy change that justifies it — the baseline is the record of what
the pages claim, not a rubber stamp.

## The drafting tier (not built)

A later tier could draft the copy changes itself: feed the drift report to
the org's Muse Code Actions, have it propose edited page copy as a draft PR
for the usual 5/5 review gate. That is deliberately **not built**: it would
put an LLM with PR access in CI and needs a credential the operator has not
approved. Detection plus a human decision is the whole design for now; if the
drafting tier is ever approved, it slots in as an extra workflow step after
the report, and the tracking issue remains the fallback when drafting is
uncertain.
