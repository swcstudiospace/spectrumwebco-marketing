import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { projectBoard } from "@/lib/build-plan-board";
import { acceptGenuiScene } from "@/lib/call-scene";
import { buildPlanScene } from "@/lib/ming-build-plan-scene";
import { stageLayout } from "@/lib/stage-float";
import { boardFocusMemory, boardKeyAction, endedBoardSnapshot, makeFrozenBoard, shouldRestoreBoardFocus, stripTransientNotice, useFloatingBoard } from "@/components/draft/BuildPlanBoard";
import type { StageLayoutResult } from "@/lib/stage-float";
import type { BoardPreference } from "@/lib/board-layout";
import type { BuildPlanScene } from "@/lib/ming-build-plan-scene";
import { must } from "@/lib/must";

const el = React.createElement;

function view(input: {
  scene: BuildPlanScene | null;
  shown?: boolean;
  narrow?: boolean;
  presenting?: boolean;
  mingPresent?: boolean;
  preference?: BoardPreference;
  failed?: boolean;
  groupedOpen?: boolean;
}) {
  const narrow = input.narrow ?? false;
  const presenting = input.presenting ?? false;
  const layout: StageLayoutResult | null = stageLayout({ W: narrow ? 390 : 1280, H: 720, narrow, presenting });
  function Host() {
    const board = useFloatingBoard({
      joined: true,
      scene: input.scene,
      lines: [],
      layout,
      presenting,
      mingPresent: input.mingPresent ?? true,
      narrow,
      onAsk: () => true,
      failed: input.failed,
      initialShown: input.shown ?? true,
      initialPreference: input.preference,
      initialGroupedOpen: input.groupedOpen,
      checklistLine: null,
    });
    return el(
      "div",
      null,
      el("div", { "data-slot": "left" }, board.left),
      el("div", { "data-slot": "right" }, board.right),
      el("div", { "data-slot": "dock" }, board.dock),
    );
  }
  return renderToStaticMarkup(el(Host, {}));
}

