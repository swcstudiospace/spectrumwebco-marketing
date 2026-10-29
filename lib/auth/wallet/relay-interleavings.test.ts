import { AsyncLocalStorage } from "node:async_hooks";
import { describe, expect, it } from "vitest";
import { createRelayLoader, type ClearDeps, type Relay, type RelayImporter, type RelayOptions } from "./relay";
import { createRelaySession, type RelayEvent, type RelaySession } from "./relay-session";

// Two real sessions on ONE real relay (so one connector), with every wallet answer and every clear held on a gate
// the test releases. The visitor's taps, Cancels, the wallet's approvals and the clears finishing are the external
// events; every ordering of them is replayed from scratch and checked against the invariants below. The session
// numbering follows the hook: a new session is built for a tap only after the previous one was cancelled.
//
// Invariants, for every ordering once everything is released:
//   I-a  connector.connect() is never called for an attempt that was cancelled before the call (no wallet list after Cancel).
//   I-b  connector.connect() never runs while a clear is running or queued; clears never overlap and each runs whole.
//   I-c  a session that was never cancelled ends `ready`, and its connection is intact.
//   I-d  an approval arriving for a cancelled attempt is discarded with exactly one clear, unless a newer connect
//        has begun and nothing has cleared since (that one owns the connector); any other approval asks for none.
//   I-e  everything ends quiet: no event after a Cancel, no `failed` or `declined`, no start that never ends.
//   I-f  no connection outlives its owner: the connector is connected at the end only if a session that was never cancelled owns it.

const ADDRESS = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const OPTIONS: RelayOptions = { projectId: "p", origin: "https://www.spectrumweb.co", pageUrl: "https://www.spectrumweb.co/login", themeVariables: {} };

const WHO = ["A", "B", "C"] as const;
type Who = (typeof WHO)[number];
type Step = `${"tap" | "cancel" | "approve"}${Who}` | "releaseClear";
const STEPS: readonly Step[] = [...WHO.flatMap((who): Step[] => [`tap${who}`, `cancel${who}`, `approve${who}`]), "releaseClear"];
// The wallet answers each connect once; a clear is held once per queued clear. Four covers every clear that six
// events can ask for (two Cancels, two late-approval discards) without allowing an unbounded tail of releases.
const MAX_RELEASES = 4;

type Gate = { promise: Promise<void>; open: () => void };
function gate(): Gate {
  let open!: () => void;
  const promise = new Promise<void>((done) => {
    open = done;
  });
  return { promise, open };
}

const drain = async (ticks: number) => {
  for (let i = 0; i < ticks; i += 1) await Promise.resolve();
};
const FULL = 24;
// Microtask turns between events: a full drain, then none at all and a few small gaps that put events in the same network turn.
const GAPS = [FULL, 0, 1, 2, 3, 5];

// `owes`: whether the approval, once it arrived, was for a cancelled attempt that no newer connect owns (so it must be discarded).
type ConnectCall = { who: Who | undefined; cancelledBefore: boolean; busy: boolean; requestsAtCall: number; gate: Gate; approved: boolean; owes: boolean | null };
type Slot = { events: RelayEvent[]; started: Promise<void> | null; cancelled: boolean; eventsAtCancel: number; session: RelaySession | null };

