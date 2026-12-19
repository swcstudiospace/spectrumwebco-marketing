# Security policy

## Reporting a vulnerability

Report privately: use GitHub's private vulnerability reporting on this repository, or email the contact in [`public/.well-known/security.txt`](public/.well-known/security.txt) (served at https://www.spectrumweb.co/.well-known/security.txt). Do not open a public issue for a suspected vulnerability. Never include a live credential in a report: name the credential (environment variable or file path) instead of pasting it.

## What runs in CI

- `Security` workflow: dependency audit (`scripts/audit-gate.mjs`), gitleaks secret scan and CodeQL, from the org reusable `security-standard` workflow.
- Dependabot for npm and GitHub Actions.
- Known advisories that cannot be fixed yet are recorded with a reason and a recheck date in `docs/security/dependency-exceptions.md`; the audit gate reads the matching advisory ids from `docs/security/audit-exceptions.json`.
