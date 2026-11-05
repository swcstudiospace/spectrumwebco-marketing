import { afterEach, describe, expect, it, vi } from "vitest";
import { RoomSession, type BrowserRoom, type Device, type RoomCall, type RoomState } from "@/lib/room-session";
import { applyAppMessage, type TranscriptLine } from "@/lib/room-events";
import type { RoomDependencies } from "@/lib/room-session";
import { must } from "@/lib/must";

type Deferred<T> = { promise: Promise<T>; resolve: (value: T) => void; reject: (error: Error) => void };
function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
const room: BrowserRoom = { url: "https://isolated.invalid/room", name: "Visitor", conversationId: "conversation-A", chapterDocuments: {} };

// A controllable SDK boundary, not a mock of the production owner. In particular
// setters return the call synchronously without changing observations until the
// test explicitly reports them. No SDK, network, devices or provider are loaded.
class LocalCall implements RoomCall {
  joining = deferred<void>();
  destroying: Deferred<void> | null = null;
  joins = 0;
  destroys = 0;
  audio = false;
  video = false;
  unreadable = false;
  throwsFor: Device | null = null;
  asynchronous: Deferred<void> | null = null;
  audioRequests: boolean[] = [];
  videoRequests: boolean[] = [];
  messages: object[] = [];
  onDestroy: (() => void) | null = null;
  join() { this.joins += 1; return this.joining.promise; }
  destroy() { this.destroys += 1; this.onDestroy?.(); return this.destroying?.promise ?? Promise.resolve(); }
  localAudio() { if (this.unreadable) throw new Error("No observation"); return this.audio; }
  localVideo() { if (this.unreadable) throw new Error("No observation"); return this.video; }
  setLocalAudio(enabled: boolean) {
    this.audioRequests.push(enabled);
    if (this.throwsFor === "audio") throw new Error("Microphone denied");
    return this.asynchronous?.promise ?? this;
  }
  setLocalVideo(enabled: boolean) {
    this.videoRequests.push(enabled);
    if (this.throwsFor === "video") throw new Error("Camera denied");
    return this.asynchronous?.promise ?? this;
  }
  sendAppMessage(message: object) { this.messages.push(message); return this; }
}
type RoomHarness = {
  owner: RoomSession<LocalCall>;
  actions: Deferred<BrowserRoom>[];
  imports: Deferred<void>[];
  states: RoomState[];
  callbacks: { current: () => boolean; participant: () => void; app: (data: unknown) => void; error: () => void }[];
  calls: LocalCall[];
  readonly transcript: TranscriptLine[];
  readonly creates: number;
  readonly detached: number;
  setOccupied: (value: boolean) => void;
};

function harness(calls: LocalCall[] = [new LocalCall()]): RoomHarness {
  const actions: Deferred<BrowserRoom>[] = [];
  const imports: Deferred<void>[] = [];
  const states: RoomState[] = [];
  const callbacks: { current: () => boolean; participant: () => void; app: (data: unknown) => void; error: () => void }[] = [];
  let occupied = false;
  let creates = 0;
  let detached = 0;
  let transcript: TranscriptLine[] = [];
  const owner = new RoomSession<LocalCall>({
    openRoom: () => {
      const action = deferred<BrowserRoom>();
      actions.push(action);
      return action.promise;
    },
    load: async () => {
      const loading = deferred<void>();
      imports.push(loading);
      await loading.promise;
      return { occupied: () => occupied, create: () => must(calls[creates++], "room call") };
    },
    configure: (call, current) => {
      callbacks.push({
        current,
        participant: () => { if (current()) owner.syncMedia(call); },
        app: (data) => { if (current()) transcript = applyAppMessage(transcript, { data }); },
        error: () => { if (current()) void owner.close("Connection failed"); },
      });
      return () => { detached += 1; };
    },
    changed: (state) => states.push(state),
  });
  return {
    owner, actions, imports, states, callbacks, calls,
    get transcript() { return transcript; },
    get creates() { return creates; },
    get detached() { return detached; },
    setOccupied(value: boolean) { occupied = value; },
  };
}

