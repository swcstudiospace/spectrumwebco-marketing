"use client";

import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { useAction, useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";
import type { DailyCall, DailyEventObjectAppMessage, DailyEventObjectCameraError, DailyEventObjectNonFatalError, DailyParticipant } from "@daily-co/daily-js";
import { roomAccess, type JoinFailure, type JoinResult, type RoomInfo } from "@/convex/lib/room";
import { AGENT } from "@/convex/lib/site";
import { CallAgenda } from "@/components/draft/CallAgenda";
import { agendaForRender, buildCallAgenda } from "@/lib/call-agenda";
import { checklistProgress, type DiscoveryInput } from "@/lib/discovery-checklist";
import { BrandFrame, GenDeck, ResourceBoard } from "@/components/draft/CallVisuals";
import { brand } from "@/emails/theme";
import { GLASS_BORDER, GLASS_CONTROL_BORDER, GLASS_CSS, GLASS_STAGE_BG, GLASS_TEXT, GLASS_TEXT_SECONDARY, glassControl, glassTopCorner, glassScroll, glassSurface } from "@/components/draft/glass";
import { CallWhiteboard } from "@/components/draft/CallWhiteboard";
import { useFloatingBoard } from "@/components/draft/BuildPlanBoard";
import { boardChecklistLine, boardDraftBeats, boardNoticeKey } from "@/lib/build-plan-board";
import { BrandPanel, PanelShell, PlanPanel } from "@/components/draft/OrbitPanels";
import { acceptGenuiScene, buildCallScene, callSceneCardSignature, type CallScene } from "@/lib/call-scene";
import { buildPlanScene, type BuildPlanScene } from "@/lib/ming-build-plan-scene";
import { lookupPlan } from "@/lib/ming-plans";
import { CAMERA_CHAPTERS, chapterFrameTitle, chapterTitle, cueStage, deckCue, EMPTY_STAGE, hideStage, openChapter, pickChapter, reportChapterPick, shareEnded, shareStarted, sharedSlideLabel, shownChapter, slideView, type CameraDeck, type SlideScreen, type StageDeck } from "@/lib/camera-deck";
import { applyAppMessage, parseRoomMessage, speechParts, type TranscriptLine } from "@/lib/room-events";
import { initialRoomState, RoomSession, type RoomState } from "@/lib/room-session";
import { canJoinInBrowser, JOIN_COPY } from "@/lib/room-support";
import { roomBreakout, stageDensity, stageHeight, stageLayout } from "@/lib/stage-float";
import { nextRoomFocus, roomFocusTarget } from "@/lib/room-focus";
import type { BrowserRoom, RoomDependencies } from "@/lib/room-session";

// Sends one typed request to Ming over the call's data channel, as if the visitor had said it. False when there is no call
// or the visitor just asked something (so a double click cannot stack two requests).
export type AskMing = (text: string) => boolean;

// Puts one allowlisted chapter in the chapter frame. Registered only while a browser room is open.
export type ShowChapter = (slug: string) => void;

// Focus can name any catalogue plan, independently of the scene's plan.
// Pattern and node selections remain bound to the locally built scene model.
export function validSceneFocus(focus: CallScene["focus"], model: BuildPlanScene | null): boolean {
  return focus === undefined || (
    focus !== null && typeof focus === "object" && !Array.isArray(focus) &&
    Object.keys(focus).every((key) => ["plan", "pattern", "alternative", "nodes", "checklist", "chapter"].includes(key)) &&
    (focus.plan === undefined || (typeof focus.plan === "string" && lookupPlan(focus.plan) !== null)) &&
    (focus.pattern === undefined || !!model?.patterns.includes(focus.pattern)) &&
    (focus.alternative === undefined || focus.alternative === null || focus.alternative === "a" || focus.alternative === "b") &&
    (focus.nodes === undefined || (Array.isArray(focus.nodes) && focus.nodes.every((id) => model?.nodes.some((node) => node.id === id)))) &&
    (focus.checklist === undefined || (Number.isInteger(focus.checklist) && focus.checklist >= -1 && focus.checklist <= 7)) &&
    (focus.chapter === undefined || CAMERA_CHAPTERS.some((item) => item.slug === focus.chapter))
  );
}

// Freshness gate for a genui fetch failure: the error notice surfaces only
// for the current in-flight request of a still-joined call, never for a
// stale (superseded or abandoned) rejection (WR-01).
export function isCurrentGenuiRequest(input: { aborted: boolean; joined: boolean; mine: number; current: number }): boolean {
  return !input.aborted && input.joined && input.mine === input.current;
}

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
  // The plan Ming saved on the card. Distinct from activePlanId, which also
  // follows a chapter the visitor is only browsing.
  callPlanId?: string | null;
  shapeChoice?: string;
  card?: DiscoveryInput & { confirmed?: string };
  // Reads the emailed-link key captured on first render, or undefined when
  // the visitor arrived without one. A getter, never a value, so the room
  // effect below keeps depending on token and lifecycle only.
  emailKey?: () => string | undefined;
};

const roomInfoRef = makeFunctionReference<"query", { token: string }, RoomInfo | null>("room:roomInfo");
const joinRoomRef = makeFunctionReference<"action", { token: string; emailKey?: string }, JoinResult>("room:joinRoom");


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
// Pre-join Cancel joining: a page chip, not glass — it renders on the white
// page before the room exists, never over video. Narrow keeps the 44px
// target at the call site.
const pageChip: CSSProperties = { margin: 0, borderRadius: 6, background: "#ffffff", border: "1px solid #e2d9f7", color: "#372c50", fontWeight: 600, lineHeight: "20px", cursor: "pointer" };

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

// Wide viewports where the joined stage breaks out of the page cap (1100px,
// formerly BREAKOUT_MIN_VIEWPORT in lib/stage-float, removed in wave 1). Same
// hydration-safe pattern: server snapshot false, client value after mount.
const WIDE_QUERY = "(min-width: 1100px)";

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

// Measured stage size in px. Layout effects run before paint, so the first
// paint already uses the measured size; the server render measures 0x0 (the
// room renders the tabs fallback with CSS insets, exactly as narrow layouts
// do before measurement).
// The alias is module-constant per environment (never conditional per render),
// so server output stays warning-free while the client measures before paint.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStageSize(dep: unknown) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // Re-runs when the session mounts the stage div: the first mount happens
  // while unjoined (no stage div yet), so an empty dep list would measure
  // nothing forever and the layout would never leave the fallback.
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) {
      setSize({ width: 0, height: 0 });
      return;
    }
    // Equality guard: a fresh object every firing would force an extra render
    // even when the measured size did not change.
    const measure = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => measure());
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [dep]);
  return [ref, size.width, size.height] as const;
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={box}>
      <p style={eyebrow}>{title}</p>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#372c50" }}>{children}</p>
    </section>
  );
}

// One render choke point for Ming's speech guard (FIX-04): every surface
// that prints her words renders the line through speechParts here, as React
// text nodes and emphasis, never HTML. Parts keep spoken order with a single
// space between them; the streaming ellipsis and the interrupted suffix stay
// siblings at each call site, and the row, caption, speaker label, key and
// data-line-id are untouched.
function SpeechText({ line, heldColor }: { line: TranscriptLine; heldColor: string }) {
  const parts = speechParts(line);
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={`${index}:${part.held ? "held" : "kept"}`}>
          {index > 0 ? " " : null}
          {part.held ? <em style={{ color: heldColor }}>{part.text}</em> : part.text}
        </Fragment>
      ))}
    </>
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
              <SpeechText line={line} heldColor="#7c7094" />
              {line.final ? "" : " …"}
              {line.interrupted ? <em style={{ color: "#7c7094" }}> (interrupted)</em> : null}
            </span>
          </div>
        ))}
      </div>
      <p style={fine}>
        This transcript appears only in your browser. The call is also transcribed so Ove can follow up with you personally, and video isn&apos;t recorded.
        Leave, Mute and Camera sit in the call bar at the bottom of the video.
      </p>
    </section>
  );
}


