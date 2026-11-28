import { describe, expect, it } from "vitest";
import type { BuildPlanScene } from "./ming-build-plan-scene";
import { buildPlanScene } from "./ming-build-plan-scene";
import type { TranscriptLine } from "./room-events";
import { boardChecklistLine, boardDraftBeats, boardNoticeKey, projectBoard } from "./build-plan-board";

function line(id: string, text: string, final = true): TranscriptLine {
  return { id, who: "visitor", text, final, interrupted: false, index: 0 };
}

function sceneWith(count: number, labelAt?: (index: number) => string): BuildPlanScene {
  const nodes = Array.from({ length: count }, (_, index) => ({
    id: `n${index}`,
    label: labelAt ? labelAt(index) : `Step ${index + 1}`,
    role: "role",
    detail: "detail",
  }));
  return {
    planId: "video-intake",
    title: "Intake",
    nodes,
    edges: [],
    patterns: [],
    alternatives: [
      { id: "a", label: "Shape A", spoken: "a", chosen: false },
      { id: "b", label: "Shape B", spoken: "b", chosen: false },
    ],
    openQuestions: [],
    confirmations: [],
    draftLines: [],
  };
}

describe("projectBoard", () => {
  it("drops an unknown focus id and a banned line", () => {
    const scene = sceneWith(2, (index) => (index === 0 ? "A price note" : "Intake form"));
    const board = projectBoard({
      scene,
      focus: { nodes: ["n1", "missing-node"] },
    });
    const ids = board.blocks.map((block) => block.id);
    expect(ids).not.toContain("missing-node");
    expect(board.blocks.some((block) => block.text.toLowerCase().includes("price"))).toBe(false);
    expect(ids).toContain("n1");
  });

  it("drops a secret-shaped beat", () => {
    const scene = sceneWith(1);
    scene.draftLines = ["api key sk-live-secret"];
    const board = projectBoard({ scene });
    expect(board.blocks.some((block) => block.text.includes("sk-"))).toBe(false);
  });

  it("drops spaced and non-canonical secret-shaped beats", () => {
    const cases = ["api key alone", "api  key with spaces", "api\tkey tabbed", "sk_live_x42", "sk live spaced", "token hunter2"];
    for (const text of cases) {
      const scene = sceneWith(1);
      scene.draftLines = [text];
      const board = projectBoard({ scene });
      expect(board.blocks.some((block) => block.text === text), text).toBe(false);
      expect(JSON.stringify(board), text).not.toContain("sk_live");
    }
  });

  it("keeps a pin and a dismissal across the next focus", () => {
    const scene = sceneWith(10);
    const pinned = projectBoard({
      scene,
      pinnedIds: ["n9"],
      focus: { nodes: ["n0"] },
    });
    expect(pinned.blocks.some((block) => block.id === "n9")).toBe(true);
    expect(pinned.grouped.some((block) => block.id === "n9")).toBe(false);

    const dismissed = projectBoard({
      scene,
      dismissedIds: ["n0"],
      focus: { nodes: ["n0"] },
    });
    expect(dismissed.blocks.some((block) => block.id === "n0")).toBe(false);
    expect(dismissed.grouped.some((block) => block.id === "n0")).toBe(false);

    const restored = projectBoard({
      scene,
      dismissedIds: [],
      focus: { nodes: ["n0"] },
    });
    expect(restored.blocks.some((block) => block.id === "n0")).toBe(true);
  });

  it("grounds a block from a final line only", () => {
    const scene = sceneWith(1, () => "Intake form");
    for (const lines of [[], [line("partial", "Please open the Intake form", false)]]) {
      const catalogue = projectBoard({ scene, lines }).blocks.find((block) => block.id === "n0");
      expect(catalogue?.grounding).toBe("catalogue");
      expect(catalogue?.speaker).toBeNull();
      expect(catalogue?.lineId).toBeNull();
    }

    const partial = projectBoard({
      scene,
      lines: [line("L1", "Please open the Intake form", false)],
      focus: { nodes: ["n0"] },
    });
    const pending = partial.blocks.find((block) => block.id === "n0");
    expect(pending?.grounding).toBe("tentative");
    expect(pending?.lineId).toBeNull();

    const heard = projectBoard({
      scene,
      lines: [line("L2", "Please open the Intake form", true)],
    });
    const block = heard.blocks.find((row) => row.id === "n0");
    expect(block?.grounding).toBe("mentioned");
    expect(block?.speaker).toBe("visitor");
    expect(block?.lineId).toBe("L2");
  });

  it("listens with no fabricated rows when there is no plan", () => {
    const next = "What is the one job the product must do?";
    const board = projectBoard({ scene: null, lines: [], beats: [], checklistLine: boardChecklistLine(false, next) });
    expect(boardChecklistLine(false, next)).toBeNull();
    expect(board.listening).toBe(true);
    expect(board.blocks).toEqual([]);
  });

  it("keeps a saved note on the same beat when an earlier field arrives", () => {
    const constraints = { id: "beat:constraints", text: "Only the crew may use it" };
    const before = projectBoard({ scene: null, beats: [constraints], pinnedIds: [constraints.id] });
    expect(before.blocks.map((block) => block.id)).toEqual([constraints.id]);

    const after = projectBoard({
      scene: null,
      beats: [{ id: "beat:goal", text: "One recap lands" }, constraints],
      pinnedIds: [constraints.id],
    });
    expect(after.blocks.find((block) => block.id === constraints.id)?.text).toBe(constraints.text);
    expect(after.blocks.find((block) => block.text === "One recap lands")?.id).toBe("beat:goal");
  });

  it("changes the update notice when a saved note changes and nothing is focused", () => {
    const quiet = { nodes: [] as string[], pattern: undefined };
    const first = boardDraftBeats({ goal: "One recap lands" });
    const edited = boardDraftBeats({ goal: "The recap stays editable" });
    expect(boardNoticeKey(quiet, [])).toBe(boardNoticeKey(quiet, []));
    expect(boardNoticeKey(quiet, first)).not.toBe(boardNoticeKey(quiet, []));
    expect(boardNoticeKey(quiet, edited)).not.toBe(boardNoticeKey(quiet, first));
  });

  it("shows saved notes before a plan is selected", () => {
    const beats = boardDraftBeats({ constraints: "Only the crew may use it" });
    const board = projectBoard({ scene: null, beats, checklistLine: boardChecklistLine(beats.length > 0, "Who uses it?") });
    expect(board.listening).toBe(false);
    expect(board.blocks.some((block) => block.id === "beat:constraints" && block.text === "Only the crew may use it")).toBe(true);
    expect(board.blocks.some((block) => block.id === "checklist")).toBe(true);
  });

  it("puts structure and the chosen shape on one catalogue scene", () => {
    const scene = buildPlanScene("video-intake", { planId: "video-intake", shapeChoice: "a", goal: "One recap lands" });
    expect(scene).not.toBeNull();
    const board = projectBoard({ scene, checklistLine: "What should the first slice do?" });
    expect(board.blocks.some((block) => block.lane === "structure" && block.id === "title")).toBe(true);
    expect(board.blocks.some((block) => block.id === "shape:a" && block.lane === "live")).toBe(true);
    expect(board.blocks.some((block) => block.id === "checklist" && block.emphasis === "next")).toBe(true);
    expect(board.blocks.some((block) => block.text.includes("Shape B"))).toBe(false);
  });
});
