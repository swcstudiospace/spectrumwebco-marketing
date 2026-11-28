import { describe, expect, it } from "vitest";
import { newPending, PENDING_KEY, PENDING_TTL_MS, savePending, type StorageLike } from "../core/pending";
import type { AuthFlowPhase, AuthMethod } from "../core/types";
import {
  APP_DIDNT_OPEN_MS,
  appDidntOpen,
  CONNECT_TIMEOUT_MS,
  createWalletRuns,
  HANDOFF_TIMEOUT_MS,
  initialWalletState,
  isBusyStep,
  persistStep,
  readPending,
  mayGiveUpOnUnmount,
  nothingAnnounced,
  relayListOpen,
  reduceWallet,
  resumeFrom,
  shouldAutoStart,
  SIGN_TIMEOUT_MS,
  stepText,
  timerFor,
  toAuthPhase,
  type WalletEvent,
  type WalletRun,
  type WalletState,
  type WalletStep,
} from "./flow";

const STEPS: readonly WalletStep[] = ["detecting", "nothing", "choose", "connecting", "handoff", "ready", "signing", "resuming", "verifying", "done", "failed"];
const at = (step: WalletStep, patch: Partial<WalletState> = {}): WalletState => ({ ...initialWalletState, step, available: 2, ...patch });
const run = (state: WalletState, ...events: WalletEvent[]) => events.reduce(reduceWallet, state);

function memoryStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const store: StorageLike = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return { store, data };
}