async function world() {
  const who = new AsyncLocalStorage<Who>();
  const violations: string[] = [];
  const connectCalls: ConnectCall[] = [];
  const heldClears: Gate[] = [];
  // `byCancel`: the clears the Cancels asked for.
  const counts = { requests: 0, started: 0, finished: 0, releases: 0, byCancel: 0 };
  const state = { connected: false, clearing: false };
  const emptySlot = (): Slot => ({ events: [], started: null, cancelled: false, eventsAtCancel: 0, session: null });
  const slots: Record<Who, Slot> = { A: emptySlot(), B: emptySlot(), C: emptySlot() };

  const stored = { namespaces: { eip155: { accounts: [`eip155:1:${ADDRESS}`] } } };
  const connector = {
    appKit: {
      close: async () => {
        if (state.clearing) violations.push("I-b: two clears overlap");
        state.clearing = true;
        counts.started += 1;
      },
    },
    provider: {
      get session() {
        return state.connected ? stored : undefined;
      },
      client: { session: { getAll: () => (state.connected ? [stored] : []) } },
    },
    connect: async () => {
      const owner = who.getStore();
      const call: ConnectCall = {
        who: owner,
        cancelledBefore: owner ? slots[owner].cancelled : false,
        busy: counts.requests > counts.finished,
        requestsAtCall: counts.requests,
        gate: gate(),
        approved: false,
        owes: null,
      };
      connectCalls.push(call);
      await call.gate.promise;
      state.connected = true;
      call.owes = owner ? owes(owner) : null;
      return { session: stored };
    },
    disconnect: async () => {
      const held = gate();
      heldClears.push(held);
      await held.promise;
      state.connected = false;
    },
    request: async () => "0x",
  };
  const storage: ClearDeps["storage"] = { length: 0, key: () => null, removeItem: () => undefined };
  const indexedDB: ClearDeps["indexedDB"] = {
    deleteDatabase: () => {
      const request = {} as IDBOpenDBRequest;
      queueMicrotask(() => {
        state.clearing = false;
        counts.finished += 1;
        request.onsuccess?.(new Event("success") as never);
      });
      return request;
    },
  };
  const importer: RelayImporter = async () => ({ UniversalConnector: { init: async () => connector } });
  const relay = await createRelayLoader(importer, () => ({ storage, indexedDB }))(OPTIONS);
  // Internal calls reach clear() through this same object, so counting here sees every request, discards included.
  const clear = relay.clear;
  relay.clear = () => {
    counts.requests += 1;
    return clear();
  };

  const settled: { before: boolean | null; after: boolean }[] = [];

  // Whether the approval owes a discard, judged from outside: its attempt was cancelled, and no newer connect has begun
  // that nothing has cleared since.
  const owes = (name: Who) => {
    const newest = connectCalls[connectCalls.length - 1];
    const newerLive = newest !== undefined && newest.who !== name && counts.requests === newest.requestsAtCall;
    return slots[name].cancelled && !newerLive;
  };
  // The relay decides a little after the wallet answered (a few microtasks), and a connect can begin in between, so the
  // rule is judged at both ends: when the answer is handed to the relay and when the relay has finished with it. Where the
  // two differ, either decision is right.
  const watched = (name: Who): Relay => ({
    ...relay,
    connect: (attempt) =>
      relay.connect(attempt).finally(() => {
        const call = connectCalls.find((candidate) => candidate.who === name);
        if (call?.approved) settled.push({ before: call.owes, after: owes(name) });
      }),
  });
  const make = (name: Who) => {
    const slot = slots[name];
    slot.session = createRelaySession({
      load: () => Promise.resolve(watched(name)),
      client: { auth: { signInWithWeb3: async () => ({ error: null }) } },
      origin: OPTIONS.origin,
      statement: "Sign in.",
      emit: (event) => slot.events.push(event),
    });
  };
  for (const name of WHO) make(name);

  const pending = (name: Who) => connectCalls.find((call) => call.who === name && !call.approved);

  // The hook builds a session for a tap only after the previous one was given up with Cancel.
  const applicable = (step: Step): boolean => {
    if (step === "releaseClear") return heldClears.length > 0 && counts.releases < MAX_RELEASES;
    const name = step.slice(-1) as Who;
    const previous = WHO[WHO.indexOf(name) - 1];
    if (step.startsWith("tap")) return !slots[name].started && (previous === undefined || slots[previous].cancelled);
    if (step.startsWith("cancel")) return Boolean(slots[name].started) && !slots[name].cancelled;
    return Boolean(pending(name));
  };

  const approve = async (name: Who, gap: number) => {
    const call = pending(name);
    if (!call) return;
    call.approved = true;
    call.gate.open();
    await drain(gap);
  };

  const release = async (gap: number) => {
    counts.releases += 1;
    heldClears.shift()?.open();
    await drain(gap);
  };

  // `gap` is how many microtask turns pass after the event. A wallet and a clear can finish in one network turn, so a gap
  // of zero puts two events in the very same turn, where a full drain would hide how the relay's waits are woken.
  const apply = async (step: Step, gap: number) => {
    if (step === "releaseClear") return release(gap);
    const name = step.slice(-1) as Who;
    const slot = slots[name];
    if (step.startsWith("approve")) return approve(name, gap);
    if (step.startsWith("tap")) {
      slot.started = who.run(name, () => slot.session!.start());
    } else {
      slot.cancelled = true;
      slot.eventsAtCancel = slot.events.length;
      const before = counts.requests;
      void who.run(name, () => slot.session!.cancel());
      // cancel() asks for its clear before its first await, so what it asked for is all of this synchronous call.
      counts.byCancel += counts.requests - before;
    }
    await drain(gap);
  };

  // Everything still held is let go, clears first, so each ordering ends in its settled state.
  const finish = async () => {
    for (let round = 0; round < 40; round += 1) {
      await drain(FULL);
      if (heldClears.length > 0) await release(FULL);
      else {
        const waiting = WHO.find((name) => pending(name));
        if (!waiting) break;
        await approve(waiting, FULL);
      }
    }
    await drain(FULL * 2);
  };

  const signature = () => JSON.stringify([slots.A.events, slots.B.events, counts, state, connectCalls.length]);

  const check = async (): Promise<string[]> => {
    const quiet = signature();
    await drain(FULL * 2);
    if (signature() !== quiet) violations.push("the ordering was still moving after it was drained");
    for (const call of connectCalls) {
      if (call.cancelledBefore) violations.push(`I-a: connector.connect() called for ${call.who} after its Cancel`);
      if (call.busy) violations.push(`I-b: connector.connect() called for ${call.who} while a clear was running or queued`);
    }
    const discards = counts.requests - counts.byCancel;
    const least = settled.filter((approval) => approval.before && approval.after).length;
    const most = settled.filter((approval) => approval.before || approval.after).length;
    if (discards < least || discards > most) violations.push(`I-d: ${discards} discards for ${settled.length} approvals, expected ${least === most ? least : `${least} to ${most}`}`);
    if (counts.requests !== counts.started || counts.requests !== counts.finished) violations.push(`I-b: ${counts.requests} clears asked for, ${counts.started} started, ${counts.finished} finished`);
    let owner = false;
    for (const name of WHO) {
      const slot = slots[name];
      const types = slot.events.map((event) => event.type);
      if (slot.started && !slot.cancelled) {
        owner = true;
        if (types.join() !== "connecting,ready") violations.push(`I-c: ${name} was never cancelled and ended ${types.join() || "silent"}`);
      }
      if (slot.cancelled && slot.events.length > slot.eventsAtCancel) violations.push(`I-e: ${name} spoke after its Cancel: ${types.join()}`);
      if (types.includes("failed") || types.includes("declined")) violations.push(`I-e: ${name} reported ${types.join()}`);
      const ended = slot.started ? await Promise.race([slot.started.then(() => true), drain(FULL).then(() => false)]) : true;
      if (!ended) violations.push(`I-e: the start of ${name} never ended`);
    }
    if (state.connected !== owner) violations.push(`${owner ? "I-c: the live session lost its connection" : "I-f: a connection was left with nobody to own it"}`);
    return violations;
  };

  return { apply, applicable, finish, check };
}

