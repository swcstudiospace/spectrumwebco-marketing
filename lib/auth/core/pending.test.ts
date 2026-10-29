import { describe, expect, it } from "vitest";
import { clearPending, defaultStorage, loadPending, newPending, PENDING_KEY, PENDING_TTL_MS, savePending, type PendingFlow, type StorageLike } from "./pending";

function store(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v), removeItem: (k) => void delete data[k] };
}

type Throws = "getItem" | "setItem" | "removeItem";

function throwing(...which: Throws[]): StorageLike {
  const real = store();
  const boom = () => {
    throw new Error("SecurityError");
  };
  return { getItem: which.includes("getItem") ? boom : real.getItem, setItem: which.includes("setItem") ? boom : real.setItem, removeItem: which.includes("removeItem") ? boom : real.removeItem };
}

const NOW = 1_800_000_000_000;
const clock = (at = NOW) => ({ now: () => at });
const flow = (over: Partial<PendingFlow> = {}): PendingFlow => ({
  v: 1,
  flowId: "abcdefghij234567",
  method: "wallet",
  phase: "handoff",
  startedAt: NOW,
  expiresAt: NOW + PENDING_TTL_MS,
  returnTo: "/account?tab=guides",
  data: { chain: "ethereum", step: 2, attempt: 1, provider: "metamask", wallet: "mm-1" },
  ...over,
});

