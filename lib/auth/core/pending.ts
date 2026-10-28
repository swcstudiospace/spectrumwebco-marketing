import * as z from "zod/mini";
import { safeReturnPath } from "@/lib/login-entry";
import { refId } from "./log";
import { AUTH_METHOD_IDS } from "./types";

// A sign-in that leaves the page (OAuth, a wallet app) needs to know on return what it was doing.
// The record is routing facts only. Its shape, not a blocklist, keeps tokens, signatures, nonces,
// addresses and phone numbers out: a value is a boolean, a small integer or a short lowercase word.
export const PENDING_KEY = "auth.flow.v1";
export const PENDING_TTL_MS = 600_000;
export const PENDING_DATA_KEYS = ["chain", "wallet", "step", "provider", "attempt"] as const;

const value = z.union([z.boolean(), z.int().check(z.gte(0), z.lte(1000)), z.string().check(z.regex(/^[a-z][a-z0-9_-]{0,23}$/))]);

const schema = z
  .strictObject({
    v: z.literal(1),
    flowId: z.string().check(z.regex(/^[a-z0-9]{16,32}$/)),
    method: z.enum(AUTH_METHOD_IDS),
    phase: z.enum(["initiating", "handoff", "returning"]),
    startedAt: z.int(),
    expiresAt: z.int(),
    returnTo: z.string().check(z.refine((path) => safeReturnPath(path, "") === path)),
    data: z.optional(z.partialRecord(z.enum(PENDING_DATA_KEYS), value)),
  })
  .check(z.refine((flow) => flow.expiresAt > flow.startedAt && flow.expiresAt - flow.startedAt <= PENDING_TTL_MS));

export type PendingFlow = z.infer<typeof schema>;
export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type PendingDeps = { storage?: readonly StorageLike[]; now?: () => number };

const memory = new Map<string, string>();
const memoryStore: StorageLike = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, text) => void memory.set(key, text),
  removeItem: (key) => void memory.delete(key),
};

// Safari private mode and blocked-cookie settings throw on the property read and on the first write.
function worksAsStorage(read: () => StorageLike): StorageLike | null {
  try {
    const store = read();
    store.setItem("auth.probe", "1");
    const ok = store.getItem("auth.probe") === "1";
    store.removeItem("auth.probe");
    return ok ? store : null;
  } catch {
    return null;
  }
}

// localStorage survives a hop through another tab; sessionStorage is next; memory covers blocked storage
// for a flow that stays on the page. Nothing is touched at import time.
export function defaultStorage(): readonly StorageLike[] {
  const chain: StorageLike[] = [];
  if (typeof window !== "undefined") {
    for (const read of [() => window.localStorage, () => window.sessionStorage]) {
      const store = worksAsStorage(read);
      if (store) chain.push(store);
    }
  }
  chain.push(memoryStore);
  return chain;
}

export function newPending(input: { method: PendingFlow["method"]; returnTo: string; data?: PendingFlow["data"] }, deps: PendingDeps = {}): PendingFlow | null {
  const now = (deps.now ?? Date.now)();
  const parsed = z.safeParse(schema, {
    v: 1,
    flowId: `${refId()}${refId()}`,
    method: input.method,
    phase: "initiating",
    startedAt: now,
    expiresAt: now + PENDING_TTL_MS,
    returnTo: safeReturnPath(input.returnTo, "/account"),
    ...(input.data ? { data: input.data } : {}),
  });
  return parsed.success ? parsed.data : null;
}

// True when a store accepted the record. The record is validated again here: a caller may have changed it.
export function savePending(flow: PendingFlow, deps: PendingDeps = {}): boolean {
  const parsed = z.safeParse(schema, flow);
  if (!parsed.success) return false;
  const raw = JSON.stringify(parsed.data);
  for (const store of deps.storage ?? defaultStorage()) {
    try {
      store.setItem(PENDING_KEY, raw);
      return true;
    } catch {
      // Quota or blocked: try the next store.
    }
  }
  return false;
}

function parseRecord(raw: string, now: number): PendingFlow | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = z.safeParse(schema, json);
  return parsed.success && now < parsed.data.expiresAt ? parsed.data : null;
}

// Returns the first valid, unexpired record in chain order. A corrupt or expired one is removed from the
// store that held it.
export function loadPending(deps: PendingDeps = {}): PendingFlow | null {
  const now = (deps.now ?? Date.now)();
  for (const store of deps.storage ?? defaultStorage()) {
    try {
      const raw = store.getItem(PENDING_KEY);
      if (raw === null) continue;
      const flow = parseRecord(raw, now);
      if (flow) return flow;
      store.removeItem(PENDING_KEY);
    } catch {
      // A blocked store is skipped.
    }
  }
  return null;
}

export function clearPending(deps: PendingDeps = {}): void {
  for (const store of deps.storage ?? defaultStorage()) {
    try {
      store.removeItem(PENDING_KEY);
    } catch {
      // Nothing to clear in a blocked store.
    }
  }
}