// Flush only the explicitly controlled action/import/join continuations.
async function flush() { for (let i = 0; i < 8; i += 1) await Promise.resolve(); }
async function atJoin(h: RoomHarness, index = 0) {
  const importIndex = h.imports.length;
  const opening = h.owner.open();
  must(h.actions[index], "room action").resolve({ ...room, conversationId: index ? "conversation-B" : room.conversationId });
  await flush();
  must(h.imports[importIndex], "room import").resolve();
  await flush();
  const call = h.owner.currentCall();
  if (!call) throw new Error("Expected the controlled boundary to reach joining");
  return { opening, call };
}
async function connected(h: RoomHarness, index = 0) {
  const attempt = await atJoin(h, index);
  attempt.call.joining.resolve();
  await attempt.opening;
  return attempt.call;
}

function replacementBoundary(call: LocalCall, conversationId: string) {
  const effects = { actions: 0, loads: 0, creates: 0, cleanups: 0 };
  const states: RoomState[] = [];
  const dependencies: RoomDependencies<LocalCall> = {
    openRoom: async () => {
      effects.actions += 1;
      return { ...room, conversationId };
    },
    load: async () => {
      effects.loads += 1;
      return {
        occupied: () => false,
        create: () => { effects.creates += 1; return call; },
      };
    },
    configure: () => () => { effects.cleanups += 1; },
    changed: (state) => states.push(state),
  };
  return { dependencies, effects, states };
}

