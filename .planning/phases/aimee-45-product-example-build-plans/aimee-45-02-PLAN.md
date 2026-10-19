---
phase: aimee-45-product-example-build-plans
plan: 02
type: execute
wave: 2
depends_on: ["aimee-45-01"]
files_modified: []
autonomous: false
gap_closure: false
requirements: [EX-03]
user_setup:
  - service: tavus
    why: "EX-03 needs a fresh owner authorisation. The 2026-10-14 provision authorisation does not cover this plan. Do not execute."

must_haves:
  truths:
    - "This plan is an operator checkpoint only. It is NOT executed."
    - "No Tavus write, no document recrawl, no Convex env change."
    - "Do not write aimee-45-02-SUMMARY.md."
    - "TAVUS_CHAPTER_DOCUMENTS still names the original six chapters until a fresh owner authorisation."
  artifacts: []
  key_links: []

---

# Plan 02: EX-03 operator checkpoint (NOT executed)

Do not run this plan. Do not write a SUMMARY for it.

EX-03 (the five new chapter PDFs and the five new knowledge documents reaching Tavus on the next owner-authorised provision and recrawl) waits for a fresh owner authorisation. ROADMAP says the 2026-10-14 phase 38 authorisation was for that re-provision only and does not cover this step.

Until that authorisation exists:

- Do not call Tavus.
- Do not recrawl knowledge documents.
- Do not change Convex env, including `TAVUS_CHAPTER_DOCUMENTS`.
- Do not edit product source.

## Checkpoint (blocked)

Owner records a new authorisation that explicitly covers uploading the five example chapter PDFs and recrawling the five new knowledge documents. That authorisation is not present. Stop.
