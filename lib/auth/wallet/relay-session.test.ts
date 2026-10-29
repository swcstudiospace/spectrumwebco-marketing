import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PREPARED_MESSAGE_MAX_AGE_MS } from "./flow";
import type { Relay, RelayAccount } from "./relay";
import { CLEAR_BUDGET_MS, createRelaySession, type RelayEvent, type RelaySessionDeps } from "./relay-session";

const ADDRESS = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const ACCOUNT: RelayAccount = { address: ADDRESS, chainId: 1 };
const SIGNATURE = `0x${"b".repeat(130)}`;
const ORIGIN = "https://www.spectrumweb.co";

type Deferred<T> = { promise: Promise<T>; resolve: (value: T) => void; reject: (reason: unknown) => void };
function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function fakeRelay(overrides: Partial<{ restored: RelayAccount | null; connect: () => Promise<RelayAccount>; request: (args: { method: string; params?: unknown }) => Promise<unknown> }> = {}) {
  const requests: { method: string; params?: unknown }[] = [];
  const relay: Relay & { clearCalls: number } = {
    clearCalls: 0,
    restored: vi.fn(() => (overrides.restored === undefined ? null : overrides.restored)),
    connect: vi.fn(overrides.connect ?? (async () => ACCOUNT)),
    provider: {
      request: (args) => {
        requests.push(args);
        return overrides.request ? overrides.request(args) : Promise.resolve(SIGNATURE);
      },
    },
    clear: vi.fn(async () => {
      relay.clearCalls += 1;
    }),
  };
  return { relay, requests };
}

function setup(relay: Relay | Promise<Relay>, options: Partial<RelaySessionDeps> & { error?: unknown } = {}) {
  const events: RelayEvent[] = [];
  const grants: { message: string; signature: string }[] = [];
  const load = vi.fn(() => Promise.resolve(relay));
  const session = createRelaySession({
    load,
    client: {
      auth: {
        signInWithWeb3: async (credentials) => {
          if ("message" in credentials && "signature" in credentials) grants.push({ message: String(credentials.message), signature: String(credentials.signature) });
          return { error: options.error ?? null };
        },
      },
    },
    origin: ORIGIN,
    statement: "Sign in to Spectrum Web Co.",
    emit: (event) => events.push(event),
    ...options,
  });
  return { session, events, grants, load, types: () => events.map((event) => event.type) };
}

const settle = () => new Promise<void>((done) => setTimeout(done, 0));

