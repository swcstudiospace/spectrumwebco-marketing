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

export class FakeCall {
  private handlers = new Map<string, Array<(...args: never[]) => void>>();
  private audioOn = true;
  private videoOn = true;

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
    // The room subscribes in configure() before join() resolves, so emitting
    // here drives syncView/track attach through the real event path.
    this.emit("joined-meeting", { participants: this.participants() });
    this.emit("participant-joined", { participant: { session_id: "ming" } });
    this.emit("track-started", { participant: { session_id: "ming" } });
  }

  async destroy(): Promise<void> {
    count("__DESTROY_COUNT__");
  }

  localAudio(): boolean {
    return this.audioOn;
  }

  localVideo(): boolean {
    return this.videoOn;
  }

  setLocalAudio(enabled: boolean): void {
    this.audioOn = enabled;
  }

  setLocalVideo(enabled: boolean): void {
    this.videoOn = enabled;
  }

  sendAppMessage(): void {}

  participants(): Record<string, unknown> {
    const { face, slide } = canvases();
    const screen = window.__QA__?.screen === "playable" ? "playable" : "off";
    const video: TrackSlot = { state: "playable", track: capture(face) };
    const audio: TrackSlot = { state: "playable", track: voice() };
    const screenVideo: TrackSlot = { state: screen, track: screen === "playable" ? capture(slide) : null };
    return {
      local: { local: true, tracks: {} },
      ming: { local: false, tracks: { video, audio, screenVideo } },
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

export default Daily;