type Failure = { steps: Step[]; gap: number; violations: string[] };

// One ordering, from scratch: the steps, then everything still held let go, then the invariants. `next` is what
// could happen after the steps, read before anything is released.
async function run(steps: readonly Step[], gaps: number | readonly number[]): Promise<{ violations: string[]; next: Step[] }> {
  const current = await world();
  for (const [index, step] of steps.entries()) await current.apply(step, typeof gaps === "number" ? gaps : (gaps[index] ?? FULL));
  const next = STEPS.filter((step) => current.applicable(step));
  await current.finish();
  return { violations: await current.check(), next };
}

// Every ordering of the events that could happen, a prefix at a time: a step is skipped, not tried, when it cannot
// happen (nothing to approve, no clear held, a retry before the first attempt was cancelled).
async function explore(depth: number, gaps: readonly number[]): Promise<{ orderings: number; failures: Failure[] }> {
  const failures: Failure[] = [];
  let orderings = 0;
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => unhandled.push(reason);
  process.on("unhandledRejection", onUnhandled);

  const walk = async (steps: Step[], gap: number): Promise<void> => {
    orderings += 1;
    const { violations, next } = await run(steps, gap);
    if (violations.length > 0) failures.push({ steps, gap, violations });
    if (steps.length === depth) return;
    for (const step of next) await walk([...steps, step], gap);
  };
  for (const gap of gaps) await walk([], gap);
  await new Promise<void>((done) => setImmediate(done));
  process.off("unhandledRejection", onUnhandled);
  if (unhandled.length > 0) failures.push({ steps: [], gap: 0, violations: [`I-e: ${unhandled.length} unhandled rejections`] });
  return { orderings, failures };
}

const describeFailure = (failure: Failure) => `[gap ${failure.gap}] ${failure.steps.join(" > ")}: ${failure.violations.join("; ")}`;

describe("two sessions on one relay, in every order of taps, Cancels, approvals and clears", () => {
  it("keeps every invariant in every ordering", async () => {
    const started = performance.now();
    const { orderings, failures } = await explore(8, GAPS);
    const seconds = (performance.now() - started) / 1000;
    if (process.env.INTERLEAVINGS_REPORT) throw new Error(`REPORT ${orderings} orderings in ${seconds.toFixed(2)} s, ${failures.length} failed\n${failures.map(describeFailure).join("\n")}`);
    expect(failures.slice(0, 5).map(describeFailure)).toEqual([]);
    expect(orderings).toBeGreaterThan(500);
  }, 120_000);

  // The review finding itself: a late approval lands as the retry leaves its wait for the clear, and the retry is
  // cancelled while it still waits for the clear that approval queued. Which microtask the approval and the Cancel fall
  // in decides what the relay sees, so every offset of both is tried.
  it("never opens the wallet list for a retry cancelled while a late approval's clear is pending, at any offset", async () => {
    const failures: string[] = [];
    let tried = 0;
    for (let afterRelease = 0; afterRelease <= FULL; afterRelease += 1) {
      for (let afterApproval = 0; afterApproval <= 12; afterApproval += 1) {
        const steps: Step[] = ["tapA", "cancelA", "tapB", "releaseClear", "approveA", "cancelB"];
        const { violations } = await run(steps, [FULL, FULL, FULL, afterRelease, afterApproval, FULL]);
        tried += 1;
        if (violations.length > 0) failures.push(`release+${afterRelease}, approval+${afterApproval}: ${violations.join("; ")}`);
      }
    }
    if (process.env.INTERLEAVINGS_REPORT) throw new Error(`REPORT finding ${tried} offsets, ${failures.length} failed\n${failures.join("\n")}`);
    expect(failures.slice(0, 5)).toEqual([]);
  });
});
