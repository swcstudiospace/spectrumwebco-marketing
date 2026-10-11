"use client";

import { useState } from "react";
import { BANNED } from "@/convex/lib/draft";
import { colors, fonts } from "@/emails/theme";
import { buildPlanScene, type BuildPlanScene, type SceneEdge, type SceneNode } from "@/lib/ming-build-plan-scene";
import { lookupPlan } from "@/lib/ming-plans";
import { DISCOVERY_CHECKLIST } from "@/lib/discovery-checklist";
import { chapterSlug, chapterTitle } from "@/lib/camera-deck";
import type { CallScene } from "@/lib/call-scene";

export type WhiteboardPoint = { x: number; y: number };

export type WhiteboardLayout = { points: readonly WhiteboardPoint[]; width: number; height: number };

// Pure node positions for the diagram, kept in this file so the
// node-environment test can import the component and the helper together.
// Narrow stacks the nodes in one column; wide lays them in one row.
export function whiteboardPoints(count: number, narrow: boolean): WhiteboardLayout {
  if (narrow) {
    const width = 320;
    const height = count > 0 ? count * 88 + 48 : 120;
    return {
      points: Array.from({ length: count }, (_, index) => ({ x: width / 2, y: 40 + index * 88 })),
      width,
      height,
    };
  }
  const width = count > 0 ? count * 170 + 60 : 240;
  const height = 170;
  return {
    points: Array.from({ length: count }, (_, index) => ({ x: 80 + index * 170, y: height / 2 })),
    width,
    height,
  };
}

// The AskMing channel text for a node. Exported so the room and the tests
// assert the same contract the button sends.
export function whiteboardAskText(label: string): string {
  return `Can we look at ${label}?`;
}

export type WhiteboardSelection = { selectedId: string | null; pinnedIds: string[] };

// Drops pins and the selection for nodes that left the scene (plan switch,
// new draft), keeping the same reference when everything is still valid so a
// re-validation effect never loops. Exported for tests.
export function revalidateSelection(current: WhiteboardSelection, nodeIds: readonly string[]): WhiteboardSelection {
  const pinnedIds = current.pinnedIds.filter((id) => nodeIds.includes(id));
  const selectedId = current.selectedId !== null && nodeIds.includes(current.selectedId) ? current.selectedId : null;
  return pinnedIds.length === current.pinnedIds.length && selectedId === current.selectedId
    ? current
    : { selectedId, pinnedIds };
}

// Drops any node (and its edges) carrying a banned line, so a smuggled label
// never reaches the screen even when the scene object was built by hand.
function visibleModel(model: BuildPlanScene): { nodes: SceneNode[]; edges: SceneEdge[]; patterns: string[] } {
  const nodes = model.nodes.filter((node) => ![node.label, node.role, node.detail].some((line) => BANNED.test(line)));
  const kept = (id: string) => nodes.some((node) => node.id === id);
  const edges = model.edges.filter((edge) => kept(edge.from) && kept(edge.to) && !(edge.label && BANNED.test(edge.label)));
  const patterns = model.patterns.filter((pattern) => !BANNED.test(pattern));
  return { nodes, edges, patterns };
}

function edgeText(edge: SceneEdge, nodes: SceneNode[]): string {
  const from = nodes.find((node) => node.id === edge.from)?.label ?? edge.from;
  const to = nodes.find((node) => node.id === edge.to)?.label ?? edge.to;
  return edge.label ? `${from} ${edge.label} ${to}` : `${from} flows to ${to}`;
}

const frame = {
  position: "relative",
  borderRadius: 12,
  background: colors.white,
  border: `1px solid ${colors.line}`,
  boxShadow: "0 10px 24px -16px rgba(26,15,51,0.6)",
  padding: "12px 14px",
} as const;

const eyebrow = {
  margin: "0 0 8px",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: colors.violet600,
  fontFamily: fonts.sans,
} as const;

const touch = (narrow: boolean) =>
  ({
    minHeight: narrow ? 44 : undefined,
    padding: narrow ? "10px 14px" : "6px 12px",
    fontSize: narrow ? 13 : 12,
    fontWeight: 600,
    borderRadius: 8,
    border: `1px solid ${colors.line}`,
    background: colors.white,
    color: colors.violet600,
    cursor: "pointer",
    fontFamily: fonts.sans,
  }) as const;

