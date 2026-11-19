// SMS send budget shared between the Next.js send paths and the Convex
// sweep. This module is dependency-free so both runtimes can import the
// single source of truth: lib/sms.ts re-exports it, convex/meetings.ts
// imports it directly (Convex cannot import server-only modules).

// Maximum link texts per call across every kind (plan, invite):
// the automatic plan text and the in-call texts share one budget.
export const SMS_MAX_PER_CALL = 2;

// Quiet hours for every consent text: 8pm-8am Sydney never texts.
// sendOptinText and the sweep re-check; Convex schedules at nextSmsWindow.
export const SMS_QUIET_START_HOUR = 20;
export const SMS_QUIET_END_HOUR = 8;

// Double opt-in limits (OPTIN-02): the YES window also blocks a second
// request; a number gets at most 3 unanswered confirmations per 30 days,
// and at most 3 meetings wait on one YES.
export const OPTIN_TTL_MS = 24 * 3_600_000;
export const OPTIN_MAX_UNANSWERED = 3;
export const OPTIN_COUNT_WINDOW_MS = 30 * 24 * 3_600_000;
export const OPTIN_PENDING_MAX = 3;

// Inbound MessageSids remembered per number. A YES already applied for one
// of them is ignored, so a Twilio retry or a replayed request cannot apply
// twice.
export const OPTIN_SID_MEMORY = 20;

// The four-digit code the confirmation text asks the visitor to echo back.
// confirmOptin matches it, so a bare YES, or a YES to another message, does
// not confirm.
export function newOptinCode(): string {
  for (const n of crypto.getRandomValues(new Uint32Array(1))) return String(n % 10_000).padStart(4, "0");
  throw new Error("no random bytes");
}

// Wrong codes a number may echo before its outstanding code stops being
// accepted: four digits are guessable, so confirmOptin withdraws the code at
// this count and only a new request (capped by OPTIN_MAX_UNANSWERED) issues
// another.
export const OPTIN_MAX_FAILURES = 5;

// Convex-safe port of lib/phone.ts auMobile: normalises an AU mobile to
// the 614xxxxxxxx form, or null when it is not one.
export function normalizeAuMobile(input: string): string | null {
  let digits = input.replace(/[\s\-.()]/g, "").replace(/^\+/, "");
  if (/^04\d{8}$/.test(digits)) digits = `61${digits.slice(1)}`;
  if (/^6104\d{8}$/.test(digits)) digits = `61${digits.slice(3)}`;
  return /^614\d{8}$/.test(digits) ? digits : null;
}

// Sydney hour for the plan-text retry hold (8pm–8am Sydney never texts).
// Mirrors lib/sms.ts SMS_QUIET_START_HOUR/END without importing server code.
// Null when the runtime has no time-zone data: callers treat that as quiet
// (hold, consume nothing) rather than risk a night-time text.
export function sydneyHour(now: number): number | null {
  try {
    const hour = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", hour: "numeric", hour12: false }).format(
      new Date(now),
    );
    const parsed = Number.parseInt(hour, 10);
    return Number.isFinite(parsed) ? parsed % 24 : null;
  } catch {
    return null;
  }
}

// Next moment a consent text may go out: now inside 08:00-20:00 Sydney,
// otherwise the next 08:00 Sydney. Sydney offsets are whole hours, so
// stepping whole UTC hours from the next boundary finds it within a day.
// Null when the runtime has no time-zone data: callers hold and schedule
// nothing rather than risk a night-time text.
export function nextSmsWindow(now: number): number | null {
  const hour = sydneyHour(now);
  if (hour !== null && hour >= SMS_QUIET_END_HOUR && hour < SMS_QUIET_START_HOUR) return now;
  const HOUR = 3_600_000;
  let t = Math.ceil(now / HOUR) * HOUR;
  for (let i = 0; i < 24; i++, t += HOUR) {
    if (sydneyHour(t) === SMS_QUIET_END_HOUR) return t;
  }
  return null;
}

// Consent counts only through this predicate: the row exists, STOP is not
// stored, a verified YES set confirmedAt, and the kind was earned. Legacy
// rows carry kinds but no confirmedAt, so they fail closed with no migration.
export function smsAllowed(
  consent: { stopped: boolean; confirmedAt?: number; kinds: string[] } | null | undefined,
  kind: string,
): boolean {
  if (!consent || consent.stopped) return false;
  if (typeof consent.confirmedAt !== "number") return false;
  return consent.kinds.includes(kind);
}