describe("reduceWallet", () => {
  it("starts detecting and settles on choose or nothing once it has looked", () => {
    expect(run(initialWalletState, { type: "detected", count: 0 }).step).toBe("nothing");
    expect(run(initialWalletState, { type: "detected", count: 2 }).step).toBe("choose");
    expect(run(at("nothing", { available: 0 }), { type: "detected", count: 1 }).step).toBe("choose");
    expect(run(at("choose"), { type: "detected", count: 0 }).step).toBe("nothing");
  });

  it("only updates the count while a request is in flight", () => {
    for (const step of ["connecting", "handoff", "signing", "verifying", "done", "failed"] as const) {
      const next = reduceWallet(at(step), { type: "detected", count: 5 });
      expect(next.step).toBe(step);
      expect(next.available).toBe(5);
    }
  });

  it("walks the injected happy path: pick, connected, signed, verified", () => {
    const states = [{ type: "pick", walletId: "metamask" }, { type: "connected" }, { type: "signed" }, { type: "verified" }] as const;
    let state = at("choose");
    const seen: WalletStep[] = [];
    for (const event of states) {
      state = reduceWallet(state, event);
      seen.push(state.step);
    }
    expect(seen).toEqual(["connecting", "signing", "verifying", "done"]);
    expect(state.walletId).toBe("metamask");
  });

  it("ignores every event that is not legal in the current step", () => {
    const illegal: [WalletStep, WalletEvent][] = [
      ["choose", { type: "connected" }],
      ["choose", { type: "signed" }],
      ["choose", { type: "verified" }],
      ["connecting", { type: "signed" }],
      ["connecting", { type: "verified" }],
      ["signing", { type: "connected" }],
      ["signing", { type: "verified" }],
      ["verifying", { type: "connected" }],
      ["verifying", { type: "pick", walletId: "metamask" }],
      ["done", { type: "pick", walletId: "metamask" }],
      ["done", { type: "fail", code: "unexpected" }],
      ["connecting", { type: "pick", walletId: "metamask" }],
      ["signing", { type: "handoff_started", walletId: "phantom" }],
      ["choose", { type: "visible" }],
      ["choose", { type: "hidden" }],
      ["choose", { type: "app_didnt_open" }],
      ["verifying", { type: "cancel" }],
      ["done", { type: "cancel" }],
      ["choose", { type: "cancel" }],
      ["verifying", { type: "reset" }],
      ["done", { type: "reset" }],
      ["signing", { type: "resume", walletId: "metamask", chain: "ethereum" }],
      ["handoff", { type: "restart" }],
      ["signing", { type: "chain", chain: "solana", count: 1 }],
      ["choose", { type: "relay_ready" }],
      ["signing", { type: "relay_ready" }],
      ["connecting", { type: "sign_started" }],
      ["signing", { type: "sign_started" }],
      ["choose", { type: "relay_lost" }],
      ["connecting", { type: "relay_lost" }],
      ["verifying", { type: "relay_lost" }],
      ["ready", { type: "pick", walletId: "other" }],
    ];
    for (const [step, event] of illegal) expect(reduceWallet(at(step), event), `${step} + ${event.type}`).toEqual(at(step));
  });

  it("walks the relay path: pick, ready for the second tap, signing, verifying, done", () => {
    const events = [{ type: "pick", walletId: "walletconnect" }, { type: "relay_ready" }, { type: "sign_started" }, { type: "signed" }, { type: "verified" }] as const;
    let state = at("choose");
    const seen: WalletStep[] = [];
    for (const event of events) {
      state = reduceWallet(state, event);
      seen.push(state.step);
    }
    expect(seen).toEqual(["connecting", "ready", "signing", "verifying", "done"]);
  });

  it("offers to start again when the relay session is lost after connecting, from ready or signing", () => {
    for (const step of ["ready", "signing"] as const) expect(reduceWallet(at(step), { type: "relay_lost" })).toMatchObject({ step: "resuming", failure: null });
    expect(reduceWallet(at("resuming"), { type: "pick", walletId: "walletconnect" }).step).toBe("connecting");
  });

  it("starts a connection from choose, nothing, failed and resuming", () => {
    for (const step of ["choose", "nothing", "failed", "resuming"] as const) {
      expect(reduceWallet(at(step, { failure: "wallet_locked" }), { type: "pick", walletId: "other" })).toMatchObject({ step: "connecting", walletId: "other", failure: null });
    }
  });

  it("leaves for a wallet app from the list and waits, with the hint hidden until the page stays visible", () => {
    const waiting = reduceWallet(at("choose", { chain: "solana" }), { type: "handoff_started", walletId: "phantom" });
    expect(waiting).toMatchObject({ step: "handoff", walletId: "phantom", missed: false, hidden: false });
    expect(reduceWallet(waiting, { type: "app_didnt_open" }).missed).toBe(true);
  });

  it("does not show the hint once the page has gone to the background, and resumes when it comes back", () => {
    let state = reduceWallet(at("choose"), { type: "handoff_started", walletId: "metamask" });
    state = reduceWallet(state, { type: "hidden" });
    expect(reduceWallet(state, { type: "app_didnt_open" }).missed).toBe(false);
    expect(reduceWallet(state, { type: "visible" })).toMatchObject({ step: "resuming", hidden: false, walletId: "metamask" });
  });

  it("stays in hand-off when the page becomes visible without ever having been hidden", () => {
    const state = reduceWallet(at("choose"), { type: "handoff_started", walletId: "metamask" });
    expect(reduceWallet(state, { type: "visible" }).step).toBe("handoff");
  });

  it("lets the link be tapped again: the hint resets and the wait restarts, from hand-off and from coming back", () => {
    const missed = reduceWallet(reduceWallet(at("choose"), { type: "handoff_started", walletId: "metamask" }), { type: "app_didnt_open" });
    expect(missed.missed).toBe(true);
    expect(reduceWallet(missed, { type: "handoff_started", walletId: "metamask" })).toMatchObject({ step: "handoff", missed: false });
    expect(reduceWallet(at("resuming", { walletId: "metamask" }), { type: "handoff_started", walletId: "metamask" }).step).toBe("handoff");
  });

  it.each([
    ["connecting", CONNECT_TIMEOUT_MS],
    ["handoff", HANDOFF_TIMEOUT_MS],
    ["signing", SIGN_TIMEOUT_MS],
  ] as const)("fails with connection_timeout when the %s timer fires", (step, ms) => {
    expect(timerFor(step)).toBe(ms);
    expect(reduceWallet(at(step), { type: "timeout", step })).toMatchObject({ step: "failed", failure: "connection_timeout" });
  });

  it("ignores a stale timer and has no timer for steps that wait on nothing", () => {
    expect(reduceWallet(at("signing"), { type: "timeout", step: "connecting" })).toEqual(at("signing"));
    expect(reduceWallet(at("choose"), { type: "timeout", step: "choose" })).toEqual(at("choose"));
    for (const step of ["detecting", "nothing", "choose", "ready", "resuming", "verifying", "done", "failed"] as const) expect(timerFor(step)).toBeNull();
  });

  it("fails with the code it is given from any step before done", () => {
    for (const step of STEPS.filter((s) => s !== "done")) expect(reduceWallet(at(step), { type: "fail", code: "wallet_locked" })).toMatchObject({ step: "failed", failure: "wallet_locked" });
  });

  it("cancels back to the list from every cancellable step, or to nothing when no wallet is there", () => {
    for (const step of ["connecting", "handoff", "ready", "signing", "resuming"] as const) {
      expect(reduceWallet(at(step), { type: "cancel" }).step).toBe("choose");
      expect(reduceWallet(at(step, { available: 0 }), { type: "cancel" }).step).toBe("nothing");
    }
  });

  it("clears a failure on reset and on a new chain, and drops the restart notice on reset", () => {
    expect(reduceWallet(at("failed", { failure: "unsupported_account", notice: "restart" }), { type: "reset" })).toMatchObject({ step: "choose", failure: null, notice: null });
    expect(reduceWallet(at("failed", { failure: "unsupported_account" }), { type: "chain", chain: "solana", count: 0 })).toMatchObject({ step: "nothing", chain: "solana", failure: null, available: 0 });
  });

  it("resumes a saved hand-off, or restarts with a notice, only from an idle step", () => {
    expect(reduceWallet(at("choose"), { type: "resume", walletId: "phantom", chain: "solana" })).toMatchObject({ step: "resuming", walletId: "phantom", chain: "solana" });
    expect(reduceWallet(at("detecting"), { type: "restart" }).notice).toBe("restart");
    expect(reduceWallet(at("choose", { notice: "restart" }), { type: "pick", walletId: "metamask" }).notice).toBeNull();
  });
});