describe("release latch across successive UI owners", () => {
  it("carries A's held destruction through idle B into C before any replacement action or SDK creation", async () => {
    const a = new LocalCall();
    const b = new LocalCall();
    const c = new LocalCall();
    const h = harness([a]);
    await connected(h);
    const askA = h.owner.askFor(a, room.conversationId);
    a.destroying = deferred<void>();
    const bBoundary = replacementBoundary(b, "conversation-B");
    const cBoundary = replacementBoundary(c, "conversation-C");

    const releaseA = h.owner.close();
    const releaseB = h.owner.replaceOwner(bBoundary.dependencies);
    const cleanupB = h.owner.close();
    const releaseC = h.owner.replaceOwner(cBoundary.dependencies);
    expect(releaseB).toBe(releaseA);
    expect(cleanupB).toBe(releaseA);
    expect(releaseC).toBe(releaseA);
    await flush();
    await h.owner.open();
    expect(h.owner.state).toMatchObject({ phase: "closing", session: null, teardownFailed: false });
    expect(bBoundary.effects).toEqual({ actions: 0, loads: 0, creates: 0, cleanups: 0 });
    expect(cBoundary.effects).toEqual({ actions: 0, loads: 0, creates: 0, cleanups: 0 });
    expect(askA("Retired A")).toBe(false);
    expect(a.destroys).toBe(1);
    expect(b.destroys).toBe(0);
    expect(c.destroys).toBe(0);

    a.destroying.resolve();
    await Promise.all([releaseA, releaseB, cleanupB, releaseC]);
    expect(h.owner.state.phase).toBe("idle");
    expect(cBoundary.states.at(-1)?.phase).toBe("idle");
    c.joining.resolve();
    await h.owner.open();
    expect(h.owner.state).toMatchObject({ phase: "joined", session: { conversationId: "conversation-C" } });
    expect(cBoundary.effects).toMatchObject({ actions: 1, loads: 1, creates: 1 });
    expect(bBoundary.effects.actions).toBe(0);
    expect(askA("Do not send to C")).toBe(false);
    expect(c.messages).toEqual([]);
    await h.owner.close();
    expect(a.destroys).toBe(1);
    expect(c.destroys).toBe(1);
  });

  it.each(["before-C", "after-C"] as const)("retains an ancestor's failed release across additional owners (%s)", async (failureAt) => {
    const a = new LocalCall();
    const h = harness([a]);
    await connected(h);
    a.destroying = deferred<void>();
    const b = replacementBoundary(new LocalCall(), "conversation-B");
    const c = replacementBoundary(new LocalCall(), "conversation-C");
    const d = replacementBoundary(new LocalCall(), "conversation-D");
    const releaseB = h.owner.replaceOwner(b.dependencies);
    await flush();
    if (failureAt === "before-C") {
      a.destroying.reject(new Error("A release failed"));
      await releaseB;
    }
    const releaseC = h.owner.replaceOwner(c.dependencies);
    if (failureAt === "after-C") a.destroying.reject(new Error("A release failed"));
    await Promise.all([releaseB, releaseC]);
    await h.owner.replaceOwner(d.dependencies);
    await h.owner.open();
    expect(h.owner.state).toMatchObject({ phase: "error", session: null, teardownFailed: true });
    expect(h.owner.state.problem).toMatch(/could not be released/i);
    expect(h.owner.currentCall()).toBeNull();
    expect(b.effects.actions + c.effects.actions + d.effects.actions).toBe(0);
    expect(b.effects.loads + c.effects.loads + d.effects.loads).toBe(0);
    expect(b.effects.creates + c.effects.creates + d.effects.creates).toBe(0);
    expect(a.destroys).toBe(1);
  });

  it("keeps returning to the same conversation identity closed until release and gives it fresh owned media and ask state", async () => {
    const oldA = new LocalCall();
    oldA.audio = true;
    oldA.video = true;
    const newA = new LocalCall();
    const h = harness([oldA]);
    await connected(h);
    const oldAsk = h.owner.askFor(oldA, room.conversationId);
    oldA.destroying = deferred<void>();
    const middleB = replacementBoundary(new LocalCall(), "conversation-B");
    const returnedA = replacementBoundary(newA, room.conversationId);
    const releaseB = h.owner.replaceOwner(middleB.dependencies);
    const releaseA = h.owner.replaceOwner(returnedA.dependencies);
    await h.owner.open();
    expect(h.owner.state).toMatchObject({
      phase: "closing", session: null,
      audio: { enabled: null, pending: false }, video: { enabled: null, pending: false },
    });
    expect(h.owner.currentCall()).toBeNull();
    expect(oldAsk("Same identifier is not the same owner")).toBe(false);
    h.owner.toggle(oldA, "audio");
    h.owner.toggle(oldA, "video");
    expect(oldA.audioRequests).toEqual([]);
    expect(oldA.videoRequests).toEqual([]);
    expect(returnedA.effects.actions).toBe(0);

    await flush();
    oldA.destroying.resolve();
    await Promise.all([releaseB, releaseA]);
    newA.joining.resolve();
    await h.owner.open();
    expect(h.owner.state).toMatchObject({
      phase: "joined", session: { conversationId: room.conversationId },
      audio: { enabled: false, pending: false }, video: { enabled: false, pending: false },
    });
    expect(h.owner.currentCall()).toBe(newA);
    expect(oldAsk("Old captured registration")).toBe(false);
    expect(h.owner.askFor(newA, room.conversationId)("Fresh owner request")).toBe(true);
    expect(oldA.messages).toEqual([]);
    expect(newA.messages).toHaveLength(1);
    await h.owner.close();
  });
});

