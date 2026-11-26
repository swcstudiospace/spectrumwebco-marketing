import { BANNED } from "@/convex/lib/draft";
import type { SceneFocus } from "@/lib/call-scene";
import type { BuildPlanScene } from "@/lib/ming-build-plan-scene";
import type { TranscriptLine } from "@/lib/room-events";

// Floating build-plan board. Every string is catalogue or draft-card text.
// Speech only decides grounding. The model may name ids; it never writes a row.

export const BOARD_CAP = 8;

const DRAFT_BEAT_FIELDS = ["goal", "constraints", "candidateArchitecture", "firstSlice", "observedOnScreen"] as const;

export type BoardBeat = { id: string; text: string };

// Field name, not list position. A goal that arrives after constraints must
// not move a pin that was saved against the constraints note.
export function boardDraftBeats(
  card?: Partial<Record<(typeof DRAFT_BEAT_FIELDS)[number], string | undefined>> | null,
): BoardBeat[] {
  if (!card) return [];
  const beats: BoardBeat[] = [];
  for (const field of DRAFT_BEAT_FIELDS) {
    const text = card[field];
    if (typeof text === "string" && text.trim()) beats.push({ id: `beat:${field}`, text });
  }
  return beats;
}

// An empty join has a next checklist question and nothing else. That question
// is not a discussed note, so the board stays in the listening state.
export function boardChecklistLine(hasContent: boolean, next: string | null): string | null {
  return hasContent ? next : null;
}

// Model focus plus the saved notes actually shown. A new or edited note
// changes this even when Ming has not selected a node, so the room can show
// the transient update notice.
export function boardNoticeKey(focus?: SceneFocus | null, beats?: readonly BoardBeat[]): string {
  const nodes = (focus?.nodes ?? []).join(",");
  const pattern = focus?.pattern ?? "";
  const notes = (beats ?? []).map((beat) => `${beat.id}=${beat.text}`).join("\n");
  return `${nodes}|${pattern}|${notes}`;
}

export type BoardKind = "structure" | "decision" | "question" | "emphasis" | "change" | "risk";
export type BoardGrounding = "mentioned" | "catalogue" | "tentative";
export type BoardEmphasis = "now" | "next" | "settled";
export type BoardLane = "structure" | "live";

export type BoardBlock = {
  id: string;
  kind: BoardKind;
  lane: BoardLane;
  text: string;
  grounding: BoardGrounding;
  emphasis: BoardEmphasis;
  speaker: "ming" | "visitor" | null;
  lineId: string | null;
};

export type BoardProjection = {
  blocks: BoardBlock[];
  grouped: BoardBlock[];
  dismissed: BoardBlock[];
  listening: boolean;
};

const CHANGE_TEXT = "Plan emphasis updated.";
// Secret-shaped text is scrubbed before it can render. Whitespace is
// normalised to single spaces in `allowed` first, so spaced forms such as
// "api  key", tab/newline separators, and "sk live" are caught alongside the
// canonical "sk_live_"/"sk-live-" shapes (WR-03).
const SECRET = /(?:\bsk[_-][a-z0-9]|\bsk\s+live\b|\bsk[_-]live\b|api[ _-]?key\b|bearer\s+\S|\btoken\s*[:=]|\btoken\s+\S)/i;

function allowed(text: string): boolean {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (!trimmed) return false;
  if (BANNED.test(trimmed) || SECRET.test(trimmed)) return false;
  return true;
}

function mention(text: string, lines: readonly TranscriptLine[]): Pick<BoardBlock, "grounding" | "speaker" | "lineId"> {
  const needle = text.trim().toLowerCase();
  if (needle.length < 3) return { grounding: "catalogue", speaker: null, lineId: null };
  for (const line of lines) {
    if (!line.final) continue;
    if (line.text.toLowerCase().includes(needle)) {
      return { grounding: "mentioned", speaker: line.who, lineId: line.id };
    }
  }
  return { grounding: "catalogue", speaker: null, lineId: null };
}

function block(
  partial: Omit<BoardBlock, "grounding" | "speaker" | "lineId">,
  lines: readonly TranscriptLine[],
  focused: boolean,
): BoardBlock | null {
  if (!allowed(partial.text)) return null;
  const heard = mention(partial.text, lines);
  const grounding: BoardGrounding = heard.grounding === "mentioned" ? "mentioned" : focused ? "tentative" : "catalogue";
  return { ...partial, grounding, speaker: heard.speaker, lineId: heard.lineId };
}

function riskKind(text: string, fallback: BoardKind): BoardKind {
  return /\brisks?\b/i.test(text) ? "risk" : fallback;
}

