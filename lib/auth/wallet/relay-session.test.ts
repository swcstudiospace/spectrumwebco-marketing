import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PREPARED_MESSAGE_MAX_AGE_MS } from "./flow";
import { WalletFlowError } from "./errors";
import { createRelayLoader, type Attempt, type ClearDeps, type Relay, type RelayAccount, type RelayImporter, type RelayOptions } from "./relay";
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

function fakeRelay(overrides: Partial<{ restored: RelayAccount | null; connect: (attempt: Attempt) => Promise<RelayAccount>; request: (args: { method: string; params?: unknown }) => Promise<unknown> }> = {}) {
  const requests: { method: string; params?: unknown }[] = [];
  const relay: Relay & { clearCalls: number } = {
    clearCalls: 0,
    // `restored` stands for the stored session as the library has it: what both questions are answered from, unless a test splits them.
    held: vi.fn(() => (overrides.restored === undefined ? null : overrides.restored)),
    restored: vi.fn(() => (overrides.restored === undefined ? null : overrides.restored)),
    connect: vi.fn(overrides.connect ?? (async () => ACCOUNT)),
    idle: () => Promise.resolve(),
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

// Sessions are built on a loader, as the hook does: `load` decides which relay (and so which connector) they share.
function sessionOn(load: () => Promise<Relay>, options: Partial<RelaySessionDeps> & { error?: unknown } = {}) {
  const events: RelayEvent[] = [];
  const grants: { message: string; signature: string }[] = [];
  const loader = vi.fn(load);
  const session = createRelaySession({
    load: loader,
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
  return { session, events, grants, load: loader, types: () => events.map((event) => event.type) };
}

function setup(relay: Relay | Promise<Relay>, options: Partial<RelaySessionDeps> & { error?: unknown } = {}) {
  return sessionOn(() => Promise.resolve(relay), options);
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

    it("fails immediately when rebuilding the message at tap 2 throws synchronously, instead of wedging on signing", async () => {
      const { relay } = fakeRelay();
      let clock = 1_000_000;
      let nonceCalls = 0;
      const random = {
        getRandomValues: (buffer: Uint8Array) => {
          nonceCalls += 1;
          if (nonceCalls > 1) throw new WalletFlowError("wallet_env_unsupported");
          return buffer.fill(0);
        },
      } as Pick<Crypto, "getRandomValues">;
      const { session, events } = setup(relay, { now: () => clock, random });
      await session.start();
      // Tap 2 rebuilds the aged message synchronously, outside any promise: the throw used to escape the tap
      // and leave the sheet on "signing" until the 90 s timeout.
      clock += PREPARED_MESSAGE_MAX_AGE_MS + 1;
      expect(() => session.sign()).not.toThrow();
      await settle();
      expect(events.at(-1)).toEqual({ type: "failed", code: "wallet_env_unsupported" });
      expect(events.some((event) => event.type === "signing")).toBe(false);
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

    it("stops quietly when the relay refuses an approval that arrives after a cancel", async () => {
      const approval = deferred<RelayAccount>();
      const { relay } = fakeRelay({ connect: () => approval.promise });
      const { session, types } = setup(relay);
      const started = session.start();
      await settle();
      await session.cancel();
      approval.reject(new WalletFlowError("cancelled"));
      await started;
      await settle();
      expect(types()).toEqual(["connecting"]);
      // The relay discards the late session itself: the session asks for no clear of its own.
      expect(relay.clearCalls).toBe(1);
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

    // The relay asks the run itself, so a Cancel that lands while connect() is still waiting is seen at the call that opens
    // the wallet list, not only through a clear that happened to be counted.
    it("hands connect the run's own liveness: live until Cancel, given up after it", async () => {
      const waiting = deferred<RelayAccount>();
      let attempt: Attempt | undefined;
      const { relay } = fakeRelay({
        connect: (given) => {
          attempt = given;
          return waiting.promise;
        },
      });
      const { session } = setup(relay);
      const started = session.start();
      await settle();
      expect(attempt?.cancelled()).toBe(false);
      await session.cancel();
      expect(attempt?.cancelled()).toBe(true);
      waiting.reject(new WalletFlowError("cancelled"));
      await started;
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

  // The cached relay is the one object every session of a page shares, and the hook builds a new session for every tap
  // and drops it on Cancel, so what protects the connector from a clear that is still running has to live on the relay,
  // not in a session. These tests run real sessions on the real loader and relay with a fake library connector.
  describe("sessions on one shared connector", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    const OPTIONS: RelayOptions = { projectId: "p", origin: ORIGIN, pageUrl: `${ORIGIN}/login`, themeVariables: {} };

    function sharedConnector() {
      const log: string[] = [];
      const state = { connected: false, connects: 0, rejectSignature: false, hold: null as Deferred<void> | null, gates: [] as Deferred<void>[] };
      const stored = { namespaces: { eip155: { accounts: [`eip155:1:${ADDRESS}`] } } };
      const connector = {
        provider: { client: { session: { getAll: () => (state.connected ? [stored] : []) } } },
        connect: async () => {
          state.connects += 1;
          log.push(`connect ${state.connects}`);
          await state.gates.shift()?.promise;
          state.connected = true;
          return { session: stored };
        },
        disconnect: async () => {
          log.push("disconnect start");
          await state.hold?.promise;
          state.connected = false;
          log.push("disconnect end");
        },
        request: async () => {
          if (state.rejectSignature) throw Object.assign(new Error("rejected"), { code: 4001 });
          return SIGNATURE;
        },
      };
      const storage: ClearDeps["storage"] = { length: 0, key: () => null, removeItem: () => undefined };
      const indexedDB: ClearDeps["indexedDB"] = {
        deleteDatabase: () => {
          log.push("wipe");
          const request = {} as IDBOpenDBRequest;
          queueMicrotask(() => request.onsuccess?.(new Event("success") as never));
          return request;
        },
      };
      const importer: RelayImporter = async () => ({ UniversalConnector: { init: async () => connector } });
      const load = createRelayLoader(importer, () => ({ storage, indexedDB }));
      return { log, state, load: () => load(OPTIONS) };
    }

    const flush = () => vi.advanceTimersByTimeAsync(0);
    // Past three times the budget: no timer in the page may stand in for the clear finishing.
    const waitLong = () => vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS * 3);
    const OLD_AND_NEW = [
      ["the same session", false],
      ["a new session, as after the panel closes and reopens", true],
    ] as const;

    describe.each(OLD_AND_NEW)("when %s starts again", (_name, fresh) => {
      it("holds the next start behind a cancel's clear, never hands out the dying session, and keeps the new connection", async () => {
        const { log, state, load } = sharedConnector();
        const first = sessionOn(load);
        await first.session.start();
        expect(state.connects).toBe(1);
        state.hold = deferred();
        void first.session.cancel();
        const next = fresh ? sessionOn(load) : first;
        const retry = next.session.start();
        await waitLong();
        // The stored session is still visible while it is being dropped: it must not be offered, and nothing may connect.
        expect(state.connects).toBe(1);
        expect(next.types().at(-1)).toBe("connecting");
        state.hold.resolve();
        await retry;
        expect(log).toEqual(["connect 1", "disconnect start", "disconnect end", "wipe", "connect 2"]);
        expect(next.types().at(-1)).toBe("ready");
        await waitLong();
        expect(state.connected).toBe(true);
      });

      it("holds the next start behind the clear of a declined signature, and keeps the new connection", async () => {
        const { log, state, load } = sharedConnector();
        const first = sessionOn(load);
        await first.session.start();
        state.rejectSignature = true;
        state.hold = deferred();
        first.session.sign();
        await flush();
        expect(first.types().at(-1)).toBe("declined");
        state.rejectSignature = false;
        const next = fresh ? sessionOn(load) : first;
        const retry = next.session.start();
        await waitLong();
        expect(state.connects).toBe(1);
        expect(next.types().at(-1)).not.toBe("ready");
        state.hold.resolve();
        await retry;
        expect(log).toEqual(["connect 1", "disconnect start", "disconnect end", "wipe", "connect 2"]);
        expect(next.types().at(-1)).toBe("ready");
        await waitLong();
        expect(state.connected).toBe(true);
      });

      it("ends a start that is waiting for the clear when the visitor cancels it, without connecting", async () => {
        const { state, load } = sharedConnector();
        const first = sessionOn(load);
        await first.session.start();
        state.hold = deferred();
        void first.session.cancel();
        const next = fresh ? sessionOn(load) : first;
        const waiting = next.session.start();
        await waitLong();
        // Prompt: Cancel does not wait for a clear that is none of its own.
        await next.session.cancel();
        state.hold.resolve();
        await waiting;
        expect(state.connects).toBe(1);
        expect(state.connected).toBe(false);
        expect(next.types().at(-1)).toBe("connecting");
      });

      it("lets a later start through once the clear is done, and the cancelled one stays quiet", async () => {
        const { state, load } = sharedConnector();
        const first = sessionOn(load);
        await first.session.start();
        state.hold = deferred();
        void first.session.cancel();
        const next = fresh ? sessionOn(load) : first;
        const cancelled = next.session.start();
        await flush();
        await next.session.cancel();
        const later = fresh ? sessionOn(load) : next;
        const second = later.session.start();
        state.hold.resolve();
        await Promise.all([cancelled, second]);
        expect(later.types().at(-1)).toBe("ready");
        expect(state.connects).toBe(2);
        await waitLong();
        expect(state.connected).toBe(true);
      });
    });

    it("runs the clears of two sessions one after the other, in the order they were asked for", async () => {
      const { log, state, load } = sharedConnector();
      const first = sessionOn(load);
      await first.session.start();
      state.hold = deferred();
      void first.session.cancel();
      const second = sessionOn(load);
      await flush();
      void second.session.start();
      await flush();
      expect(log).toEqual(["connect 1", "disconnect start"]);
      state.hold.resolve();
      await flush();
      expect(log.slice(0, 4)).toEqual(["connect 1", "disconnect start", "disconnect end", "wipe"]);
    });

    it("still reports the verified sign-in within the budget, and holds a later session behind the unfinished clear", async () => {
      const { state, load } = sharedConnector();
      const first = sessionOn(load);
      await first.session.start();
      state.hold = deferred();
      first.session.sign();
      await flush();
      expect(first.types()).not.toContain("verified");
      await vi.advanceTimersByTimeAsync(CLEAR_BUDGET_MS);
      expect(first.types().at(-1)).toBe("verified");
      const next = sessionOn(load);
      const retry = next.session.start();
      await waitLong();
      expect(state.connects).toBe(1);
      state.hold.resolve();
      await retry;
      expect(state.connects).toBe(2);
      expect(next.types().at(-1)).toBe("ready");
    });

    // The ownership rule of Relay.connect, seen through real sessions: the hook drops a cancelled session and builds a
    // new one for the next tap, so the late approval of the old attempt meets a session that cannot see the new one.
    it("discards a late approval from a cancelled attempt when nothing newer owns the connector", async () => {
      const { log, state, load } = sharedConnector();
      const first = sessionOn(load);
      const gate = deferred<void>();
      state.gates.push(gate);
      const started = first.session.start();
      await flush();
      await first.session.cancel();
      gate.resolve();
      await started;
      await waitLong();
      expect(first.types()).toEqual(["connecting"]);
      expect(state.connected).toBe(false);
      expect(log).toEqual(["connect 1", "disconnect start", "disconnect end", "wipe", "disconnect start", "disconnect end", "wipe"]);
    });

    it("leaves a newer session's connection alone when the cancelled attempt's approval arrives late", async () => {
      const { log, state, load } = sharedConnector();
      const first = sessionOn(load);
      const late = deferred<void>();
      state.gates.push(late);
      const started = first.session.start();
      await flush();
      await first.session.cancel();
      const second = sessionOn(load);
      const approved = deferred<void>();
      state.gates.push(approved);
      const retry = second.session.start();
      await flush();
      approved.resolve();
      await retry;
      late.resolve();
      await started;
      await waitLong();
      expect(first.types()).toEqual(["connecting"]);
      expect(second.types()).toEqual(["connecting", "ready"]);
      expect(state.connected).toBe(true);
      expect(log).toEqual(["connect 1", "disconnect start", "disconnect end", "wipe", "connect 2"]);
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
      relay.held = vi.fn(() => null);
      session.recheck();
      expect(types().at(-1)).toBe("lost");
      hang.resolve(SIGNATURE);
      await settle();
      expect(types().at(-1)).toBe("lost");
    });

    it("clears what the library kept of a session it found gone, so nothing is left for a late approval to land on", async () => {
      const { relay } = fakeRelay({ restored: ACCOUNT });
      const { session } = setup(relay);
      await session.start();
      relay.held = vi.fn(() => null);
      session.recheck();
      expect(relay.clearCalls).toBe(1);
    });

    it("judges its own session by what the library holds, not by whether a new attempt could adopt one", async () => {
      const { relay } = fakeRelay({ restored: ACCOUNT });
      const hang = deferred<unknown>();
      relay.provider.request = () => hang.promise;
      const { session, types } = setup(relay);
      await session.start();
      session.sign();
      // Another attempt's connect is still waiting for its wallet: nothing is adoptable, but this session is intact.
      relay.restored = vi.fn(() => null);
      session.recheck();
      expect(types()).toEqual(["connecting", "ready", "signing"]);
      expect(relay.clearCalls).toBe(0);
      hang.resolve(SIGNATURE);
      await settle();
      expect(types().at(-1)).toBe("verified");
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