describe("relayListOpen", () => {
  it("closes our sheet only while the relay's wallet list is the thing on screen", () => {
    expect(relayListOpen(true, "connecting")).toBe(true);
    for (const step of STEPS.filter((s) => s !== "connecting")) expect(relayListOpen(true, step), step).toBe(false);
    for (const step of STEPS) expect(relayListOpen(false, step), step).toBe(false);
  });
});

describe("mayGiveUpOnUnmount", () => {
  const PHASES: readonly AuthFlowPhase[] = ["idle", "initiating", "handoff", "returning", "success", "cancelled", "timeout", "offline", "rate_limited", "not_configured", "unsupported_env", "unexpected"];
  const METHODS: readonly AuthMethod[] = ["google", "x", "email", "phone", "wallet", "recovery"];

  it("gives up a busy wallet attempt that has not posted its signature, in every phase but success", () => {
    for (const phase of PHASES) {
      expect(mayGiveUpOnUnmount({ verifying: false, flow: { busy: true, method: "wallet", phase } }), phase).toBe(phase !== "success");
    }
  });

  it("never touches an attempt whose signature is already with Supabase: that run finishes by itself", () => {
    for (const phase of PHASES) expect(mayGiveUpOnUnmount({ verifying: true, flow: { busy: true, method: "wallet", phase } }), phase).toBe(false);
  });

  it("leaves a flow that is idle, or running another method, alone", () => {
    for (const verifying of [false, true]) {
      expect(mayGiveUpOnUnmount({ verifying, flow: { busy: false, method: "wallet", phase: "initiating" } })).toBe(false);
      expect(mayGiveUpOnUnmount({ verifying, flow: { busy: true, phase: "initiating" } })).toBe(false);
      for (const method of METHODS.filter((m) => m !== "wallet")) expect(mayGiveUpOnUnmount({ verifying, flow: { busy: true, method, phase: "initiating" } }), method).toBe(false);
    }
  });
});

