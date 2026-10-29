import { AsyncLocalStorage } from "node:async_hooks";
import { describe, expect, it } from "vitest";
import { createRelayLoader, type ClearDeps, type Relay, type RelayImporter, type RelayOptions } from "./relay";
import { createRelaySession, type RelayEvent, type RelaySession } from "./relay-session";

// Real sessions on ONE real relay (so one connector), with every wallet answer, every signature and every clear held
// on a gate the test releases. The external events are the visitor's taps, Cancels and sign taps, the wallet's
// approvals and signatures (or refusals), the clears finishing, the visitor coming back to the page (`return`: the
// visibility change that calls recheck()) and the library losing the session on its own (`libraryDrops`: the wallet
// disconnected while the visitor was away). Every ordering of them is replayed from scratch and checked against the
// invariants below. The session numbering follows the hook: a new session is built for a tap only after the previous
// one is over (cancelled, found lost by a return, or declined in the wallet).
//
// Invariants, for every ordering once everything is released:
//   I-a  connector.connect() is never called for an attempt that was cancelled before the call (no wallet list after Cancel).
//   I-b  connector.connect() never runs while a clear is running or queued; clears never overlap and each runs whole.
//   I-c  a session that was never cancelled ends exactly where its own taps and answers lead (ready; signing then verified or
//        declined; lost only if a return found its session dropped), and its connection is intact.
//   I-d  an approval arriving for a cancelled attempt is discarded with exactly one clear, unless a newer connect
//        has begun and nothing has cleared since (that one owns the connector); any other approval asks for none.
//   I-e  everything ends quiet: no event after a Cancel, no `failed` or `declined`, no start that never ends.
//   I-f  no connection outlives its owner: the connector is connected at the end only if a session that was never cancelled owns it.
//   I-g  recheck() never reports "lost" for a session that a never-cancelled attempt holds and that nothing has dropped, whatever
//        given-up connect is still waiting for its wallet.
//   I-h  recheck() does report "lost" after a real drop (a clear ran, or the library lost the session), unless another wallet answered since.
//   I-i  restored() (adoption) is never non-null while a given-up connect is pending, including the moment its late session is stored.
//   I-j  a sign in flight for a never-cancelled attempt is never cancelled or ignored by a recheck: it ends verified (or declined, when refused).

const ADDRESS = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const OPTIONS: RelayOptions = { projectId: "p", origin: "https://www.spectrumweb.co", pageUrl: "https://www.spectrumweb.co/login", themeVariables: {} };

const WHO = ["A", "B", "C"] as const;
type Who = (typeof WHO)[number];
// Only the first two sessions are given sign taps: a third attempt only exists after two Cancels, and the orderings it
// would add are the same ones with one more retry.
const SIGNERS = ["A", "B"] as const;
type Signer = (typeof SIGNERS)[number];
type Step = `${"tap" | "cancel" | "approve"}${Who}` | `${"sign" | "signed" | "refused"}${Signer}` | "releaseClear" | "return" | "libraryDrops";
// The connection-making events, explored deepest and with the most timings; then everything, with the return, sign and drop events.
const CONNECT_STEPS: readonly Step[] = [...WHO.flatMap((who): Step[] => [`tap${who}`, `cancel${who}`, `approve${who}`]), "releaseClear"];
const STEPS: readonly Step[] = [...CONNECT_STEPS, ...SIGNERS.flatMap((who): Step[] => [`sign${who}`, `signed${who}`, `refused${who}`]), "return", "libraryDrops"];
const STEP_PATTERN = /^(tap|cancel|approve|signed|refused|sign)([ABC])$/;
const split = (step: Step): { verb: string; who: Who } | null => {
  const found = STEP_PATTERN.exec(step);
  return found ? { verb: found[1]!, who: found[2] as Who } : null;
};
// The wallet answers each connect once; a clear is held once per queued clear. Four covers every clear that six
// events can ask for (two Cancels, two late-approval discards) without allowing an unbounded tail of releases.
const MAX_RELEASES = 4;
// A visitor can come back to the page more than once; two returns cover "before" and "after" any other event.
const MAX_RETURNS = 2;
const MAX_DROPS = 1;
const SIGNATURE = `0x${"b".repeat(130)}`;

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
// The extended exploration has many more orderings per timing: a full drain and a small gap.
const EXTENDED_GAPS = [FULL, 2];

