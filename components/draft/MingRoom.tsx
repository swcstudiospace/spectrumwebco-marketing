"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { useAction, useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";
import type { DailyCall, DailyEventObjectAppMessage, DailyEventObjectCameraError, DailyEventObjectNonFatalError, DailyParticipant } from "@daily-co/daily-js";
import { roomAccess, type JoinFailure, type JoinResult, type RoomInfo } from "@/convex/lib/room";
import { AGENT } from "@/convex/lib/site";
import { CallAgenda } from "@/components/draft/CallAgenda";
import { agendaForRender, buildCallAgenda } from "@/lib/call-agenda";
import type { DiscoveryInput } from "@/lib/discovery-checklist";
import { BrandFrame, GenDeck, ResourceBoard } from "@/components/draft/CallVisuals";
import { CallWhiteboard } from "@/components/draft/CallWhiteboard";
import { OrbitPanels } from "@/components/draft/OrbitPanels";
import { buildCallScene, callSceneCardSignature, type CallScene } from "@/lib/call-scene";
import { applyDeckCue, CAMERA_CHAPTERS, chapterTitle, openChapter, reportChapterPick, slideView, type CameraDeck, type SlideScreen } from "@/lib/camera-deck";
import { applyAppMessage, parseRoomMessage, type TranscriptLine } from "@/lib/room-events";
import { initialRoomState, RoomSession, type RoomState } from "@/lib/room-session";
import { canJoinInBrowser, JOIN_COPY } from "@/lib/room-support";
import { brandFrameFits, BREAKOUT_MIN_VIEWPORT, floatingDeckWidth, roomBreakout, stageCanvasHeight, stageCanvasMinHeight } from "@/lib/stage-float";
import { nextRoomFocus, roomFocusTarget } from "@/lib/room-focus";
import type { BrowserRoom, RoomDependencies } from "@/lib/room-session";

// Sends one typed request to Ming over the call's data channel, as if the visitor had said it. False when there is no call
// or the visitor just asked something (so a double click cannot stack two requests).
export type AskMing = (text: string) => boolean;

// Opens one allowlisted chapter under the video. Registered only while a browser room is open.
export type ShowChapter = (slug: string) => void;

type RoomSnapshot = { state: RoomState; ask: AskMing | null };
// The host owns one controller for this mounted room. Keyed UI owners may
// change, but none may discard the controller's pending/failed release latch.
class RoomLifecycle {
  private controller: RoomSession<DailyCall> | null = null;

  get hasOwner() { return this.controller !== null; }

  acquire(dependencies: RoomDependencies<DailyCall>) {
    const previous = this.controller;
    const controller = previous ?? new RoomSession(dependencies);
    const released = previous?.replaceOwner(dependencies);
    this.controller = controller;
    return { controller, released };
  }
}
type MingRoomProps = {
  token: string;
  onAsk: (ask: AskMing | null) => void;
  onShowChapter: (show: ShowChapter | null) => void;
  onChapter: (slug: string) => void;
  activePlanId: string | null;
  shapeChoice?: string;
  card?: DiscoveryInput;
};

const roomInfoRef = makeFunctionReference<"query", { token: string }, RoomInfo | null>("room:roomInfo");
const joinRoomRef = makeFunctionReference<"action", { token: string }, JoinResult>("room:joinRoom");


const WHY: Record<Exclude<JoinFailure, "early">, string> = {
  missing: "This link is not active.",
  over: "This call has finished.",
  pending: `${AGENT} is already on her way. Give it a few seconds, then try again.`,
  not_configured: "Browser calls are not switched on yet.",
  failed: `${AGENT} could not open the room just now. Try again in a moment.`,
};

const box: CSSProperties = {
  margin: "0 0 24px",
  padding: "18px 20px",
  borderRadius: 12,
  background: "linear-gradient(180deg, #f9f7fe 0%, #f4f0fc 100%)",
  border: "1px solid #e2d9f7",
};
const eyebrow: CSSProperties = { margin: "0 0 4px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#7137ea" };
const fine: CSSProperties = { margin: "10px 0 0", fontSize: 12, lineHeight: 1.5, color: "#665880" };

function useNow(everyMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return now;
}

function when(ms?: number) {
  if (!ms) return "shortly";
  return new Intl.DateTimeFormat("en-AU", { weekday: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(ms));
}

// Mobile pass: inline styles cannot carry media queries, so one matchMedia listener drives the
// narrow-viewport style switches below. It defaults to false, so server render and desktop
// render exactly the styles they rendered before; only viewports at 640px or under switch over.
const NARROW_QUERY = "(max-width: 640px)";

function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function narrowSnapshot(): boolean {
  return window.matchMedia(NARROW_QUERY).matches;
}

function useNarrow() {
  // The server snapshot is always wide, so the first client render matches
  // the served tree exactly; the viewport value applies after hydration, and
  // mobile shifts to the narrow tree in an update, never as a mismatch.
  return useSyncExternalStore(subscribeNarrow, narrowSnapshot, () => false);
}

// Wide viewports where the joined room breaks out of the page cap. Same
// hydration-safe pattern: server snapshot false, client value after mount.
const WIDE_QUERY = `(min-width: ${BREAKOUT_MIN_VIEWPORT}px)`;

function useWide() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE_QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}
// The fixed site header height in px, read from the layout's own --header-h
// token so the pinned stage sits directly beneath it. Falls back to 64.
function headerOffset(): number {
  if (typeof window === "undefined") return 64;
  const raw = window.getComputedStyle(window.document.documentElement).getPropertyValue("--header-h");
  const px = Number.parseFloat(raw);
  return Number.isFinite(px) && px > 0 ? px : 64;
}

