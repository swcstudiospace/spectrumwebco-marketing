import { describe, expect, it, vi } from "vitest";
import { must } from "@/lib/must";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildCallScene, type CallScene } from "./call-scene";
import { buildPlanScene } from "./ming-build-plan-scene";
import { lookupPlan } from "./ming-plans";
import { DISCOVERY_CHECKLIST } from "./discovery-checklist";
import { CallWhiteboard, revalidateSelection, whiteboardAskText, whiteboardPoints } from "../components/draft/CallWhiteboard";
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
        nodes: [ { ...must(model.nodes[0], "model node"), label: "The price is $500 a week" }, ...model.nodes.slice(1) ],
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

  it("stacks every layout with 44px targets on narrow", () => {
    const { scene } = sceneWithModel();
    const narrow = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: true, onAsk: () => true }));
    expect(narrow).toContain('data-layout="stacked"');
    expect(narrow).toContain("min-height:44px");
    const wide = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    expect(wide).toContain('data-layout="stacked"');
    expect(wide).not.toContain("min-height:44px");
  });

  it("starts open with a toggle wired to the panel body", () => {
    const { scene } = sceneWithModel();
    const markup = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    expect(markup).toContain('aria-label="On the whiteboard"');
    expect(markup).toContain('aria-expanded="true"');
    expect(markup).toContain('aria-controls="call-whiteboard-body"');
    expect(markup).toContain('id="call-whiteboard-body"');
  });
});

describe("whiteboardPoints", () => {
  it("stacks nodes in one column", () => {
    const tall = whiteboardPoints(4);
    expect(tall.points).toHaveLength(4);
    expect(new Set(tall.points.map((point) => point.x)).size).toBe(1);
    expect(whiteboardPoints(0).points).toHaveLength(0);
  });
});

describe("CallWhiteboard focus", () => {
  function focusedScene(): CallScene {
    const { scene } = sceneWithModel();
    const model = scene.sceneModel;
    expect(model).not.toBeNull();
    if (!model) return scene;
    const nodeId = model.nodes[2]?.id;
    const pattern = model.patterns[0];
    expect(nodeId).toBeTruthy();
    expect(pattern).toBeTruthy();
    if (nodeId && pattern) {
      scene.focus = {
        plan: "rag-assistant",
        pattern,
        alternative: "b",
        nodes: [nodeId],
        checklist: 0,
        chapter: "how-we-build",
      };
    }
    return scene;
  }

  it("surfaces the focused plan, pattern, checklist and chapter from catalogue text", () => {
    const scene = focusedScene();
    const markup = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    expect(markup).toContain("Talking about:");
    expect(markup).toContain(lookupPlan("rag-assistant")?.title ?? "");
    for (const pattern of scene.sceneModel?.patterns ?? []) {
      expect(markup).toContain(pattern);
    }
    expect(markup).toContain("On the call");
    expect(markup).toContain("Up next:");
    expect(markup).toContain(DISCOVERY_CHECKLIST[0]?.question ?? "");
    expect(markup).toContain("Chapter on the call:");
    expect(markup).toContain("How we build");
  });

  it("orders pinned before focused before the rest", () => {
    const scene = focusedScene();
    const ids = (scene.sceneModel?.nodes ?? []).map((node) => node.id);
    const labelOf = (id: string) => scene.sceneModel?.nodes.find((node) => node.id === id)?.label ?? id;
    const markup = renderToStaticMarkup(
      el(CallWhiteboard, { scene, narrow: false, onAsk: () => true, initialPinnedIds: [ids[0] ?? ""] }),
    );
    const pos = (id: string) => markup.indexOf(`aria-label="${labelOf(id)}"`);
    expect(pos(ids[0] ?? "")).toBeGreaterThan(-1);
    expect(pos(ids[0] ?? "")).toBeLessThan(pos(ids[2] ?? ""));
    expect(pos(ids[2] ?? "")).toBeLessThan(pos(ids[1] ?? ""));
  });

  it("ignores focus values outside the allowlists", () => {
    const { scene } = sceneWithModel();
    scene.focus = {
      plan: "not-a-plan",
      pattern: "Not a pattern",
      alternative: "c" as "a",
      nodes: ["nope-n9"],
      checklist: 99,
      chapter: "nope",
    };
    const markup = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    expect(markup).not.toContain("Talking about:");
    expect(markup).not.toContain("Up next:");
    expect(markup).not.toContain("Chapter on the call:");
    expect(markup).not.toContain("On the call");
  });

  it("marks the selected node with aria-current and keeps toggle semantics on pins", () => {
    const { scene } = sceneWithModel();
    const nodes = scene.sceneModel?.nodes ?? [];
    const picked = renderToStaticMarkup(
      el(CallWhiteboard, { scene, narrow: false, onAsk: () => true, initialSelectedId: nodes[1]?.id ?? "" }),
    );
    expect(picked).toContain(`aria-label="${nodes[1]?.label}" aria-current="true"`);
    expect(picked).not.toContain("aria-pressed=\"true\"");
    expect(picked.split("aria-pressed").length - 1).toBe(nodes.length);
  });

  it("draws one glyph per node at the layout points", () => {
    const { scene } = sceneWithModel();
    const markup = renderToStaticMarkup(el(CallWhiteboard, { scene, narrow: false, onAsk: () => true }));
    expect(markup.split("<circle").length - 1).toBe(4);
    for (const point of whiteboardPoints(4).points) {
      expect(markup).toContain(`cx="${point.x}"`);
      expect(markup).toContain(`cy="${point.y}"`);
    }
    expect(markup).toContain("clip-path:inset(50%)");
  });
});

describe("revalidateSelection", () => {
  it("drops vanished pins and selection, keeping the reference when valid", () => {
    const current = { selectedId: "a-n1", pinnedIds: ["a-n0", "gone"] };
    expect(revalidateSelection(current, ["a-n0", "a-n1"])).toEqual({ selectedId: "a-n1", pinnedIds: ["a-n0"] });
    const valid = { selectedId: "a-n1", pinnedIds: ["a-n0"] };
    expect(revalidateSelection(valid, ["a-n0", "a-n1"])).toBe(valid);
    expect(revalidateSelection(valid, ["a-n0"])).toEqual({ selectedId: null, pinnedIds: ["a-n0"] });
  });
});
