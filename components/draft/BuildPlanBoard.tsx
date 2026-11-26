"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { PanelShell } from "@/components/draft/OrbitPanels";
import { GLASS_TEXT, GLASS_TEXT_SECONDARY, glassControl, glassNested } from "@/components/draft/glass";
import { solveBoardLayout, type BoardLayout, type BoardPreference } from "@/lib/board-layout";
import { projectBoard, type BoardBeat, type BoardBlock, type BoardProjection } from "@/lib/build-plan-board";
import type { SceneFocus } from "@/lib/call-scene";
import type { BuildPlanScene } from "@/lib/ming-build-plan-scene";
import type { TranscriptLine } from "@/lib/room-events";
import { whiteboardAskText } from "@/components/draft/CallWhiteboard";
import type { StageLayoutResult } from "@/lib/stage-float";

export function boardKeyAction(key: string, focusInside: boolean): "collapse" | "passthrough" {
  return key === "Escape" && focusInside ? "collapse" : "passthrough";
}

export function boardFocusMemory(input: {
  connected: boolean;
  holdsFocus: boolean;
  next: "board" | "page" | "plain";
}): "keep" | "clear" {
  if (input.holdsFocus || input.next === "board") return "keep";
  if (input.next === "page") return "clear";
  return input.connected ? "clear" : "keep";
}

