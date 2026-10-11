import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildCallScene, type CallScene } from "./call-scene";
import { buildPlanScene } from "./ming-build-plan-scene";
import { CallWhiteboard, whiteboardAskText, whiteboardPoints } from "../components/draft/CallWhiteboard";

const el = React.createElement;

function sceneWithModel(): { scene: CallScene; labels: string[]; role: string } {
  const scene = buildCallScene({ planId: "video-intake" });
  const model = buildPlanScene("video-intake", { goal: "One recap lands" });
  expect(model).not.toBeNull();
  if (model) scene.sceneModel = model;
  const labels = (model?.nodes ?? []).map((node) => node.label);
  const role = model?.nodes[1]?.role ?? "";
  expect(labels).toHaveLength(4);
  expect(role).toBeTruthy();
  return { scene, labels, role };
}

describe("CallWhiteboard", () => {
  it("renders one labelled button per node plus the SVG diagram", () => {
    const { scene, labels } = sceneWithModel();
    const markup = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    for (const label of labels) {
      expect(markup).toContain(`aria-label="${label}"`);
    }
    expect(markup).toContain("<svg");
    expect(markup).toContain("<line");
    expect(markup).toContain("architecture diagram");
  });

  it("reveals the role for the selected node and hides it otherwise", () => {
    const { scene, role } = sceneWithModel();
    const nodeId = scene.sceneModel?.nodes[1]?.id ?? "";
    const plain = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    expect(plain).not.toContain(role);
    expect(plain).toContain("Pick a step above");
    const picked = renderToStaticMarkup(
      el(CallWhiteboard, { scene, narrow: false, onAsk: () => true, initialSelectedId: nodeId }),
    );
    expect(picked).toContain(role);
    expect(picked).toContain("aria-live=\"polite\"");
  });

  it("moves a pinned item first with a Pinned marker", () => {
    const { scene, labels } = sceneWithModel();
    const pinnedId = scene.sceneModel?.nodes[2]?.id ?? "";
    const markup = renderToStaticMarkup(
      el(CallWhiteboard, { scene, narrow: false, onAsk: () => true, initialPinnedIds: [pinnedId] }),
    );
    expect(markup).toContain("Pinned");
    const pinnedPos = markup.indexOf(`aria-label="${labels[2]}"`);
    const firstPos = markup.indexOf(`aria-label="${labels[0]}"`);
    expect(pinnedPos).toBeGreaterThan(-1);
    expect(firstPos).toBeGreaterThan(-1);
    expect(pinnedPos).toBeLessThan(firstPos);
  });

  it("asks Ming through the channel and renders no ask button without it", () => {
    const { scene } = sceneWithModel();
    const nodeId = scene.sceneModel?.nodes[0]?.id ?? "";
    const label = scene.sceneModel?.nodes[0]?.label ?? "";
    expect(whiteboardAskText(label)).toBe(`Can we look at ${label}?`);
    const asked = vi.fn(() => true);
    const withAsk = renderToStaticMarkup(
      el(CallWhiteboard, { scene, narrow: false, onAsk: asked, initialSelectedId: nodeId }),
    );
    expect(withAsk).toContain("Ask Ming about this");
    const withoutAsk = renderToStaticMarkup(
      el(CallWhiteboard, { scene, narrow: false, onAsk: null, initialSelectedId: nodeId }),
    );
    expect(withoutAsk).not.toContain("Ask Ming about this");
    expect(withoutAsk).toContain(`aria-label="${label}"`);
  });

  it("drops a BANNED-tripping node and keeps the rest", () => {
    const { scene, labels } = sceneWithModel();
    const model = scene.sceneModel;
    expect(model).not.toBeNull();
    if (!model) return;
    const poisoned: CallScene = {
      ...scene,
      sceneModel: {
        ...model,
        nodes: [ { ...model.nodes[0], label: "The price is $500 a week" }, ...model.nodes.slice(1) ],
      },
    };
    const markup = renderToStaticMarkup(el(CallWhiteboard, { scene: poisoned, narrow: false, onAsk: () => true }));
    expect(markup).not.toContain("$500");
    for (const label of labels.slice(1)) {
      expect(markup).toContain(`aria-label="${label}"`);
    }
  });

  it("renders nothing without a plan scene", () => {
    const scene = buildCallScene();
    expect(renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }))).toBe("");
  });

  it("marks narrow and wide layouts with 44px targets on narrow", () => {
    const { scene } = sceneWithModel();
    const narrow = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: true, onAsk: () => true }));
    expect(narrow).toContain('data-layout="stacked"');
    expect(narrow).toContain("min-height:44px");
    const wide = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    expect(wide).toContain('data-layout="side"');
    expect(wide).not.toContain("min-height:44px");
  });
});

describe("whiteboardPoints", () => {
  it("stacks narrow nodes in one column and spreads wide nodes in one row", () => {
    const tall = whiteboardPoints(4, true);
    expect(tall.points).toHaveLength(4);
    expect(new Set(tall.points.map((point) => point.x)).size).toBe(1);
    const flat = whiteboardPoints(4, false);
    expect(flat.points).toHaveLength(4);
    expect(new Set(flat.points.map((point) => point.y)).size).toBe(1);
    expect(whiteboardPoints(0, true).points).toHaveLength(0);
  });
});
