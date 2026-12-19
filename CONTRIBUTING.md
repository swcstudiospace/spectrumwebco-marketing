# Contributing

- **Everything lands as a pull request.** No direct pushes to `main`.
- **Merge law:** a PR merges through the Muse Review gate at a genuine 5/5 review score with all CI green on its own head. Never weaken a check, a test or a rule to get a PR through.
- **Local gates** (the same ones CI runs): `npm run lint`, `npm run lint:eslint`, `npx tsc --noEmit` after `npx next typegen`, `npm run typecheck:convex`, `npm test`, `npm run build`. `npm run preflight` runs them in one go.
- **Node:** `.nvmrc` pins the CI/dev runtime (`24.22.1`); `package.json` `engines` requires `^24.22.1` (any 24.x at or above it). `scripts/build.mjs --check-runtime` fails fast on an older Node.
- **Workflows:** every third-party `uses:` is pinned to a full 40-character commit SHA with a version comment, top-level `permissions:` are read-only, and every job has `timeout-minutes`.
- **Secrets:** reference credentials by environment variable name only. Never paste a live value into code, tests, docs or PR text.
- **Dependencies:** Dependabot groups minor and patch updates; majors come one PR at a time. Open advisories are recorded in `docs/security/dependency-exceptions.md` and `docs/security/audit-exceptions.json`.
