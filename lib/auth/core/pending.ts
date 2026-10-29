import { safeReturnPath } from "@/lib/login-entry";
import { refId } from "./log";
import { AUTH_METHOD_IDS, type AuthMethod } from "./types";

// A sign-in that leaves the page (OAuth, a wallet app) needs to know on return what it was doing.
// The record is routing facts only. Its shape, not a blocklist, keeps tokens, signatures, nonces,
// addresses and phone numbers out: a value is a boolean, a small integer or a short lowercase word.
export const PENDING_KEY = "auth.flow.v1";
export const PENDING_TTL_MS = 600_000;
export const PENDING_DATA_KEYS = ["chain", "wallet", "step", "provider", "attempt"] as const;

const PHASES = ["initiating", "handoff", "returning"] as const;
const FLOW_ID = /^[a-z0-9]{16,32}$/;
const WORD = /^[a-z][a-z0-9_-]{0,23}$/;
const RECORD_KEYS: readonly string[] = ["v", "flowId", "method", "phase", "startedAt", "expiresAt", "returnTo", "data"];

export type PendingFlow = {
  v: 1;
  flowId: string;
  method: AuthMethod;
  phase: (typeof PHASES)[number];
  startedAt: number;
  expiresAt: number;
  returnTo: string;
  data?: Partial<Record<(typeof PENDING_DATA_KEYS)[number], boolean | number | string>>;
};

// Hand-written rather than a schema library: this module is in the first load of /login on a phone.
// Validation builds a fresh record, so nothing a caller still holds can change what is stored.
function validValue(value: unknown): value is boolean | number | string {
  if (typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isInteger(value) && value >= 0 && value <= 1000;
  return typeof value === "string" && WORD.test(value);
}

function validData(input: unknown): PendingFlow["data"] | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  const data: NonNullable<PendingFlow["data"]> = {};
  for (const key of Object.keys(input)) {
    const value = (input as Record<string, unknown>)[key];
    if (!(PENDING_DATA_KEYS as readonly string[]).includes(key) || !validValue(value)) return null;
    data[key as (typeof PENDING_DATA_KEYS)[number]] = value;
  }
  return data;
}

function validatePending(input: unknown): PendingFlow | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  if (Object.keys(record).some((key) => !RECORD_KEYS.includes(key))) return null;
  const { v, flowId, method, phase, startedAt, expiresAt, returnTo, data } = record;
  if (v !== 1 || typeof flowId !== "string" || !FLOW_ID.test(flowId)) return null;
  if (!(AUTH_METHOD_IDS as readonly unknown[]).includes(method) || !(PHASES as readonly unknown[]).includes(phase)) return null;
  if (!Number.isSafeInteger(startedAt) || !Number.isSafeInteger(expiresAt)) return null;
  const start = startedAt as number;
  const end = expiresAt as number;
  if (end <= start || end - start > PENDING_TTL_MS) return null;
  if (typeof returnTo !== "string" || safeReturnPath(returnTo, "") !== returnTo) return null;
  const checked = data === undefined ? undefined : validData(data);
  if (checked === null) return null;
  return {
    v: 1,
    flowId,
    method: method as AuthMethod,
    phase: phase as PendingFlow["phase"],
    startedAt: start,
    expiresAt: end,
    returnTo,
    ...(checked ? { data: checked } : {}),
  };
}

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
  return validatePending({
    v: 1,
    flowId: `${refId()}${refId()}`,
    method: input.method,
    phase: "initiating",
    startedAt: now,
    expiresAt: now + PENDING_TTL_MS,
    returnTo: safeReturnPath(input.returnTo, "/account"),
    ...(input.data ? { data: input.data } : {}),
  });
}

// True when a store accepted the record. The record is validated again here: a caller may have changed it.
export function savePending(flow: PendingFlow, deps: PendingDeps = {}): boolean {
  const valid = validatePending(flow);
  if (!valid) return false;
  const raw = JSON.stringify(valid);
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
  const valid = validatePending(json);
  return valid && now < valid.expiresAt ? valid : null;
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