// Every way an attempt starts begins a run and every way it ends ends it, so the question "may leaving the panel give
// up?" is answered from the current run alone. Each row is a sequence over named handles ending in an unmount.
describe("wallet runs", () => {
  const BUSY = { busy: true, method: "wallet", phase: "initiating" } as const;
  type Op = `begin:${string}` | `verifying:${string}` | `end:${string}` | "abandon";

  const play = (ops: readonly Op[]) => {
    const runs = createWalletRuns();
    const handles = new Map<string, WalletRun>();
    for (const op of ops) {
      const [verb, name = ""] = op.split(":");
      const handle = handles.get(name);
      if (verb === "begin") handles.set(name, runs.begin());
      else if (verb === "abandon") runs.abandon();
      else if (handle && verb === "verifying") handle.verifying();
      else if (handle && verb === "end") handle.end();
      else throw new Error(`bad step ${op}`);
    }
    return { runs, handles };
  };

  it.each<[string, readonly Op[], boolean]>([
    ["a hand-off that leaves this page open: nothing is in flight", ["begin:link"], true],
    ["a connect that is waiting on the wallet", ["begin:a"], true],
    ["the signature is with Supabase", ["begin:a", "verifying:a"], false],
    ["the grant was refused, then the visitor unmounts", ["begin:a", "verifying:a", "end:a"], true],
    ["the grant was refused, then an app link keeps the page open", ["begin:a", "verifying:a", "end:a", "begin:link"], true],
    ["a new attempt replaces one whose grant was in flight", ["begin:a", "verifying:a", "begin:b"], true],
    ["the visitor gave up an attempt that was marked verifying", ["begin:a", "verifying:a", "abandon"], true],
    ["a late mark from a run that already ended", ["begin:a", "end:a", "verifying:a"], true],
    ["a late mark from a superseded run", ["begin:a", "begin:b", "verifying:a"], true],
    ["a late end from a superseded run does not end the current grant", ["begin:a", "end:a", "begin:b", "verifying:b", "end:a"], false],
    ["a late mark and end from a replaced run leave the new run alone", ["begin:a", "verifying:a", "begin:b", "end:a", "verifying:a"], true],
    ["a second attempt after a finished one is tracked afresh", ["begin:a", "verifying:a", "end:a", "begin:b", "verifying:b"], false],
    ["a second begin without an end starts clean", ["begin:a", "verifying:a", "begin:a2", "verifying:a2"], false],
    ["a run resumed after returning from a wallet app", ["begin:link", "abandon", "begin:resumed", "verifying:resumed"], false],
    ["abandon with nothing running", ["abandon"], true],
  ])("%s", (_name, ops, expected) => {
    expect(play(ops).runs.mayGiveUp(BUSY)).toBe(expected);
  });

  it("only the current handle is live, and an ended run is not", () => {
    const { handles } = play(["begin:a", "begin:b", "begin:c", "end:c", "begin:d", "abandon"]);
    expect([...handles.values()].map((handle) => handle.live())).toEqual([false, false, false, false]);
    const runs = createWalletRuns();
    const first = runs.begin();
    expect(first.live()).toBe(true);
    const second = runs.begin();
    expect([first.live(), second.live()]).toEqual([false, true]);
  });

  it("keeps the flow as the second witness whatever the run says", () => {
    const { runs } = play(["begin:a"]);
    expect(runs.mayGiveUp({ busy: false, method: "wallet", phase: "initiating" })).toBe(false);
    expect(runs.mayGiveUp({ busy: true, method: "email", phase: "initiating" })).toBe(false);
    expect(runs.mayGiveUp({ busy: true, method: "wallet", phase: "success" })).toBe(false);
  });
});

describe("step helpers", () => {
  it("projects every step on the shared flow phases", () => {
    expect(Object.fromEntries(STEPS.map((s) => [s, toAuthPhase(s)]))).toEqual({
      detecting: "idle",
      nothing: "idle",
      choose: "idle",
      connecting: "initiating",
      handoff: "handoff",
      ready: "initiating",
      signing: "initiating",
      resuming: "returning",
      verifying: "initiating",
      done: "success",
      failed: "unexpected",
    });
  });

  it("calls a step busy when a request is in flight and has text for every step", () => {
    expect(STEPS.filter(isBusyStep)).toEqual(["connecting", "handoff", "ready", "signing", "resuming", "verifying"]);
    for (const step of STEPS) expect(stepText(step, "MetaMask").length).toBeGreaterThan(0);
    expect(stepText("handoff", "Phantom")).toContain("Phantom");
  });

  it("reassures that signing is free", () => {
    expect(stepText("signing", "MetaMask")).toMatch(/free/i);
  });

  it("does not invite a return visitor to continue when this browser has nothing to continue with", () => {
    expect(stepText("resuming", "MetaMask")).toMatch(/Continue/);
    const without = stepText("resuming", "MetaMask", false);
    expect(without).toContain("MetaMask");
    expect(without).not.toMatch(/Continue/);
  });

  it("keys the empty-state note to the step state, not to the rendered copy", () => {
    // Only the plain nothing step has announced "No wallet is open…" through the live line; there the note
    // is just the follow-up. A restart notice replaces that sentence and every other step has its own live
    // text, so both need the standalone note. Pinning this on state means a copy edit cannot flip the branch.
    expect(nothingAnnounced(at("nothing"))).toBe(true);
    expect(nothingAnnounced(at("nothing", { notice: "restart" }))).toBe(false);
    for (const step of ["detecting", "choose", "failed", "connecting", "signing"] as const) {
      expect(nothingAnnounced(at(step)), step).toBe(false);
    }
  });

  it.each([
    [{ autoOpen: true, list: [1], resumed: false, signedIn: false }, true],
    [{ autoOpen: false, list: [1], resumed: false, signedIn: false }, false],
    [{ autoOpen: true, list: [], resumed: false, signedIn: false }, false],
    [{ autoOpen: true, list: [1], resumed: true, signedIn: false }, false],
    [{ autoOpen: true, list: [1], resumed: false, signedIn: true }, false],
  ])("shouldAutoStart %j is %s", (input, expected) => {
    expect(shouldAutoStart(input)).toBe(expected);
  });

  it("shows the app-did-not-open hint only when the page stayed visible long enough", () => {
    expect(appDidntOpen("visible", APP_DIDNT_OPEN_MS)).toBe(true);
    expect(appDidntOpen("visible", APP_DIDNT_OPEN_MS - 1)).toBe(false);
    expect(appDidntOpen("hidden", APP_DIDNT_OPEN_MS * 5)).toBe(false);
  });
});

