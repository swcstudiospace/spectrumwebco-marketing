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
  } catch {
    return null;
  }
}

export class ConvexUnavailable extends Error {
  constructor(message = "convex_unavailable") {
    super(message);
  }
}

type Kind = "query" | "mutation" | "action";

// Strict variant for flows that must not silently no-op (meetings): throws
// ConvexUnavailable when Convex is not configured and rethrows call failures.
export async function convexCall<T>(kind: Kind, name: string, args: Record<string, unknown>): Promise<T> {
  const client = convexClient();
  if (!client) throw new ConvexUnavailable();
  const ref = makeFunctionReference<Kind, Record<string, unknown>, T>(name);
  if (kind === "query") return (await client.query(ref as never, args as never)) as T;
  if (kind === "mutation") return (await client.mutation(ref as never, args as never)) as T;
  return (await client.action(ref as never, args as never)) as T;
}

export const convexReady = () => Boolean(convexClient() && process.env.SITE_SERVER_SECRET);

// Fire-and-forget: records intake without ever throwing or failing the caller.
export function recordIntake(kind: IntakeKind, payload: unknown): void {
  try {
    if (!convexClient()) return;
    void runMutation("intake:recordIntake", { kind, payload });
  } catch {
    // Never fail a user request because Convex is down/unconfigured.
  }
}
