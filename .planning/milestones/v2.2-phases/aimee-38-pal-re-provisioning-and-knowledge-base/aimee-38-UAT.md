---
status: testing
phase: aimee-38-pal-re-provisioning-and-knowledge-base
source: [aimee-38-VERIFICATION.md]
started: 2026-10-14T06:25:40Z
updated: 2026-11-19T03:08:06Z
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  gap_snapshot: "testing::scenarios=1"
---

## Current Test

number: 1
name: Ming speaks the SI wording and the in-video positions on the first live call
expected: |
  On the first live call (the phase 40 session), Ming speaks the SI wording and the in-video positions from the recrawled knowledge base. Her speech and her on-screen positions match the content of the 48 `swc-ming` documents (37 manifest documents plus 11 chapter decks) recrawled on 2026-11-18/19 and checked drift-free on 2026-11-19.
awaiting: the owner's live session (phase 40; docs/OWNER-ACTIONS-v2.2.md section 3, items B.4 and C.14); not observable before a real call

## Tests

### 1. Ming speaks the SI wording and the in-video positions on the first live call

expected: Ming's speech and on-screen positions match the recrawled knowledge base content (success criterion 5 and the speech leg of PROV-04). Observe it during the phase 40 call (`docs/OWNER-ACTIONS-v2.2.md` section 3): Tavus discloses an SI host before the greeting, she says "I'm Ming", says SI (never AI) for the brand, says the call is transcribed, declines figures and dates ("Any figure comes from Ove in writing after he's read this call"), and answers from the recrawled documents. Record the observation in the phase 40 results file; it grades this item and the matching phase 40 criterion together.
result: [pending]

## Summary

total: 1
passed: 0
issues: 0
pending: 1
skipped: 0
blocked: 0

## Gaps
