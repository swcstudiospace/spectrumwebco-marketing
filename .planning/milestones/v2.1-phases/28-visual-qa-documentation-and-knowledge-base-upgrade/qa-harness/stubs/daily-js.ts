// @daily-co/daily-js fake for the harness. Exposes getCallInstance /
// createCallObject returning a fake call object implementing the RoomCall
// interface from lib/room-session.ts (join/destroy/localAudio/localVideo/
// setLocalAudio/setLocalVideo/sendAppMessage) plus participants() and on/off.
//
// One remote (non-local) participant carries a stand-in canvas.captureStream()
// video track: a face-sized ellipse plus a visible STAND-IN label, never real
// footage. The ellipse rect is exposed as window.__FACE_RECT__ in fractions of
// the main video element so geometry checks can judge overlay overlap.

export type FaceRect = { x: number; y: number; w: number; h: number };

declare global {
  interface Window {
    __FACE_RECT__?: FaceRect;
    __QA__?: { screen?: string };
    __QA_TRANSCRIPT__?: boolean;
    __QA_ALERT__?: boolean;
    __qaStartSharing?: () => void;
    __qaStopSharing?: () => void;
    __qaSpeak?: (text: string, who?: string) => void;
    __qaCue?: (name: string, args?: Record<string, unknown>) => void;
    __qaDailyError?: (kind: string) => void;
    __qaSetMingPresent?: (present: boolean) => void;
    __qaPartial?: (text: string) => void;
  }
}

const FACE_RECT: FaceRect = { x: 0.33, y: 0.1, w: 0.34, h: 0.68 };

function drawFace(canvas: HTMLCanvasElement): void {
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#0f0a1f";
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = "#241a3f";
  ctx.fillRect(0, 0, 640, 40);
  ctx.fillStyle = "#cfc6ea";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("STAND-IN VIDEO — NOT REAL", 24, 28);
  ctx.fillStyle = "#8a7bb8";
  ctx.beginPath();
  ctx.ellipse(320, 160, 95, 115, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0f0a1f";
  ctx.font = "16px sans-serif";
  ctx.fillText("face stand-in", 262, 164);
}

function drawSlide(canvas: HTMLCanvasElement): void {
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#f4f0fd";
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = "#7137ea";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("STAND-IN SLIDE — NOT REAL", 24, 40);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#7137ea";
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(40, 80 + i * 80, 560, 56);
    ctx.strokeRect(40, 80 + i * 80, 560, 56);
  }
}

// captureStream only emits frames while the canvas bitmap changes, so the
// stand-in repaints on an animation loop (a sweeping highlight plus a frame
// counter). A static canvas leaves the video element black (readyState 0).
let animated = false;
let frame = 0;

function repaint(face: HTMLCanvasElement, slide: HTMLCanvasElement): void {
  frame++;
  const fctx = face.getContext("2d");
  if (fctx) {
    drawFace(face);
    fctx.fillStyle = "rgba(207,198,234,0.55)";
    fctx.fillRect(40 + ((frame * 7) % 560), 44, 60, 6);
    fctx.fillStyle = "#cfc6ea";
    fctx.font = "14px sans-serif";
    fctx.fillText(`stand-in frame ${frame}`, 24, 344);
  }
  const sctx = slide.getContext("2d");
  if (sctx) {
    drawSlide(slide);
    sctx.fillStyle = "#7137ea";
    sctx.font = "14px sans-serif";
    sctx.fillText(`stand-in frame ${frame}`, 24, 344);
  }
}

let faceCanvas: HTMLCanvasElement | null = null;
let slideCanvas: HTMLCanvasElement | null = null;