describe("obsolete work and setup failures", () => {
  it.each(["resolve", "reject"] as const)("ignores a stale action %s after the replacement session joined", async (completion) => {
    const h = harness();
    const abandoned = h.owner.open();
    await h.owner.close();
    const current = await connected(h, 1);
    if (completion === "resolve") must(h.actions[0], "room action").resolve(room);
    else must(h.actions[0], "room action").reject(new Error("Old action failed"));
    await abandoned;
    expect(h.owner.state).toMatchObject({ phase: "joined", problem: null, session: { conversationId: "conversation-B" } });
    expect(h.owner.currentCall()).toBe(current);
    expect(h.imports).toHaveLength(1);
    expect(h.creates).toBe(1);
    await h.owner.close();
  });

  it.each(["resolve", "reject"] as const)("ignores a stale import %s after the replacement session joined", async (completion) => {
    const h = harness();
    const abandoned = h.owner.open();
    must(h.actions[0], "room action").resolve(room);
    await flush();
    await h.owner.close();
    const current = await connected(h, 1);
    if (completion === "resolve") must(h.imports[0], "room import").resolve();
    else must(h.imports[0], "room import").reject(new Error("Old import failed"));
    await abandoned;
    expect(h.owner.state.phase).toBe("joined");
    expect(h.owner.state.problem).toBeNull();
    expect(h.owner.currentCall()).toBe(current);
    expect(h.creates).toBe(1);
    expect(current.destroys).toBe(0);
    await h.owner.close();
  });

  it("destroys an owned call when listener setup throws, and still destroys if listener cleanup throws", async () => {
    for (const failure of ["setup", "cleanup"]) {
      const call = new LocalCall();
      const owner = new RoomSession({
        openRoom: async () => room,
        load: async () => ({ occupied: () => false, create: () => call }),
        configure: () => {
          if (failure === "setup") throw new Error("Listener setup failed");
          return () => { throw new Error("Listener cleanup failed"); };
        },
        changed: () => undefined,
      });
      call.joining.resolve();
      await owner.open();
      if (failure === "cleanup") await owner.close();
      expect(owner.state.phase).toBe("error");
      expect(owner.currentCall()).toBeNull();
      expect(call.destroys).toBe(1);
      expect(owner.state.teardownFailed).toBe(failure === "cleanup");
    }
  });
});

afterEach(() => { vi.useRealTimers(); });

