"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAction, useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";
import type { DailyCall } from "@daily-co/daily-js";
import { roomAccess, type JoinFailure, type JoinResult, type RoomInfo } from "@/convex/lib/room";
import { AGENT } from "@/convex/lib/site";
import { applyDeckCue, CAMERA_CHAPTERS, chapterTitle, openChapter, reportChapterPick, type CameraDeck } from "@/lib/camera-deck";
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
  on_meet: `${AGENT} is already hosting this call in Google Meet.`,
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
        For captions on the video itself, use the Captions button in the call bar.
      </p>
    </section>
  );
}

type Session = { url: string; name: string; conversationId: string };

const chip = (selected: boolean): CSSProperties => ({
  fontSize: 12,
  padding: "6px 10px",
  borderRadius: 6,
  border: selected ? "1.5px solid #7137ea" : "1px solid #e2d9f7",
  background: selected ? "#f3eefa" : "#ffffff",
  color: selected ? "#7137ea" : "#372c50",
  cursor: "pointer",
  fontWeight: selected ? 600 : 400,
});

function ChapterStage({ chapter, onPick, onHide }: { chapter: CameraDeck | null; onPick: (slug: string) => void; onHide: () => void }) {
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <p style={{ ...eyebrow, margin: 0 }}>Chapter on this page</p>
        {chapter ? (
          <button type="button" onClick={onHide} style={chip(false)}>
            Hide chapter
          </button>
        ) : null}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {CAMERA_CHAPTERS.map((item) => {
          const selected = chapter?.slug === item.slug;
          return (
            <button key={item.slug} type="button" aria-pressed={selected} onClick={() => onPick(item.slug)} style={chip(selected)}>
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
}: {
  token: string;
  onAsk: (ask: AskMing | null) => void;
  onShowChapter: (show: ShowChapter | null) => void;
  onChapter: (slug: string) => void;
  activePlanId: string | null;
}) {
  const info = useQuery(roomInfoRef, { token });
  const join = useAction(joinRoomRef);
  const now = useNow(20_000);
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [chapter, setChapter] = useState<CameraDeck | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const lastAsk = useRef(0);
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
  // cleanup below tears the frame down however that happens (including the page unmounting mid-call).
  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    let call: DailyCall | null = null;

    const fail = () => {
      if (cancelled) return;
      setProblem(WHY.failed);
      setSession(null);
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
      const host = hostRef.current;
      if (cancelled || !host) return;
      // Daily allows one call object per window, so a stale one (a quick reopen, a hot reload) must go first.
      await Daily.getCallInstance()?.destroy();
      if (cancelled) return;
      const frame = Daily.createFrame(host, {
        iframeStyle: { width: "100%", height: "100%", border: "0" },
        showLeaveButton: true,
        showFullscreenButton: true,
        // The booking already has the visitor's name, so the room can skip its "Enter your name" step.
        userName: session.name,
        theme: { colors: { accent: "#7137ea", accentText: "#ffffff" } },
      });
      call = frame;
      frame.on("app-message", (event) => {
        setLines((current) => applyAppMessage(current, event));
        const data = event && typeof event === "object" && "data" in event ? event.data : undefined;
        const message = parseRoomMessage(data);
        if (message.kind !== "tool_call") return;
        setChapter((open) => {
          const next = applyDeckCue(message.name, message.arguments, open, activePlanRef.current);
          return next === undefined ? open : next;
        });
      });
      frame.on("left-meeting", () => {
        if (!cancelled) setSession(null);
      });
      frame.on("error", fail);
      onAsk(ask);
      onShowChapterRef.current(showChapter);
      await frame.join({ url: session.url });
    })().catch(fail);

    return () => {
      cancelled = true;
      onAsk(null);
      onShowChapterRef.current(null);
      const closing = call;
      call = null;
      if (closing) void closing.destroy().catch(() => undefined);
    };
  }, [session, onAsk, showChapter]);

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
              style={{ padding: "4px 10px", fontSize: 12, fontWeight: 600, color: "#7137ea", background: "#ffffff", border: "1px solid #7137ea", borderRadius: 6, cursor: "pointer" }}
            >
              Close the room
            </button>
          </div>
          <div ref={hostRef} style={{ height: 540, minHeight: 340, maxHeight: "78vh", borderRadius: 10, overflow: "hidden", background: "#0f0a1f" }} />
          <ChapterStage chapter={chapter} onPick={showChapter} onHide={() => setChapter(null)} />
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

  if (access.state === "on_meet") {
    return (
      <>
        <Notice title={`${AGENT} is in your Google Meet`}>Join her there. For live captions, turn on captions (CC) in Meet. Her notes appear below as you talk.</Notice>
        {transcript}
      </>
    );
  }
  if (access.state === "early") {
    return (
      <>
        <Notice title="Prefer your browser?">
          You can meet {AGENT} in a video room on this page instead of Google Meet. The room opens at {when(access.opensAt)}.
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
          Join a video room instead of Google Meet. Her words appear live under the video, a build plan chapter can sit on this page while you talk, and her notes fill
          in below.
        </p>
        <button
          type="button"
          onClick={open}
          disabled={busy}
          style={{ padding: "10px 18px", fontSize: 14, fontWeight: 600, color: "#ffffff", background: busy ? "#a58bea" : "#7137ea", border: 0, borderRadius: 8, cursor: busy ? "wait" : "pointer" }}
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
          microphone. If you join here, {AGENT} will not also join your Google Meet.
        </p>
      </section>
      {transcript}
    </>
  );
}