// Measured stage-column width in px. Layout effects run before paint, so the
// first paint already uses the measured width; the server render measures 0
// (deck and brand render in flow, exactly as narrow layouts do).
// The alias is module-constant per environment (never conditional per render),
// so server output stays warning-free while the client measures before paint.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStageWidth(dep: unknown) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  // Re-runs when the session mounts the stage div: the first mount happens
  // while unjoined (no stage div yet), so an empty dep list would measure
  // nothing forever and the deck would never float.
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) {
      setWidth(0);
      return;
    }
    const measure = () => setWidth(el.clientWidth);
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => measure());
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [dep]);
  return [ref, width] as const;
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={box}>
      <p style={eyebrow}>{title}</p>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#372c50" }}>{children}</p>
    </section>
  );
}

function Transcript({ lines }: { lines: TranscriptLine[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // Follow the conversation unless the visitor has scrolled up to re-read something.
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 90) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <section style={box}>
      <p style={eyebrow}>Live transcript</p>
      <div
        ref={scroller}
        role="log"
        aria-label={`Live transcript of your call with ${AGENT}`}
        style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto", paddingRight: 4 }}
      >
        {lines.map((line) => (
          <div
            key={line.id}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              background: line.who === "ming" ? "#ffffff" : "#f0ebfc",
              border: `1px solid ${line.who === "ming" ? "#e6dff5" : "#ded6f0"}`,
            }}
          >
            <strong style={{ display: "block", marginBottom: 2, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: line.who === "ming" ? "#7137ea" : "#4c3e66" }}>
              {line.who === "ming" ? AGENT : "You"}
            </strong>
            <span style={{ fontSize: 14, lineHeight: 1.45, color: line.final ? "#1a0f33" : "#665880" }}>
              {line.text}
              {line.final ? "" : " …"}
              {line.interrupted ? <em style={{ color: "#7c7094" }}> (interrupted)</em> : null}
            </span>
          </div>
        ))}
      </div>
      <p style={fine}>
        This transcript appears only in your browser. The call is also transcribed so Ove can follow up with you personally, and video isn&apos;t recorded.
        The call bar under the video has Leave, Mute and Camera controls.
      </p>
    </section>
  );
}


const chip = (selected: boolean, narrow = false): CSSProperties => ({
  fontSize: 12,
  padding: "6px 10px",
  borderRadius: 6,
  border: selected ? "1.5px solid #7137ea" : "1px solid #e2d9f7",
  background: selected ? "#f3eefa" : "#ffffff",
  color: selected ? "#7137ea" : "#372c50",
  cursor: "pointer",
  fontWeight: selected ? 600 : 400,
  // Touch target only on narrow viewports; desktop keeps the compact chip.
  ...(narrow ? { fontSize: 13, padding: "10px 14px", minHeight: 44 } : {}),
});

// Points one media element at one Daily track, leaving it alone while nothing
// changed so playback never restarts under a steady call. The slide and the
// face ride video-only streams; Ming's voice rides its own audio element, so
// the layout can switch between face and slide without ever dropping her.
function attachTrack(element: HTMLMediaElement | null, track: MediaStreamTrack | null) {
  if (!element) return;
  const current = element.srcObject instanceof MediaStream ? (element.srcObject.getTracks()[0] ?? null) : null;
  if (current !== track) element.srcObject = track ? new MediaStream([track]) : null;
  if (track) void element.play().catch(() => undefined);
}

function palTrack(pal: DailyParticipant | undefined, kind: "video" | "audio" | "screenVideo"): MediaStreamTrack | null {
  const slot = pal?.tracks?.[kind];
  const track = slot && typeof slot === "object" ? (slot.persistentTrack ?? slot.track ?? null) : null;
  return track instanceof MediaStreamTrack ? track : null;
}

const barBtn: CSSProperties = {
  padding: "6px 14px",
  fontSize: 12,
  fontWeight: 600,
  color: "#ffffff",
  background: "rgba(255,255,255,0.14)",
  border: "1px solid rgba(255,255,255,0.3)",
  borderRadius: 999,
  cursor: "pointer",
};

function ChapterStage({ chapter, onPick, onHide }: { chapter: CameraDeck | null; onPick: (slug: string) => void; onHide: () => void }) {
  const narrow = useNarrow();
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <p style={{ ...eyebrow, margin: 0 }}>Chapter on this page</p>
        {chapter ? (
          <button type="button" onClick={onHide} style={chip(false, narrow)}>
            Hide chapter
          </button>
        ) : null}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: narrow ? 8 : 6 }}>
        {CAMERA_CHAPTERS.map((item) => {
          const selected = chapter?.slug === item.slug;
          return (
            <button key={item.slug} type="button" aria-pressed={selected} onClick={() => onPick(item.slug)} style={chip(selected, narrow)}>
              {item.title}
            </button>
          );
        })}
      </div>
      {chapter ? (
        <iframe
          key={`${chapter.slug}:${chapter.page}`}
          src={`/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}`}
          title={`Chapter deck: ${chapterTitle(chapter.slug)}${chapter.page > 1 ? `, page ${chapter.page}` : ""}`}
          style={{ width: "100%", height: 360, marginTop: 10, border: "1px solid #d4c8ef", borderRadius: 8, background: "#ffffff" }}
        />
      ) : (
        <p style={{ ...fine, margin: "8px 0 0" }}>Pick a build plan to show its chapter here while you talk.</p>
      )}
    </div>
  );
}

