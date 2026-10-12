// SMS send budget shared between the Next.js send paths and the Convex
// sweep. This module is dependency-free so both runtimes can import the
// single source of truth: lib/sms.ts re-exports it, convex/meetings.ts
// imports it directly (Convex cannot import server-only modules).

// Maximum link texts per call across every kind (card, deck, plan, invite):
// the automatic plan text and the in-call texts share one budget.
export const SMS_MAX_PER_CALL = 2;