export function projectBoard(input: {
  scene: BuildPlanScene | null;
  lines?: readonly TranscriptLine[];
  focus?: SceneFocus | null;
  pinnedIds?: readonly string[];
  dismissedIds?: readonly string[];
  checklistLine?: string | null;
  changed?: boolean;
  beats?: readonly BoardBeat[];
}): BoardProjection {
  const lines = input.lines ?? [];
  const focusNodes = new Set(input.focus?.nodes ?? []);
  const knownNodes = new Set(input.scene?.nodes.map((node) => node.id) ?? []);
  for (const id of focusNodes) {
    if (!knownNodes.has(id)) focusNodes.delete(id);
  }
  const focusPattern = input.focus?.pattern ?? null;
  const rows: BoardBlock[] = [];
  const scene = input.scene;

  if (scene) {
    const title = block(
      { id: "title", kind: "structure", lane: "structure", text: scene.title, emphasis: "settled" },
      lines,
      false,
    );
    if (title) rows.push(title);
    scene.patterns.forEach((pattern, index) => {
      const row = block(
        {
          id: `pattern:${index}`,
          kind: riskKind(pattern, "structure"),
          lane: riskKind(pattern, "structure") === "risk" ? "live" : "structure",
          text: pattern,
          emphasis: focusPattern === pattern ? "now" : "settled",
        },
        lines,
        focusPattern === pattern,
      );
      if (row) rows.push(row);
    });
    const labelOf = new Map(scene.nodes.map((node) => [node.id, node.label]));
    for (const node of scene.nodes) {
      const focused = focusNodes.has(node.id);
      const row = block(
        {
          id: node.id,
          kind: "structure",
          lane: "structure",
          text: node.label,
          emphasis: focused ? "now" : "settled",
        },
        lines,
        focused,
      );
      if (row) rows.push(row);
    }
    for (const edge of scene.edges) {
      const from = labelOf.get(edge.from);
      const to = labelOf.get(edge.to);
      if (!from || !to) continue;
      const text = edge.label ? `${from} ${edge.label} ${to}` : `${from} then ${to}`;
      const row = block(
        { id: `edge:${edge.from}:${edge.to}`, kind: "structure", lane: "structure", text, emphasis: "settled" },
        lines,
        false,
      );
      if (row) rows.push(row);
    }
    for (const alternative of scene.alternatives) {
      if (!alternative.chosen) continue;
      const row = block(
        {
          id: `shape:${alternative.id}`,
          kind: "decision",
          lane: "live",
          text: alternative.label,
          emphasis: "now",
        },
        lines,
        false,
      );
      if (row) rows.push(row);
    }
    scene.confirmations.forEach((text, index) => {
      const row = block(
        { id: `confirm:${index}`, kind: "decision", lane: "live", text, emphasis: "settled" },
        lines,
        false,
      );
      if (row) rows.push(row);
    });
    scene.openQuestions.forEach((text, index) => {
      const row = block(
        { id: `question:${index}`, kind: "question", lane: "live", text, emphasis: "settled" },
        lines,
        false,
      );
      if (row) rows.push(row);
    });
  }

  const beatSource: readonly BoardBeat[] =
    input.beats ??
    scene?.draftBeats ??
    (scene ? scene.draftLines.map((text, index) => ({ id: `beat:${index}`, text })) : []);
  for (const beat of beatSource) {
    const kind = riskKind(beat.text, "decision");
    const row = block({ id: beat.id, kind, lane: "live", text: beat.text, emphasis: "settled" }, lines, false);
    if (row) rows.push(row);
  }

  if (input.checklistLine) {
    const row = block(
      { id: "checklist", kind: "question", lane: "live", text: input.checklistLine, emphasis: "next" },
      lines,
      false,
    );
    if (row) rows.push(row);
  }
  if (input.changed) {
    rows.push({
      id: "change:notice",
      kind: "change",
      lane: "live",
      text: CHANGE_TEXT,
      grounding: "catalogue",
      emphasis: "now",
      speaker: null,
      lineId: null,
    });
  }

  const dismissedIds = new Set(input.dismissedIds ?? []);
  const pinned = new Set(input.pinnedIds ?? []);
  const dismissed = rows.filter((row) => dismissedIds.has(row.id));
  const visible = rows.filter((row) => !dismissedIds.has(row.id));
  const rank = (row: BoardBlock): number => {
    if (row.id === "change:notice") return 0;
    if (pinned.has(row.id)) return 1;
    if (row.emphasis === "now") return 2;
    if (row.emphasis === "next") return 3;
    if (row.grounding === "mentioned") return 4;
    return 5;
  };
  const ordered = [...visible].sort((a, b) => rank(a) - rank(b));
  const kept: BoardBlock[] = [];
  const grouped: BoardBlock[] = [];
  for (const row of ordered) {
    const sticky = row.id === "change:notice" || pinned.has(row.id);
    if (sticky || kept.length < BOARD_CAP) kept.push(row);
    else grouped.push(row);
  }
  const listening = kept.length === 0 && grouped.length === 0 && dismissed.length === 0;
  return { blocks: kept, grouped, dismissed, listening };
}
