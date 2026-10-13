export type BrowserRoom = { url: string; name: string; conversationId: string; chapterDocuments: Readonly<Record<string, string>> };
export type RoomPhase = "idle" | "opening" | "joining" | "joined" | "closing" | "error";
export type Device = "audio" | "video";
export type DeviceState = { enabled: boolean | null; pending: boolean; error: string | null };
export type RoomState = {
  phase: RoomPhase;
  session: BrowserRoom | null;
  problem: string | null;
  teardownFailed: boolean;
  audio: DeviceState;
  video: DeviceState;
};

// The installed Daily setters return the call synchronously. Their return value
// is never media acknowledgement; only the current call's observations are.
export interface RoomCall {
  join(options: { url: string }): Promise<unknown>;
  destroy(): Promise<void>;
  localAudio(): boolean;
  localVideo(): boolean;
  setLocalAudio(enabled: boolean): unknown;
  setLocalVideo(enabled: boolean): unknown;
  sendAppMessage(message: object, recipient: string): unknown;
}

export type RoomDependencies<C extends RoomCall> = {
  openRoom: () => Promise<BrowserRoom>;
  load: () => Promise<{ occupied: () => boolean; create: (session: BrowserRoom) => C }>;
  configure: (call: C, current: () => boolean) => (() => void);
  changed: (state: RoomState) => void;
};

type Attempt<C> = { call: C | null; cleanup?: () => void };
type MediaRequest = { target: boolean; timer: number | NodeJS.Timeout };
const emptyDevice = (): DeviceState => ({ enabled: null, pending: false, error: null });
export const initialRoomState = (): RoomState => ({
  phase: "idle", session: null, problem: null, teardownFailed: false,
  audio: emptyDevice(), video: emptyDevice(),
});

/** One owner per mounted room. Cancellation invalidates work immediately; an
 * owned destroy must settle before another open. It never destroys a singleton
 * discovered outside this owner, nor claims to cancel a remote conversation. */
export class RoomSession<C extends RoomCall> {
  state = initialRoomState();
  private attempt: Attempt<C> | null = null;
  private closing: Promise<void> | null = null;
  private requests: Partial<Record<Device, MediaRequest>> = {};
  private lastAsk = -Infinity;

  constructor(private dependencies: RoomDependencies<C>) {}

  // Keep the same release latch and failure state across every UI owner. A
  // token replacement must not create an idle controller that loses an
  // ancestor's pending destroy or failed-release refusal.
  replaceOwner(dependencies: RoomDependencies<C>): Promise<void> {
    const released = this.close();
    this.dependencies = dependencies;
    return released;
  }

  private publish(update: Partial<RoomState>) {
    this.state = { ...this.state, ...update };
    this.dependencies.changed(this.state);
  }

  currentCall(): C | null { return this.attempt?.call ?? null; }
  owns(call: C): boolean { return this.attempt?.call === call; }
  joined(call: C): boolean { return this.owns(call) && this.state.phase === "joined"; }

  async open(): Promise<void> {
    // This latch is synchronous, not a React state update.
    if (this.attempt || this.closing || this.state.teardownFailed) return;
    const attempt: Attempt<C> = { call: null };
    this.attempt = attempt;
    const current = () => this.attempt === attempt;
    this.publish({ phase: "opening", session: null, problem: null, audio: emptyDevice(), video: emptyDevice() });
    try {
      const session = await this.dependencies.openRoom();
      if (!current()) return;
      const sdk = await this.dependencies.load();
      if (!current()) return;
      if (sdk.occupied()) throw new Error("Another browser call is already open. Close it before joining here.");
      const call = sdk.create(session);
      attempt.call = call;
      this.publish({ phase: "joining", session });
      attempt.cleanup = this.dependencies.configure(call, current);
      if (!current()) return;
      await call.join({ url: session.url }).catch(() => { throw new Error("Could not join the browser call. Try joining again."); });
      if (!current()) return;
      this.publish({ phase: "joined" });
      this.syncMedia(call);
    } catch (error) {
      if (!current()) return;
      await this.close(error instanceof Error ? error.message : "Could not join the room. Try joining again.");
    }
  }