function canvases(): { face: HTMLCanvasElement; slide: HTMLCanvasElement } {
  if (!faceCanvas) {
    faceCanvas = document.createElement("canvas");
    drawFace(faceCanvas);
    window.__FACE_RECT__ = FACE_RECT;
  }
  if (!slideCanvas) {
    slideCanvas = document.createElement("canvas");
    drawSlide(slideCanvas);
  }
  if (!animated && faceCanvas && slideCanvas) {
    animated = true;
    const face = faceCanvas;
    const slide = slideCanvas;
    const loop = (): void => {
      repaint(face, slide);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  return { face: faceCanvas, slide: slideCanvas };
}

function capture(canvas: HTMLCanvasElement): MediaStreamTrack | null {
  try {
    const stream = canvas.captureStream(30);
    const [track] = stream.getVideoTracks();
    return track ?? null;
  } catch {
    return null;
  }
}

// A live (silent) audio track for the voice element: an oscillator into a
// media-stream destination, so the remote-audio attachment path carries a
// real track exactly like the video paths do.
let voiceTrack: MediaStreamTrack | null | undefined;
function voice(): MediaStreamTrack | null {
  if (voiceTrack !== undefined) return voiceTrack;
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const dest = ctx.createMediaStreamDestination();
    osc.connect(dest);
    osc.start();
    const [track] = dest.stream.getAudioTracks();
    voiceTrack = track ?? null;
  } catch {
    voiceTrack = null;
  }
  return voiceTrack;
}

function count(name: "__JOIN_COUNT__" | "__DESTROY_COUNT__"): void {
  const w = window as unknown as Record<string, number>;
  w[name] = (w[name] ?? 0) + 1;
}

type TrackSlot = { state: string; track: MediaStreamTrack | null };

// Transcript payloads shaped exactly like the real Tavus
// conversation.utterance events the room parses (see
// lib/room-events.test.ts). Emitted as Daily app-message events so the
// caption plate and the transcript log render through the production path.
function utterancePayload(role: string, speech: string, inference: string, turn: number): Record<string, unknown> {
  return {
    conversation_id: "qa-conv-1",
    message_type: "conversation",
    inference_id: inference,
    turn_idx: turn,
    event_type: "conversation.utterance",
    properties: {
      participant_id: "p-qa-transcript",
      participant_name: role === "user" ? "QA Visitor" : "Ming Chen",
      role,
      speech,
    },
  };
}
function transcriptPayloads(): Array<Record<string, unknown>> {
  // The fixture ends on the long Ming turn so captures show a long caption.
  return [
    utterancePayload("pal", "Welcome back. I have your intake draft open and I am ready to walk through it with you.", "qa-inf-1", 1),
    utterancePayload("user", "We want one form that books the call and captures the follow-up in the same place.", "qa-inf-2", 2),
    utterancePayload("user", "Exactly. Which slot should that one form offer first?", "qa-inf-3", 3),
    utterancePayload(
      "pal",
      "Just so I have got it right, the first release is a single booking form on the current site that offers one slot first, books the call, captures the detail for the draft, and hands Ove everything needed for a personal follow-up, with nothing else in scope until that one path works end to end.",
      "qa-inf-4",
      4,
    ),
  ];
}
const liveCalls = new Set<FakeCall>();
let speakCount = 0;

export class FakeCall {
  private handlers = new Map<string, Array<(...args: never[]) => void>>();
  private audioOn = true;
  private videoOn = true;
  private shareOn = false;
  private shareOff = false;
  private mingPresent = true;

  private emit(event: string, payload: object = {}): void {
    for (const handler of this.handlers.get(event) ?? []) {
      try {
        handler(payload as never);
      } catch {
        /* harness listener errors never break the fake */
      }
    }
  }

  async join(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 250));
    liveCalls.add(this);
    // The room subscribes in configure() before join() resolves, so emitting
    // here drives syncView/track attach through the real event path. With
    // ?transcript=1 the fixture turns follow on the same app-message path the
    // real room consumes, so the caption plate and the transcript log render.
    this.emit("joined-meeting", { participants: this.participants() });
    this.emit("participant-joined", { participant: { session_id: "ming" } });
    this.emit("track-started", { participant: { session_id: "ming" } });
    if ((window as unknown as Record<string, unknown>).__QA_TRANSCRIPT__ === true) {
      for (const data of transcriptPayloads()) this.emit("app-message", { data });
    }
  }

  async destroy(): Promise<void> {
    liveCalls.delete(this);
    count("__DESTROY_COUNT__");
  }

  // QA hook: start Ming's screen share through the production track path.
  // Sets the shareOn flag so participants reports screenVideo playable with
  // the slide track, then emits both events the room re-reads tracks on
  // (participant-updated → syncView, track-started → syncView plus track
  // re-attach).
  startSharing(): void {
    this.shareOn = true;
    this.emit("participant-updated", { participant: { session_id: "ming" } });
    this.emit("track-started", { participant: { session_id: "ming" } });
  }

  // QA hook: end Ming's screen share through the production track path.
  // Flips the screenVideo slot to off, then emits both events the room
  // re-reads tracks on (participant-updated → syncView, track-stopped →
  // syncView plus track re-attach).
  stopSharing(): void {
    this.shareOff = true;
    this.shareOn = false;
    this.emit("participant-updated", { participant: { session_id: "ming" } });
    this.emit("track-stopped", { participant: { session_id: "ming" } });
  }

  setMingPresent(present: boolean): void {
    this.mingPresent = present;
    this.emit("participant-updated", { participant: { session_id: "ming" } });
    this.emit(present ? "track-started" : "track-stopped", { participant: { session_id: "ming" } });
  }

  // QA hook: append one transcript line through the production app-message
  // path. Each call gets a fresh inference id so it lands as its own line.
  speak(text: string, who: string): void {
    speakCount += 1;
    const role = who === "visitor" ? "user" : "pal";
    const data = utterancePayload(role, text, `qa-speak-${speakCount}`, 100 + speakCount);
    this.emit("app-message", { data });
  }

  partial(text: string): void {
    speakCount += 1;
    const data = utterancePayload("user", text, `qa-partial-${speakCount}`, 100 + speakCount);
    data.event_type = "conversation.utterance.streaming";
    data.properties = { ...(data.properties as Record<string, unknown>), final: false, content_index: 0 };
    this.emit("app-message", { data });
  }

  // QA hook: fire one presentation tool call through the production
  // app-message path, shaped exactly like the real Tavus
  // conversation.tool_call event the room parses (see
  // lib/room-events.test.ts). The arguments stay an object or a JSON
  // string, as the production parser accepts both.
  cue(name: string, args: Record<string, unknown> | null): void {
    const data = {
      conversation_id: "qa-conv-1",
      message_type: "conversation",
      event_type: "conversation.tool_call",
      properties: { name, arguments: JSON.stringify(args ?? {}) },
    };
    this.emit("app-message", { data });
  }

  // QA hook: fail the camera or the video track through the production
  // Daily error paths. `camera-error` carries the errorMsg the room reads
  // (MingRoom cameraFailed: video down, audio up, so only the plate shows);
  // `nonfatal-video` carries the video-prefixed type the room reads
  // (MingRoom mediaFailed) for manual runs.
  dailyError(kind: string): void {
    if (kind === "camera-error") this.emit("camera-error", { errorMsg: { videoOk: false, audioOk: true } });
    else if (kind === "nonfatal-video") this.emit("nonfatal-error", { type: "video-unknown-error" });
  }

  localAudio(): boolean {
    return this.audioOn;
  }

  localVideo(): boolean {
    return this.videoOn;
  }

  setLocalAudio(enabled: boolean): void {
    // With ?alert=1 the microphone toggle throws, so the production toggle
    // path sets audio.error and the in-room alert plate renders.
    if ((window as unknown as Record<string, unknown>).__QA_ALERT__ === true) {
      throw new Error("QA alert probe: microphone toggle fails");
    }
    this.audioOn = enabled;
  }

  setLocalVideo(enabled: boolean): void {
    // With ?alert=1 the camera toggle throws too, so the alert plate shows
    // both device errors and the narrow cells exercise the 96px cap.
    if ((window as unknown as Record<string, unknown>).__QA_ALERT__ === true) {
      throw new Error("QA alert probe: camera toggle fails");
    }
    this.videoOn = enabled;
  }

  sendAppMessage(): void {}

  participants(): Record<string, unknown> {
    const { face, slide } = canvases();
    const screen = this.shareOn || (!this.shareOff && window.__QA__?.screen === "playable") ? "playable" : "off";
    const video: TrackSlot = { state: "playable", track: capture(face) };
    const audio: TrackSlot = { state: "playable", track: voice() };
    const screenVideo: TrackSlot = { state: screen, track: screen === "playable" ? capture(slide) : null };
    return {
      local: { local: true, tracks: {} },
      ...(this.mingPresent ? { ming: { local: false, tracks: { video, audio, screenVideo } } } : {}),
    };
  }

  on(event: string, handler: (...args: never[]) => void): this {
    const list = this.handlers.get(event) ?? [];
    list.push(handler);
    this.handlers.set(event, list);
    return this;
  }

  off(event: string, handler: (...args: never[]) => void): this {
    this.handlers.set(event, (this.handlers.get(event) ?? []).filter((h) => h !== handler));
    return this;
  }
}