describe("browser room ownership and cancellation", () => {
  it("latches duplicate opens synchronously and exposes opening, joining, then joined", async () => {
    const h = harness();
    const first = h.owner.open();
    const duplicate = h.owner.open();
    expect(h.actions).toHaveLength(1);
    expect(h.owner.state.phase).toBe("opening");
    must(h.actions[0], "room action").resolve(room);
    await flush();
    must(h.imports[0], "room import").resolve();
    await flush();
    expect(h.owner.state.phase).toBe("joining");
    expect(h.owner.state.audio.enabled).toBeNull();
    const ask = h.owner.askFor(must(h.calls[0], "room call"), room.conversationId);
    expect(ask("Show a chapter")).toBe(false);
    expect(must(h.calls[0], "room call").messages).toEqual([]);
    must(h.calls[0], "room call").joining.resolve();
    await Promise.all([first, duplicate]);
    expect(h.owner.state.phase).toBe("joined");
    expect(h.owner.state.session?.conversationId).toBe(room.conversationId);
    expect(must(h.calls[0], "room call").joins).toBe(1);
    await h.owner.close();
  });

  it.each(["action", "import", "join"] as const)("cancels during %s without reviving session or live requests", async (boundary) => {
    const h = harness();
    const opening = h.owner.open();
    if (boundary !== "action") {
      must(h.actions[0], "room action").resolve(room);
      await flush();
    }
    if (boundary === "join") {
      must(h.imports[0], "room import").resolve();
      await flush();
    }
    await h.owner.close();
    if (boundary === "action") must(h.actions[0], "room action").resolve(room);
    else if (boundary === "import") must(h.imports[0], "room import").resolve();
    else must(h.calls[0], "room call").joining.resolve();
    await opening;
    expect(h.owner.state.phase).toBe("idle");
    expect(h.owner.state.session).toBeNull();
    expect(h.owner.currentCall()).toBeNull();
    expect(h.owner.askFor(must(h.calls[0], "room call"), room.conversationId)("Late ask")).toBe(false);
    expect(h.creates).toBe(boundary === "join" ? 1 : 0);
    expect(must(h.calls[0], "room call").destroys).toBe(boundary === "join" ? 1 : 0);
    expect(h.states.at(-1)?.phase).toBe("idle");
  });

  it("allows retry after an action fails and ignores its old result", async () => {
    const h = harness();
    const opening = h.owner.open();
    must(h.actions[0], "room action").reject(new Error("Room unavailable"));
    await opening;
    expect(h.owner.state).toMatchObject({ phase: "error", problem: "Room unavailable", session: null });
    const retry = h.owner.open();
    expect(h.owner.state.phase).toBe("opening");
    expect(h.owner.state.problem).toBeNull();
    expect(h.actions).toHaveLength(2);
    await h.owner.close();
    must(h.actions[1], "room action").resolve(room);
    await retry;
  });

  it("fails visibly on import and join rejection, releasing only its owned call", async () => {
    const h = harness();
    const opening = h.owner.open();
    must(h.actions[0], "room action").resolve(room);
    await flush();
    must(h.imports[0], "room import").reject(new Error("SDK unavailable"));
    await opening;
    expect(h.owner.state.phase).toBe("error");
    expect(h.owner.state.problem).toBeTruthy();
    expect(h.creates).toBe(0);

    const retry = h.owner.open();
    must(h.actions[1], "room action").resolve(room);
    await flush();
    must(h.imports[1], "room import").resolve();
    await flush();
    must(h.calls[0], "room call").joining.reject(new Error("Join unavailable"));
    await retry;
    expect(h.owner.state.phase).toBe("error");
    expect(h.owner.state.session).toBeNull();
    expect(must(h.calls[0], "room call").destroys).toBe(1);
  });

  it("does not create or destroy an unrelated Daily singleton", async () => {
    const h = harness();
    h.setOccupied(true);
    const opening = h.owner.open();
    must(h.actions[0], "room action").resolve(room);
    await flush();
    must(h.imports[0], "room import").resolve();
    await opening;
    expect(h.owner.state.phase).toBe("error");
    expect(h.owner.state.problem).toMatch(/another browser call/i);
    expect(h.creates).toBe(0);
    expect(must(h.calls[0], "room call").destroys).toBe(0);
  });

  it("waits for owned teardown, destroys once, and cannot be closed by old callbacks", async () => {
    const a = new LocalCall();
    const b = new LocalCall();
    const h = harness([a, b]);
    await connected(h);
    const oldAsk = h.owner.askFor(a, "conversation-A");
    a.destroying = deferred<void>();
    a.onDestroy = must(h.callbacks[0], "room callbacks").error;
    const closing = h.owner.close();
    const closingAgain = h.owner.close();
    await h.owner.open();
    expect(h.owner.state.phase).toBe("closing");
    expect(h.actions).toHaveLength(1);
    expect(oldAsk("Closed ask")).toBe(false);
    await flush();
    expect(a.destroys).toBe(1);
    a.destroying.resolve();
    await Promise.all([closing, closingAgain]);
    await connected(h, 1);
    a.audio = true;
    must(h.callbacks[0], "room callbacks").participant();
    must(h.callbacks[0], "room callbacks").error();
    must(h.callbacks[0], "room callbacks").app({ event_type: "conversation.utterance", inference_id: "stale", properties: { role: "pal", speech: "Stale room" } });
    expect(h.owner.state.phase).toBe("joined");
    expect(h.owner.state.session?.conversationId).toBe("conversation-B");
    expect(h.owner.state.audio.enabled).toBe(false);
    expect(h.transcript).toEqual([]);
    expect(oldAsk("Do not send to B")).toBe(false);
    expect(b.messages).toEqual([]);
    expect(b.destroys).toBe(0);
    expect(h.detached).toBe(1);
    await h.owner.close();
    expect(a.destroys).toBe(1);
    expect(b.destroys).toBe(1);
  });

  it.each(["resolve", "reject"] as const)("ignores a late join %s after a different call joined", async (completion) => {
    const a = new LocalCall();
    const b = new LocalCall();
    const h = harness([a, b]);
    const first = await atJoin(h);
    await h.owner.close();
    await connected(h, 1);
    if (completion === "resolve") a.joining.resolve();
    else a.joining.reject(new Error("Old failure"));
    await first.opening;
    expect(h.owner.state).toMatchObject({ phase: "joined", problem: null, session: { conversationId: "conversation-B" } });
    expect(h.owner.currentCall()).toBe(b);
    expect(a.destroys).toBe(1);
    expect(b.destroys).toBe(0);
    await h.owner.close();
  });

  it("surfaces teardown rejection and refuses a competing reopen", async () => {
    const h = harness();
    const call = await connected(h);
    call.destroying = deferred<void>();
    const closing = h.owner.close();
    await flush();
    call.destroying.reject(new Error("Teardown failed"));
    await closing;
    expect(h.owner.state).toMatchObject({ phase: "error", teardownFailed: true, session: null });
    expect(h.owner.state.problem).toMatch(/could not be released/i);
    await h.owner.open();
    expect(h.actions).toHaveLength(1);
    expect(call.destroys).toBe(1);
  });

  it("keeps joined asks session-bound and applies cooldown across reopen", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(10_000);
    const h = harness([new LocalCall(), new LocalCall()]);
    const a = await connected(h);
    const askA = h.owner.askFor(a, "conversation-A");
    expect(askA("  ")).toBe(false);
    expect(askA("Show the plan")).toBe(true);
    expect(askA("A duplicate")).toBe(false);
    expect(a.messages).toEqual([{ message_type: "conversation", event_type: "conversation.respond", conversation_id: "conversation-A", properties: { text: "Show the plan" } }]);
    await h.owner.close();
    const b = await connected(h, 1);
    const askB = h.owner.askFor(b, "conversation-B");
    expect(askA("Old reference")).toBe(false);
    expect(askB("Too soon")).toBe(false);
    vi.advanceTimersByTime(3000);
    expect(askB("New session")).toBe(true);
    expect(b.messages).toEqual([{ message_type: "conversation", event_type: "conversation.respond", conversation_id: "conversation-B", properties: { text: "New session" } }]);
    await h.owner.close();
  });
});

