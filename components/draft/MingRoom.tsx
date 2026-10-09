"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAction, useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";
import type { DailyCall, DailyParticipant } from "@daily-co/daily-js";
import { roomAccess, type JoinFailure, type JoinResult, type RoomInfo } from "@/convex/lib/room";
import { AGENT } from "@/convex/lib/site";
import { BrandFrame, GenDeck, ResourceBoard } from "@/components/draft/CallVisuals";
import { OrbitPanels } from "@/components/draft/OrbitPanels";
import { buildCallScene, type CallScene } from "@/lib/call-scene";
import { applyDeckCue, CAMERA_CHAPTERS, chapterTitle, openChapter, reportChapterPick, slideView, type CameraDeck, type SlideScreen, type SlideView } from "@/lib/camera-deck";
import { applyAppMessage, parseRoomMessage, type TranscriptLine } from "@/lib/room-events";

// Sends one typed request to Ming over the call's data channel, as if the visitor had said it. False when there is no call
// or the visitor just asked something (so a double click cannot stack two requests).
export type AskMing = (text: string) => boolean;

// Opens one allowlisted chapter under the video. Registered only while a browser room is open.
export type ShowChapter = (slug: string) => void;

const roomInfoRef = makeFunctionReference<"query", { token: string }, RoomInfo | null>("room:roomInfo");
const joinRoomRef = makeFunctionReference<"action", { token: string }, JoinResult>("room:joinRoom");

const ASK_COOLDOWN_MS = 3000;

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

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(NARROW_QUERY);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return narrow;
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

type Session = { url: string; name: string; conversationId: string };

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

