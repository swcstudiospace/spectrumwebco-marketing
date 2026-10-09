"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useAction, useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";
import { roomAccess, type JoinFailure, type JoinResult, type RoomInfo } from "@/convex/lib/room";
import { AGENT } from "@/convex/lib/site";

const roomInfoRef = makeFunctionReference<"query", { token: string }, RoomInfo | null>("room:roomInfo");
const joinRoomRef = makeFunctionReference<"action", { token: string }, JoinResult>("room:joinRoom");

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

function RoomFrame({ url, onClose }: { url: string; onClose: () => void }) {
  return (
    <section style={{ ...box, padding: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, margin: "0 0 10px", flexWrap: "wrap" }}>
        <p style={{ ...eyebrow, margin: 0 }}>{AGENT} · AI Solutions Architect · live captions on</p>
        <button
          type="button"
          onClick={onClose}
          style={{ padding: "4px 10px", fontSize: 12, fontWeight: 600, color: "#7137ea", background: "#ffffff", border: "1px solid #7137ea", borderRadius: 6, cursor: "pointer" }}
        >
          Close the room
        </button>
      </div>
      <iframe
        title={`${AGENT}, AI Solutions Architect`}
        src={url}
        allow="camera; microphone; fullscreen; display-capture; autoplay"
        style={{ width: "100%", height: 520, border: 0, borderRadius: 10, background: "#0f0a1f" }}
      />
      <p style={fine}>
        Ask {AGENT} for a build plan example and she loads it into the examples below this room. Use Leave inside the room to end your call. Closing the room
        here keeps your notes open, and you can rejoin while the call is still running.
      </p>
    </section>
  );
}

export function MingRoom({ token }: { token: string }) {
  const info = useQuery(roomInfoRef, { token });
  const join = useAction(joinRoomRef);
  const now = useNow(20_000);
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (url) return <RoomFrame url={url} onClose={() => setUrl(null)} />;
  if (!info || !info.ready) return null;
  const access = roomAccess(info, now);
  if (access.state === "over") return null;

  if (access.state === "on_meet") {
    return (
      <Notice title={`${AGENT} is in your Google Meet`}>
        Join her there. For live captions, turn on captions (CC) in Meet. Her notes appear below as you talk.
      </Notice>
    );
  }
  if (access.state === "early") {
    return (
      <Notice title="Prefer your browser?">
        You can meet {AGENT} in a video room on this page instead of Google Meet. The room opens at {when(access.opensAt)}.
      </Notice>
    );
  }

  async function open() {
    setBusy(true);
    setProblem(null);
    try {
      const result = await join({ token });
      if (result.ok) setUrl(result.url);
      else setProblem(result.reason === "early" ? `The room opens at ${when(result.opensAt)}.` : WHY[result.reason]);
    } catch {
      setProblem(WHY.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={box}>
      <p style={eyebrow}>Prefer your browser?</p>
      <h2 style={{ margin: "0 0 6px", fontSize: 20, lineHeight: 1.25, color: "#1a0f33" }}>Meet {AGENT} on this page</h2>
      <p style={{ margin: "0 0 14px", fontSize: 14, lineHeight: 1.5, color: "#372c50" }}>
        Join a video room instead of Google Meet. Live captions are on and her notes fill in below as you talk. Ask for a build plan example and she loads
        it onto this page, and may also put a slide on her screen share.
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
  );
}