describe("persisted resume", () => {
  const NOW = 1_800_000_000_000;
  const deps = (store: StorageLike, now = NOW) => ({ storage: [store], now: () => now });

  it("saves only the step, the wallet id and the chain", () => {
    const { store, data } = memoryStore();
    expect(persistStep({ step: "handoff", walletId: "metamask", chain: "ethereum", returnTo: "/account" }, deps(store))).toBe(true);
    const raw = data.get(PENDING_KEY) ?? "";
    expect(JSON.parse(raw)).toMatchObject({ method: "wallet", phase: "handoff", data: { step: "handoff", wallet: "metamask", chain: "ethereum" } });
    // Nothing that looks like an address, a signature, a nonce or a message can be in the record.
    expect(raw).not.toMatch(/0x[0-9a-f]{40}|signature|nonce|message|wants you to sign/i);
  });

  it("refuses a wallet id that is not a short lower-case word, so an address can never be stored", () => {
    const { store, data } = memoryStore();
    expect(persistStep({ step: "handoff", walletId: `0x${"a".repeat(40)}`, chain: "ethereum", returnTo: "/account" }, deps(store))).toBe(false);
    expect(data.size).toBe(0);
  });

  it("reads a fresh wallet record, nothing when empty, and ignores another method's record", () => {
    const { store } = memoryStore();
    expect(readPending(deps(store))).toEqual({ status: "none" });
    persistStep({ step: "handoff", walletId: "phantom", chain: "solana", returnTo: "/account" }, deps(store));
    expect(readPending(deps(store)).status).toBe("fresh");

    const other = memoryStore();
    const pending = newPending({ method: "google", returnTo: "/account" }, deps(other.store));
    if (!pending) throw new Error("pending");
    savePending(pending, deps(other.store));
    expect(readPending(deps(other.store))).toEqual({ status: "none" });
  });

  it("tells an expired or unreadable record from no record, and removes it", () => {
    const expired = memoryStore();
    persistStep({ step: "handoff", walletId: "metamask", chain: "ethereum", returnTo: "/account" }, deps(expired.store));
    expect(readPending(deps(expired.store, NOW + PENDING_TTL_MS + 1))).toEqual({ status: "stale" });
    expect(expired.data.has(PENDING_KEY)).toBe(false);

    const corrupt = memoryStore({ [PENDING_KEY]: "{not json" });
    expect(readPending(deps(corrupt.store))).toEqual({ status: "stale" });
    expect(corrupt.data.has(PENDING_KEY)).toBe(false);
    expect(readPending(deps(corrupt.store))).toEqual({ status: "none" });
  });

  it("resumes a saved hand-off when a wallet is available", () => {
    const { store } = memoryStore();
    persistStep({ step: "handoff", walletId: "phantom", chain: "solana", returnTo: "/account" }, deps(store));
    expect(resumeFrom(readPending(deps(store)), true, deps(store))).toEqual({ type: "resume", walletId: "phantom", chain: "solana" });
  });

  it("clears a saved hand-off with no wallet to continue with, and starts clean without a notice", () => {
    const { store, data } = memoryStore();
    persistStep({ step: "handoff", walletId: "phantom", chain: "solana", returnTo: "/account" }, deps(store));
    expect(resumeFrom(readPending(deps(store)), false, deps(store))).toBeNull();
    expect(data.has(PENDING_KEY)).toBe(false);
  });

  it("restarts with the notice for an expired or unreadable record, and does nothing for none", () => {
    expect(resumeFrom({ status: "stale" }, true)).toEqual({ type: "restart" });
    expect(resumeFrom({ status: "none" }, true)).toBeNull();
  });
});