// Shared header for the MingRoom-owned stage panels (Chapters, Live
// transcript, Room notes): a glass panel heading with an optional Show/Hide
// toggle. In a sheet the panel renders expanded with its heading but without
// the toggle (bare). Typography per the UI-SPEC: Label 11/600 headings,
// Control 13/600 toggles.
function RoomPanel({
  id,
  label,
  narrow,
  bare,
  open,
  onToggle,
  toggleRef,
  children,
}: {
  id: string;
  label: string;
  narrow: boolean;
  bare: boolean;
  open: boolean;
  onToggle: () => void;
  // Focus target for the tabs-to-columns rescue: the panel toggle is always
  // mounted when the panel is not bare, unlike the collapsible body.
  toggleRef?: { current: HTMLButtonElement | null };
  children: ReactNode;
}) {
  return (
    <section aria-label={label} data-glass-surface="" style={{ ...glassSurface, padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: "16px", color: GLASS_TEXT_SECONDARY }}>{label}</p>
        {bare ? null : (
          <button
            ref={toggleRef}
            type="button"
            data-glass-control
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={id}
            style={{ ...glassControl(narrow), cursor: "pointer" }}
          >
            {open ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {/* The body stays mounted in both states so aria-controls always points
      at a node in the DOM; hidden keeps it out of sight and tab order. */}
      <div id={id} hidden={!open || undefined} style={{ marginTop: 8 }}>
        {children}
      </div>
    </section>
  );
}

// Chapters panel: chapter chips with the sharing line, plus Hide chapter
// while a chapter is open. The presenting frame itself lives in the stage.
function ChaptersPanel({
  chapter,
  sharing,
  narrow,
  bare,
  open,
  onToggle,
  toggleRef,
  onPick,
  onHide,
  chipRefs,
}: {
  chapter: CameraDeck | null;
  sharing: boolean;
  narrow: boolean;
  bare: boolean;
  open: boolean;
  onToggle: () => void;
  toggleRef?: { current: HTMLButtonElement | null };
  onPick: (slug: string) => void;
  onHide: () => void;
  chipRefs: { current: Map<string, HTMLButtonElement | null> };
}) {
  return (
    <RoomPanel id="room-panel-chapters-body" label="Chapters" narrow={narrow} bare={bare} open={open} onToggle={onToggle} toggleRef={toggleRef}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {CAMERA_CHAPTERS.map((item) => {
          const selected = chapter?.slug === item.slug;
          return (
            <button
              key={item.slug}
              ref={(el) => {
                chipRefs.current.set(item.slug, el);
              }}
              type="button"
              data-glass-control
              aria-pressed={selected}
              onClick={() => onPick(item.slug)}
              style={{ ...glassControl(narrow), cursor: "pointer", overflowWrap: "anywhere", whiteSpace: "normal", textAlign: "left" }}
            >
              {item.title}
            </button>
          );
        })}
      </div>
      {sharing ? (
        <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" }}>
          {AGENT} is sharing a slide. Your chapter comes back when she stops.
        </p>
      ) : null}
      {!chapter && !sharing ? (
        <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" }}>
          Pick a chapter to show it in the video while you talk.
        </p>
      ) : null}
      {chapter ? (
        <button
          type="button"
          data-glass-control
          onClick={onHide}
          style={{ ...glassControl(narrow), cursor: "pointer", marginTop: 8 }}
        >
          Hide chapter
        </button>
      ) : null}
    </RoomPanel>
  );
}

// Room notes panel: the fine-print guidance, reworded for the in-video
// positions. Starts open like every column panel; expanded without a toggle
// in the About sheet.
function NotesPanel({ narrow, bare, open, onToggle }: { narrow: boolean; bare: boolean; open: boolean; onToggle: () => void }) {
  return (
    <RoomPanel id="room-panel-notes-body" label="Room notes" narrow={narrow} bare={bare} open={open} onToggle={onToggle}>
      <p style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" }}>
        Pick a chapter in Chapters to put that build plan in the video, and Hide chapter brings {AGENT} back. The buttons on an example in the notes below
        do the same, and {AGENT} can share a slide inside the call.
      </p>
      <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" }}>
        Leave and Close room both disconnect this browser; neither cancels {AGENT}&apos;s remote conversation. This page stays open, and you can rejoin
        while access still allows it.
      </p>
    </RoomPanel>
  );
}

// Full transcript as a glass stage panel: the shared PanelShell header with a
// keepMounted Show/Hide toggle, the same role=log and aria-label as the page
// section, with nested glass blocks per line. keepMounted keeps the live
// region announcing while the panel is collapsed. One scroll element serves
// both modes at the same tree position, so a columns<->tabs switch never
// moves the lines into a new scroller: columns bound it at 240 with the
// privacy note after it; the sheet fills the panel with a single scroll area
// led by the privacy note and the log after it, so the note reads first on
// open and scrolls away as speech pins to the bottom. The log keeps its
// child index across switches (`{fill ? note : null}{log}`), so React keeps
// the element and its line nodes. Follow intent comes only from the
// scroller's own scroll position *before* new lines land (a single utterance
// block is ~100px, so a post-growth check would always read as "scrolled
// up"); a visitor who scrolls up stays put until they return within 24px of
// the bottom, and an anchor line holds their place across resizes and tab
// opens. Transcript text renders as text nodes only, never HTML.

// Restores the transcript reading position: pinned to the bottom while the
// visitor follows speech, otherwise held on the anchor line across resizes,
// tab opens and layout switches. A missing anchor line means its speech has
// nothing to hold onto, so the position stays where it is.
function restoreTranscriptScroll(
  el: HTMLDivElement | null,
  stick: { current: boolean },
  anchor: { current: { id: string; offset: number } | null },
) {
  if (!el) return;
  if (stick.current) {
    el.scrollTop = el.scrollHeight;
    return;
  }
  const saved = anchor.current;
  if (!saved) return;
  const scrollerTop = el.getBoundingClientRect().top;
  const nodes = el.querySelectorAll("[data-line-id]");
  for (const node of nodes) {
    if (!(node instanceof HTMLElement) || node.dataset.lineId !== saved.id) continue;
    el.scrollTop += node.getBoundingClientRect().top - scrollerTop - saved.offset;
    return;
  }
}

function TranscriptPanel({ lines, maxHeight, fill, bare, open, onToggle }: { lines: TranscriptLine[]; maxHeight: number; fill: boolean; bare: boolean; open: boolean; onToggle: () => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const anchorRef = useRef<{ id: string; offset: number } | null>(null);
  // A layout effect (before paint) restores the reading position with no
  // frame flashing the old one; the programmatic scroll's own scroll event
  // keeps the sticky flag true.
  useIsoLayoutEffect(() => {
    restoreTranscriptScroll(scroller.current, stickRef, anchorRef);
  }, [lines, fill]);
  // Sheet resizes (and the columns<->tabs switch landing on a new size) move
  // content under a stationary scrollTop; restore against the anchor line so
  // the visitor keeps their place.
  useIsoLayoutEffect(() => {
    const el = scroller.current;
    if (typeof ResizeObserver === "undefined" || !el) return;
    const observer = new ResizeObserver(() => restoreTranscriptScroll(el, stickRef, anchorRef));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const emptyState = lines.length === 0 ? (
    <p style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" }}>
      Words appear here as you and {AGENT} talk.
    </p>
  ) : null;
  const lineBlocks = lines.map((line) => (
    <div
      key={line.id}
      data-line-id={line.id}
      style={{ border: GLASS_BORDER, borderRadius: 8, padding: 8 }}
    >
      <strong style={{ display: "block", marginBottom: 4, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: "16px", color: GLASS_TEXT_SECONDARY }}>
        {line.who === "ming" ? AGENT : "You"}
      </strong>
      <span style={{ fontSize: 13, lineHeight: "20px", overflowWrap: "anywhere", color: line.final ? GLASS_TEXT : GLASS_TEXT_SECONDARY }}>
        <SpeechText line={line} heldColor={GLASS_TEXT_SECONDARY} />
        {line.final ? "" : " …"}
        {line.interrupted ? <em style={{ color: GLASS_TEXT_SECONDARY }}> (interrupted)</em> : null}
      </span>
    </div>
  ));
  const noteCopy = (
    <>
      This transcript appears only in your browser. The call is also transcribed so Ove can follow up with you personally, and video isn&apos;t recorded.
      Leave, Mute and Camera sit in the call bar at the bottom of the video.
    </>
  );

  return (
    <PanelShell id="room-panel-transcript-body" label="Live transcript" bare={bare} open={open} onToggle={onToggle} keepMounted fill={fill}>
      <div
        ref={scroller}
        data-transcript-scroll=""
        onScroll={(e) => {
          const el = e.currentTarget;
          // A closed or collapsing sheet cannot scroll: never let its clamps
          // rewrite the visitor's intent.
          if (!(el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 1)) return;
          stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
          const scrollerTop = el.getBoundingClientRect().top;
          const nodes = el.querySelectorAll("[data-line-id]");
          for (const node of nodes) {
            if (!(node instanceof HTMLElement)) continue;
            const rect = node.getBoundingClientRect();
            if (rect.bottom > scrollerTop + 1) {
              anchorRef.current = { id: node.dataset.lineId ?? "", offset: rect.top - scrollerTop };
              return;
            }
          }
        }}
        style={fill
          ? { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }
          : { marginTop: 8, overflowY: "auto", overscrollBehavior: "contain", maxHeight }}
      >
        {fill ? (
          <p style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: GLASS_TEXT_SECONDARY, overflowWrap: "anywhere" }}>
            {noteCopy}
          </p>
        ) : null}
        <div
          role="log"
          aria-label={`Live transcript of your call with ${AGENT}`}
          style={{ display: "flex", flexDirection: "column", gap: 8 }}
        >
          {emptyState}
          {lineBlocks}
        </div>
      </div>
      {fill ? null : (
        <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT_SECONDARY, overflowWrap: "anywhere" }}>
          {noteCopy}
        </p>
      )}
    </PanelShell>
  );
}

// Points one media element at one Daily track, leaving it alone while nothing
// changed so playback never restarts under a steady call. The slide and the
// face ride video-only streams; Ming's voice rides its own audio element, so
// the layout can switch between face and slide without ever dropping her.
function attachTrack(element: HTMLMediaElement | null, track: MediaStreamTrack | null) {
  if (!element) return;
  const current = element.srcObject instanceof MediaStream ? (element.srcObject.getTracks()[0] ?? null) : null;
  if (current !== track) element.srcObject = track ? new MediaStream([track]) : null;
  if (track) {
    // An interrupted start (the source changed under it) is expected. Anything else is a blocked or broken element.
    void element.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.warn("ming media play failed", { hop: "media-play", reason: error instanceof Error ? error.name : "unknown" });
    });
  }
}