describe("BuildPlanBoard", () => {
  it("starts on the right with the catalogue plan and no call controls", () => {
    const markup = view({ scene: buildPlanScene("video-intake") });
    expect(markup).toContain("Hide build plan");
    expect(markup).toContain("Catalogue");
    expect(markup.indexOf("data-slot=\"right\"")).toBeLessThan(markup.indexOf("Hide build plan"));
    expect(markup).not.toContain("Mute");
    expect(markup).not.toContain("Leave");
  });

  it("listens without inventing a plan when none is selected", () => {
    const markup = view({ scene: null });
    expect(markup).toContain("Listening for the build plan");
    expect(markup).not.toContain("Catalogue");
  });

  it("docks with a text status when Ming is missing or the stage is narrow", () => {
    const missing = view({ scene: buildPlanScene("video-intake"), mingPresent: false });
    expect(missing).toContain("stage-docked");
    expect(missing).toContain(">Plan<");
    expect(missing).not.toContain("Hide build plan");
    const narrow = view({ scene: buildPlanScene("video-intake"), narrow: true });
    expect(narrow).toContain('aria-label="Build plan. Board is docked because the stage is narrow."');
    expect(narrow).toContain(">Plan<");
  });

  it("keeps pin and dismiss on steps that were grouped past the cap", () => {
    const scene = buildPlanScene("video-intake");
    const grouped = projectBoard({ scene }).grouped;
    expect(grouped.length).toBeGreaterThan(0);
    const markup = view({ scene, groupedOpen: true });
    for (const block of grouped) {
      expect(markup).toContain(`data-board-block="${block.id}"`);
      expect(markup).toContain(`Dismiss ${block.text}`);
      expect(markup).toContain(`Pin ${block.text}`);
    }
    expect(markup).toContain('data-board-control="pin"');
  });

  it("collapses on Escape only when focus is inside the board", () => {
    expect(boardKeyAction("Escape", true)).toBe("collapse");
    expect(boardKeyAction("Escape", false)).toBe("passthrough");
    expect(boardKeyAction("Enter", true)).toBe("passthrough");
  });

  it("forgets a board button once focus leaves it", () => {
    expect(boardFocusMemory({ connected: true, holdsFocus: false, next: "page" })).toBe("clear");
    expect(boardFocusMemory({ connected: true, holdsFocus: false, next: "plain" })).toBe("clear");
    expect(boardFocusMemory({ connected: false, holdsFocus: false, next: "page" })).toBe("clear");
  });

  it("restores focus only for a button removed while it held focus", () => {
    expect(boardFocusMemory({ connected: true, holdsFocus: true, next: "plain" })).toBe("keep");
    expect(boardFocusMemory({ connected: true, holdsFocus: false, next: "board" })).toBe("keep");
    expect(boardFocusMemory({ connected: false, holdsFocus: false, next: "plain" })).toBe("keep");
    expect(shouldRestoreBoardFocus({ remembered: true, detached: true, active: "body" })).toBe(true);
    expect(shouldRestoreBoardFocus({ remembered: false, detached: true, active: "body" })).toBe(false);
    expect(shouldRestoreBoardFocus({ remembered: true, detached: false, active: "body" })).toBe(false);
    expect(shouldRestoreBoardFocus({ remembered: true, detached: true, active: "other" })).toBe(false);
  });

  it("keeps the visible plan and says so when generation fails", () => {
    const markup = view({ scene: buildPlanScene("video-intake"), failed: true });
    expect(markup).toContain("Showing the last plan.");
    expect(markup).toContain("Hide build plan");
  });

  it("keeps the last plan when a reply names a different plan", () => {
    expect(acceptGenuiScene("video-intake", "member-dashboard")).toBe(false);
    expect(acceptGenuiScene("video-intake", "video-intake")).toBe(true);
    expect(acceptGenuiScene("video-intake", null)).toBe(true);
  });

  it("escapes catalogue text instead of rendering it as markup", () => {
    const scene = buildPlanScene("video-intake");
    const marked = scene
      ? { ...scene, nodes: [{ ...must(scene.nodes[0], "intake node"), label: "<b>Intake</b>" }, ...scene.nodes.slice(1)] }
      : null;
    const markup = view({ scene: marked });
    expect(markup).toContain("&lt;b&gt;Intake&lt;/b&gt;");
    expect(markup).not.toContain("<b>Intake</b>");
  });

  it("names the two both-mode panels distinctly and keeps the single name", () => {
    const both = view({ scene: buildPlanScene("video-intake"), preference: "both" });
    expect(both).toContain('aria-label="Build plan structure"');
    expect(both).toContain('aria-label="Build plan live"');
    const single = view({ scene: buildPlanScene("video-intake") });
    expect(single).toContain('aria-label="Build plan"');
    expect(single).not.toContain("Build plan structure");
    expect(single).not.toContain("Build plan live");
  });

  it("does not freeze the transient change notice into the ended board", () => {
    const scene = buildPlanScene("video-intake");
    const live = projectBoard({ scene, changed: true });
    expect(live.blocks.some((block) => block.id === "change:notice")).toBe(true);
    const frozen = makeFrozenBoard({ projection: live, pinnedIds: [], groupedOpen: false, shown: true });
    expect(frozen.projection.blocks.some((block) => block.id === "change:notice")).toBe(false);
    expect(frozen.projection.blocks.length).toBeGreaterThan(0);
    const onlyNotice = stripTransientNotice(live);
    expect(onlyNotice.blocks.some((block) => block.id === "change:notice")).toBe(false);
  });

  it("respects hide on the ended stage", () => {
    const scene = buildPlanScene("video-intake");
    const live = projectBoard({ scene, changed: false });
    const hidden = makeFrozenBoard({ projection: live, pinnedIds: [], groupedOpen: false, shown: false });
    expect(endedBoardSnapshot({ key: 7, board: hidden }, 7)).toBeNull();
    const visible = makeFrozenBoard({ projection: live, pinnedIds: [], groupedOpen: false, shown: true });
    expect(endedBoardSnapshot({ key: 7, board: visible }, 7)).not.toBeNull();
    expect(endedBoardSnapshot({ key: 7, board: visible }, 8)).toBeNull();
    expect(endedBoardSnapshot(null, 7)).toBeNull();
  });
});