export function shouldRestoreBoardFocus(input: { remembered: boolean; detached: boolean; active: "body" | "other" }): boolean {
  return input.remembered && input.detached && input.active === "body";
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const STATUS = {
  hidden: "Build plan hidden",
  "stage-docked": "Board is stage-docked. Ming is not on the stage.",
  "shared-content": "Board is docked while something else is on the stage.",
  narrow: "Board is docked because the stage is narrow.",
  listening: "Listening for the build plan.",
  updating: "Updating",
  error: "Showing the last plan.",
  ended: "Plan frozen.",
  quiet: "Discussion has not arrived.",
} satisfies Record<string, string>;

function groundingLabel(block: BoardBlock): string {
  if (block.grounding === "mentioned") {
    const who = block.speaker === "ming" ? "Ming" : "You";
    return `Mentioned by ${who}`;
  }
  if (block.grounding === "tentative") return "Tentative";
  return "Catalogue";
}

function BlockCard({
  block,
  narrow,
  pinned,
  onPin,
  onDismiss,
  onAsk,
}: {
  block: BoardBlock;
  narrow: boolean;
  pinned: boolean;
  onPin: (id: string) => void;
  onDismiss: (id: string) => void;
  onAsk: ((text: string) => boolean) | null;
}) {
  return (
    <li data-board-block={block.id} style={{ ...glassNested, padding: 8 }}>
      <p style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" }}>{block.text}</p>
      <p style={{ margin: "4px 0 0", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: GLASS_TEXT_SECONDARY }}>
        {groundingLabel(block)}
        {block.emphasis === "now" ? " · Now" : block.emphasis === "next" ? " · Next" : ""}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
        <button
          type="button"
          data-glass-control
          data-board-control="pin"
          aria-pressed={pinned}
          aria-label={pinned ? `Unpin ${block.text}` : `Pin ${block.text}`}
          onClick={() => onPin(block.id)}
          style={{ ...glassControl(narrow), cursor: "pointer" }}
        >
          {pinned ? "Unpin" : "Pin"}
        </button>
        <button
          type="button"
          data-glass-control
          aria-label={`Dismiss ${block.text}`}
          onClick={() => onDismiss(block.id)}
          style={{ ...glassControl(narrow), cursor: "pointer" }}
        >
          Dismiss
        </button>
        {onAsk ? (
          <button
            type="button"
            data-glass-control
            onClick={() => onAsk(whiteboardAskText(block.text))}
            style={{ ...glassControl(narrow), cursor: "pointer" }}
          >
            Ask Ming
          </button>
        ) : null}
      </div>
    </li>
  );
}

function BoardBody({
  projection,
  lane,
  narrow,
  pinnedIds,
  onPin,
  onDismiss,
  onAsk,
  notice,
  statusLine,
  onHide,
  preference,
  onPreference,
  groupedOpen,
  onGrouped,
  onRestore,
  onFocusButton,
}: {
  projection: BoardProjection;
  lane: "all" | "structure" | "live";
  narrow: boolean;
  pinnedIds: readonly string[];
  onPin: (id: string) => void;
  onDismiss: (id: string) => void;
  onAsk: ((text: string) => boolean) | null;
  notice: string | null;
  statusLine: string | null;
  onHide: () => void;
  preference: BoardPreference;
  onPreference: (next: BoardPreference) => void;
  groupedOpen: boolean;
  onGrouped: () => void;
  onRestore: (id: string) => void;
  onFocusButton: (button: HTMLButtonElement) => void;
}) {
  const blocks = projection.blocks.filter((block) => (lane === "all" ? true : block.lane === lane));
  const grouped = projection.grouped.filter((block) => (lane === "all" ? true : block.lane === lane));
  const text: CSSProperties = { margin: "8px 0 0", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT, overflowWrap: "anywhere" };
  return (
    <div
      data-build-plan-board=""
      onFocusCapture={(event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        const button = target.closest("button");
        if (button instanceof HTMLButtonElement) onFocusButton(button);
      }}
      onKeyDown={(event) => {
        if (boardKeyAction(event.key, true) === "collapse") {
          event.preventDefault();
          event.stopPropagation();
          onHide();
        }
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {(["right", "left", "both"] as const).map((side) => (
          <button
            key={side}
            type="button"
            data-glass-control
            aria-pressed={preference === side}
            onClick={() => onPreference(side)}
            style={{ ...glassControl(narrow), cursor: "pointer" }}
          >
            {side === "both" ? "Both" : side === "left" ? "Left" : "Right"}
          </button>
        ))}
        <button type="button" data-glass-control onClick={onHide} style={{ ...glassControl(narrow), cursor: "pointer" }}>
          Hide build plan
        </button>
      </div>
      {statusLine ? <p style={text}>{statusLine}</p> : null}
      {notice ? (
        <p role="status" style={text}>
          {notice}
        </p>
      ) : null}
      {projection.listening ? <p style={text}>Listening for the build plan. Nothing has been discussed yet.</p> : null}
      <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
        {blocks.map((block) => (
          <BlockCard
            key={block.id}
            block={block}
            narrow={narrow}
            pinned={pinnedIds.includes(block.id)}
            onPin={onPin}
            onDismiss={onDismiss}
            onAsk={onAsk}
          />
        ))}
      </ul>
      {grouped.length > 0 ? (
        <button type="button" data-glass-control aria-expanded={groupedOpen} onClick={onGrouped} style={{ ...glassControl(narrow), cursor: "pointer", marginTop: 8 }}>
          {groupedOpen ? "Hide" : "Show"} {grouped.length} earlier {grouped.length === 1 ? "step" : "steps"}
        </button>
      ) : null}
      {groupedOpen ? (
        <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
          {grouped.map((block) => (
            <BlockCard
              key={block.id}
              block={block}
              narrow={narrow}
              pinned={pinnedIds.includes(block.id)}
              onPin={onPin}
              onDismiss={onDismiss}
              onAsk={onAsk}
            />
          ))}
        </ul>
      ) : null}
      {projection.dismissed.length > 0 ? (
        <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
          {projection.dismissed.map((block) => (
            <li key={block.id}>
              <button type="button" data-glass-control aria-label={`Restore ${block.text}`} onClick={() => onRestore(block.id)} style={{ ...glassControl(narrow), cursor: "pointer" }}>
                Restore {block.text}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export type FrozenBoard = { projection: BoardProjection; pinnedIds: string[]; groupedOpen: boolean; shown: boolean };

// The transient "Plan emphasis updated." row lives only inside the 4 s
// emphasis window; it must never be frozen into the ended board (WR-02).
export function stripTransientNotice(projection: BoardProjection): BoardProjection {
  const blocks = projection.blocks.filter((block) => block.id !== "change:notice");
  const grouped = projection.grouped.filter((block) => block.id !== "change:notice");
  const dismissed = projection.dismissed.filter((block) => block.id !== "change:notice");
  return { blocks, grouped, dismissed, listening: blocks.length === 0 && grouped.length === 0 && dismissed.length === 0 };
}

export function makeFrozenBoard(input: { projection: BoardProjection; pinnedIds: readonly string[]; groupedOpen: boolean; shown: boolean }): FrozenBoard {
  return { projection: stripTransientNotice(input.projection), pinnedIds: [...input.pinnedIds], groupedOpen: input.groupedOpen, shown: input.shown };
}

// A frozen board is shown on the ended stage only when it was shown when
// captured (hide is per-viewer visibility, D-06) and belongs to this session.
export function endedBoardSnapshot(frozen: { key: number | undefined; board: FrozenBoard } | null, sessionKey: number | undefined): FrozenBoard | null {
  return frozen && frozen.key === sessionKey && frozen.board.shown ? frozen.board : null;
}

function EndedBoard({ snapshot }: { snapshot: FrozenBoard }) {
  const blocks = (snapshot.groupedOpen ? [...snapshot.projection.blocks, ...snapshot.projection.grouped] : snapshot.projection.blocks).filter((block) => block.id !== "change:notice");
  return (
    <section aria-label="Frozen build plan" data-build-plan-board="">
      <h2>Build plan</h2>
      <p role="status">{STATUS.ended}</p>
      {snapshot.projection.listening ? <p>Listening for the build plan. Nothing has been discussed yet.</p> : null}
      <ul>
        {blocks.map((block) => (
          <li key={block.id} data-board-block={block.id}>
            <p>{block.text}</p>
            <p>{groundingLabel(block)}{block.emphasis === "now" ? " · Now" : block.emphasis === "next" ? " · Next" : ""}{snapshot.pinnedIds.includes(block.id) ? " · Pinned" : ""}</p>
          </li>
        ))}
      </ul>
      {!snapshot.groupedOpen && snapshot.projection.grouped.length > 0 ? <p>{snapshot.projection.grouped.length} earlier steps grouped.</p> : null}
      {snapshot.projection.dismissed.length > 0 ? <p>Dismissed: {snapshot.projection.dismissed.map((block) => block.text).join(", ")}</p> : null}
    </section>
  );
}

export function useFloatingBoard(input: {
  joined: boolean;
  sessionKey?: number;
  scene: BuildPlanScene | null;
  lines: readonly TranscriptLine[];
  focus?: SceneFocus | null;
  checklistLine?: string | null;
  beats?: readonly BoardBeat[];
  changed?: boolean;
  updating?: boolean;
  failed?: boolean;
  ended?: boolean;
  layout: StageLayoutResult | null;
  presenting: boolean;
  mingPresent: boolean;
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
  initialShown?: boolean;
  initialPreference?: BoardPreference;
  initialPinnedIds?: readonly string[];
  initialDismissedIds?: readonly string[];
  initialGroupedOpen?: boolean;
}): {
  left: ReactNode;
  right: ReactNode;
  dock: ReactNode;
  ended: ReactNode;
  placement: BoardLayout;
} {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(input.initialShown ?? true);
  const [preference, setPreference] = useState<BoardPreference>(input.initialPreference ?? "right");
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => [...(input.initialPinnedIds ?? [])]);
  const [dismissedIds, setDismissedIds] = useState<string[]>(() => [...(input.initialDismissedIds ?? [])]);
  const [groupedOpen, setGroupedOpen] = useState(input.initialGroupedOpen ?? false);
  const [railOpen, setRailOpen] = useState(false);
  const [ownerKey, setOwnerKey] = useState(input.sessionKey);
  const [snapshotStore] = useState(() => {
    let last: { key: number | undefined; board: FrozenBoard } | null = null;
    let frozen: { key: number | undefined; board: FrozenBoard } | null = null;
    const listeners = new Set<() => void>();
    return {
      subscribe(listener: () => void) {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
      },
      getSnapshot: () => frozen,
      getServerSnapshot: () => null,
      capture(key: number | undefined, board: FrozenBoard) {
        last = { key, board };
      },
      finish(key: number | undefined) {
        const next = last?.key === key ? last : null;
        if (frozen === next) return;
        frozen = next;
        for (const listener of listeners) listener();
      },
    };
  });
  const frozen = useSyncExternalStore(snapshotStore.subscribe, snapshotStore.getSnapshot, snapshotStore.getServerSnapshot);
  if (ownerKey !== input.sessionKey) {
    setOwnerKey(input.sessionKey);
    setShown(input.initialShown ?? true);
    setPreference(input.initialPreference ?? "right");
    setPinnedIds([...(input.initialPinnedIds ?? [])]);
    setDismissedIds([...(input.initialDismissedIds ?? [])]);
    setRailOpen(false);
    setGroupedOpen(input.initialGroupedOpen ?? false);
  }
  const showRef = useRef<HTMLButtonElement | null>(null);
  const prevShownRef = useRef(shown);
  const lastButton = useRef<HTMLButtonElement | null>(null);
  const pendingPin = useRef<string | null>(null);
  const placement = solveBoardLayout({
    layout: input.layout,
    preference,
    presenting: input.presenting,
    mingPresent: input.mingPresent,
    narrow: input.narrow,
    reducedMotion: reduced,
    rail: !shown || !railOpen,
  });
  const rememberButton = (button: HTMLButtonElement) => {
    lastButton.current = button;
  };
  useEffect(() => {
    const destination = (next: EventTarget | null): "board" | "page" | "plain" => {
      if (next instanceof Element && next.closest("[data-build-plan-board], [data-build-plan-show]")) return "board";
      if (next instanceof Node) return "page";
      return "plain";
    };
    const onFocusOut = (event: FocusEvent) => {
      const button = lastButton.current;
      if (!button || event.target !== button) return;
      const next = destination(event.relatedTarget);
      if (next !== "plain") {
        if (boardFocusMemory({ connected: button.isConnected, holdsFocus: document.activeElement === button, next }) === "clear") {
          lastButton.current = null;
        }
        return;
      }
      const saved = button;
      queueMicrotask(() => {
        if (lastButton.current !== saved) return;
        if (boardFocusMemory({ connected: saved.isConnected, holdsFocus: document.activeElement === saved, next: "plain" }) === "clear") {
          lastButton.current = null;
        }
      });
    };
    document.addEventListener("focusout", onFocusOut);
    return () => document.removeEventListener("focusout", onFocusOut);
  }, []);
  useEffect(() => {
    const pinId = pendingPin.current;
    if (pinId) {
      pendingPin.current = null;
      const escaped = pinId.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
      const button = document.querySelector<HTMLButtonElement>(`[data-board-block="${escaped}"] [data-board-control="pin"]`);
      button?.focus();
      if (button) lastButton.current = button;
      prevShownRef.current = shown;
      return;
    }
    if (prevShownRef.current && !shown) {
      showRef.current?.focus();
      if (showRef.current) lastButton.current = showRef.current;
      prevShownRef.current = shown;
      return;
    }
    const previous = lastButton.current;
    const active = document.activeElement;
    const activeKind =
      active === null || active === document.body || (active instanceof Element && !active.isConnected) ? "body" : "other";
    if (previous && shouldRestoreBoardFocus({ remembered: true, detached: !previous.isConnected, active: activeKind })) {
      const label = previous.getAttribute("aria-label") ?? previous.textContent;
      const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-build-plan-board] button")];
      const match = label ? buttons.find((button) => (button.getAttribute("aria-label") ?? button.textContent) === label) : undefined;
      const next = match ?? buttons[0] ?? showRef.current;
      next?.focus();
      if (next) lastButton.current = next;
    }
    prevShownRef.current = shown;
  }, [shown, railOpen, preference, placement.status, pinnedIds, groupedOpen]);
  const project = (changed: boolean) => projectBoard({
    scene: input.scene,
    lines: input.lines,
    focus: input.focus,
    pinnedIds,
    dismissedIds,
    checklistLine: input.checklistLine,
    beats: input.beats,
    changed,
  });
  const projection = project(input.changed === true);
  useLayoutEffect(() => {
    // Capture the projection as it would read without the transient
    // change:notice (recomputed with changed:false so grouping also matches),
    // together with the hide state at capture time (WR-02).
    if (input.joined) snapshotStore.capture(input.sessionKey, makeFrozenBoard({ projection: input.changed ? project(false) : projection, pinnedIds, groupedOpen, shown }));
    else snapshotStore.finish(input.sessionKey);
  });
  const endedSnapshot = endedBoardSnapshot(frozen, input.sessionKey);
  const ended = !input.joined && endedSnapshot ? <EndedBoard snapshot={endedSnapshot} /> : null;
  if (!input.joined) return { left: null, right: null, dock: null, placement, ended };

  const finals = input.lines.some((row) => row.final);
  const notice = input.ended ? STATUS.ended : input.failed ? STATUS.error : input.updating ? STATUS.updating : !finals && input.scene ? STATUS.quiet : null;
  const statusLine =
    placement.status === "stage-docked" || placement.status === "shared-content" || placement.status === "narrow"
      ? STATUS[placement.status]
      : null;
  const onPin = (id: string) => {
    pendingPin.current = id;
    setPinnedIds((current) => (current.includes(id) ? current.filter((pinned) => pinned !== id) : [...current, id]));
  };
  const onDismiss = (id: string) => setDismissedIds((current) => (current.includes(id) ? current : [...current, id]));
  const onRestore = (id: string) => setDismissedIds((current) => current.filter((dismissed) => dismissed !== id));
  const body = (lane: "all" | "structure" | "live") => (
    <PanelShell id={`build-plan-${lane}`} label="Build plan" open bare ariaLabel={lane === "structure" ? "Build plan structure" : lane === "live" ? "Build plan live" : "Build plan"} onToggle={() => undefined}>
      <BoardBody
        projection={projection}
        lane={lane}
        narrow={input.narrow}
        pinnedIds={pinnedIds}
        onPin={onPin}
        onDismiss={onDismiss}
        onAsk={input.ended ? null : input.onAsk}
        notice={notice}
        statusLine={statusLine}
        onHide={() => setShown(false)}
        preference={preference}
        onPreference={(next) => {
          setPreference(next);
          setShown(true);
        }}
        groupedOpen={groupedOpen}
        onGrouped={() => setGroupedOpen((open) => !open)}
        onRestore={onRestore}
        onFocusButton={rememberButton}
      />
    </PanelShell>
  );
  const showLabel = placement.dock ? "Show" : `Show build plan. ${STATUS.hidden}`;
  const show = (
    <button
      type="button"
      data-glass-control
      data-build-plan-show=""
      ref={showRef}
      aria-label={`Show build plan. ${STATUS.hidden}`}
      onFocus={(event) => rememberButton(event.currentTarget)}
      onClick={() => setShown(true)}
      style={{ ...glassControl(input.narrow), cursor: "pointer" }}
    >
      {showLabel}
    </button>
  );

  if (!shown) {
    const hidden = { ...placement, status: "hidden" as const, structure: null, live: null };
    if (placement.dock) return { left: null, right: null, dock: show, placement: hidden, ended };
    if (preference === "left") return { left: show, right: null, dock: null, placement: hidden, ended };
    return { left: null, right: show, dock: null, placement: hidden, ended };
  }
  if (placement.status === "narrow" || placement.status === "shared-content" || placement.status === "stage-docked") {
    if (!placement.dock) return { left: null, right: null, dock: null, placement, ended };
    if (!railOpen) {
      return {
        left: null,
        right: null,
        dock: (
          <button
            type="button"
            data-glass-control
            data-build-plan-show=""
            aria-label={`Build plan. ${STATUS[placement.status]}`}
            onFocus={(event) => rememberButton(event.currentTarget)}
            onClick={() => setRailOpen(true)}
            style={{ ...glassControl(input.narrow), cursor: "pointer" }}
          >
            Plan
          </button>
        ),
        ended,
        placement,
      };
    }
    return { left: null, right: null, dock: body("all"), placement, ended };
  }
  if (placement.status === "both") return { left: body("structure"), right: body("live"), dock: null, placement, ended };
  if (placement.status === "left") return { left: body("all"), right: null, dock: null, placement, ended };
  return { left: null, right: body("all"), dock: null, placement, ended };
}