function mingVideoPlayable(pal: DailyParticipant | undefined): boolean {
  const slot = pal?.tracks?.video;
  const state = slot && typeof slot === "object" ? slot.state : null;
  return state === "playable" && palTrack(pal, "video") !== null;
}

function palTrack(pal: DailyParticipant | undefined, kind: "video" | "audio" | "screenVideo"): MediaStreamTrack | null {
  const slot = pal?.tracks?.[kind];
  const track = slot && typeof slot === "object" ? (slot.persistentTrack ?? slot.track ?? null) : null;
  return track instanceof MediaStreamTrack ? track : null;
}

// Tab row configuration: all seven tabs always present so the row never
// reflows. Disclosure buttons, not ARIA tabs (the row can have no panel
// open). Board opens two panels, About opens two panels.
type TabId = "agenda" | "deck" | "plan" | "board" | "chapters" | "transcript" | "about";

const TABS: { id: TabId; label: string; controls: string }[] = [
  { id: "agenda", label: "Agenda", controls: "room-panel-agenda" },
  { id: "deck", label: "Deck", controls: "room-panel-deck" },
  { id: "plan", label: "Plan", controls: "room-panel-plan" },
  { id: "board", label: "Board", controls: "room-panel-board room-panel-whiteboard" },
  { id: "chapters", label: "Chapters", controls: "room-panel-chapters" },
  { id: "transcript", label: "Transcript", controls: "room-panel-transcript" },
  { id: "about", label: "About", controls: "room-panel-notes room-panel-about" },
];

// Tabs whose panels live in the left column container.
const LEFT_TABS: TabId[] = ["agenda", "chapters", "transcript", "about"];

