"use client";

import { useState } from "react";
import { BANNED } from "@/convex/lib/draft";
import { colors, fonts } from "@/emails/theme";
import { buildPlanScene, type BuildPlanScene, type SceneEdge, type SceneNode } from "@/lib/ming-build-plan-scene";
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

// Drops any node (and its edges) carrying a banned line, so a smuggled label
// never reaches the screen even when the scene object was built by hand.
function visibleModel(model: BuildPlanScene): { nodes: SceneNode[]; edges: SceneEdge[] } {
  const nodes = model.nodes.filter((node) => ![node.label, node.role, node.detail].some((line) => BANNED.test(line)));
  const kept = (id: string) => nodes.some((node) => node.id === id);
  const edges = model.edges.filter((edge) => kept(edge.from) && kept(edge.to) && !(edge.label && BANNED.test(edge.label)));
  return { nodes, edges };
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
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialSelectedId && nodes.some((node) => node.id === initialSelectedId) ? initialSelectedId : null,
  );
  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    (initialPinnedIds ?? []).filter((id) => nodes.some((node) => node.id === id)),
  );
  if (!model || nodes.length === 0) return null;
  const focused = scene.focus?.nodes ?? [];
  const ordered = [
    ...pinnedIds.flatMap((id) => nodes.filter((node) => node.id === id)),
    ...nodes.filter((node) => !pinnedIds.includes(node.id)),
  ];
  const layout = whiteboardPoints(ordered.length, narrow);
  const selected = nodes.find((node) => node.id === selectedId) ?? null;
  const togglePin = (id: string) =>
    setPinnedIds((current) => (current.includes(id) ? current.filter((pinned) => pinned !== id) : [...current, id]));
  const pointFor = (id: string): WhiteboardPoint => {
    const index = ordered.findIndex((node) => node.id === id);
    return layout.points[index] ?? { x: 0, y: 0 };
  };
  return (
    <section aria-label={`${model.title} whiteboard`} data-layout={narrow ? "stacked" : "side"} style={frame}>
      <p style={eyebrow}>On the whiteboard</p>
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
        </svg>
        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8, flex: narrow ? undefined : "1 1 220px", minWidth: 0 }}>
          {ordered.map((node) => {
            const pinned = pinnedIds.includes(node.id);
            const onCall = focused.includes(node.id);
            return (
              <li key={node.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  aria-label={node.label}
                  aria-pressed={selected?.id === node.id}
                  onClick={() => setSelectedId(node.id)}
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
      </div>
      <ul style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
        {edges.map((edge) => (
          <li key={`${edge.from}-${edge.to}`}>{edgeText(edge, nodes)}</li>
        ))}
      </ul>
    </section>
  );
}