  close(problem: string | null = null): Promise<void> {
    if (this.closing) return this.closing;
    if (this.state.teardownFailed) return Promise.resolve();
    const attempt = this.attempt;
    this.attempt = null;
    for (const request of Object.values(this.requests)) clearTimeout(request.timer);
    this.requests = {};
    this.publish({ phase: "closing", session: null, problem, audio: emptyDevice(), video: emptyDevice() });
    // Schedule destruction after recording the closing promise, including when
    // an SDK synchronously emits left-meeting from its destroy implementation.
    this.closing = Promise.resolve().then(async () => {
      try {
        try { attempt?.cleanup?.(); }
        finally { if (attempt?.call) await attempt.call.destroy(); }
        this.publish({ phase: problem ? "error" : "idle" });
      } catch {
        this.publish({ phase: "error", teardownFailed: true, problem: "The browser call could not be released. Leave this page to close it before joining again." });
      } finally {
        this.closing = null;
      }
    });
    return this.closing;
  }

  askFor(call: C, conversationId: string): (text: string) => boolean {
    return (text) => {
      const now = Date.now();
      if (!this.joined(call) || !conversationId || !text.trim() || now - this.lastAsk < 3000) return false;
      try {
        const result = call.sendAppMessage({ message_type: "conversation", event_type: "conversation.respond", conversation_id: conversationId, properties: { text } }, "*");
        if (result && typeof result === "object" && "then" in result && typeof result.then === "function") {
          void Promise.resolve(result).catch(() => {
            if (this.joined(call)) void this.close("Could not send to Ming. Try joining again.");
          });
        }
        this.lastAsk = now;
        return true;
      } catch {
        if (this.joined(call)) void this.close("Could not send to Ming. Try joining again.");
        return false;
      }
    };
  }

  private observe(call: C, device: Device): boolean | null {
    try {
      const enabled = device === "audio" ? call.localAudio() : call.localVideo();
      return typeof enabled === "boolean" ? enabled : null;
    } catch { return null; }
  }

  syncMedia(call: C): void {
    if (!this.joined(call)) return;
    for (const device of ["audio", "video"] as const) {
      const enabled = this.observe(call, device);
      const request = this.requests[device];
      const acknowledged = request && enabled === request.target;
      if (acknowledged) {
        clearTimeout(request.timer);
        delete this.requests[device];
      }
      this.publish({ [device]: { enabled, pending: !!this.requests[device], error: acknowledged ? null : this.state[device].error } });
    }
  }

  mediaFailure(call: C, device: Device): void {
    if (!this.joined(call)) return;
    const request = this.requests[device];
    if (request) clearTimeout(request.timer);
    delete this.requests[device];
    this.publish({ [device]: { enabled: this.observe(call, device), pending: false, error: `Could not confirm the ${device === "audio" ? "microphone" : "camera"} change. Check its reported state or leave the room.` } });
  }

  toggle(call: C, device: Device): void {
    if (!this.joined(call) || this.requests[device]) return;
    const enabled = this.observe(call, device);
    if (enabled === null) {
      this.mediaFailure(call, device);
      return;
    }
    const request: MediaRequest = {
      target: !enabled,
      timer: setTimeout(() => {
        if (!this.joined(call) || this.requests[device] !== request) return;
        this.syncMedia(call);
        if (this.requests[device] === request) this.mediaFailure(call, device);
      }, 5000),
    };
    this.requests[device] = request;
    this.publish({ [device]: { enabled, pending: true, error: null } });
    try {
      const result = device === "audio" ? call.setLocalAudio(request.target) : call.setLocalVideo(request.target);
      // Defensive only for genuinely asynchronous adapters. Daily itself returns
      // DailyCall, so do not await it or treat its return as confirmation.
      if (result && typeof result === "object" && "then" in result && typeof result.then === "function") {
        void Promise.resolve(result).then(() => {
          if (this.joined(call) && this.requests[device] === request) this.syncMedia(call);
        }).catch(() => {
          if (this.joined(call) && this.requests[device] === request) this.mediaFailure(call, device);
        });
      }
      this.syncMedia(call);
    } catch {
      if (this.joined(call) && this.requests[device] === request) this.mediaFailure(call, device);
    }
  }
}