// Maps a room-panel wrapper id to the tab that opens it as a sheet (shared
// by the focus tracker on the stage and the tab-follow effect).
const panelTabFor: Record<string, TabId> = {
  "room-panel-agenda": "agenda",
  "room-panel-chapters": "chapters",
  "room-panel-transcript": "transcript",
  "room-panel-notes": "about",
  "room-panel-about": "about",
  "room-panel-deck": "deck",
  "room-panel-plan": "plan",
  "room-panel-board": "board",
  "room-panel-whiteboard": "board",
};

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
  callPlanId = null,
  shapeChoice,
  card,
  emailKey,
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
  const [boardSessionKey, setBoardSessionKey] = useState(0);
  const [genuiNotice, setGenuiNotice] = useState<"idle" | "updating" | "error">("idle");
  // Measured stage size: every overlay zone is placed by stageLayout from
  // this rect (lib/stage-float). Before measurement the room renders the
  // tabs fallback with CSS insets and no columns, which cannot cross the
  // face band.
  const [stageRef, stageW, stageH] = useStageSize(session);
  // Wide breakout: while joined on wide viewports the stage leaves the
  // 1040 page cap so it reaches overlay width. Transform-free
  // negative-margin centering; join/early/over states never break out.
  const wide = useWide();
  const breakout = roomBreakout({ joined, narrow, wide });
  // (Presenting/layout derivation lives below with sharing and chapter.)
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
  const [deck, setDeck] = useState<StageDeck>(EMPTY_STAGE);
  // The shown chapter is the cue slot over the pick slot; every stage reader
  // below keeps reading this derived value.
  const chapter = shownChapter(deck);
  const [view, setView] = useState<{ session: BrowserRoom | null; palId: string | null; screen: SlideScreen; mingVideo: boolean }>({
    session: null,
    palId: null,
    screen: "off",
    mingVideo: false,
  });
  const palId = view.session === session ? view.palId : null;
  const mingVideo = view.session === session && view.mingVideo;
  const screen = view.session === session ? view.screen : "off";
  const [trackGen, setTrackGen] = useState(0);
  const ask = phase === "joined" ? snapshot.ask : null;
  const [remote, setRemote] = useState<{ session: BrowserRoom; stamp: string; scene: CallScene } | null>(null);
  const sharing = screen !== "off";
  const modeRef = useRef<"columns" | "tabs">("tabs");
  // Presenting: a shared slide wins over a picked chapter; either collapses
  // the columns to the tab row with Ming in picture-in-picture.
  const presenting = sharing || chapter !== null;
  const alertOpen = problem !== null || audio.error !== null || video.error !== null;
  const layout = stageW > 0 && stageH > 0 ? stageLayout({ W: stageW, H: stageH, narrow, presenting, alertOpen }) : null;
  const mode = layout?.mode ?? "tabs";
  const present = layout?.present ?? null;
  // Track the committed layout mode for the Hide-chapter focus effect below.
  // Written in a layout effect (before paint), so the passive effect reader
  // never sees a stale mode.
  useIsoLayoutEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  // Same-committed-value mirror of `sharing` for `showChapter` below, whose
  // [] deps freeze every render value: a pick made while Ming shares must
  // see the sharing state, not the mount-time one. The same effect applies
  // the share transitions in a layout effect (same commit, before paint), so
  // a share ending never paints the cleared cue's iframe for a frame.
  const sharingRef = useRef(false);
  useIsoLayoutEffect(() => {
    const was = sharingRef.current;
    sharingRef.current = sharing;
    if (was === sharing) return;
    if (was && !sharing) {
      // The share ended: the cue clears and a pick made before or during
      // the share comes back.
      setDeck((previous) => shareEnded(previous));
      return;
    }
    // The track started: the frame opens on the cued chapter, or on the pick.
    setDeck((previous) => shareStarted(previous));
    // The share started and unmounted the chapter frame. When the visitor's
    // focus sat on a frame control, it fell to the body: move it to the
    // Chapters tab, one stop from that sheet's Hide chapter. Presenting is
    // always tabs mode, so the tab exists. A cue never moves focus; only a
    // share unmounting the focused frame does.
    const lost = shareFrameFocus.current;
    shareFrameFocus.current = null;
    if (lost && !lost.isConnected) {
      const active = typeof document === "undefined" ? null : document.activeElement;
      if (active === null || active === document.body) tabRefs.current.chapters?.focus({ preventScroll: true });
    }
  }, [sharing]);
  // Committed-value mirror of `deck` for `showChapter` below, whose [] deps
  // freeze every render value (same pattern as `sharingRef`): a redundant
  // pick must see the current slots, not the mount-time ones.
  const deckRef = useRef<StageDeck>(EMPTY_STAGE);
  useIsoLayoutEffect(() => {
    deckRef.current = deck;
  }, [deck]);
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
  // Tabs-mode sheet: one open tab at a time; activating the open tab closes
  // it. Column panels keep their own open state in columns mode.
  const [openTab, setOpenTab] = useState<TabId | null>(null);
  const openPlanTab = useCallback(() => setOpenTab("plan"), []);
  // Every column panel starts open; the transcript keeps its own toggle.
  const [notesOpen, setNotesOpen] = useState(true);
  const [chaptersOpen, setChaptersOpen] = useState(true);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  // (modeRef lives above with the layout derivation it tracks.)
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  // Last panel control holding stage focus, with its element: the tab-follow
  // effect's fallback when a mode switch unmounts it (a `bare` panel toggle)
  // and focus has already fallen to the body. The element tells a removed
  // control apart from one the visitor simply walked away from.
  const lastPanelFocus = useRef<{ tab: TabId; el: HTMLElement } | null>(null);
  const chipRefs = useRef(new Map<string, HTMLButtonElement | null>());
  // Focus target for the tabs-to-columns rescue below: the Chapters column
  // toggle, always mounted in columns mode (bare is false there).
  const chaptersToggleRef = useRef<HTMLButtonElement | null>(null);
  // Last element focused inside the tab row, for the same rescue: a tab the
  // columns switch unmounts strands focus on the body. Cleared whenever
  // focus lands anywhere else.
  const tabRowFocus = useRef<HTMLElement | null>(null);
  const frameHideRef = useRef<HTMLButtonElement | null>(null);
  // Measured title slot in the presenting frame header (header row minus
  // the Hide chapter button and gap). Drives the under-64px visually-hidden
  // rule so a stub never paints; arithmetic alone cannot know the button width.
  const frameHeaderRef = useRef<HTMLDivElement | null>(null);
  const [frameTitleW, setFrameTitleW] = useState<number | null>(null);
  const regularFrameShown = present === "regular" && chapter !== null && !sharing;
  const frameW = layout?.frame?.w ?? 0;
  useIsoLayoutEffect(() => {
    if (!regularFrameShown) return;
    const row = frameHeaderRef.current;
    const btn = frameHideRef.current;
    if (!row || !btn) return;
    setFrameTitleW((prev) => {
      const next = row.clientWidth - btn.offsetWidth - 8;
      return prev === next ? prev : next;
    });
  }, [regularFrameShown, stageW, stageH, narrow, frameW]);
  // Manual chapter picks move focus to the frame's Hide chapter once the
  // frame shows; Hide chapter returns focus to the chip (columns) or the
  // Chapters tab (tabs). Cue chapters never move focus.
  const frameFocusPending = useRef(false);
  // Last focused frame control (the regular frame subtree or the compact
  // floating Hide chapter) for the share-start focus rescue. Cleared whenever
  // focus lands anywhere else.
  const shareFrameFocus = useRef<HTMLElement | null>(null);
  const hideFocusPending = useRef<string | null>(null);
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
  const emailKeyRef = useRef(emailKey);
  const manualRef = useRef(false);
  // Set only by the visitor-facing `showChapter` below. Automatic tool cues
  // (deckCue) move only the cue slot without setting it, so they never steal
  // the notes pick and a cleared stage never reports.

  useEffect(() => {
    onAskRef.current = onAsk;
    joinRef.current = join;
    activePlanRef.current = activePlanId;
    onShowChapterRef.current = onShowChapter;
    onChapterRef.current = onChapter;
    emailKeyRef.current = emailKey;
  }, [activePlanId, onAsk, onShowChapter, onChapter, join, emailKey]);

  const showChapter = useCallback<ShowChapter>((slug) => {
    const next = openChapter(slug);
    if (next) {
      manualRef.current = true;
      // Picking a chapter opens the frame and, when Ming is not sharing,
      // closes the open sheet. While sharing the sheet stays open so the
      // focused chip (or Plan chapter button) and the sharing note stay
      // visible; the chapter frame appears when she stops.
      frameFocusPending.current = true;
      if (!sharingRef.current) setOpenTab(null);
      // A redundant pick keeps the deck object, so the focus effect below
      // never re-runs: move focus to Hide chapter here under its same
      // fromPick rule, then clear the pending flag. While sharing the flag
      // stays set until the frame actually exists.
      if (pickChapter(deckRef.current, slug) === deckRef.current && !sharingRef.current) {
        frameFocusPending.current = false;
        const active = typeof document === "undefined" ? null : document.activeElement;
        const fromPick = active === null || active === document.body || active?.closest?.("#room-panel-chapters, #room-panel-plan") != null;
        if (fromPick) frameHideRef.current?.focus({ preventScroll: true });
      }
      setDeck((previous) => pickChapter(previous, slug));
    }
  }, []);

  useEffect(() => {
    const manual = manualRef.current;
    manualRef.current = false;
    // Only a visitor pick reports: a cue, or a cue clearing back to a
    // still-set pick, changes the shown chapter without a manual pick and
    // must not move the notes.
    if (!manual || deck.cue !== null) return;
    const slug = reportChapterPick("manual", chapter?.slug ?? null);
    if (slug) onChapterRef.current(slug);
  }, [chapter, deck]);

  // Hide chapter restores Ming and returns focus to that chapter's chip in
  // the Chapters panel (columns mode) or to the Chapters tab (tabs mode).
  const hideChapter = useCallback(() => {
    // Read the shown chapter off the deck state: `chapter` is a derived
    // call result, which the compiler cannot preserve as a memo dependency.
    hideFocusPending.current = shownChapter(deck)?.slug ?? null;
    // A hidden pick leaves no pending frame move behind.
    frameFocusPending.current = false;
    setDeck((previous) => hideStage(previous));
  }, [deck]);

  // A manually picked chapter moves focus to the frame's Hide chapter once
  // the frame shows and closes the sheet behind it — unless the visitor has
  // already moved on, in which case focus and sheet stay put. A layout effect
  // (same commit, before paint) applies the focus-then-close ordering
  // atomically. Cue chapters never move focus.
  useIsoLayoutEffect(() => {
    // Consume the pending move only when the frame can take focus: picking
    // a chapter while Ming shares a slide leaves the flag set until sharing
    // ends and the frame actually exists. A cue never moves focus, so the
    // flag is consumed only while the shown chapter is the pick.
    if (!frameFocusPending.current) return;
    if (deck.cue !== null) return;
    if (chapter && !sharing) {
      frameFocusPending.current = false;
      const active = typeof document === "undefined" ? null : document.activeElement;
      const fromPick = active === null || active === document.body || active?.closest?.("#room-panel-chapters, #room-panel-plan") != null;
      if (fromPick) {
        // Focus first, then close: closing while focus sits in a room panel
        // would let the tab-follow effect reopen the tab holding focus and
        // leave the sheet covering the new frame.
        frameHideRef.current?.focus({ preventScroll: true });
        setOpenTab(null);
      }
    }
  }, [chapter, sharing, deck]);

  useEffect(() => {
    if (hideFocusPending.current === null || chapter !== null) return;
    const slug = hideFocusPending.current;
    hideFocusPending.current = null;
    if (modeRef.current === "columns") chipRefs.current.get(slug)?.focus({ preventScroll: true });
    else tabRefs.current.chapters?.focus({ preventScroll: true });
  }, [chapter]);
  // Mode switches move focus only to rescue it, in a layout effect (same
  // commit, before paint). Tabs to columns (a share ending, or a resize)
  // unmounts the tab row with focus parked on a tab: that stranded focus
  // moves to the Chapters column toggle. Columns to tabs opens the tab
  // whose panel holds the focused element instead, without moving focus.
  // Focus anywhere real (for example the call bar) stays put, and a visitor
  // who never focused a tab keeps their place.
  const prevModeRef = useRef<"columns" | "tabs" | null>(null);
  useIsoLayoutEffect(() => {
    const was = prevModeRef.current;
    prevModeRef.current = mode;
    if (typeof document === "undefined") return;
    if (was === "tabs" && mode === "columns") {
      const stranded = tabRowFocus.current;
      tabRowFocus.current = null;
      const active = document.activeElement;
      if (stranded && !stranded.isConnected && (active === null || active === document.body)) {
        chaptersToggleRef.current?.focus({ preventScroll: true });
      }
      return;
    }
    if (mode !== "tabs") return;
    const active = document.activeElement;
    if (active instanceof HTMLElement) {
      const panel = active.closest("[id^='room-panel-']");
      if (panel) {
        const tab = panelTabFor[panel.id];
        if (tab && openTab !== tab) setOpenTab(tab);
        return;
      }
      if (active !== document.body) return;
    } else if (active !== null) {
      return;
    }
    // Focus fell out: reopen the last focused panel's tab only when its
    // control was removed by the switch (no longer connected). A visitor who
    // already left the controls keeps their place and no sheet opens. The
    // tab row renders in the same commit, so the button ref is already set.
    const last = lastPanelFocus.current;
    if (last && last.el.isConnected === false) {
      lastPanelFocus.current = null;
      if (openTab !== last.tab) setOpenTab(last.tab);
      tabRefs.current[last.tab]?.focus({ preventScroll: true });
    }
  }, [mode, openTab]);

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
        const key = emailKeyRef.current?.();
        const result = await joinRef.current({ token, ...(key ? { emailKey: key } : {}) }).catch(() => { throw new Error(WHY.failed); });
        if (!result.ok) throw new Error(result.reason === "early" ? `The room opens at ${when(result.opensAt)}.` : WHY[result.reason]);
        return { url: result.url, name: result.name, conversationId: result.conversationId, chapterDocuments: result.chapterDocuments ?? {} };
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
        if (next.phase === "opening") {
          setBoardSessionKey((key) => key + 1);
          setLines([]);
          setRemote(null);
        }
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
          // The session left: clear the cue next to the unmounted stage.
          setDeck((previous) => shareEnded(previous));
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
            const participants = call.participants();
            const view = slideView(participants);
            const mingVideo = view.palId ? mingVideoPlayable(participants[view.palId]) : false;
            setView((previous) => current() ? { session: controller.state.session, palId: view.palId, screen: view.screen, mingVideo } : previous);
          } catch { /* A missing remote seat does not end the local call. */ }
          controller.syncMedia(call);
        };
        const appMessage = (event: DailyEventObjectAppMessage | undefined) => {
          if (!current()) return;
          setLines((previous) => current() ? applyAppMessage(previous, event) : previous);
          const message = parseRoomMessage(event?.data);
          if (message.kind !== "tool_call") return;
          // A cue never names a tool: only a document_id argument moves the
          // cue slot, resolved through the session chapter map. It never
          // moves focus and never closes a sheet.
          setDeck((open) => {
            if (!current()) return open;
            const docs = controller.state.session?.chapterDocuments ?? {};
            return cueStage(open, deckCue(message.arguments, docs, shownChapter(open), activePlanRef.current));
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
    if (!session || !controller || !call || !controller.joined(call)) {
      setGenuiNotice("idle");
      return;
    }
    const abort = new AbortController();
    const mine = ++sceneReq.current;
    const stamp = sceneStamp;
    const handle = setTimeout(() => {
      if (!controller.joined(call)) return;
      const finals = lines.filter((line) => line.final).slice(-8).map((line) => ({ who: line.who, text: line.text }));
      setGenuiNotice("updating");
      void fetch("/api/meetings/genui", {
        signal: abort.signal,
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, planId: activePlanId, chapterSlug: chapter?.slug ?? null, lines: finals }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((next: CallScene | null) => {
          if (abort.signal.aborted) return;
          if (!controller.joined(call) || mine !== sceneReq.current) return;
          // The server may select a focus and reorder slides, but it cannot
          // author the content displayed by either the deck or the board.
          const local = buildCallScene({ planId: activePlanId, shapeChoice, chapterSlug: chapter?.slug ?? null, beats: card });
          const model = activePlanId ? buildPlanScene(activePlanId, card ?? undefined) : null;
          const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
          const focusValid = validSceneFocus(next?.focus, model);
          const slidesValid = Array.isArray(next?.slides) && next.slides.length === local.slides.length &&
            new Set(next.slides.map((slide) => slide?.kind)).size === local.slides.length &&
            next.slides.every((slide) => local.slides.some((item) => same(item, slide)));
          if (!next || (next.source !== "catalogue" && next.source !== "model") ||
              !acceptGenuiScene(activePlanId, next.planId) || !slidesValid ||
              !same(next.whiteboard, local.whiteboard) ||
              (next.sceneModel !== undefined && !same(next.sceneModel, model)) || !focusValid) {
            setGenuiNotice("error");
            return;
          }
          setRemote((previous) => controller.joined(call) ? { session, stamp, scene: { ...next, sceneModel: model ?? undefined } } : previous);
          setGenuiNotice("idle");
        })
        .catch(() => {
          if (isCurrentGenuiRequest({ aborted: abort.signal.aborted, joined: controller.joined(call), mine, current: sceneReq.current })) setGenuiNotice("error");
        });
    }, 900);
    return () => { clearTimeout(handle); abort.abort(); sceneReq.current += 1; };
  }, [session, joined, lines, activePlanId, shapeChoice, chapter, token, sceneStamp, card]);

  // Points the stage elements at Ming's current tracks. Runs whenever her seat,
  // her presenting state, her track generations, or the elements themselves
  // change: a layout switch replaces the video/audio elements, and the new
  // ones pick up the live tracks without restarting the call. Never throws:
  // a missing track just leaves its element empty while her face (or the
  // joining note) holds the stage.
  // The main element stays mounted in every mode: screen track while she
  // shares, nothing while a chapter holds the stage, otherwise her camera.
  // The PiP mounts whenever presenting and always gets her camera track.
  // Her voice element never unmounts during the session.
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
    attachTrack(mainVideoEl, sharing ? palTrack(pal, "screenVideo") : chapter ? null : palTrack(pal, "video"));
    attachTrack(pipVideoEl, presenting ? palTrack(pal, "video") : null);
    attachTrack(voiceEl, palTrack(pal, "audio"));
  }, [session, joined, palId, sharing, chapter, presenting, trackGen, mainVideoEl, pipVideoEl, voiceEl]);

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

  const boardScene =
    scene?.sceneModel ??
    (activePlanId ? buildPlanScene(activePlanId, { ...(card ?? {}), planId: callPlanId ?? activePlanId, shapeChoice: shapeChoice ?? undefined }) : null);
  const boardBeats = boardDraftBeats(card);
  const focusKey = boardNoticeKey(scene?.focus, boardBeats);
  const [seenFocus, setSeenFocus] = useState(focusKey);
  const [emphasisChanged, setEmphasisChanged] = useState(false);
  if (seenFocus !== focusKey) {
    setSeenFocus(focusKey);
    setEmphasisChanged(true);
  }
  useEffect(() => {
    if (!emphasisChanged) return;
    const timer = setTimeout(() => setEmphasisChanged(false), 4000);
    return () => clearTimeout(timer);
  }, [focusKey, emphasisChanged]);
  const floatingBoard = useFloatingBoard({
    joined,
    sessionKey: boardSessionKey,
    scene: boardScene,
    lines,
    focus: scene?.focus,
    checklistLine: boardChecklistLine(Boolean(boardScene) || boardBeats.length > 0, checklistProgress(card).next),
    beats: boardBeats,
    changed: emphasisChanged,
    updating: genuiNotice === "updating",
    failed: genuiNotice === "error",
    ended: Boolean(session) && !joined,
    layout,
    presenting,
    mingPresent: mingVideo,
    narrow,
    onAsk: ask,
  });

  const transcript = lines.length ? <Transcript lines={lines} /> : null;


  const muted = audio.enabled === false;
  const camOff = video.enabled === false;
  const audioStatus = audio.pending ? "Changing microphone…" : audio.enabled === null ? "Microphone state unavailable" : muted ? "Microphone muted in this call" : "Microphone enabled in this call";
  const videoStatus = video.pending ? "Changing camera…" : video.enabled === null ? "Camera state unavailable" : camOff ? "Camera off in this call" : "Camera enabled in this call";

  function renderRoom() {
  // A call in progress is never interrupted by the booking window closing around it.
  if (session) {
    const { m, g, c } = stageDensity(narrow);
    const zone = (r: { x: number; y: number; w: number; h: number }): CSSProperties => ({
      position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h,
    });
    const lastLine = lines.length > 0 ? lines[lines.length - 1] : undefined;
    const compact = present === "compact";
    // Caption slot: the eligible rect, hidden while a sheet is open or while
    // the alert plate shows (the layout nulls the caption while presenting
    // step 10 keeps it). On phones the identity plate is only the logo, so
    // the name tag shows in the caption slot before the first line, keeping
    // the SI wording on the stage.
    const captionSlot = !alertOpen && layout?.caption && (mode === "columns" || !openTab) ? layout.caption : null;
    const captionRect = captionSlot && (!palId || lastLine || captionSlot.withNameTag) ? captionSlot : null;
    const showAlert = alertOpen && layout ? layout.alert : null;
    const frameShown = present === "regular" && chapter !== null && !sharing;
    const compactFrameShown = compact && chapter !== null && !sharing;
    const sheetTab: TabId | null = mode === "tabs" && openTab && layout?.sheet ? openTab : null;
    const leftSheet = sheetTab !== null && LEFT_TABS.includes(sheetTab);
    const rightSheet = sheetTab !== null && !LEFT_TABS.includes(sheetTab);
    // Frame title slot: the guttered frame already leaves room for the PiP,
    // so the measured header row minus the Hide button and gap is the whole
    // story. Under 64px the title hides visually (stays in the accessibility
    // tree via .visually-hidden) instead of painting a clipped stub. Before
    // the first measurement, assume the Hide button takes ~132px.
    const frameHeaderW = layout?.frame ? Math.max(0, layout.frame.w - 16) : 0;
    const frameTitleHidden = frameTitleW !== null ? frameTitleW < 64 : frameHeaderW - 132 < 64;
    const tabsRect = compact ? layout?.compactTabs ?? null : layout?.tabRow ?? null;
    const callBarRect = compact ? layout?.compactCallBar ?? null : layout?.callBar ?? null;
    const panelHeading: CSSProperties = { margin: 0, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: "16px", color: GLASS_TEXT_SECONDARY };
    const panelBody: CSSProperties = { margin: "8px 0 0", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" };
    const alertLine: CSSProperties = { margin: 0, fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" };
    const columnScroll: CSSProperties = { overflowY: "auto", ...glassScroll };
    // Focus-ring reach is 2px of outline at a 2px offset. The tab row and
    // call bar scroll inside their own boxes, so each row carries 4px of
    // padding with a compensating -4px margin: the content rect is unchanged
    // and the two-tone ring paints in the padding instead of clipping at
    // the scroll edge. content-box keeps the buttons exactly c tall.
    const scrollRowPad: CSSProperties = { padding: 4, margin: -4, boxSizing: "content-box" };
    // Same column containers in both modes, so panels never remount on a
    // mode switch: deck slide index, open board row, whiteboard pins and
    // transcript scroll survive chapter cues and resizes. In tabs mode the
    // container holding the open tab's panels takes the sheet rect; the
    // other container and every closed panel stay mounted but hidden (the
    // hidden attribute for panels with controls, visually-hidden for the
    // Agenda and Transcript live regions).
    const leftPanels = (
      <>
        {floatingBoard.left}
        <div id="room-panel-agenda" className={mode === "tabs" && openTab !== "agenda" ? "visually-hidden" : undefined}>
          {agenda ? <CallAgenda agenda={agenda} narrow={narrow} bare={mode !== "columns"} /> : null}
        </div>
        <div id="room-panel-chapters" hidden={mode === "tabs" && openTab !== "chapters" ? true : undefined}>
          <ChaptersPanel chapter={chapter} sharing={sharing} narrow={narrow} bare={mode !== "columns"} open={mode !== "columns" ? true : chaptersOpen} onToggle={() => setChaptersOpen((was) => !was)} onPick={showChapter} onHide={hideChapter} chipRefs={chipRefs} toggleRef={chaptersToggleRef} />
        </div>
        <div id="room-panel-transcript" className={mode === "tabs" && openTab !== "transcript" ? "visually-hidden" : undefined} style={mode === "tabs" && openTab === "transcript" ? { flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column" } : undefined}>
          <TranscriptPanel lines={lines} maxHeight={240} fill={mode === "tabs"} bare={mode !== "columns"} open={mode !== "columns" ? true : transcriptOpen} onToggle={() => setTranscriptOpen((was) => !was)} />
        </div>
        <div id="room-panel-notes" hidden={mode === "tabs" && openTab !== "about" ? true : undefined}>
          <NotesPanel narrow={narrow} bare={mode !== "columns"} open={mode !== "columns" ? true : notesOpen} onToggle={() => setNotesOpen((was) => !was)} />
        </div>
        <div id="room-panel-about" hidden={mode === "tabs" && openTab !== "about" ? true : undefined}>
          <BrandPanel bare={mode !== "columns"} />
        </div>
      </>
    );
    const rightPanels = (
      <>
        {floatingBoard.right}
        <div id="room-panel-deck" hidden={mode === "tabs" && openTab !== "deck" ? true : undefined}>
          {scene ? (
            <GenDeck scene={scene} narrow={narrow} onAsk={ask} bare={mode !== "columns"} />
          ) : (
            <section aria-label="Call deck" data-glass-surface="" style={{ ...glassSurface, padding: 12 }}>
              <p style={panelHeading}>Deck</p>
              <p style={panelBody}>Slides appear here as the call takes shape.</p>
            </section>
          )}
        </div>
        <div id="room-panel-plan" hidden={mode === "tabs" && openTab !== "plan" ? true : undefined}>
          <PlanPanel chapterSlug={chapter?.slug ?? null} planId={activePlanId} callPlanId={callPlanId} shapeChoice={shapeChoice} onShowChapter={showChapter} onRestorePlan={openPlanTab} bare={mode !== "columns"} />
        </div>
        <div id="room-panel-board" hidden={mode === "tabs" && openTab !== "board" ? true : undefined}>
          {scene ? (
            <ResourceBoard items={scene.whiteboard} narrow={narrow} onAsk={ask} bare={mode !== "columns"} />
          ) : (
            <section aria-label="On the board" data-glass-surface="" style={{ ...glassSurface, padding: 12 }}>
              <p style={panelHeading}>On the board</p>
              <p style={panelBody}>Nothing on the board yet. {AGENT} adds topics here as you talk.</p>
            </section>
          )}
        </div>
        <div id="room-panel-whiteboard" hidden={mode === "tabs" && openTab !== "board" ? true : undefined}>
          {scene ? <CallWhiteboard scene={scene} narrow={narrow} onAsk={ask} bare={mode !== "columns"} /> : null}
        </div>
      </>
    );
    return (
      <section
        ref={stageRef}
        aria-label={`Video call with ${AGENT}`}
        data-room-stage=""
        data-mode={mode}
        data-presenting={presenting ? "true" : "false"}
        data-present={present ?? undefined}
        onFocus={(e) => {
          // Track the last panel control holding stage focus for the
          // tab-follow effect's fallback: a mode switch can unmount this
          // control (a `bare` panel toggle) before the effect runs.
          const target = e.target;
          if (!(target instanceof HTMLElement)) return;
          const panel = target.closest("[id^='room-panel-']");
          const tab = panel ? panelTabFor[panel.id] ?? null : null;
          lastPanelFocus.current = tab ? { tab, el: target } : null;
          // Remember a focused tab for the tabs-to-columns rescue below: the
          // columns switch unmounts the tab row, stranding a parked focus on
          // the body. Cleared whenever focus lands anywhere else.
          tabRowFocus.current = target.closest("[data-glass-tab]") !== null ? target : null;
          // Remember a focused frame control for the share-start rescue: a
          // share unmounts the chapter frame (and the compact floating Hide
          // chapter), so only a control inside the frame zone or the frame's
          // Hide chapter can strand focus when it goes.
          shareFrameFocus.current =
            target === frameHideRef.current || target.closest('[data-zone="frame"]') !== null ? target : null;
        }}
        onBlur={(e) => {
          // Focus left the stage for somewhere real: the visitor is done with
          // the panels, so a later switch must not reopen one.
          const next = e.relatedTarget;
          if (next instanceof Node) {
            if (!e.currentTarget.contains(next)) lastPanelFocus.current = null;
            // Focus landed somewhere real; the stage onFocus re-records when
            // it is another frame control or another tab.
            shareFrameFocus.current = null;
            tabRowFocus.current = null;
            return;
          }
          if (next !== null) return;
          // Null relatedTarget: either the switch removed the control (keep
          // for the fallback) or the visitor clicked plain text / the window
          // blurred (forget). Decide once removal has settled; a still
          // connected element means the visitor moved away.
          const saved = lastPanelFocus.current;
          // Same rule for the share-start record: a still-connected frame
          // control means the visitor clicked away from it, so forget it. An
          // unmounted one keeps the record for the share-start rescue.
          const frameSaved = shareFrameFocus.current;
          if (frameSaved) {
            queueMicrotask(() => {
              if (shareFrameFocus.current === frameSaved && frameSaved.isConnected) shareFrameFocus.current = null;
            });
          }
          if (!saved) return;
          queueMicrotask(() => {
            if (lastPanelFocus.current === saved && saved.el.isConnected) lastPanelFocus.current = null;
          });
        }}
        onKeyDown={(e) => {
          // Escape closes an open sheet and returns focus to its tab; it
          // never hides a chapter or leaves the call.
          if (e.key === "Escape" && openTab) {
            e.stopPropagation();
            const tab = openTab;
            setOpenTab(null);
            tabRefs.current[tab]?.focus();
          }
        }}
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 12,
          background: GLASS_STAGE_BG,
          height: stageHeight({ narrow, stageW, headerH: headerTop }),
          minHeight: 200,
          ...(breakout
            ? {
                width: "min(1320px, calc(100vw - 48px))",
                // Logical sides: pixel-identical to marginLeft/0 in LTR,
                // and centers correctly under dir="rtl" (physical sides
                // would left-align and clip the inline-end side).
                marginInlineStart: "calc(50% - min(660px, calc(50vw - 24px)))",
                marginInlineEnd: 0,
              }
            : { width: "100%" }),
        }}
      >
        {palId ? (
          <>
            {/* While sharing, the slide is contained in the same rect the
            chapter frame uses — never the full stage — so the identity
            plate, PiP, tab row and call bar stop covering its corners. */}
            <video
              ref={setMainVideo}
              autoPlay
              playsInline
              data-zone={sharing ? "frame" : undefined}
              aria-hidden={presenting && !sharing ? true : undefined}
              aria-label={presenting && !sharing ? undefined : sharing ? sharedSlideLabel(deck.cue) : `Video of ${AGENT}`}
              style={sharing && layout?.frame
                ? { position: "absolute", left: layout.frame.x, top: layout.frame.y, width: layout.frame.w, height: layout.frame.h, objectFit: "contain", background: GLASS_STAGE_BG, zIndex: 1 }
                : { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: sharing ? "contain" : "cover", background: GLASS_STAGE_BG }}
            />
            {presenting && layout?.pip ? (
              <video
                ref={setPipVideo}
                autoPlay
                playsInline
                data-zone="pip"
                aria-label={`Video of ${AGENT}`}
                style={{
                  position: "absolute",
                  left: layout.pip.x,
                  top: layout.pip.y,
                  width: layout.pip.w,
                  height: layout.pip.h,
                  objectFit: "cover",
                  borderRadius: 8,
                  border: GLASS_CONTROL_BORDER,
                  background: GLASS_STAGE_BG,
                  zIndex: 3,
                }}
              />
            ) : null}
            <audio ref={setVoice} autoPlay aria-label={`Voice of ${AGENT}`} />
          </>
        ) : null}
        <div data-zone="identity" style={{ position: "absolute", left: m, top: m, width: layout ? Math.min(320, layout.identityW) : undefined, maxWidth: 320, zIndex: 2, pointerEvents: "none" }}>
          {compact ? (
            <span className="visually-hidden">{AGENT} · SI Solutions Architect</span>
          ) : layout && layout.identity === "logo" ? (
            <div data-glass-surface="" style={{ ...glassSurface, width: c, height: c, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 22x24 brand mark: the optimizer buys nothing at that size */}
              <img src={brand.logo} alt="" style={{ width: 22, height: 24, display: "block" }} />
              <span className="visually-hidden">{AGENT} · SI Solutions Architect</span>
            </div>
          ) : (
            <BrandFrame />
          )}
        </div>
        <div data-zone="close" style={{ position: "absolute", right: m, top: m, zIndex: 2 }}>
          <button
            type="button"
            data-glass-control
            data-float
            ref={!joined ? actionRef : undefined}
            onClick={leave}
            style={narrow ? { ...glassTopCorner(layout?.zoneW ?? 73), cursor: "pointer" } : { ...glassControl(false), cursor: "pointer" }}
          >
            {joined ? "Close room" : "Cancel joining"}
          </button>
        </div>
        {frameShown && layout?.frame && layout.iframeH !== null && chapter ? (
          <div data-zone="frame" data-glass-surface="" style={{ ...zone(layout.frame), zIndex: 1, ...glassSurface, padding: 8 }}>
            <div ref={frameHeaderRef} style={{ display: "flex", alignItems: "center", gap: 8, height: layout.frame.headerH, width: Math.max(0, layout.frame.w - 16), marginBottom: 8 }}>
              <button
                ref={frameHideRef}
                type="button"
                data-glass-control
                onClick={hideChapter}
                style={{ ...glassControl(narrow), cursor: "pointer", flex: "none" }}
              >
                Hide chapter
              </button>
              {frameTitleHidden ? (
                <span className="visually-hidden">{chapterTitle(chapter.slug)}</span>
              ) : (
                <span style={{ flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: "16px", color: GLASS_TEXT_SECONDARY }}>
                  {chapterTitle(chapter.slug)}
                </span>
              )}
            </div>
            <iframe
              key={`${chapter.slug}:${chapter.page}`}
              src={`/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}`}
              title={chapterFrameTitle(chapter.slug, chapter.page)}
              style={{ width: "100%", height: layout.iframeH, border: 0, borderRadius: 8, background: "#ffffff" }}
            />
          </div>
        ) : null}
        {compactFrameShown && layout?.frame && chapter ? (
          <div data-zone="frame" style={{ ...zone(layout.frame), zIndex: 1, background: "#ffffff" }}>
            <iframe
              key={`${chapter.slug}:${chapter.page}`}
              src={`/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}`}
              title={chapterFrameTitle(chapter.slug, chapter.page)}
              style={{ width: "100%", height: "100%", border: 0, background: "#ffffff" }}
            />
          </div>
        ) : null}
        {compactFrameShown && chapter ? (
          <button
            ref={frameHideRef}
            type="button"
            data-glass-control
            data-float
            onClick={hideChapter}
            style={{ position: "absolute", left: m, top: m, zIndex: 5, ...(narrow ? glassTopCorner(layout?.zoneW ?? 73) : glassControl(false)), cursor: "pointer" }}
          >
            Hide chapter
          </button>
        ) : null}
        {/* Tab row precedes the sheet in DOM so Tab moves from a tab straight
        into the panel it opened. The null keeps the containers at a stable
        child index in columns mode, so panels never remount on a mode
        switch; visual position is unchanged (everything is absolute). */}
        {mode === "tabs" ? (
          <div data-zone="tabs" role="group" aria-label="Room panels" style={tabsRect ? { ...zone(tabsRect), zIndex: 5, display: "flex", gap: 8, overflowX: "auto", ...scrollRowPad } : { position: "absolute", left: m, right: m, bottom: m + c + g, zIndex: 5, display: "flex", gap: 8, overflowX: "auto", ...scrollRowPad }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                data-glass-control
                data-glass-tab
                data-float
                aria-expanded={openTab === tab.id}
                aria-controls={tab.controls}
                onClick={() => setOpenTab((current) => (current === tab.id ? null : tab.id))}
                style={{ ...glassControl(narrow), cursor: "pointer", flex: "none" }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : null}
        {floatingBoard.dock && floatingBoard.placement.dock ? (
          <div data-zone="board-dock" style={{ ...zone(floatingBoard.placement.dock), zIndex: 4, pointerEvents: "none" }}>
            <div style={{ pointerEvents: "auto", maxHeight: "100%", overflowY: "auto" }}>{floatingBoard.dock}</div>
          </div>
        ) : null}
        {mode === "columns" && layout?.columns ? (
          <>
            <div data-zone="column-left" role="group" aria-label="Agenda, chapters and transcript" style={{ ...zone(layout.columns.left), zIndex: 2, display: "flex", flexDirection: "column", gap: g, ...columnScroll }}>
              {leftPanels}
            </div>
            <div data-zone="column-right" role="group" aria-label="Deck, plan and board" style={{ ...zone(layout.columns.right), zIndex: 2, display: "flex", flexDirection: "column", gap: g, ...columnScroll }}>
              {rightPanels}
            </div>
          </>
        ) : (
          <>
            <div data-zone={leftSheet && layout?.sheet ? "sheet" : "column-left"} role="group" aria-label="Agenda, chapters and transcript" className={leftSheet ? undefined : "visually-hidden"} style={leftSheet && layout?.sheet ? { ...zone(layout.sheet), zIndex: 4, display: "flex", flexDirection: "column", gap: g, overflowY: "auto", overscrollBehavior: "contain", ...glassScroll } : undefined}>
              {leftPanels}
            </div>
            <div data-zone={rightSheet && layout?.sheet ? "sheet" : "column-right"} role="group" aria-label="Deck, plan and board" className={rightSheet ? undefined : "visually-hidden"} style={rightSheet && layout?.sheet ? { ...zone(layout.sheet), zIndex: 4, display: "flex", flexDirection: "column", gap: g, overflowY: "auto", overscrollBehavior: "contain", ...glassScroll } : undefined}>
              {rightPanels}
            </div>
          </>
        )}
        {/* Caption and alert plates precede the call bar in DOM so Tab reaches
        the focusable alert before the call controls; positions are absolute
        so nothing moves on screen. The slot rects stay for the band and
        harness checks; each plate is content-fit, centered, and anchored to
        the slot bottom, and the alert never exceeds 96px tall. */}
        {captionRect && !showAlert ? (
          <div data-zone="caption" aria-hidden="true" style={{ ...zone(captionRect), zIndex: 2, display: "flex", justifyContent: "center", alignItems: "flex-end", pointerEvents: "none" }}>
            <div data-glass-surface="" style={{ ...glassSurface, padding: "8px 12px", width: "fit-content", maxWidth: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 4, pointerEvents: "auto" }}>
              {!palId ? (
                <p style={{ margin: 0, textAlign: "center", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT_SECONDARY, overflowWrap: "anywhere" }}>
                  {joined ? `Waiting for ${AGENT}…` : `Joining ${AGENT}…`}
                </p>
              ) : (
                <>
                  {captionRect.withNameTag ? (
                    <p style={{ margin: 0, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: "20px", color: GLASS_TEXT_SECONDARY }}>
                      {AGENT} · SI Solutions Architect
                    </p>
                  ) : null}
                  {lastLine ? (
                    <div style={{ display: "flex", gap: 4, alignItems: "flex-start" }}>
                      <span style={{ flex: "none", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: "16px", paddingTop: 4, color: GLASS_TEXT_SECONDARY }}>
                        {lastLine.who === "ming" ? AGENT : "You"}
                      </span>
                      <span style={{ flex: "1 1 auto", minWidth: 0, maxHeight: 44, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", fontSize: 16, lineHeight: "22px", overflowWrap: "anywhere", color: lastLine.final ? GLASS_TEXT : GLASS_TEXT_SECONDARY }}>
                        <span>
                          <SpeechText line={lastLine} heldColor={GLASS_TEXT_SECONDARY} />
                          {lastLine.final ? "" : " …"}
                          {lastLine.interrupted ? <em style={{ color: GLASS_TEXT_SECONDARY }}> (interrupted)</em> : null}
                        </span>
                      </span>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        ) : null}
        {showAlert ? (
          <div data-zone="alert" style={{ ...zone(showAlert.rect), zIndex: 6, display: "flex", justifyContent: "center", alignItems: "flex-end", pointerEvents: "none" }}>
            <div data-glass-surface="" role="region" aria-label="Room alerts" tabIndex={0} style={{ ...glassSurface, padding: "8px 12px", width: "fit-content", maxWidth: "100%", maxHeight: showAlert.maxH, display: "flex", flexDirection: "column", gap: 8, overflowY: "auto", overscrollBehavior: "contain", ...glassScroll, pointerEvents: "auto" }}>
              {problem ? <p role="alert" style={alertLine}>{problem}</p> : null}
              {audio.error ? <p role="alert" style={alertLine}>{audio.error}</p> : null}
              {video.error ? <p role="alert" style={alertLine}>{video.error}</p> : null}
            </div>
          </div>
        ) : null}
        {callBarRect || !compact ? (
          <div data-zone="callbar" role="group" aria-label="Call controls" style={callBarRect ? { ...zone(callBarRect), zIndex: 5, display: "flex", gap: 8, overflowX: "auto", ...scrollRowPad } : { position: "absolute", left: m, right: m, bottom: m, zIndex: 5, display: "flex", gap: 8, overflowX: "auto", ...scrollRowPad }}>
            <button
              ref={leaveRef}
              type="button"
              data-glass-control
              data-float
              onClick={leave}
              style={{ ...glassControl(narrow), cursor: "pointer", flex: "none", marginInlineStart: "auto" }}
            >
              Leave
            </button>
            <button
              type="button"
              data-glass-control
              data-float
              onClick={toggleMute}
              disabled={!joined || audio.pending || audio.enabled === null}
              aria-label={audio.enabled === null ? "Microphone unavailable" : muted ? "Unmute microphone" : "Mute microphone"}
              aria-describedby={`${mediaId}-audio`}
              aria-pressed={audio.enabled === null ? undefined : muted}
              data-tone="danger"
              style={{ ...glassControl(narrow), cursor: "pointer", flex: "none" }}
            >
              {audio.enabled === null ? "Microphone" : muted ? "Unmute" : "Mute"}
            </button>
            <button
              type="button"
              data-glass-control
              data-float
              onClick={toggleCam}
              disabled={!joined || video.pending || video.enabled === null}
              aria-describedby={`${mediaId}-video`}
              aria-pressed={video.enabled === null ? undefined : camOff}
              data-tone="danger"
              style={{ ...glassControl(narrow), cursor: "pointer", flex: "none", marginInlineEnd: compact ? undefined : "auto" }}
            >
              {video.enabled === null ? "Camera unavailable" : camOff ? "Camera on" : "Camera off"}
            </button>
          </div>
        ) : null}
        {alertOpen && !layout ? (
          <div data-zone="alert" data-glass-surface="" role="region" aria-label="Room alerts" tabIndex={0} style={{ position: "absolute", left: m, right: m, bottom: m + c + g + c + g, zIndex: 6, ...glassSurface, padding: "8px 12px", width: "fit-content", maxWidth: "100%", marginInline: "auto", maxHeight: 96, overflowY: "auto", overscrollBehavior: "contain" }}>
            {problem ? <p role="alert" style={alertLine}>{problem}</p> : null}
            {audio.error ? <p role="alert" style={alertLine}>{audio.error}</p> : null}
            {video.error ? <p role="alert" style={alertLine}>{video.error}</p> : null}
          </div>
        ) : null}
        <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
          <p id={`${mediaId}-audio`}>{audioStatus}</p>
          <p id={`${mediaId}-video`}>{videoStatus}</p>
        </div>
      </section>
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
          Join a video room on this page. Her words appear as captions in the video, a build plan chapter can fill the video while you talk, and her notes fill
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
    <div ref={containerRef} data-room-root="" style={narrow && session ? { position: "sticky", top: headerTop, zIndex: 40 } : undefined}>
      {/* Single glass stylesheet for the whole room, mounted once at the root
      outside the session branch. */}
      <style>{GLASS_CSS}</style>
      <p ref={statusRef} tabIndex={-1} role="status" aria-live="polite" aria-atomic="true" style={fine} className={session ? "visually-hidden" : undefined}>
        {phase === "opening" ? "Opening the room…" : phase === "joining" ? "Joining the browser call…" : phase === "joined" ? "Connected to the browser call" : phase === "closing" ? "Closing the room…" : phase === "error" ? "Browser room unavailable" : "Browser room closed"}
      </p>
      {phase === "opening" && !session ? (
        <button ref={actionRef} type="button" onClick={leave} style={narrow ? { ...pageChip, padding: "10px 14px", minHeight: 44, fontSize: 13 } : { ...pageChip, padding: "6px 10px", fontSize: 12 }}>Cancel joining</button>
      ) : null}
      {!session && problem ? <p role="alert" style={fine}>{problem}</p> : null}
      {!session && audio.error ? <p role="alert" style={fine}>{audio.error}</p> : null}
      {!session && video.error ? <p role="alert" style={fine}>{video.error}</p> : null}
      {renderRoom()}
      {floatingBoard.ended}
    </div>
  );
}