describe("pending flow", () => {
  it("round-trips a record through a store", () => {
    const s = store();
    expect(savePending(flow(), { storage: [s], ...clock() })).toBe(true);
    expect(loadPending({ storage: [s], ...clock(NOW + 1000) })).toEqual(flow());
  });

  it("treats now equal to expiresAt as expired and clears the key", () => {
    const s = store();
    savePending(flow(), { storage: [s] });
    expect(loadPending({ storage: [s], ...clock(NOW + PENDING_TTL_MS - 1) })).not.toBeNull();
    expect(loadPending({ storage: [s], ...clock(NOW + PENDING_TTL_MS) })).toBeNull();
    expect(s.data[PENDING_KEY]).toBeUndefined();
  });

  it.each([
    ["corrupt JSON", "{nope"],
    ["null", "null"],
    ["wrong version", JSON.stringify({ ...flow(), v: 2 })],
    ["extra key", JSON.stringify({ ...flow(), token: "x" })],
    ["ttl over ten minutes", JSON.stringify({ ...flow(), expiresAt: NOW + PENDING_TTL_MS + 1 })],
    ["expiry before start", JSON.stringify({ ...flow(), expiresAt: NOW - 1 })],
    ["protocol-relative returnTo", JSON.stringify({ ...flow(), returnTo: "//evil.example" })],
    ["absolute returnTo", JSON.stringify({ ...flow(), returnTo: "https://evil.example" })],
    ["backslash returnTo", JSON.stringify({ ...flow(), returnTo: "/\\evil.example" })],
    ["unknown method", JSON.stringify({ ...flow(), method: "carrier-pigeon" })],
    ["success phase", JSON.stringify({ ...flow(), phase: "success" })],
    ["bad flowId", JSON.stringify({ ...flow(), flowId: "SHORT" })],
  ])("rejects and clears %s", (_name, raw) => {
    const s = store({ [PENDING_KEY]: raw });
    expect(loadPending({ storage: [s], ...clock() })).toBeNull();
    expect(s.data[PENDING_KEY]).toBeUndefined();
  });

  it.each([
    ["key outside the allow-list", { token: "abc" }],
    ["0x address", { wallet: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F" }],
    ["base58 key", { wallet: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV" }],
    ["JWT", { provider: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2ln" }],
    ["phone number", { step: "+61412345678" }],
    ["hex signature", { wallet: "a".repeat(64) }],
    ["uppercase text", { provider: "MetaMask" }],
    ["out-of-range number", { attempt: 1001 }],
    ["negative number", { attempt: -1 }],
    ["object value", { step: { nested: true } }],
  ])("refuses data with a %s", (_name, data) => {
    const s = store();
    expect(savePending(flow({ data: data as PendingFlow["data"] }), { storage: [s] })).toBe(false);
    expect(s.data[PENDING_KEY]).toBeUndefined();
  });

  it("falls through blocked stores to the next one and finds records written to a later store", () => {
    const later = store();
    expect(savePending(flow(), { storage: [throwing("setItem"), later], ...clock() })).toBe(true);
    expect(loadPending({ storage: [throwing("getItem"), later], ...clock() })).toEqual(flow());
    expect(savePending(flow(), { storage: [throwing("setItem")] })).toBe(false);
  });

  it("clears every store and survives throwing ones", () => {
    const a = store();
    const b = store();
    savePending(flow(), { storage: [a] });
    savePending(flow(), { storage: [b] });
    expect(() => clearPending({ storage: [throwing("removeItem"), a, b] })).not.toThrow();
    expect(a.data[PENDING_KEY]).toBeUndefined();
    expect(b.data[PENDING_KEY]).toBeUndefined();
  });

  it("builds a valid record with a safe return path and refuses hostile data", () => {
    const made = newPending({ method: "google", returnTo: "/account" }, clock());
    expect(made).toMatchObject({ v: 1, method: "google", phase: "initiating", returnTo: "/account", startedAt: NOW, expiresAt: NOW + PENDING_TTL_MS });
    expect(made?.flowId).toMatch(/^[a-z0-9]{16,32}$/);
    expect(savePending(made as PendingFlow, { storage: [store()] })).toBe(true);
    expect(newPending({ method: "google", returnTo: "https://evil.example" })?.returnTo).toBe("/account");
    expect(newPending({ method: "wallet", returnTo: "/account", data: { wallet: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F" } })).toBeNull();
  });

  it("falls back to memory when there is no window", () => {
    const chain = defaultStorage();
    expect(chain).toHaveLength(1);
    expect(savePending(flow())).toBe(true);
    expect(loadPending(clock())).toEqual(flow());
    clearPending();
    expect(loadPending(clock())).toBeNull();
  });

  it.each([
    ["an array", "[]"],
    ["a string", '"x"'],
    ["a fractional start", JSON.stringify({ ...flow(), startedAt: NOW + 0.5 })],
    ["a string expiry", JSON.stringify({ ...flow(), expiresAt: String(NOW + 1000) })],
    ["a null data", JSON.stringify({ ...flow(), data: null })],
    ["array data", JSON.stringify({ ...flow(), data: [] })],
    ["a fractional data number", JSON.stringify({ ...flow(), data: { attempt: 1.5 } })],
    ["a 25-character word", JSON.stringify({ ...flow(), data: { step: `a${"b".repeat(24)}` } })],
    ["a word that starts with a digit", JSON.stringify({ ...flow(), data: { step: "2fast" } })],
    ["a null data value", JSON.stringify({ ...flow(), data: { step: null } })],
    ["a __proto__ key", `{"v":1,"flowId":"abcdefghij234567","method":"wallet","phase":"handoff","startedAt":${NOW},"expiresAt":${NOW + 1000},"returnTo":"/","__proto__":{}}`],
    ["a non-string returnTo", JSON.stringify({ ...flow(), returnTo: 5 })],
  ])("rejects and clears %s", (_name, raw) => {
    const s = store({ [PENDING_KEY]: raw });
    expect(loadPending({ storage: [s], ...clock() })).toBeNull();
    expect(s.data[PENDING_KEY]).toBeUndefined();
  });

  it("accepts the edges of the allowed shapes", () => {
    const edge = flow({ expiresAt: NOW + 1, data: { attempt: 0, step: 1000, chain: true, wallet: `a${"b-_9".repeat(5)}z-9`, provider: "a" } });
    const s = store();
    expect(savePending(edge, { storage: [s] })).toBe(true);
    expect(loadPending({ storage: [s], ...clock() })).toEqual(edge);
    const bare = { ...flow(), data: undefined };
    expect(savePending(bare, { storage: [s] })).toBe(true);
    expect(JSON.parse(s.data[PENDING_KEY] ?? "")).not.toHaveProperty("data");
  });

  it("stores a snapshot of the record, not the caller's object", () => {
    const s = store();
    const live = flow({ data: { step: 1 } });
    savePending(live, { storage: [s] });
    (live.data as Record<string, unknown>).token = "secret";
    expect(loadPending({ storage: [s], ...clock() })).toEqual(flow({ data: { step: 1 } }));
  });
});