// `owes`: whether the approval, once it arrived, was for a cancelled attempt that no newer connect owns (so it must be discarded).
type ConnectCall = { who: Who | undefined; cancelledBefore: boolean; busy: boolean; requestsAtCall: number; gate: Gate; approved: boolean; owes: boolean | null };
type SignCall = { who: Who | undefined; settle: (outcome: "signed" | "refused") => void; settled: boolean };
// What a session holds, as counters read when it got its connection: a clear asked for or a library drop since then
// means the connection is gone; another wallet's approval since then makes a later drop impossible to judge.
type Baseline = { requests: number; drops: number; approvals: number };
type Slot = {
  events: RelayEvent[];
  started: Promise<void> | null;
  cancelled: boolean;
  eventsAtCancel: number;
  session: RelaySession | null;
  baseline: Baseline | null;
  signTapped: boolean;
  refused: boolean;
};

const lastType = (slot: Slot) => slot.events.at(-1)?.type;
// The hook builds the next session for a tap once the previous one is over: given up with Cancel, or ended by itself (its
// wallet session was found lost, or the visitor declined in the wallet).
const over = (slot: Slot) => slot.cancelled || lastType(slot) === "lost" || lastType(slot) === "declined";

async function world() {
  const who = new AsyncLocalStorage<Who>();
  const violations: string[] = [];
  const connectCalls: ConnectCall[] = [];
  const signCalls: SignCall[] = [];
  const heldClears: Gate[] = [];
  // `byCancel`: the clears the Cancels asked for. The clears a sign-in's own end asks for (after a verified grant, after a
  // refusal) are counted from the events at the end.
  const counts = { requests: 0, started: 0, finished: 0, releases: 0, byCancel: 0, returns: 0, drops: 0, approvals: 0 };
  const state = { connected: false, clearing: false };
  const emptySlot = (): Slot => ({ events: [], started: null, cancelled: false, eventsAtCancel: 0, session: null, baseline: null, signTapped: false, refused: false });
  const slots: Record<Who, Slot> = { A: emptySlot(), B: emptySlot(), C: emptySlot() };
  const handle: { relay?: Relay } = {};
  const hold = (): Baseline => ({ requests: counts.requests, drops: counts.drops, approvals: counts.approvals });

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
      counts.approvals += 1;
      if (owner) slots[owner].baseline = hold();
      call.owes = owner ? owes(owner) : null;
      // The library has stored the session a moment before connect() reports it: for a given-up connect that is its late session.
      if (owner && slots[owner].cancelled && handle.relay?.restored()) violations.push(`I-i: restored() offered ${owner}'s late session while its connect was still being settled`);
      return { session: stored };
    },
    disconnect: async () => {
      const held = gate();
      heldClears.push(held);
      await held.promise;
      state.connected = false;
    },
    request: (): Promise<unknown> =>
      new Promise((resolve, reject) => {
        const call: SignCall = {
          who: who.getStore(),
          settled: false,
          settle: (outcome) => {
            call.settled = true;
            if (outcome === "signed") resolve(SIGNATURE);
            else reject(Object.assign(new Error("User rejected the request."), { code: 5000 }));
          },
        };
        signCalls.push(call);
      }),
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
  handle.relay = relay;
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
      emit: (event) => {
        slot.events.push(event);
        // A session that picked a stored session up (no connect of its own) holds it from this moment.
        if (event.type === "ready") slot.baseline ??= hold();
      },
    });
  };
  for (const name of WHO) make(name);

  const pending = (name: Who) => connectCalls.find((call) => call.who === name && !call.approved);
  const signing = (name: Who) => signCalls.find((call) => call.who === name && !call.settled);
  // The sessions a visibility return can act on: the ones that were never given up and wait for the sign tap or the wallet's signature.
  const returnable = () => WHO.filter((name) => slots[name].started && !slots[name].cancelled && (lastType(slots[name]) === "ready" || lastType(slots[name]) === "signing"));

  // The hook builds a session for a tap only after the previous one is over.
  const applicable = (step: Step): boolean => {
    if (step === "releaseClear") return heldClears.length > 0 && counts.releases < MAX_RELEASES;
    if (step === "return") return counts.returns < MAX_RETURNS && returnable().length > 0;
    if (step === "libraryDrops") return state.connected && counts.drops < MAX_DROPS;
    const { verb, who: name } = split(step)!;
    const slot = slots[name];
    const previous = WHO[WHO.indexOf(name) - 1];
    if (verb === "tap") return !slot.started && (previous === undefined || over(slots[previous]));
    // Once the signature is posted the run cannot be cancelled (the picker does not offer it), so neither can the harness.
    if (verb === "cancel") return Boolean(slot.started) && !slot.cancelled && lastType(slot) !== "verifying" && lastType(slot) !== "verified";
    if (verb === "sign") return Boolean(slot.started) && !slot.cancelled && lastType(slot) === "ready";
    if (verb === "approve") return Boolean(pending(name));
    return Boolean(signing(name));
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

  // Right after the visitor comes back: a session holds its connection while no clear was asked for and the library has not
  // dropped it since it got it; judged only from the counters, never from the relay's own state.
  const comeBack = async (gap: number) => {
    counts.returns += 1;
    for (const name of returnable()) {
      const slot = slots[name];
      const base = slot.baseline;
      if (!base) continue;
      const holds = counts.requests === base.requests && counts.drops === base.drops;
      const answered = counts.approvals !== base.approvals;
      const before = slot.events.length;
      slot.session!.recheck();
      const lost = slot.events.length > before && lastType(slot) === "lost";
      if (holds && lost) violations.push(`I-g: a return reported ${name} lost while nothing had dropped its session`);
      if (!holds && !answered && !lost) violations.push(`I-h: a return did not report ${name} lost after its session was dropped`);
    }
    await drain(gap);
  };

  // `gap` is how many microtask turns pass after the event. A wallet and a clear can finish in one network turn, so a gap
  // of zero puts two events in the very same turn, where a full drain would hide how the relay's waits are woken.
  const apply = async (step: Step, gap: number) => {
    if (step === "releaseClear") return release(gap);
    if (step === "return") return comeBack(gap);
    if (step === "libraryDrops") {
      state.connected = false;
      counts.drops += 1;
      return drain(gap);
    }
    const { verb, who: name } = split(step)!;
    const slot = slots[name];
    if (verb === "approve") return approve(name, gap);
    if (verb === "signed" || verb === "refused") {
      if (verb === "refused") slot.refused = true;
      signing(name)?.settle(verb);
      return drain(gap);
    }
    if (verb === "sign") {
      slot.signTapped = true;
      who.run(name, () => slot.session!.sign());
    } else if (verb === "tap") {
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

  // A connect that was given up and is still waiting for its wallet: whatever the library has stored may be its late
  // session, so adoption must refuse it.
  const sampleAdoption = (where: string) => {
    if (connectCalls.some((call) => call.who && slots[call.who].cancelled && !call.approved) && relay.restored()) violations.push(`I-i: restored() was non-null while a given-up connect waited for its wallet (${where})`);
  };

  // Everything still held is let go, clears first, then signatures, then wallet answers, so each ordering ends in its settled state.
  const finish = async () => {
    for (let round = 0; round < 60; round += 1) {
      await drain(FULL);
      sampleAdoption("finish");
      if (heldClears.length > 0) await release(FULL);
      else {
        const signer = WHO.find((name) => signing(name));
        const waiting = WHO.find((name) => pending(name));
        if (signer) {
          signing(signer)?.settle("signed");
          await drain(FULL);
        } else if (waiting) await approve(waiting, FULL);
        else break;
      }
    }
    await drain(FULL * 2);
  };

  const signature = () => JSON.stringify([slots.A.events, slots.B.events, slots.C.events, counts, state, connectCalls.length, signCalls.length]);

  // What a never-cancelled session's own taps and answers lead to, given whether a return found it lost.
  const expectedEvents = (slot: Slot): string => {
    const types = ["connecting", "ready"];
    if (slot.signTapped) types.push("signing");
    if (slot.events.some((event) => event.type === "lost")) types.push("lost");
    else if (slot.signTapped) types.push(...(slot.refused ? ["declined"] : ["verifying", "verified"]));
    return types.join();
  };

  const check = async (): Promise<string[]> => {
    const quiet = signature();
    await drain(FULL * 2);
    if (signature() !== quiet) violations.push("the ordering was still moving after it was drained");
    for (const call of connectCalls) {
      if (call.cancelledBefore) violations.push(`I-a: connector.connect() called for ${call.who} after its Cancel`);
      if (call.busy) violations.push(`I-b: connector.connect() called for ${call.who} while a clear was running or queued`);
    }
    // A verified sign-in clears once (the page is leaving), and so does a refused one (fail()) and one found lost by a return: none is a discard.
    const own = WHO.reduce((sum, name) => sum + slots[name].events.filter((event) => event.type === "verified" || event.type === "declined" || event.type === "lost").length, 0);
    const discards = counts.requests - counts.byCancel - own;
    const least = settled.filter((approval) => approval.before && approval.after).length;
    const most = settled.filter((approval) => approval.before || approval.after).length;
    if (discards < least || discards > most) violations.push(`I-d: ${discards} discards for ${settled.length} approvals, expected ${least === most ? least : `${least} to ${most}`}`);
    if (counts.requests !== counts.started || counts.requests !== counts.finished) violations.push(`I-b: ${counts.requests} clears asked for, ${counts.started} started, ${counts.finished} finished`);
    // A never-cancelled session that ends ready owns the connector, and its connection must be there unless the library dropped
    // the session since and nobody came back to see it: a late approval may or may not have stored a new one then.
    let owner = false;
    let dropped = false;
    for (const name of WHO) {
      const slot = slots[name];
      const types = slot.events.map((event) => event.type);
      if (slot.started && !slot.cancelled) {
        if (lastType(slot) === "ready") {
          owner = true;
          if (slot.baseline && counts.drops !== slot.baseline.drops) dropped = true;
        }
        if (types.join() !== expectedEvents(slot)) violations.push(`I-c/I-j: ${name} was never cancelled and ended ${types.join() || "silent"}, expected ${expectedEvents(slot)}`);
      }
      if (slot.cancelled && slot.events.length > slot.eventsAtCancel) violations.push(`I-e: ${name} spoke after its Cancel: ${types.join()}`);
      if (types.includes("failed") || (types.includes("declined") && !slot.refused)) violations.push(`I-e: ${name} reported ${types.join()}`);
      const ended = slot.started ? await Promise.race([slot.started.then(() => true), drain(FULL).then(() => false)]) : true;
      if (!ended) violations.push(`I-e: the start of ${name} never ended`);
    }
    if (!dropped && state.connected !== owner) violations.push(`${owner ? "I-c: the live session lost its connection" : "I-f: a connection was left with nobody to own it"}`);
    return violations;
  };

  return { apply, applicable, finish, check, sampleAdoption };
}

type Failure = { steps: Step[]; gap: number; violations: string[] };

// One ordering, from scratch: the steps, then everything still held let go, then the invariants. `next` is what
// could happen after the steps, read before anything is released.
async function run(steps: readonly Step[], gaps: number | readonly number[], allowed: readonly Step[] = STEPS): Promise<{ violations: string[]; next: Step[] }> {
  const current = await world();
  for (const [index, step] of steps.entries()) {
    await current.apply(step, typeof gaps === "number" ? gaps : (gaps[index] ?? FULL));
    current.sampleAdoption(step);
  }
  const next = allowed.filter((step) => current.applicable(step));
  await current.finish();
  return { violations: await current.check(), next };
}

// Every ordering of the events that could happen, a prefix at a time: a step is skipped, not tried, when it cannot
// happen (nothing to approve, no clear held, a retry before the first attempt was cancelled).
async function explore(depth: number, gaps: readonly number[], allowed: readonly Step[]): Promise<{ orderings: number; failures: Failure[] }> {
  const failures: Failure[] = [];
  let orderings = 0;
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => unhandled.push(reason);
  process.on("unhandledRejection", onUnhandled);

  const walk = async (steps: Step[], gap: number): Promise<void> => {
    orderings += 1;
    const { violations, next } = await run(steps, gap, allowed);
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

const CONNECT_DEPTH = 8;
const EXTENDED_DEPTH = 7;

describe("two sessions on one relay, in every order of taps, Cancels, approvals and clears", () => {
  it("keeps every invariant in every ordering of the connection events", async () => {
    const started = performance.now();
    const { orderings, failures } = await explore(CONNECT_DEPTH, GAPS, CONNECT_STEPS);
    const seconds = (performance.now() - started) / 1000;
    if (process.env.INTERLEAVINGS_REPORT) throw new Error(`REPORT connect ${orderings} orderings in ${seconds.toFixed(2)} s, ${failures.length} failed\n${failures.map(describeFailure).join("\n")}`);
    expect(failures.slice(0, 5).map(describeFailure)).toEqual([]);
    expect(orderings).toBeGreaterThan(500);
  }, 120_000);

  it("keeps every invariant in every ordering that also has returns to the page, sign taps, refusals and library drops", async () => {
    const started = performance.now();
    const { orderings, failures } = await explore(EXTENDED_DEPTH, EXTENDED_GAPS, STEPS);
    const seconds = (performance.now() - started) / 1000;
    if (process.env.INTERLEAVINGS_REPORT) throw new Error(`REPORT extended ${orderings} orderings in ${seconds.toFixed(2)} s, ${failures.length} failed\n${failures.map(describeFailure).join("\n")}`);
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

  // The seventh review finding: the retry connected and holds its session while the first attempt's connect, given up, is
  // still waiting for its wallet. Coming back from the wallet app must not call the retry's own session lost, with or
  // without its sign tap pending, and the sign must still complete. The offsets decide which microtask the return falls in
  // (after the approval, after the sign tap, after the late approval, after the drop).
  it("keeps a retry's live session when the visitor comes back while a given-up connect still waits for its wallet, at any offset", async () => {
    const failures: string[] = [];
    let tried = 0;
    for (let afterApproval = 0; afterApproval <= 24; afterApproval += 1) {
      const variants: [Step[], number[]][] = [
        [["tapA", "cancelA", "tapB", "releaseClear", "approveB", "return"], [FULL, FULL, FULL, FULL, afterApproval, FULL]],
        [["tapA", "cancelA", "releaseClear", "tapB", "approveB", "return", "approveA"], [FULL, FULL, FULL, FULL, afterApproval, FULL, FULL]],
        [["tapA", "cancelA", "tapB", "releaseClear", "approveB", "signB", "return", "signedB"], [FULL, FULL, FULL, FULL, FULL, afterApproval, FULL, FULL]],
        [["tapA", "cancelA", "tapB", "releaseClear", "approveB", "signB", "approveA", "return", "signedB"], [FULL, FULL, FULL, FULL, FULL, FULL, afterApproval, FULL, FULL]],
        // The session really was dropped: the return says so, and the late approval that follows is discarded, not left stored.
        [["tapA", "cancelA", "tapB", "releaseClear", "approveB", "libraryDrops", "return", "approveA"], [FULL, FULL, FULL, FULL, FULL, afterApproval, FULL, FULL]],
      ];
      for (const [steps, gaps] of variants) {
        const { violations } = await run(steps, gaps);
        tried += 1;
        if (violations.length > 0) failures.push(`${steps.join(" > ")} +${afterApproval}: ${violations.join("; ")}`);
      }
    }
    if (process.env.INTERLEAVINGS_REPORT) throw new Error(`REPORT return sweep ${tried} offsets, ${failures.length} failed\n${failures.join("\n")}`);
    expect(failures.slice(0, 5)).toEqual([]);
  });
});
