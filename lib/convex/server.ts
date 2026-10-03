import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";

export type IntakeKind = "contact" | "newsletter" | "repo-access";

let cached: ConvexHttpClient | null | undefined;

export function convexClient(): ConvexHttpClient | null {
  if (cached !== undefined) return cached;
  const url = process.env.CONVEX_URL ?? process.env.NEXT_PUBLIC_CONVEX_URL ?? "";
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

// Fire-and-forget: records intake without ever throwing or failing the caller.
export function recordIntake(kind: IntakeKind, payload: unknown): void {
  try {
    if (!convexClient()) return;
    void runMutation("intake:recordIntake", { kind, payload });
  } catch {
    // Never fail a user request because Convex is down/unconfigured.
  }
}