const Daily = {
  getCallInstance: (): null => null,
  createCallObject: (): FakeCall => new FakeCall(),
};

// Share-start hook: the runner starts Ming's share mid-call without
// touching product code. startSharing sets the shareOn flag so the
// screenVideo slot reports playable with the slide track, then emits the
// track events, so the room re-reads tracks through its own listeners.
window.__qaStartSharing = () => {
  for (const call of liveCalls) call.startSharing();
};

// Keyboard-proof hook: the runner ends Ming's share mid-call without
// touching product code. stopSharing flips the screenVideo slot and emits
// the track events, so the room re-reads tracks through its own listeners.
window.__qaStopSharing = () => {
  for (const call of liveCalls) call.stopSharing();
};

window.__qaSetMingPresent = (present) => {
  for (const call of liveCalls) call.setMingPresent(present);
};

// Transcript-follow hook: the runner appends lines mid-call through the
// same app-message path, so the log's follow behaviour is exercised.
window.__qaSpeak = (text: string, who?: string) => {
  for (const call of liveCalls) call.speak(text, who ?? "pal");
};

window.__qaPartial = (text) => {
  for (const call of liveCalls) call.partial(text);
};

// Cue hook: the runner fires presentation tool calls mid-call through the
// same app-message path, so the chapter frame opens through the event the
// real Tavus room sends.
window.__qaCue = (name: string, args?: Record<string, unknown>) => {
  for (const call of liveCalls) call.cue(name, args ?? null);
};

// Daily-error hook: the runner fails the camera mid-call through the same
// camera-error path, so the alert plate renders through production code.
window.__qaDailyError = (kind: string) => {
  for (const call of liveCalls) call.dailyError(kind);
};

export default Daily;