describe("relay session", () => {
  it("walks tap 1, the prepared message, tap 2, verification and the clear, in order", async () => {
    const { relay, requests } = fakeRelay();
    const { session, types, grants } = setup(relay);
    await session.start();
    expect(types()).toEqual(["connecting", "ready"]);
    expect(requests).toEqual([]);

    session.sign();
    await settle();
    expect(types()).toEqual(["connecting", "ready", "signing", "verifying", "verified"]);
    expect(requests).toHaveLength(1);
    expect(grants).toHaveLength(1);
    expect(relay.clearCalls).toBe(1);
  });

  it("prepares the message before tap 2 and signs exactly that message, with a lower-case address", async () => {
    const { relay, requests } = fakeRelay();
    const { session, grants } = setup(relay);
    await session.start();
    expect(requests).toEqual([]);
    session.sign();
    await settle();
    const [request] = requests;
    expect(request?.method).toBe("personal_sign");
    const [hex, address] = request?.params as [string, string];
    const signed = new TextDecoder().decode(Uint8Array.from(hex.slice(2).match(/../g) ?? [], (byte) => parseInt(byte, 16)));
    expect(address).toBe(ADDRESS.toLowerCase());
    expect(signed).toContain(`wants you to sign in with your Ethereum account:\n${ADDRESS.toLowerCase()}`);
    expect(signed).toContain("URI: https://www.spectrumweb.co/");
    expect(signed).toContain("Chain ID: 1");
    expect(grants[0]?.message).toBe(signed);
  });

  it("sends the wallet request in the tap itself, before anything is awaited", async () => {
    const { relay, requests } = fakeRelay();
    const { session } = setup(relay);
    await session.start();
    session.sign();
    // No await between the call and this assertion: the request must already be out.
    expect(requests).toHaveLength(1);
    await settle();
  });

  it("rebuilds a message prepared more than four minutes ago, in place", async () => {
    const { relay, requests } = fakeRelay();
    let clock = 1_000_000;
    const { session, grants } = setup(relay, { now: () => clock });
    await session.start();
    clock += PREPARED_MESSAGE_MAX_AGE_MS + 1;
    session.sign();
    expect(requests).toHaveLength(1);
    await settle();
    expect(grants[0]?.message).toContain(`Issued At: ${new Date(clock).toISOString()}`);
  });

  it("picks up a stored session without opening the wallet list", async () => {
    const { relay } = fakeRelay({ restored: ACCOUNT });
    const { session, types } = setup(relay);
    await session.start();
    expect(relay.connect).not.toHaveBeenCalled();
    expect(types()).toEqual(["connecting", "ready"]);
  });

  it("ignores a second tap on either button while the first is running", async () => {
    const { relay, requests } = fakeRelay();
    const { session, types, load } = setup(relay);
    const first = session.start();
    void session.start();
    await first;
    expect(load).toHaveBeenCalledTimes(1);
    session.sign();
    session.sign();
    await settle();
    expect(requests).toHaveLength(1);
    expect(types().filter((type) => type === "signing")).toHaveLength(1);
  });

  it("does not sign before it is ready", async () => {
    const { relay, requests } = fakeRelay();
    const { session, types } = setup(relay);
    session.sign();
    await settle();
    expect(requests).toEqual([]);
    expect(types()).toEqual([]);
  });

  describe("failures", () => {
    it.each([
      ["a chunk that failed to load", () => Promise.reject(Object.assign(new Error("Loading chunk 42 failed."), { name: "ChunkLoadError" })), "wallet_library_failed"],
      ["a module that threw while starting", () => Promise.reject(new SyntaxError("Unexpected token")), "wallet_library_failed"],
    ] as const)("maps %s to wallet_library_failed and clears nothing it never had", async (_name, load, code) => {
      const events: RelayEvent[] = [];
      const session = createRelaySession({ load, client: { auth: { signInWithWeb3: async () => ({ error: null }) } }, origin: ORIGIN, statement: "s", emit: (event) => events.push(event) });
      await session.start();
      expect(events).toEqual([{ type: "connecting" }, { type: "failed", code }]);
    });

    it("lets a retry load again after a failed load", async () => {
      const { relay } = fakeRelay();
      const load = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(relay);
      const events: RelayEvent[] = [];
      const session = createRelaySession({ load, client: { auth: { signInWithWeb3: async () => ({ error: null }) } }, origin: ORIGIN, statement: "s", emit: (event) => events.push(event) });
      await session.start();
      await session.start();
      expect(events.map((event) => event.type)).toEqual(["connecting", "failed", "connecting", "ready"]);
    });

    it.each([
      [4001, "request_rejected"],
      [5000, "request_rejected"],
    ])("treats a decline in the wallet list (%s) as quiet and clears the session", async (code) => {
      const { relay } = fakeRelay({ connect: () => Promise.reject(Object.assign(new Error("declined"), { code })) });
      const { session, events } = setup(relay);
      await session.start();
      await settle();
      expect(events.at(-1)).toEqual({ type: "declined" });
      expect(relay.clearCalls).toBe(1);
    });

    it.each([
      [4100, "wallet_locked"],
      [-32002, "request_pending"],
      [5101, "unsupported_account"],
      [5104, "unsupported_account"],
    ] as const)("maps wallet error %s on the signing step to %s", async (code, expected) => {
      const { relay } = fakeRelay({ request: () => Promise.reject(Object.assign(new Error("no"), { code })) });
      const { session, events } = setup(relay);
      await session.start();
      session.sign();
      await settle();
      expect(events.at(-1)).toEqual({ type: "failed", code: expected });
      expect(relay.clearCalls).toBe(1);
    });

    it("treats a declined signature as quiet", async () => {
      const { relay } = fakeRelay({ request: () => Promise.reject(Object.assign(new Error("User rejected."), { code: 5000 })) });
      const { session, events } = setup(relay);
      await session.start();
      session.sign();
      await settle();
      expect(events.at(-1)).toEqual({ type: "declined" });
    });

    it("refuses a signature no plain wallet account produces, before Supabase sees it", async () => {
      const { relay } = fakeRelay({ request: async () => `0x${"c".repeat(132)}` });
      const { session, events, grants } = setup(relay);
      await session.start();
      session.sign();
      await settle();
      expect(events.at(-1)).toEqual({ type: "failed", code: "unsupported_account" });
      expect(grants).toEqual([]);
    });

    it("maps a timer on the signing step to a connection timeout, and being offline to offline", async () => {
      const timer = fakeRelay({ request: () => Promise.reject(Object.assign(new Error("t"), { name: "TimeoutError" })) });
      const a = setup(timer.relay);
      await a.session.start();
      a.session.sign();
      await settle();
      expect(a.events.at(-1)).toEqual({ type: "failed", code: "connection_timeout" });

      const offline = fakeRelay({ request: () => Promise.reject(new Error("socket closed")) });
      const b = setup(offline.relay, { online: () => false });
      await b.session.start();
      b.session.sign();
      await settle();
      expect(b.events.at(-1)).toEqual({ type: "failed", code: "offline" });
    });

    it("reports a verification failure from Supabase and still clears the session", async () => {
      const { relay } = fakeRelay();
      const { session, events } = setup(relay, { error: { name: "AuthApiError", code: "validation_failed", status: 400, message: "bad" } });
      await session.start();
      session.sign();
      await settle();
      expect(events.at(-1)).toEqual({ type: "failed", code: "signature_invalid" });
      expect(relay.clearCalls).toBe(1);
    });
  });

  describe("cancel and clear", () => {
    it("clears the session on cancel and says nothing more about the run", async () => {
      const { relay } = fakeRelay();
      const { session, types } = setup(relay);
      await session.start();
      await session.cancel();
      expect(relay.clearCalls).toBe(1);
      session.sign();
      await settle();
      expect(types()).toEqual(["connecting", "ready"]);
    });

    it("drops an approval that arrives after a cancel, and clears it", async () => {
      const approval = deferred<RelayAccount>();
      const { relay } = fakeRelay({ connect: () => approval.promise });
      const { session, types } = setup(relay);
      const started = session.start();
      await settle();
      await session.cancel();
      approval.resolve(ACCOUNT);
      await started;
      await settle();
      expect(types()).toEqual(["connecting"]);
      expect(relay.clearCalls).toBeGreaterThanOrEqual(1);
    });

    it("does not report a late wallet failure after a cancel", async () => {
      const approval = deferred<RelayAccount>();
      const { relay } = fakeRelay({ connect: () => approval.promise });
      const { session, types } = setup(relay);
      const started = session.start();
      await settle();
      await session.cancel();
      approval.reject(new Error("late"));
      await started;
      expect(types()).toEqual(["connecting"]);
    });

    it("can start again after a cancel", async () => {
      const { relay } = fakeRelay();
      const { session, types } = setup(relay);
      await session.start();
      await session.cancel();
      await session.start();
      expect(types()).toEqual(["connecting", "ready", "connecting", "ready"]);
    });

    // The signature is already with Supabase: the grant can still create a session, so a cancel (the picker
    // unmounting, a stray tap) must not drop the verdict the page acts on.
    describe("once the signature is being verified", () => {
      function pendingGrant(relay: Relay, outcome: { error: unknown }) {
        const grant = deferred<{ error: unknown }>();
        const events: RelayEvent[] = [];
        const session = createRelaySession({
          load: () => Promise.resolve(relay),
          client: { auth: { signInWithWeb3: () => grant.promise } },
          origin: ORIGIN,
          statement: "Sign in to Spectrum Web Co.",
          emit: (event) => events.push(event),
        });
        return { session, grant, release: () => grant.resolve(outcome), types: () => events.map((event) => event.type) };
      }

      it("still reports the verified sign-in after a cancel", async () => {
        const { relay } = fakeRelay();
        const { session, release, types } = pendingGrant(relay, { error: null });
        await session.start();
        session.sign();
        await settle();
        expect(types()).toEqual(["connecting", "ready", "signing", "verifying"]);
        await session.cancel();
        release();
        await settle();
        expect(types()).toEqual(["connecting", "ready", "signing", "verifying", "verified"]);
        expect(relay.clearCalls).toBe(1);
      });

      it("still reports a refused grant after a cancel", async () => {
        const { relay } = fakeRelay();
        const { session, release, types } = pendingGrant(relay, { error: Object.assign(new Error("refused"), { status: 400, code: "validation_failed" }) });
        await session.start();
        session.sign();
        await settle();
        await session.cancel();
        release();
        await settle();
        expect(types()).toEqual(["connecting", "ready", "signing", "verifying", "failed"]);
      });

      it("still reports the verified sign-in when the cancel lands during the clear that follows it", async () => {
        const gate = deferred<void>();
        const { relay } = fakeRelay();
        relay.clear = vi.fn(() => gate.promise);
        const { session, types } = setup(relay);
        await session.start();
        session.sign();
        await settle();
        expect(types()).toEqual(["connecting", "ready", "signing", "verifying"]);
        await session.cancel();
        gate.resolve();
        await settle();
        expect(types()).toEqual(["connecting", "ready", "signing", "verifying", "verified"]);
      });

      it("still stops a run that is only waiting for the wallet's signature, before Supabase sees anything", async () => {
        const signature = deferred<unknown>();
        const { relay } = fakeRelay({ request: () => signature.promise });
        const { session, grants, types } = setup(relay);
        await session.start();
        session.sign();
        await settle();
        await session.cancel();
        signature.resolve(SIGNATURE);
        await settle();
        expect(grants).toEqual([]);
        expect(types()).toEqual(["connecting", "ready", "signing"]);
      });
    });
  });

  describe("cleanup and retries on one shared connector", () => {
    // The loader hands every attempt the same relay, so a clear still running when a retry starts is a clear of the retry's connection.
    function slowClearRelay(declines: number) {
      const log: string[] = [];
      const gate = deferred<void>();
      let connects = 0;
      const { relay } = fakeRelay({
        connect: async () => {
          connects += 1;
          log.push(`connect ${connects}`);
          if (connects <= declines) throw Object.assign(new Error("declined"), { code: 4001 });
          return ACCOUNT;
        },
      });
      let clears = 0;
      relay.clear = vi.fn(async () => {
        clears += 1;
        log.push(`clear ${clears} start`);
        await gate.promise;
        log.push(`clear ${clears} end`);
      });
      return { relay, log, open: () => gate.resolve() };
    }

    it("starts a retry only after the clear of the failed attempt has finished, and keeps the retry's connection", async () => {
      const { relay, log, open } = slowClearRelay(1);
      const { session, types } = setup(relay);
      await session.start();
      expect(types()).toEqual(["connecting", "declined"]);
      const retry = session.start();
      await settle();
      expect(log).toEqual(["connect 1", "clear 1 start"]);
      open();
      await retry;
      await settle();
      expect(log).toEqual(["connect 1", "clear 1 start", "clear 1 end", "connect 2"]);
      expect(relay.clear).toHaveBeenCalledTimes(1);
      expect(types()).toEqual(["connecting", "declined", "connecting", "ready"]);
    });

    it("does not finish a cancel before the clear of an attempt that already failed", async () => {
      const { relay, log, open } = slowClearRelay(1);
      const { session } = setup(relay);
      await session.start();
      let cancelled = false;
      void session.cancel().then(() => {
        cancelled = true;
      });
      await settle();
      expect(cancelled).toBe(false);
      open();
      await settle();
      expect(cancelled).toBe(true);
      expect(log).toEqual(["connect 1", "clear 1 start", "clear 1 end"]);
    });

    it("leaves the retry's connection alone when the cancelled attempt's approval arrives late", async () => {
      const late = deferred<RelayAccount>();
      let connects = 0;
      const { relay } = fakeRelay({ connect: () => (++connects === 1 ? late.promise : Promise.resolve(ACCOUNT)) });
      const { session, types } = setup(relay);
      const first = session.start();
      await settle();
      await session.cancel();
      await session.start();
      expect(relay.clearCalls).toBe(1);
      late.resolve(ACCOUNT);
      await first;
      await settle();
      expect(relay.clearCalls).toBe(1);
      expect(types()).toEqual(["connecting", "connecting", "ready"]);
    });

    // The disconnect and the storage wipe of a slow mobile connection can outlast any budget: the old clear's late work
    // (here: dropping the connection) must never land after the retry's connect began.
    describe("when the clear of the previous attempt is slower than the clear budget", () => {
      beforeEach(() => vi.useFakeTimers());
      afterEach(() => vi.useRealTimers());

      function lateClearRelay(declines: number) {
        const gate = deferred<void>();
        const state = { connected: false, connects: 0, clears: 0 };
        const { relay } = fakeRelay({
          connect: async () => {
            state.connects += 1;
            if (state.connects <= declines) throw Object.assign(new Error("declined"), { code: 4001 });
            state.connected = true;
            return ACCOUNT;
          },
        });
        relay.clear = vi.fn(async () => {
          state.clears += 1;
          await gate.promise;
          state.connected = false;
        });
        return { relay, state, finishClear: () => gate.resolve() };
      }

      it("holds a retry after a cancel until the clear has finished, then keeps the retry's connection", async () => {
        const { relay, state, finishClear } = lateClearRelay(0);
        const { session, load, types } = setup(relay);
        await session.start();
        expect(state.connected).toBe(true);
        void session.cancel();
        const retry = session.start();
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS * 3);
        expect(load).toHaveBeenCalledTimes(1);
        expect(state.connects).toBe(1);
        expect(types()).toEqual(["connecting", "ready", "connecting"]);
        finishClear();
        await retry;
        expect(types()).toEqual(["connecting", "ready", "connecting", "ready"]);
        expect(load).toHaveBeenCalledTimes(2);
        expect(state.connects).toBe(2);
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS * 3);
        expect(state.connected).toBe(true);
        expect(state.clears).toBe(1);
      });

      it("holds a retry after a rejected signature until the clear has finished, then keeps the retry's connection", async () => {
        const { relay, state, finishClear } = lateClearRelay(0);
        const rejected = Object.assign(new Error("rejected"), { code: 4001 });
        const { session, load, types } = setup(relay);
        // The wallet declines the signature request.
        relay.provider.request = () => Promise.reject(rejected);
        await session.start();
        session.sign();
        await vi.advanceTimersByTimeAsync(0);
        expect(types()).toEqual(["connecting", "ready", "signing", "declined"]);
        relay.provider.request = () => Promise.resolve(SIGNATURE);
        const retry = session.start();
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS * 3);
        expect(load).toHaveBeenCalledTimes(1);
        expect(state.connects).toBe(1);
        finishClear();
        await retry;
        expect(types().slice(-2)).toEqual(["connecting", "ready"]);
        expect(state.connects).toBe(2);
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS * 3);
        expect(state.connected).toBe(true);
        expect(state.clears).toBe(1);
      });

      it("ends a start that is waiting for the clear when the visitor cancels, without starting a connection", async () => {
        const { relay, state } = lateClearRelay(0);
        const { session, load, types } = setup(relay);
        await session.start();
        void session.cancel();
        const retry = session.start();
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS * 3);
        let ended = false;
        void retry.then(() => {
          ended = true;
        });
        await vi.advanceTimersByTimeAsync(0);
        expect(ended).toBe(false);
        void session.cancel();
        await vi.advanceTimersByTimeAsync(0);
        // The clear never finished, yet the waiting start is over.
        expect(ended).toBe(true);
        expect(load).toHaveBeenCalledTimes(1);
        expect(state.connects).toBe(1);
        expect(types()).toEqual(["connecting", "ready", "connecting"]);
      });

      it("lets a new start through after that cancel once the clear is done, and the cancelled one stays quiet", async () => {
        const { relay, state, finishClear } = lateClearRelay(0);
        const { session, types } = setup(relay);
        await session.start();
        void session.cancel();
        const first = session.start();
        await vi.advanceTimersByTimeAsync(0);
        void session.cancel();
        await first;
        const second = session.start();
        finishClear();
        await second;
        expect(types()).toEqual(["connecting", "ready", "connecting", "connecting", "ready"]);
        expect(state.connects).toBe(2);
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS);
        expect(state.connected).toBe(true);
      });

      it("still reports the verified sign-in within the budget, and holds a later start behind the unfinished clear", async () => {
        const { relay, state, finishClear } = lateClearRelay(0);
        const { session, load, types } = setup(relay);
        await session.start();
        session.sign();
        await vi.advanceTimersByTimeAsync(0);
        expect(types()).not.toContain("verified");
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS);
        expect(types().at(-1)).toBe("verified");
        const next = session.start();
        await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS * 3);
        expect(load).toHaveBeenCalledTimes(1);
        finishClear();
        await next;
        expect(state.connects).toBe(2);
      });
    });
  });

  describe("leaving the page", () => {
    it("clears a session that is waiting for the sign tap", async () => {
      const { relay } = fakeRelay();
      const { session, types } = setup(relay);
      await session.start();
      session.leave();
      await settle();
      expect(relay.clearCalls).toBe(1);
      session.sign();
      await settle();
      expect(types()).toEqual(["connecting", "ready"]);
    });

    it("clears a connection the wallet has not answered yet", async () => {
      const approval = deferred<RelayAccount>();
      const { relay } = fakeRelay({ connect: () => approval.promise });
      const { session, types } = setup(relay);
      const started = session.start();
      await settle();
      session.leave();
      await settle();
      expect(relay.clearCalls).toBe(1);
      // An approval that still arrives is dropped, not offered.
      approval.resolve(ACCOUNT);
      await started;
      expect(types()).toEqual(["connecting"]);
    });

    it("leaves a signature request alone, because the wallet app may have taken the visitor away", async () => {
      const signature = deferred<unknown>();
      const { relay } = fakeRelay({ request: () => signature.promise });
      const { session } = setup(relay);
      await session.start();
      session.sign();
      session.leave();
      await settle();
      expect(relay.clearCalls).toBe(0);
      signature.resolve(SIGNATURE);
      await settle();
    });

    it("does nothing when no attempt is running", async () => {
      const { relay } = fakeRelay();
      const { session } = setup(relay);
      session.leave();
      await settle();
      expect(relay.clearCalls).toBe(0);
    });
  });

  describe("clear budget", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("does not hold the navigation for a wallet that never answers the disconnect", async () => {
      const { relay } = fakeRelay();
      relay.clear = vi.fn(() => new Promise<void>(() => undefined));
      const { session, types } = setup(relay);
      await session.start();
      session.sign();
      await vi.advanceTimersByTimeAsync(0);
      expect(types()).not.toContain("verified");
      await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS);
      expect(types().at(-1)).toBe("verified");
    });
  });

  describe("coming back to the page", () => {
    it("offers to start again when the session is gone", async () => {
      const hang = deferred<unknown>();
      const { relay } = fakeRelay({ restored: ACCOUNT, request: () => hang.promise });
      const { session, types } = setup(relay);
      await session.start();
      session.sign();
      relay.restored = vi.fn(() => null);
      session.recheck();
      expect(types().at(-1)).toBe("lost");
      hang.resolve(SIGNATURE);
      await settle();
      expect(types().at(-1)).toBe("lost");
    });

    it("leaves a live session alone", async () => {
      const { relay } = fakeRelay({ restored: ACCOUNT });
      const { session, types } = setup(relay);
      await session.start();
      session.recheck();
      expect(types()).toEqual(["connecting", "ready"]);
    });

    it("does nothing when no attempt is running", () => {
      const { relay } = fakeRelay();
      const { session, types } = setup(relay);
      session.recheck();
      expect(types()).toEqual([]);
    });
  });
});
