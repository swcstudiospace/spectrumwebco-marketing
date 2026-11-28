import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";

export type IntakeKind = "contact" | "newsletter" | "repo-access";

let cached: ConvexHttpClient | null | undefined;

// scripts/build.mjs sets this for a preview whose Convex claim failed. Next
// inlines NEXT_PUBLIC_* at build time, so the deployed server keeps it even
// though Vercel's runtime may still hold a saved CONVEX_URL.
export const convexOffline = () => process.env.NEXT_PUBLIC_CONVEX_OFFLINE === "1";

export function convexClient(): ConvexHttpClient | null {
  if (cached !== undefined) return cached;
  if (convexOffline()) {
    cached = null;
    return cached;
  }
  // Blank template values count as unset so CONVEX_URL falls through to NEXT_PUBLIC_CONVEX_URL.
  const url = process.env.CONVEX_URL?.trim() || process.env.NEXT_PUBLIC_CONVEX_URL?.trim() || "";
  if (!url) {
    cached = null;
    return cached;
  }
  try {
    cached = new ConvexHttpClient(url);
  } catch {
    cached = null;
  }
  return cached;
}

// No-codegen-safe mutation helper: plain string function name plus generic
// args. Needs no `convex/_generated/api`; resolves to null when unconfigured
// or on any failure, and never throws.
export async function runMutation(
  name: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const client = convexClient();
  if (!client) return null;
  const ref = makeFunctionReference<
    "mutation",
    Record<string, unknown>,
    unknown
  >(name);
  try {
    return (await client.mutation(ref, args)) as unknown;
  } catch (err) {
    console.error("convex mutation failed", { hop: "convex", mutation: name, error: err instanceof Error ? err.name : "unknown" });
    return null;
  }
}

export class ConvexUnavailable extends Error {
  constructor(message = "convex_unavailable") {
    super(message);
  }
}

type Kind = "query" | "mutation" | "action";

export const CONVEX_CALL_TIMEOUT_MS = 10_000;

export class ConvexTimeout extends Error {
  constructor(message = "convex_timeout") {
    super(message);
    this.name = "ConvexTimeout";
  }
}
// Error-name helper for server logs: instanceof is authoritative because
// ConvexUnavailable does not set Error.name. Returns a name token only,
// never a message, so logs stay PII-free.
export function convexErrorName(err: unknown): string {
  if (err instanceof ConvexTimeout) return "ConvexTimeout";
  if (err instanceof ConvexUnavailable) return "ConvexUnavailable";
  if (err instanceof Error) return err.name;
  return "Unknown";
}

export type ConvexCallOptions = { timeoutMs?: number };

// Strict variant for flows that must not silently no-op (meetings): throws
// ConvexUnavailable when Convex is not configured and rethrows call failures.
// The deadline (default CONVEX_CALL_TIMEOUT_MS) rejects with ConvexTimeout and
// is never retried. The Convex request itself is not cancelled, so it may still
// complete after a timeout: callers must stay idempotent.
export async function convexCall<T>(
  kind: Kind,
  name: string,
  args: Record<string, unknown>,
  options: ConvexCallOptions = {},
): Promise<T> {
  const client = convexClient();
  if (!client) throw new ConvexUnavailable();
  const ref = makeFunctionReference<Kind, Record<string, unknown>, T>(name);
  // The request starts before the timer so a synchronous throw leaves no timer behind.
  const request: Promise<unknown> =
    kind === "query"
      ? client.query(ref as never, args as never)
      : kind === "mutation"
        ? client.mutation(ref as never, args as never)
        : client.action(ref as never, args as never);
  const { promise: deadline, reject } = Promise.withResolvers<never>();
  const timer = setTimeout(() => reject(new ConvexTimeout()), options.timeoutMs ?? CONVEX_CALL_TIMEOUT_MS);
  try {
    return (await Promise.race([request, deadline])) as T;
  } finally {
    clearTimeout(timer);
  }
}

export const convexReady = () => Boolean(convexClient() && process.env.SITE_SERVER_SECRET);

// Fire-and-forget: records intake without ever throwing or failing the caller.
export function recordIntake(kind: IntakeKind, payload: unknown): void {
  try {
    if (!convexReady()) return;
    void runMutation("intake:recordIntake", { secret: process.env.SITE_SERVER_SECRET ?? "", kind, payload });
  } catch {
    // Never fail a user request because Convex is down/unconfigured.
  }
}