export function CallWhiteboard({
  scene,
  narrow,
  onAsk,
  initialSelectedId,
  initialPinnedIds,
}: {
  scene: CallScene;
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
  initialSelectedId?: string;
  initialPinnedIds?: readonly string[];
}) {
  const model = scene.sceneModel ?? (scene.planId ? buildPlanScene(scene.planId) : null);
  const { nodes, edges } = model ? visibleModel(model) : { nodes: [], edges: [] as SceneEdge[] };
  const [selection, setSelection] = useState<WhiteboardSelection>(() => ({
    selectedId: initialSelectedId && nodes.some((node) => node.id === initialSelectedId) ? initialSelectedId : null,
    pinnedIds: (initialPinnedIds ?? []).filter((id) => nodes.some((node) => node.id === id)),
  }));
  // A plan switch must not resurrect pins or a selection for nodes that are
  // no longer on screen. Render-phase adjustment (the same pattern GenDeck
  // uses for its signature reset): the key is stable per scene, so this runs
  // on scene change only, and the stable-ref bail in revalidateSelection
  // keeps it to a single re-render.
  const nodeKey = nodes.map((node) => node.id).join(",");
  const [seenKey, setSeenKey] = useState(nodeKey);
  if (seenKey !== nodeKey) {
    setSeenKey(nodeKey);
    setSelection((current) => revalidateSelection(current, nodeKey === "" ? [] : nodeKey.split(",")));
  }
  if (!model || nodes.length === 0) return null;
  const { patterns } = visibleModel(model);
  const focus = scene.focus;
  const nodeIds = nodes.map((node) => node.id);
  const focusedIds = (focus?.nodes ?? []).filter((id) => nodeIds.includes(id));
  // Visitor pins win, then the AI focus order, then scene order.
  const ordered = [
    ...selection.pinnedIds.flatMap((id) => nodes.filter((node) => node.id === id)),
    ...focusedIds.flatMap((id) => nodes.filter((node) => node.id === id && !selection.pinnedIds.includes(id))),
    ...nodes.filter((node) => !selection.pinnedIds.includes(node.id) && !focusedIds.includes(node.id)),
  ];
  // Every rendered line below is catalogue text keyed by a validated id or
  // index — never model free text. Unknown ids resolve to nothing and render
  // nothing, even for a hand-built focus object.
  const talkingAbout = focus?.plan ? (lookupPlan(focus.plan)?.title ?? null) : null;
  const chapter = focus?.chapter ? chapterSlug(focus.chapter) : null;
  const upNext =
    typeof focus?.checklist === "number" &&
    Number.isInteger(focus.checklist) &&
    focus.checklist >= 0 &&
    focus.checklist < DISCOVERY_CHECKLIST.length
      ? (DISCOVERY_CHECKLIST[focus.checklist]?.question ?? null)
      : null;
  const layout = whiteboardPoints(ordered.length, narrow);
  const selected = nodes.find((node) => node.id === selection.selectedId) ?? null;
  const togglePin = (id: string) =>
    setSelection((current) => ({
      selectedId: current.selectedId,
      pinnedIds: current.pinnedIds.includes(id) ? current.pinnedIds.filter((pinned) => pinned !== id) : [...current.pinnedIds, id],
    }));
  const pointFor = (id: string): WhiteboardPoint => {
    const index = ordered.findIndex((node) => node.id === id);
    return layout.points[index] ?? { x: 0, y: 0 };
  };
  return (
    <section aria-label={`${model.title} whiteboard`} data-layout={narrow ? "stacked" : "side"} style={frame}>
      <p style={eyebrow}>On the whiteboard</p>
      {talkingAbout ? (
        <p style={{ margin: "0 0 8px", fontSize: 12, color: colors.inkSoft, fontFamily: fonts.sans }}>
          Talking about: <strong style={{ color: colors.ink }}>{talkingAbout}</strong>
        </p>
      ) : null}
      {patterns.length > 0 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
          {patterns.map((pattern) => (
            <span key={pattern} style={{ padding: "2px 8px", borderRadius: 999, background: colors.lilac100, color: colors.violet700, fontSize: 11, fontWeight: 700, fontFamily: fonts.sans }}>
              {pattern}
              {focus?.pattern === pattern ? <span style={{ marginLeft: 4 }}>On the call</span> : null}
            </span>
          ))}
        </div>
      ) : null}
      <div style={narrow ? { display: "flex", flexDirection: "column", gap: 12 } : { display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="img"
          aria-label={`${model.title} architecture diagram`}
          style={
            narrow
              ? { width: "100%", height: "auto", display: "block" }
              : { flex: "1 1 300px", minWidth: 0, width: "100%", maxWidth: 560, height: "auto", display: "block" }
          }
        >
          {edges.map((edge) => {
            const from = pointFor(edge.from);
            const to = pointFor(edge.to);
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={colors.violet300}
                strokeWidth={2}
                aria-hidden="true"
              />
            );
          })}
          {ordered.map((node, index) => {
            const point = pointFor(node.id);
            return (
              <g key={node.id} aria-hidden="true">
                <circle cx={point.x} cy={point.y} r={13} fill={colors.violet600} />
                <text x={point.x} y={point.y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={colors.white} fontFamily={fonts.sans}>
                  {index + 1}
                </text>
                <text x={point.x} y={point.y + 30} textAnchor="middle" fontSize={11} fill={colors.ink} fontFamily={fonts.sans}>
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8, flex: narrow ? undefined : "1 1 220px", minWidth: 0 }}>
          {ordered.map((node) => {
            const pinned = selection.pinnedIds.includes(node.id);
            const onCall = focusedIds.includes(node.id);
            const current = selected?.id === node.id;
            return (
              <li key={node.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  aria-label={node.label}
                  aria-current={current ? "true" : undefined}
                  onClick={() => setSelection((previous) => ({ ...previous, selectedId: node.id }))}
                  style={{ ...touch(narrow), flex: "1 1 auto", textAlign: "left" }}
                >
                  {node.label}
                  {pinned ? (
                    <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 700, color: colors.violet700 }}>Pinned</span>
                  ) : null}
                  {onCall ? (
                    <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 700, color: colors.violet700 }}>On the call</span>
                  ) : null}
                </button>
                <button
                  type="button"
                  aria-label={pinned ? `Unpin ${node.label}` : `Pin ${node.label}`}
                  aria-pressed={pinned}
                  onClick={() => togglePin(node.id)}
                  style={touch(narrow)}
                >
                  {pinned ? "Unpin" : "Pin"}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-live="polite" style={{ marginTop: 10 }}>
        {selected ? (
          <>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: colors.ink, fontFamily: fonts.display }}>{selected.role}</p>
            <p style={{ margin: "4px 0 0", fontSize: 13, lineHeight: 1.5, color: colors.inkSoft, fontFamily: fonts.sans }}>{selected.detail}</p>
            {onAsk ? (
              <button type="button" onClick={() => onAsk(whiteboardAskText(selected.label))} style={{ ...touch(narrow), marginTop: 8 }}>
                Ask Ming about this
              </button>
            ) : null}
          </>
        ) : (
          <p style={{ margin: 0, fontSize: 12, color: colors.muted, fontFamily: fonts.sans }}>Pick a step above to see what it does on the call.</p>
        )}
        {upNext ? (
          <p style={{ margin: "8px 0 0", fontSize: 12, color: colors.inkSoft, fontFamily: fonts.sans }}>
            Up next: <strong style={{ color: colors.ink }}>{upNext}</strong>
          </p>
        ) : null}
        {chapter ? (
          <p style={{ margin: "8px 0 0", fontSize: 12, color: colors.inkSoft, fontFamily: fonts.sans }}>
            Chapter on the call: <strong style={{ color: colors.ink }}>{chapterTitle(chapter)}</strong>
          </p>
        ) : null}
      </div>
      <ul
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          clipPath: "inset(50%)",
          whiteSpace: "nowrap",
        }}
      >
        {edges.map((edge) => (
          <li key={`${edge.from}-${edge.to}`}>{edgeText(edge, nodes)}</li>
        ))}
      </ul>
    </section>
  );
}