export function MingRoom({
  token,
  onAsk,
  onShowChapter,
  onChapter,
  activePlanId,
  shapeChoice,
}: {
  token: string;
  onAsk: (ask: AskMing | null) => void;
  onShowChapter: (show: ShowChapter | null) => void;
  onChapter: (slug: string) => void;
  activePlanId: string | null;
  shapeChoice?: string;
}) {
  const info = useQuery(roomInfoRef, { token });
  const join = useAction(joinRoomRef);
  const now = useNow(20_000);
  const narrow = useNarrow();
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [chapter, setChapter] = useState<CameraDeck | null>(null);
  const [palId, setPalId] = useState<string | null>(null);
  const [screen, setScreen] = useState<SlideScreen>("off");
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [trackGen, setTrackGen] = useState(0);
  const [ask, setAsk] = useState<AskMing | null>(null);
  const [remote, setRemote] = useState<{ stamp: string; scene: CallScene } | null>(null);
  const sharing = screen !== "off";
  const sceneStamp = `${activePlanId ?? ""}|${shapeChoice ?? ""}|${chapter?.slug ?? ""}`;
  const localScene = session ? buildCallScene({ planId: activePlanId, shapeChoice, chapterSlug: chapter?.slug ?? null }) : null;
  const scene = !session ? null : remote && remote.stamp === sceneStamp ? remote.scene : localScene;
  const callRef = useRef<DailyCall | null>(null);
  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const pipVideoRef = useRef<HTMLVideoElement>(null);
  const voiceRef = useRef<HTMLAudioElement>(null);
  const lastAsk = useRef(0);
  const sceneReq = useRef(0);
  const activePlanRef = useRef(activePlanId);
  const onShowChapterRef = useRef(onShowChapter);
  const onChapterRef = useRef(onChapter);
  const manualRef = useRef(false);
  // Set only by the visitor-facing `showChapter` below. Automatic tool cues
  // (applyDeckCue) move the stage without setting it, so they never steal
  // the notes pick and a cleared stage never reports.

  useEffect(() => {
    activePlanRef.current = activePlanId;
    onShowChapterRef.current = onShowChapter;
    onChapterRef.current = onChapter;
  }, [activePlanId, onShowChapter, onChapter]);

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

  // The Daily call lives exactly as long as `session`: opening a room sets it, leaving or closing clears it, and the
  // cleanup below tears the call down however that happens (including the page unmounting mid-call). Video renders
  // from the call object (no iframe): Ming's face fills the stage, and when she shares a slide the slide takes the
  // stage with her face in picture-in-picture while her voice plays on its own audio element.
  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    let call: DailyCall | null = null;

    const fail = () => {
      if (cancelled) return;
      setProblem(WHY.failed);
      setSession(null);
    };
    // Re-reads which remote seat is Ming and what her screen track is doing. The
    // screen track is lazy (off until she shares, then loading, then playable),
    // so a missing track just renders her face; the screen state lives in React
    // state, which tells a never-publishing track apart from a rendering bug.
    const syncView = () => {
      if (!call || cancelled) return;
      let view: SlideView;
      try {
        view = slideView(call.participants());
      } catch {
        return;
      }
      setPalId(view.palId);
      setScreen(view.screen);
    };
    const ask: AskMing = (text) => {
      const at = Date.now();
      if (!call || !session.conversationId || at - lastAsk.current < ASK_COOLDOWN_MS) return false;
      lastAsk.current = at;
      call.sendAppMessage(
        { message_type: "conversation", event_type: "conversation.respond", conversation_id: session.conversationId, properties: { text } },
        "*",
      );
      return true;
    };

    (async () => {
      // Loaded on demand: the call client is large and most visitors to this page never open the room.
      const { default: Daily } = await import("@daily-co/daily-js");
      if (cancelled) return;
      // Daily allows one call object per window, so a stale one (a quick reopen, a hot reload) must go first.
      await Daily.getCallInstance()?.destroy();
      if (cancelled) return;
      const room = Daily.createCallObject({
        // The booking already has the visitor's name, so the room can skip its "Enter your name" step.
        userName: session.name,
        subscribeToTracksAutomatically: true,
      });
      call = room;
      callRef.current = room;
      room.on("app-message", (event) => {
        setLines((current) => applyAppMessage(current, event));
        const data = event && typeof event === "object" && "data" in event ? event.data : undefined;
        const message = parseRoomMessage(data);
        if (message.kind !== "tool_call") return;
        setChapter((open) => {
          const next = applyDeckCue(message.name, message.arguments, open, activePlanRef.current);
          return next === undefined ? open : next;
        });
      });
      room.on("participant-joined", syncView);
      room.on("participant-updated", syncView);
      room.on("track-started", () => {
        syncView();
        // A restarted track is a new object: re-attach even when the view did not move.
        setTrackGen((gen) => gen + 1);
      });
      room.on("track-stopped", () => {
        syncView();
        setTrackGen((gen) => gen + 1);
      });
      room.on("left-meeting", () => {
        if (!cancelled) setSession(null);
      });
      room.on("error", fail);
      onAsk(ask);
      setAsk(() => ask);
      onShowChapterRef.current(showChapter);
      await room.join({ url: session.url });
      syncView();
    })().catch(fail);

    return () => {
      cancelled = true;
      onAsk(null);
      setAsk(null);
      onShowChapterRef.current(null);
      setPalId(null);
      setScreen("off");
      setMuted(false);
      setCamOff(false);
      const closing = call;
      call = null;
      callRef.current = null;
      if (closing) void closing.destroy().catch(() => undefined);
    };
  }, [session, onAsk, showChapter]);

  // The catalogue deck is instant. After the transcript settles, the gateway
  // may reorder those same slides. A late reply for an older plan is ignored.
  useEffect(() => {
    if (!session) return;
    const mine = ++sceneReq.current;
    const stamp = sceneStamp;
    const handle = setTimeout(() => {
      const finals = lines.filter((line) => line.final).slice(-8).map((line) => ({ who: line.who, text: line.text }));
      void fetch("/api/meetings/genui", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, planId: activePlanId, chapterSlug: chapter?.slug ?? null, lines: finals }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((next: CallScene | null) => {
          if (mine !== sceneReq.current || !next || !Array.isArray(next.slides) || next.slides.length === 0) return;
          setRemote({ stamp, scene: next });
        })
        .catch(() => undefined);
    }, 900);
    return () => clearTimeout(handle);
  }, [session, lines, activePlanId, shapeChoice, chapter, token, sceneStamp]);

  // Points the stage elements at Ming's current tracks. Runs whenever her seat,
  // her screen state, or her track generations change, so a restarted track
  // re-attaches instead of going silent. Never throws: a missing track just
  // leaves its element empty while her face (or the joining note) holds the stage.
  useEffect(() => {
    if (!session || !palId) return;
    let pal: DailyParticipant | undefined;
    try {
      pal = callRef.current?.participants()[palId];
    } catch {
      return;
    }
    attachTrack(mainVideoRef.current, sharing ? palTrack(pal, "screenVideo") : palTrack(pal, "video"));
    attachTrack(pipVideoRef.current, sharing ? palTrack(pal, "video") : null);
    attachTrack(voiceRef.current, palTrack(pal, "audio"));
  }, [session, palId, sharing, trackGen]);

  const leave = useCallback(() => setSession(null), []);

  const toggleMute = useCallback(() => {
    const room = callRef.current;
    if (!room) return;
    const next = !muted;
    try {
      room.setLocalAudio(!next);
    } catch {
      return;
    }
    setMuted(next);
  }, [muted]);

  const toggleCam = useCallback(() => {
    const room = callRef.current;
    if (!room) return;
    const next = !camOff;
    try {
      room.setLocalVideo(!next);
    } catch {
      return;
    }
    setCamOff(next);
  }, [camOff]);

  async function open() {
    setBusy(true);
    setProblem(null);
    try {
      const result = await join({ token });
      if (result.ok) setSession({ url: result.url, name: result.name, conversationId: result.conversationId });
      else setProblem(result.reason === "early" ? `The room opens at ${when(result.opensAt)}.` : WHY[result.reason]);
    } catch {
      setProblem(WHY.failed);
    } finally {
      setBusy(false);
    }
  }

  const transcript = lines.length ? <Transcript lines={lines} /> : null;
  // Touch-sized call-bar buttons on narrow viewports; desktop keeps the compact bar.
  const callBtn: CSSProperties = narrow ? { ...barBtn, minHeight: 44, padding: "10px 16px", fontSize: 13 } : barBtn;

  // A call in progress is never interrupted by the booking window closing around it.
  if (session) {
    return (
      <>
        <section style={{ ...box, padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, margin: "0 0 10px", flexWrap: "wrap" }}>
            <p style={{ ...eyebrow, margin: 0 }}>{AGENT} · AI Solutions Architect</p>
            <button
              type="button"
              onClick={() => setSession(null)}
              style={{ padding: narrow ? "10px 14px" : "4px 10px", fontSize: narrow ? 13 : 12, fontWeight: 600, color: "#7137ea", background: "#ffffff", border: "1px solid #7137ea", borderRadius: 6, cursor: "pointer", minHeight: narrow ? 44 : undefined }}
            >
              Close the room
            </button>
          </div>
          {/* Orbit layout: the stage column (video, call bar, chapter) and the
          panels column sit side by side in normal flow and stack into a single
          column on narrow screens, so the panels can never cover the video,
          the call bar, the chapter stage, or the transcript below. */}
          <div style={narrow ? { display: "flex", flexDirection: "column", gap: 12 } : { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={narrow ? { minWidth: 0 } : { flex: "2 1 320px", minWidth: 0 }}>
            {/* Stage capped at 540px on desktop, shrunk with min() toward the viewport width on narrow screens. */}
            <div style={{ position: "relative", height: narrow ? "min(540px, 96vw)" : 540, minHeight: 340, maxHeight: "78vh", borderRadius: 10, overflow: "hidden", background: "#0f0a1f" }}>
            {palId ? (
              <>
                <video
                  ref={mainVideoRef}
                  autoPlay
                  playsInline
                  aria-label={sharing ? "The slide Ming is sharing" : `Video of ${AGENT}`}
                  style={{ width: "100%", height: "100%", objectFit: sharing ? "contain" : "cover", background: "#0f0a1f" }}
                />
                {sharing ? (
                  <video
                    ref={pipVideoRef}
                    autoPlay
                    playsInline
                    aria-label={`Video of ${AGENT}`}
                    style={{
                      position: "absolute",
                      right: 12,
                      // Narrow call bars can wrap to two 44px rows (~118px); keep
                      // the PiP above the bar's worst-case height so Ming's video
                      // is never covered while a slide is shared.
                      bottom: narrow ? 132 : 64,
                      width: narrow ? 144 : 168,
                      aspectRatio: "16 / 9",
                      objectFit: "cover",
                      borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.4)",
                      background: "#0f0a1f",
                    }}
                  />
                ) : null}
                <audio ref={voiceRef} autoPlay aria-label={`Voice of ${AGENT}`} />
              </>
            ) : (
              <p
                style={{
                  margin: 0,
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  color: "#cfc6ea",
                }}
              >
                Joining {AGENT}…
              </p>
            )}
            <BrandFrame />
            {scene && !narrow ? <GenDeck scene={scene} floating narrow={false} onAsk={ask} /> : null}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                display: "flex",
                flexWrap: narrow ? "wrap" : undefined,
                gap: 8,
                justifyContent: "center",
                padding: "10px 10px 12px",
                background: "linear-gradient(180deg, transparent, rgba(15,10,31,0.8))",
              }}
            >
              <button type="button" onClick={leave} style={callBtn}>
                Leave
              </button>
              <button type="button" onClick={toggleMute} aria-pressed={muted} style={{ ...callBtn, background: muted ? "#b42318" : barBtn.background }}>
                {muted ? "Unmute" : "Mute"}
              </button>
              <button type="button" onClick={toggleCam} aria-pressed={camOff} style={{ ...callBtn, background: camOff ? "#b42318" : barBtn.background }}>
                {camOff ? "Camera on" : "Camera off"}
              </button>
            </div>
          </div>
          <ChapterStage chapter={chapter} onPick={showChapter} onHide={() => setChapter(null)} />
          {scene && narrow ? <GenDeck scene={scene} floating={false} narrow onAsk={ask} /> : null}
            </div>
            <aside aria-label={`Orbit panels beside ${AGENT}'s video`} style={narrow ? { minWidth: 0, width: "100%" } : { flex: "1 1 240px", minWidth: 240, maxWidth: 360 }}>
              {scene ? <ResourceBoard items={scene.whiteboard} narrow={narrow} onAsk={ask} /> : null}
              <OrbitPanels chapterSlug={chapter?.slug ?? null} planId={activePlanId} shapeChoice={shapeChoice} onShowChapter={showChapter} />
            </aside>
          </div>
          <p style={fine}>
            Pick a chapter under the video to put that build plan on this page. The buttons on an example do the same, and {AGENT} can share a slide inside the call. Use
            Leave in the call bar to end your call. Closing the room here keeps this page open, and you can rejoin while the call is still running.
          </p>
        </section>
        {transcript}
      </>
    );
  }

  if (!info || !info.ready) return transcript;
  const access = roomAccess(info, now);
  if (access.state === "over") return transcript;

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
          onClick={open}
          disabled={busy}
          style={{ padding: "10px 18px", fontSize: 14, fontWeight: 600, color: "#ffffff", background: busy ? "#a58bea" : "#7137ea", border: 0, borderRadius: 8, cursor: busy ? "wait" : "pointer", minHeight: narrow ? 44 : undefined }}
        >
          {busy ? "Opening the room…" : access.state === "rejoin" ? `Rejoin ${AGENT}` : "Join in your browser"}
        </button>
        {problem ? (
          <p role="alert" style={{ margin: "10px 0 0", fontSize: 13, color: "#b42318" }}>
            {problem}
          </p>
        ) : null}
        <p style={fine}>
          {AGENT} is an AI host. The call is transcribed so Ove can follow up personally, and video is not recorded. Your browser will ask for your camera and
          microphone.
        </p>
      </section>
      {transcript}
    </>
  );
}