describe("reported joined-only media state", () => {
  it("never touches media before join, after cancellation, or from an obsolete call", async () => {
    const h = harness([new LocalCall(), new LocalCall()]);
    const a = must(h.calls[0], "room call");
    h.owner.toggle(a, "audio");
    const first = await atJoin(h);
    h.owner.toggle(a, "audio");
    h.owner.toggle(a, "video");
    expect(a.audioRequests).toEqual([]);
    expect(a.videoRequests).toEqual([]);
    await h.owner.close();
    const b = await connected(h, 1);
    h.owner.toggle(a, "audio");
    h.owner.mediaFailure(a, "video");
    expect(h.owner.state.audio.enabled).toBe(false);
    expect(h.owner.state.video.error).toBeNull();
    expect(b.audioRequests).toEqual([]);
    a.joining.resolve();
    await first.opening;
    await h.owner.close();
  });

  it.each(["audio", "video"] as const)("serializes %s intent until an actual observation acknowledges it", async (device) => {
    const h = harness();
    const call = await connected(h);
    expect(h.owner.state[device]).toEqual({ enabled: false, pending: false, error: null });
    h.owner.toggle(call, device);
    h.owner.toggle(call, device);
    expect(h.owner.state[device]).toEqual({ enabled: false, pending: true, error: null });
    expect(device === "audio" ? call.audioRequests : call.videoRequests).toEqual([true]);
    // A synchronous DailyCall return, unrelated participant event and microtask
    // settlement do not mean the requested device state has changed.
    must(h.callbacks[0], "room callbacks").participant();
    await flush();
    expect(h.owner.state[device].pending).toBe(true);
    expect(h.owner.state[device].enabled).toBe(false);
    call[device] = true;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state[device]).toEqual({ enabled: true, pending: false, error: null });
    h.owner.toggle(call, device);
    expect(device === "audio" ? call.audioRequests : call.videoRequests).toEqual([true, false]);
    expect(h.owner.state[device].enabled).toBe(true);
    call[device] = false;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state[device]).toEqual({ enabled: false, pending: false, error: null });
    await h.owner.close();
  });

  it("initializes enabled devices from the owned getters and reconciles external changes independently", async () => {
    const call = new LocalCall();
    call.audio = true;
    call.video = false;
    const h = harness([call]);
    await connected(h);
    expect(h.owner.state.audio.enabled).toBe(true);
    expect(h.owner.state.video.enabled).toBe(false);
    h.owner.toggle(call, "audio");
    h.owner.toggle(call, "video");
    expect(call.audioRequests).toEqual([false]);
    expect(call.videoRequests).toEqual([true]);
    call.audio = false;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state.audio.pending).toBe(false);
    expect(h.owner.state.video.pending).toBe(true);
    call.video = true;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state.video.pending).toBe(false);
    call.audio = true;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state.audio.enabled).toBe(true);
    await h.owner.close();
  });

  it.each(["audio", "video"] as const)("handles a synchronous %s failure without presenting the target as successful", async (device) => {
    const call = new LocalCall();
    call.audio = true;
    call.video = true;
    const h = harness([call]);
    await connected(h);
    call.throwsFor = device;
    h.owner.toggle(call, device);
    expect(h.owner.state[device]).toMatchObject({ enabled: true, pending: false });
    expect(h.owner.state[device].error).toMatch(device === "audio" ? /microphone/ : /camera/);
    call.throwsFor = null;
    h.owner.toggle(call, device);
    call[device] = false;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state[device]).toEqual({ enabled: false, pending: false, error: null });
    await h.owner.close();
  });

  it("settles unacknowledged changes as failures, retaining confirmed state and permitting recovery", async () => {
    vi.useFakeTimers();
    const call = new LocalCall();
    call.video = true;
    const h = harness([call]);
    await connected(h);
    h.owner.toggle(call, "video");
    vi.advanceTimersByTime(5000);
    expect(h.owner.state.video).toMatchObject({ enabled: true, pending: false });
    expect(h.owner.state.video.error).toMatch(/camera/);
    h.owner.toggle(call, "video");
    call.video = false;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state.video).toEqual({ enabled: false, pending: false, error: null });
    await h.owner.close();
  });

  it("reports unavailable observation rather than a fabricated privacy state", async () => {
    const call = new LocalCall();
    call.unreadable = true;
    const h = harness([call]);
    await connected(h);
    expect(h.owner.state.audio.enabled).toBeNull();
    expect(h.owner.state.video.enabled).toBeNull();
    h.owner.toggle(call, "audio");
    expect(call.audioRequests).toEqual([]);
    expect(h.owner.state.audio.enabled).toBeNull();
    call.unreadable = false;
    must(h.callbacks[0], "room callbacks").participant();
    expect(h.owner.state.audio.enabled).toBe(false);
    await h.owner.close();
  });

  it("catches asynchronous boundary rejection and keeps the requested target unconfirmed", async () => {
    const h = harness();
    const call = await connected(h);
    call.asynchronous = deferred<void>();
    h.owner.toggle(call, "audio");
    expect(h.owner.state.audio).toMatchObject({ enabled: false, pending: true });
    call.asynchronous.reject(new Error("Async device failure"));
    await flush();
    expect(h.owner.state.audio).toMatchObject({ enabled: false, pending: false });
    expect(h.owner.state.audio.error).toMatch(/microphone/);
    await h.owner.close();
  });

  it("cannot clear B's pending media or change its state with A's late rejection/update", async () => {
    const a = new LocalCall();
    const b = new LocalCall();
    const h = harness([a, b]);
    await connected(h);
    a.asynchronous = deferred<void>();
    h.owner.toggle(a, "audio");
    await h.owner.close();
    await connected(h, 1);
    h.owner.toggle(b, "audio");
    a.asynchronous.reject(new Error("Old device failure"));
    a.audio = true;
    must(h.callbacks[0], "room callbacks").participant();
    h.owner.mediaFailure(a, "audio");
    await flush();
    expect(h.owner.state.audio).toEqual({ enabled: false, pending: true, error: null });
    expect(b.audioRequests).toEqual([true]);
    b.audio = true;
    must(h.callbacks[1], "room callbacks").participant();
    expect(h.owner.state.audio).toEqual({ enabled: true, pending: false, error: null });
    await h.owner.close();
  });
});