export function MingRoom(props: MingRoomProps) {
  const [lifecycle] = useState(() => new RoomLifecycle());
  // Each committed token change retires the previous UI owner, even A→B→A.
  // The browser release latch outlives those keyed owners, so A→B→C cannot
  // bypass A's pending destruction or forget a failed browser release.
  return <MingRoomOwner key={props.token} {...props} lifecycle={lifecycle} />;
}

function MingRoomOwner({
  token,
  onAsk,
  onShowChapter,
  onChapter,
  activePlanId,
  shapeChoice,
  card,
  lifecycle,
}: MingRoomProps & { lifecycle: RoomLifecycle }) {
  const info = useQuery(roomInfoRef, { token });
  const join = useAction(joinRoomRef);
  const now = useNow(20_000);
  const narrow = useNarrow();
  // Server HTML and the first client render must agree on the clock text, so
  // the whole-minute label waits until after hydration (server snapshot false
  // on both sides; the 20 s tick keeps it fresh afterwards).
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  // Pure per-render call on the existing 20 s tick: whole-minute granularity
  // needs no new hook and no new interval.
  const agenda = agendaForRender(
    buildCallAgenda({ draft: card, endsAt: info?.endsAt ?? null, now }),
    mounted,
  );
  const [snapshot, setSnapshot] = useState<RoomSnapshot>(() => ({
    state: lifecycle.hasOwner ? { ...initialRoomState(), phase: "closing" } : initialRoomState(),
    ask: null,
  }));
  const roomState = snapshot.state;
  const { session, phase, problem, audio, video } = roomState;
  const busy = phase === "opening" || phase === "joining" || phase === "closing";
  const joined = phase === "joined";
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  // Stage-measured overlay fit: the floating deck and brand frame sit over the
  // video only while they clear the protected face band (lib/stage-float).
  const [stageRef, stageWidth] = useStageWidth(session);
  const deckWidth = floatingDeckWidth(stageWidth);
  const brandFloats = brandFrameFits(stageWidth);
  // Narrow pinned stage: while joined on small screens the video, call bar
  // and compact agenda stick under the fixed site header; everything else
  // scrolls beneath. Wide layouts never pin.
  const pinStage = narrow && joined;
  // Wide breakout: while joined on wide viewports the room card leaves the
  // 1040 page cap so the stage reaches overlay width. Transform-free
  // negative-margin centering; join/early/over states never break out.
  const wide = useWide();
  const breakout = roomBreakout({ joined, narrow, wide });
  // Real header height, read live like the narrow/capable gates above: server
  // snapshot 64, client value from the layout token, no render-phase update.
  const headerTop = useSyncExternalStore(
    () => () => {},
    () => headerOffset(),
    () => 64,
  );
  // Unsupported-browser gate: capability never changes within a page load, so
  // there is nothing to subscribe to. The server snapshot stays capable, so the
  // first client render matches the served tree; an incapable browser shifts to
  // the unsupported tree in an update, never as a mismatch (same pattern as useNarrow).
  const capable = useSyncExternalStore(
    () => () => {},
    () => canJoinInBrowser(),
    () => true,
  );
  const [chapter, setChapter] = useState<CameraDeck | null>(null);
  const [view, setView] = useState<{ session: BrowserRoom | null; palId: string | null; screen: SlideScreen }>({ session: null, palId: null, screen: "off" });
  const palId = view.session === session ? view.palId : null;
  const screen = view.session === session ? view.screen : "off";
  const [trackGen, setTrackGen] = useState(0);
  const ask = phase === "joined" ? snapshot.ask : null;
  const [remote, setRemote] = useState<{ session: BrowserRoom; stamp: string; scene: CallScene } | null>(null);
  const sharing = screen !== "off";
  // The card beats feed the live question and the "What we heard" slide, so a
  // stored beat can move the scene with no transcript line changing: the beat
  // signature retires a stale remote scene and retriggers the fetch effect.
  const sceneStamp = `${activePlanId ?? ""}|${shapeChoice ?? ""}|${chapter?.slug ?? ""}|${callSceneCardSignature(card)}`;
  const localScene = session ? buildCallScene({ planId: activePlanId, shapeChoice, chapterSlug: chapter?.slug ?? null, beats: card }) : null;
  const scene = !session ? null : remote && remote.session === session && remote.stamp === sceneStamp ? remote.scene : localScene;
  const controllerRef = useRef<RoomSession<DailyCall> | null>(null);
  const ownerActive = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const leaveRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const focusPending = useRef(false);
  const mediaId = useId();
  // Media elements as state, not refs: narrow/wide/pinned layouts swap the
  // whole media tree, and the attachment effect below re-runs whenever an
  // element is replaced (no call restart). The previous element's stream is
  // released here at commit time via a side ref — never inside the setState
  // updater, which must stay pure. The equality check keeps a reattached
  // element (or the same stream) from ever being blanked.
  const [mainVideoEl, setMainVideoEl] = useState<HTMLVideoElement | null>(null);
  const [pipVideoEl, setPipVideoEl] = useState<HTMLVideoElement | null>(null);
  const [voiceEl, setVoiceEl] = useState<HTMLAudioElement | null>(null);
  const prevMainVideoEl = useRef<HTMLVideoElement | null>(null);
  const prevPipVideoEl = useRef<HTMLVideoElement | null>(null);
  const prevVoiceEl = useRef<HTMLAudioElement | null>(null);
  const setMainVideo = useCallback((el: HTMLVideoElement | null) => {
    const prev = prevMainVideoEl.current;
    if (prev !== null && prev !== el) prev.srcObject = null;
    prevMainVideoEl.current = el;
    setMainVideoEl(el);
  }, []);
  const setPipVideo = useCallback((el: HTMLVideoElement | null) => {
    const prev = prevPipVideoEl.current;
    if (prev !== null && prev !== el) prev.srcObject = null;
    prevPipVideoEl.current = el;
    setPipVideoEl(el);
  }, []);
  const setVoice = useCallback((el: HTMLAudioElement | null) => {
    const prev = prevVoiceEl.current;
    if (prev !== null && prev !== el) prev.srcObject = null;
    prevVoiceEl.current = el;
    setVoiceEl(el);
  }, []);
  const sceneReq = useRef(0);
  const activePlanRef = useRef(activePlanId);
  const onAskRef = useRef(onAsk);
  const joinRef = useRef(join);
  const onShowChapterRef = useRef(onShowChapter);
  const onChapterRef = useRef(onChapter);
  const manualRef = useRef(false);
  // Set only by the visitor-facing `showChapter` below. Automatic tool cues
  // (applyDeckCue) move the stage without setting it, so they never steal
  // the notes pick and a cleared stage never reports.

  useEffect(() => {
    onAskRef.current = onAsk;
    joinRef.current = join;
    activePlanRef.current = activePlanId;
    onShowChapterRef.current = onShowChapter;
    onChapterRef.current = onChapter;
  }, [activePlanId, onAsk, onShowChapter, onChapter, join]);

  const showChapter = useCallback<ShowChapter>((slug) => {
    const next = openChapter(slug);
    if (next) {
      manualRef.current = true;
      setChapter(next);
    }
  }, []);

  useEffect(() => {
    const slug = reportChapterPick(manualRef.current ? "manual" : "cue", chapter?.slug ?? null);
    manualRef.current = false;
    if (slug) onChapterRef.current(slug);
  }, [chapter]);

  // Callback prop identities can change without changing call ownership.
  useEffect(() => {
    onAsk(ask);
    return () => onAsk(null);
  }, [onAsk, ask]);

  useEffect(() => {
    const controller = controllerRef.current;
    const call = controller?.currentCall();
    if (!controller || !call || !joined) return;
    const ownedShow: ShowChapter = (slug) => {
      if (controller.joined(call)) showChapter(slug);
    };
    onShowChapter(ownedShow);
    return () => onShowChapter(null);
  }, [onShowChapter, joined, session, showChapter]);

  useEffect(() => {
    let mounted = true;
    const container = containerRef.current;
    // A keyed replacement can remove the focused room control before passive
    // cleanup. Recover it after release unless the visitor focused elsewhere.
    if (lifecycle.hasOwner && document.activeElement === document.body) focusPending.current = true;
    let liveAsk: AskMing | null = null;
    const dependencies: RoomDependencies<DailyCall> = {
      openRoom: async () => {
        const result = await joinRef.current({ token }).catch(() => { throw new Error(WHY.failed); });
        if (!result.ok) throw new Error(result.reason === "early" ? `The room opens at ${when(result.opensAt)}.` : WHY[result.reason]);
        return { url: result.url, name: result.name, conversationId: result.conversationId };
      },
      load: async () => {
        // Browser-only SDK, loaded on demand: static evaluation during SSR is
        // not appropriate, and most draft-page visitors never open a call.
        const { default: Daily } = await import("@daily-co/daily-js");
        return {
          occupied: () => !!Daily.getCallInstance(),
          create: (room) => Daily.createCallObject({ userName: room.name, subscribeToTracksAutomatically: true }),
        };
      },
      changed: (next) => {
        if (!mounted || controllerRef.current !== controller) return;
        if (next.phase === "joined") {
          const call = controller.currentCall();
          if (call && next.session && !liveAsk) {
            const registered = controller.askFor(call, next.session.conversationId);
            liveAsk = registered;
          }
        } else {
          liveAsk = null;
          onAskRef.current(null);
          onShowChapterRef.current(null);
        }
        setSnapshot({ state: next, ask: liveAsk });
        if (next.phase === "closing") {
          if (container?.contains(document.activeElement)) focusPending.current = true;
          sceneReq.current += 1;
          setRemote(null);
        }
      },
      configure: (call, current) => {
        const syncView = () => {
          if (!current()) return;
          try {
            const view = slideView(call.participants());
            setView((previous) => current() ? { session: controller.state.session, palId: view.palId, screen: view.screen } : previous);
          } catch { /* A missing remote seat does not end the local call. */ }
          controller.syncMedia(call);
        };
        const appMessage = (event: DailyEventObjectAppMessage | undefined) => {
          if (!current()) return;
          setLines((previous) => current() ? applyAppMessage(previous, event) : previous);
          const message = parseRoomMessage(event?.data);
          if (message.kind !== "tool_call") return;
          setChapter((open) => {
            if (!current()) return open;
            const next = applyDeckCue(message.name, message.arguments, open, activePlanRef.current);
            return next === undefined ? open : next;
          });
        };
        const trackChanged = () => {
          if (!current()) return;
          syncView();
          setTrackGen((gen) => current() ? gen + 1 : gen);
        };
        const left = () => { if (current()) void controller.close(); };
        const failed = () => { if (current()) void controller.close(WHY.failed); };
        const cameraFailed = (event: DailyEventObjectCameraError) => {
          if (!current()) return;
          controller.syncMedia(call);
          if (event.errorMsg.audioOk === false) controller.mediaFailure(call, "audio");
          if (event.errorMsg.videoOk !== true) controller.mediaFailure(call, "video");
        };
        const mediaFailed = (event: DailyEventObjectNonFatalError) => {
          if (!current()) return;
          if (event.type.startsWith("audio")) controller.mediaFailure(call, "audio");
          else if (event.type.startsWith("video")) controller.mediaFailure(call, "video");
          else if (event.type === "input-settings-error") {
            if (controller.state.audio.pending) controller.mediaFailure(call, "audio");
            if (controller.state.video.pending) controller.mediaFailure(call, "video");
          }
        };
        call.on("app-message", appMessage);
        call.on("participant-joined", syncView);
        call.on("participant-updated", syncView);
        call.on("track-started", trackChanged);
        call.on("track-stopped", trackChanged);
        call.on("joined-meeting", syncView);
        call.on("left-meeting", left);
        call.on("error", failed);
        call.on("camera-error", cameraFailed);
        call.on("nonfatal-error", mediaFailed);
        call.on("selected-devices-updated", syncView);
        return () => {
          call.off("app-message", appMessage);
          call.off("participant-joined", syncView);
          call.off("participant-updated", syncView);
          call.off("track-started", trackChanged);
          call.off("track-stopped", trackChanged);
          call.off("joined-meeting", syncView);
          call.off("left-meeting", left);
          call.off("error", failed);
          call.off("camera-error", cameraFailed);
          call.off("nonfatal-error", mediaFailed);
          call.off("selected-devices-updated", syncView);
        };
      },
    };
    const acquired = lifecycle.acquire(dependencies);
    const controller = acquired.controller;
    const released = acquired.released;
    controllerRef.current = controller;
    ownerActive.current = true;
    sceneReq.current += 1;
    if (released) {
      void released.then(() => {
        if (!mounted || controllerRef.current !== controller || controller.state.phase === "opening" || controller.currentCall()) return;
        dependencies.changed(controller.state);
      });
    }
    return () => {
      mounted = false;
      ownerActive.current = false;
      if (container?.contains(document.activeElement)) focusPending.current = true;
      onAskRef.current(null);
      onShowChapterRef.current(null);
      void controller.close();
    };
  }, [token, lifecycle]);

  // The catalogue deck is instant. After the transcript settles, the gateway
  // may reorder those same slides. A late reply for an older plan is ignored.
  useEffect(() => {
    const controller = controllerRef.current;
    const call = controller?.currentCall();
    if (!session || !controller || !call || !controller.joined(call)) return;
    const abort = new AbortController();
    const mine = ++sceneReq.current;
    const stamp = sceneStamp;
    const handle = setTimeout(() => {
      if (!controller.joined(call)) return;
      const finals = lines.filter((line) => line.final).slice(-8).map((line) => ({ who: line.who, text: line.text }));
      void fetch("/api/meetings/genui", {
        signal: abort.signal,
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, planId: activePlanId, chapterSlug: chapter?.slug ?? null, lines: finals }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((next: CallScene | null) => {
          if (!controller.joined(call) || abort.signal.aborted || mine !== sceneReq.current || !next || !Array.isArray(next.slides) || next.slides.length === 0) return;
          setRemote((previous) => controller.joined(call) ? { session, stamp, scene: next } : previous);
        })
        .catch(() => undefined);
    }, 900);
    return () => { clearTimeout(handle); abort.abort(); sceneReq.current += 1; };
  }, [session, joined, lines, activePlanId, shapeChoice, chapter, token, sceneStamp]);

  // Points the stage elements at Ming's current tracks. Runs whenever her seat,
  // her screen state, her track generations, or the elements themselves change:
  // a layout switch replaces the video/audio elements, and the new ones pick
  // up the live tracks without restarting the call. Never throws: a missing
  // track just leaves its element empty while her face (or the joining note)
  // holds the stage.
  useEffect(() => {
    const controller = controllerRef.current;
    const call = controller?.currentCall();
    if (!session || !palId || !controller || !call || !controller.joined(call)) {
      // Pal left or the session is ending while elements stay mounted:
      // release their streams so no frozen frame lingers. Replacement
      // clearing happens in the ref callbacks; the attach path below never
      // blanks an element it is about to fill, so a reattached same stream
      // is safe.
      attachTrack(mainVideoEl, null);
      attachTrack(pipVideoEl, null);
      attachTrack(voiceEl, null);
      return;
    }
    let pal: DailyParticipant | undefined;
    try {
      pal = call.participants()[palId];
    } catch {
      return;
    }
    attachTrack(mainVideoEl, sharing ? palTrack(pal, "screenVideo") : palTrack(pal, "video"));
    attachTrack(pipVideoEl, sharing ? palTrack(pal, "video") : null);
    attachTrack(voiceEl, palTrack(pal, "audio"));
  }, [session, joined, palId, sharing, trackGen, mainVideoEl, pipVideoEl, voiceEl]);

  const leave = useCallback(() => {
    if (!ownerActive.current) return;
    focusPending.current = true;
    void controllerRef.current?.close();
  }, []);

  const toggleMute = useCallback(() => {
    if (!ownerActive.current) return;
    const controller = controllerRef.current;
    const call = controller?.currentCall();
    if (controller && call && controller.state.session === session) controller.toggle(call, "audio");
  }, [session]);

  const toggleCam = useCallback(() => {
    if (!ownerActive.current) return;
    const controller = controllerRef.current;
    const call = controller?.currentCall();
    if (controller && call && controller.state.session === session) controller.toggle(call, "video");
  }, [session]);

  function open() {
    if (!ownerActive.current) return;
    focusPending.current = true;
    void controllerRef.current?.open();
  }

  useEffect(() => {
    const active = document.activeElement;
    const decision = nextRoomFocus({
      pending: focusPending.current,
      target: roomFocusTarget(phase),
      focused: active === document.body ? null : active,
      inRoom: active !== document.body && !!containerRef.current?.contains(active),
    });
    if (decision.clearPending) focusPending.current = false;
    // "none" never steals focus from draft content the visitor moved to
    // while waiting; never scroll here — the join effect below owns page
    // position, and a focus jump would race its smooth scroll.
    if (decision.focus === "leave") {
      leaveRef.current?.focus({ preventScroll: true });
    } else if (decision.focus !== "none") {
      // Cancel joining, Join/Rejoin, and Try joining again share actionRef;
      // fall back to the status message when it is missing or disabled.
      const el = actionRef.current && !actionRef.current.disabled ? actionRef.current : statusRef.current;
      el?.focus({ preventScroll: true });
    }
  }, [phase]);

  // On join bring the room into view once at every width, so the stage (and
  // on wide, the call bar below it) lands inside the first viewport. Smooth
  // unless the visitor asked for reduced motion. The root scroll-padding-top
  // (header height + 24) clears the fixed header; no local margin is added.
  useEffect(() => {
    if (!joined) return;
    const el = containerRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [joined]);

  const transcript = lines.length ? <Transcript lines={lines} /> : null;
  // Touch-sized call-bar buttons on narrow viewports; desktop keeps the compact bar.
  const callBtn: CSSProperties = { ...(narrow ? { ...barBtn, padding: "10px 16px", fontSize: 13 } : barBtn), minHeight: narrow ? 44 : undefined, maxWidth: "100%", whiteSpace: "normal", overflowWrap: "anywhere" };

  const muted = audio.enabled === false;
  const camOff = video.enabled === false;
  const audioStatus = audio.pending ? "Changing microphone…" : audio.enabled === null ? "Microphone state unavailable" : muted ? "Microphone muted in this call" : "Microphone enabled in this call";
  const videoStatus = video.pending ? "Changing camera…" : video.enabled === null ? "Camera state unavailable" : camOff ? "Camera off in this call" : "Camera enabled in this call";

  function renderRoom() {
  // A call in progress is never interrupted by the booking window closing around it.
  if (session) {
    return (
      <>
        <section
          style={
            breakout
              ? {
                  ...box,
                  padding: 14,
                  width: "min(1320px, calc(100vw - 48px))",
                  // Logical sides: pixel-identical to marginLeft/0 in LTR,
                  // and centers correctly under dir="rtl" (physical sides
                  // would left-align and clip the inline-end side).
                  marginInlineStart: "calc(50% - min(660px, calc(50vw - 24px)))",
                  marginInlineEnd: 0,
                }
              : { ...box, padding: 14 }
          }
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, margin: "0 0 10px", flexWrap: "wrap" }}>
            <p style={{ ...eyebrow, margin: 0 }}>{AGENT} · SI Solutions Architect</p>
            <button
              type="button"
              ref={!joined ? actionRef : undefined}
              onClick={leave}
              style={{ padding: narrow ? "10px 14px" : "4px 10px", fontSize: narrow ? 13 : 12, fontWeight: 600, color: "#7137ea", background: "#ffffff", border: "1px solid #7137ea", borderRadius: 6, cursor: "pointer", minHeight: narrow ? 44 : undefined }}
            >
              {joined ? "Close the room" : "Cancel joining"}
            </button>
          </div>
          {/* Orbit layout: the stage column (video, call bar, chapter) and the
          panels column sit side by side in normal flow and stack into a single
          column on narrow screens, so the panels can never cover the video,
          the call bar, the chapter stage, or the transcript below. */}
          <div style={narrow ? { display: "flex", flexDirection: "column", gap: 12 } : { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div ref={stageRef} style={narrow ? { minWidth: 0 } : { flex: "2 1 320px", minWidth: 0 }}>
            {/* Only the media canvas is height-capped. Waiting text and controls
            have separate normal-flow rows that grow with text enlargement. */}
            {pinStage ? (
              <div
                style={{
                  position: "sticky",
                  top: headerTop,
                  zIndex: 40,
                  background: "#0f0a1f",
                  borderRadius: 10,
                  padding: 8,
                  // Short-landscape phones are shorter than the pinned stack:
                  // cap at the viewport below the header and scroll inside
                  // rather than clipping the agenda out of reach. The call
                  // bar sits above the agenda, so controls stay reachable.
                  maxHeight: `calc(100svh - ${headerTop + 8}px)`,
                  overflowY: "auto",
                }}
              >
                {!brandFloats ? <BrandFrame floating={false} /> : null}
            <div style={{ borderRadius: 10, overflow: "hidden", background: "#0f0a1f" }}>
            <div style={{ position: "relative", height: stageCanvasHeight({ narrow, joined }), minHeight: stageCanvasMinHeight({ narrow, joined }), maxHeight: "78vh" }}>
            {palId ? (
              <>
                <video
                  ref={setMainVideo}
                  autoPlay
                  playsInline
                  aria-label={sharing ? "The slide Ming is sharing" : `Video of ${AGENT}`}
                  style={{ width: "100%", height: "100%", objectFit: sharing ? "contain" : "cover", background: "#0f0a1f" }}
                />
                {sharing ? (
                  <video
                    ref={setPipVideo}
                    autoPlay
                    playsInline
                    aria-label={`Video of ${AGENT}`}
                    style={{
                      position: "absolute",
                      right: 12,
                      // Controls live below the canvas, so the PiP no longer
                      // needs a guessed offset for a wrapping call bar.
                      bottom: 12,
                      width: narrow ? 144 : 168,
                      aspectRatio: "16 / 9",
                      objectFit: "cover",
                      borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.4)",
                      background: "#0f0a1f",
                    }}
                  />
                ) : null}
                <audio ref={setVoice} autoPlay aria-label={`Voice of ${AGENT}`} />
              </>
            ) : null}
            {brandFloats ? <BrandFrame floating /> : null}
            {scene && deckWidth !== null ? <GenDeck scene={scene} floatingWidth={deckWidth} narrow={narrow} onAsk={ask} /> : null}
            </div>
            {!palId ? (
              <p style={{ margin: 0, padding: "12px 14px", textAlign: "center", fontSize: 14, color: "#cfc6ea", overflowWrap: "anywhere" }}>
                {joined ? `Waiting for ${AGENT}…` : `Joining ${AGENT}…`}
              </p>
            ) : null}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                justifyContent: "center",
                padding: "10px 10px 12px",
                background: "linear-gradient(180deg, transparent, rgba(15,10,31,0.8))",
              }}
            >
              <button ref={leaveRef} type="button" onClick={leave} style={callBtn}>
                Leave
              </button>
              <button type="button" onClick={toggleMute} disabled={!joined || audio.pending || audio.enabled === null} aria-label={audio.enabled === null ? "Microphone unavailable" : muted ? "Unmute microphone" : "Mute microphone"} aria-describedby={`${mediaId}-audio`} aria-pressed={audio.enabled === null ? undefined : muted} style={{ ...callBtn, background: muted ? "#b42318" : barBtn.background }}>
                {audio.enabled === null ? "Microphone" : muted ? "Unmute" : "Mute"}
              </button>
              <button type="button" onClick={toggleCam} disabled={!joined || video.pending || video.enabled === null} aria-describedby={`${mediaId}-video`} aria-pressed={video.enabled === null ? undefined : camOff} style={{ ...callBtn, background: camOff ? "#b42318" : barBtn.background }}>
                {video.enabled === null ? "Camera unavailable" : camOff ? "Camera on" : "Camera off"}
              </button>
            </div>
          </div>
                <CallAgenda agenda={agenda} narrow={narrow} compact />
              </div>
            ) : (
              <>
                {!brandFloats ? <BrandFrame floating={false} /> : null}
            <div style={{ borderRadius: 10, overflow: "hidden", background: "#0f0a1f" }}>
            <div style={{ position: "relative", height: stageCanvasHeight({ narrow, joined }), minHeight: stageCanvasMinHeight({ narrow, joined }), maxHeight: "78vh" }}>
            {palId ? (
              <>
                <video
                  ref={setMainVideo}
                  autoPlay
                  playsInline
                  aria-label={sharing ? "The slide Ming is sharing" : `Video of ${AGENT}`}
                  style={{ width: "100%", height: "100%", objectFit: sharing ? "contain" : "cover", background: "#0f0a1f" }}
                />
                {sharing ? (
                  <video
                    ref={setPipVideo}
                    autoPlay
                    playsInline
                    aria-label={`Video of ${AGENT}`}
                    style={{
                      position: "absolute",
                      right: 12,
                      // Controls live below the canvas, so the PiP no longer
                      // needs a guessed offset for a wrapping call bar.
                      bottom: 12,
                      width: narrow ? 144 : 168,
                      aspectRatio: "16 / 9",
                      objectFit: "cover",
                      borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.4)",
                      background: "#0f0a1f",
                    }}
                  />
                ) : null}
                <audio ref={setVoice} autoPlay aria-label={`Voice of ${AGENT}`} />
              </>
            ) : null}
            {brandFloats ? <BrandFrame floating /> : null}
            {scene && deckWidth !== null ? <GenDeck scene={scene} floatingWidth={deckWidth} narrow={narrow} onAsk={ask} /> : null}
            </div>
            {!palId ? (
              <p style={{ margin: 0, padding: "12px 14px", textAlign: "center", fontSize: 14, color: "#cfc6ea", overflowWrap: "anywhere" }}>
                {joined ? `Waiting for ${AGENT}…` : `Joining ${AGENT}…`}
              </p>
            ) : null}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                justifyContent: "center",
                padding: "10px 10px 12px",
                background: "linear-gradient(180deg, transparent, rgba(15,10,31,0.8))",
              }}
            >
              <button ref={leaveRef} type="button" onClick={leave} style={callBtn}>
                Leave
              </button>
              <button type="button" onClick={toggleMute} disabled={!joined || audio.pending || audio.enabled === null} aria-label={audio.enabled === null ? "Microphone unavailable" : muted ? "Unmute microphone" : "Mute microphone"} aria-describedby={`${mediaId}-audio`} aria-pressed={audio.enabled === null ? undefined : muted} style={{ ...callBtn, background: muted ? "#b42318" : barBtn.background }}>
                {audio.enabled === null ? "Microphone" : muted ? "Unmute" : "Mute"}
              </button>
              <button type="button" onClick={toggleCam} disabled={!joined || video.pending || video.enabled === null} aria-describedby={`${mediaId}-video`} aria-pressed={video.enabled === null ? undefined : camOff} style={{ ...callBtn, background: camOff ? "#b42318" : barBtn.background }}>
                {video.enabled === null ? "Camera unavailable" : camOff ? "Camera on" : "Camera off"}
              </button>
            </div>
          </div>
              </>
            )}
          <div role="status" aria-live="polite" aria-atomic="true" style={fine}>
            <p id={`${mediaId}-audio`} style={{ margin: 0 }}>{audioStatus}</p>
            <p id={`${mediaId}-video`} style={{ margin: 0 }}>{videoStatus}</p>
          </div>
          <ChapterStage chapter={chapter} onPick={showChapter} onHide={() => setChapter(null)} />
          {scene && deckWidth === null ? <GenDeck scene={scene} floatingWidth={null} narrow={narrow} onAsk={ask} /> : null}
          {scene ? <CallWhiteboard scene={scene} narrow={narrow} onAsk={ask} /> : null}
            </div>
            <aside aria-label={`Orbit panels beside ${AGENT}'s video`} style={narrow ? { minWidth: 0, width: "100%" } : { flex: "1 1 240px", minWidth: 240, maxWidth: 360 }}>
              {/* Pinned narrow stages carry the compact agenda; the full agenda
              below would double-announce the same live count. */}
              {pinStage ? null : <CallAgenda agenda={agenda} narrow={narrow} />}
              {scene ? <ResourceBoard items={scene.whiteboard} narrow={narrow} onAsk={ask} /> : null}
              <OrbitPanels chapterSlug={chapter?.slug ?? null} planId={activePlanId} shapeChoice={shapeChoice} onShowChapter={showChapter} />
            </aside>
          </div>
          <p style={fine}>
            Pick a chapter under the video to put that build plan on this page. The buttons on an example do the same, and {AGENT} can share a slide inside the call. Use
            Leave or Close to disconnect this browser; neither cancels Ming&apos;s remote conversation. This page stays open, and you can rejoin while access still allows it.
          </p>
        </section>
        {transcript}
      </>
    );
  }

  if (!info || !info.ready) return transcript;
  const access = roomAccess(info, now);
  if (access.state === "over") {
    return (
      <>
        <Notice title={JOIN_COPY.over.title}>
          {JOIN_COPY.over.body}{" "}
          <a
            href="/book"
            style={
              narrow
                ? { display: "inline-block", padding: "10px 14px 10px 0", minHeight: 44, color: "#7137ea", textDecoration: "underline", textUnderlineOffset: "3px" }
                : { color: "#7137ea", textDecoration: "underline", textUnderlineOffset: "3px" }
            }
          >
            {JOIN_COPY.over.action}
          </a>
        </Notice>
        {transcript}
      </>
    );
  }

  if (!capable) {
    return (
      <>
        <Notice title={JOIN_COPY.unsupported.title}>
          {JOIN_COPY.unsupported.body}{" "}
          <a
            href="/book"
            style={
              narrow
                ? { display: "inline-block", padding: "10px 14px 10px 0", minHeight: 44, color: "#7137ea", textDecoration: "underline", textUnderlineOffset: "3px" }
                : { color: "#7137ea", textDecoration: "underline", textUnderlineOffset: "3px" }
            }
          >
            {JOIN_COPY.unsupported.action}
          </a>
        </Notice>
        {transcript}
      </>
    );
  }

  if (access.state === "early") {
    return (
      <>
        <Notice title="Prefer your browser?">
          You can meet {AGENT} in a video room on this page. The room opens at {when(access.opensAt)}.
        </Notice>
        {transcript}
      </>
    );
  }

  return (
    <>
      <section style={box}>
        <p style={eyebrow}>Prefer your browser?</p>
        <h2 style={{ margin: "0 0 6px", fontSize: 20, lineHeight: 1.25, color: "#1a0f33" }}>Meet {AGENT} on this page</h2>
        <p style={{ margin: "0 0 14px", fontSize: 14, lineHeight: 1.5, color: "#372c50" }}>
          Join a video room on this page. Her words appear live under the video, a build plan chapter can sit on this page while you talk, and her notes fill
          in below.
        </p>
        <button
          type="button"
          ref={phase === "opening" ? undefined : actionRef}
          onClick={open}
          disabled={busy || roomState.teardownFailed}
          style={{ padding: "10px 18px", fontSize: 14, fontWeight: 600, color: "#ffffff", background: busy ? "#a58bea" : "#7137ea", border: 0, borderRadius: 8, cursor: busy ? "wait" : "pointer", minHeight: narrow ? 44 : undefined }}
        >
          {phase === "opening" ? "Opening the room…" : phase === "closing" ? "Closing the room…" : problem ? "Try joining again" : access.state === "rejoin" ? `Rejoin ${AGENT}` : "Join in your browser"}
        </button>
        <p style={fine}>
          {AGENT} is an SI (Super Intelligence) host, not a person. The call is transcribed so Ove can follow up personally, and video is not recorded. Your browser will ask for your camera and
          microphone.
        </p>
      </section>
      {transcript}
    </>
  );
  }

  return (
    <div ref={containerRef}>
      <p ref={statusRef} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" style={fine}>
        {phase === "opening" ? "Opening the room…" : phase === "joining" ? "Joining the browser call…" : phase === "joined" ? "Connected to the browser call" : phase === "closing" ? "Closing the room…" : phase === "error" ? "Browser room unavailable" : "Browser room closed"}
      </p>
      {phase === "opening" ? (
        <button ref={actionRef} type="button" onClick={leave} style={chip(false, narrow)}>Cancel joining</button>
      ) : null}
      {problem ? <p role="alert" style={fine}>{problem}</p> : null}
      {audio.error ? <p role="alert" style={fine}>{audio.error}</p> : null}
      {video.error ? <p role="alert" style={fine}>{video.error}</p> : null}
      {renderRoom()}
    </div>
  );
}
