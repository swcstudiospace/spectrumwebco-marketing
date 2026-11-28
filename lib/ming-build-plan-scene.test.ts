import { describe, expect, it } from "vitest";
import { BANNED } from "@/convex/lib/draft";
import { must } from "@/lib/must";
import {
  buildPlanScene,
  isBuildPlanSceneBlocked,
  type BuildPlanScene,
} from "./ming-build-plan-scene";
import { BUILD_PLANS } from "./ming-plans";

const PLAN_IDS = Object.keys(BUILD_PLANS);

describe("buildPlanScene", () => {
  it("builds a 4-node, 3-edge, 2-alternative scene for every plan id", () => {
    expect(PLAN_IDS).toHaveLength(10);
    for (const id of PLAN_IDS) {
      const scene = buildPlanScene(id);
      expect(scene, id).not.toBeNull();
      expect(scene!.planId).toBe(id);
      expect(scene!.nodes).toHaveLength(4);
      expect(must(scene!.nodes[0], "scene node").id).toBe(`${id}-n0`);
      expect(scene!.edges).toHaveLength(3);
      expect(scene!.edges.map((edge) => [edge.from, edge.to])).toEqual([
        [`${id}-n0`, `${id}-n1`],
        [`${id}-n1`, `${id}-n2`],
        [`${id}-n2`, `${id}-n3`],
      ]);
      expect(must(scene!.edges[0], "scene edge").label).toBe("then");
      expect(must(scene!.edges[1], "scene edge").label).toBe("then");
      expect(must(scene!.edges[2], "scene edge").label).toBe("then");
      expect(scene!.alternatives).toHaveLength(2);
      expect(scene!.alternatives.map((alt) => alt.id)).toEqual(["a", "b"]);
      expect(scene!.patterns.length).toBeGreaterThanOrEqual(2);
      expect(scene!.patterns.length).toBeLessThanOrEqual(4);
      for (const pattern of scene!.patterns) expect(pattern).not.toMatch(BANNED);
      expect(scene!.openQuestions).toHaveLength(2);
    }
  });

  it("returns null for an unknown plan id", () => {
    expect(buildPlanScene("no-such-plan")).toBeNull();
    expect(buildPlanScene("")).toBeNull();
  });

  it("canonicalises legacy pre-rename plan ids", () => {
    expect(buildPlanScene("agent-swarm")?.planId).toBe("swarm");
    expect(buildPlanScene("agent-substrate")?.planId).toBe("substrate");
  });

  it("keeps plan-bound stored fields when the draft carries a legacy plan id", () => {
    const draft = {
      planId: "agent-substrate",
      shapeChoice: "b",
      confirmed: "Stored confirmation. Second line",
      openQuestion: "Stored open question",
      goal: "Plan-agnostic goal",
    };
    for (const id of ["substrate", "agent-substrate"]) {
      const scene = buildPlanScene(id, draft);
      expect(scene?.planId, id).toBe("substrate");
      expect(scene?.alternatives[1].chosen, id).toBe(true);
      expect(scene?.alternatives[0].chosen, id).toBe(false);
      expect(scene?.confirmations, id).toEqual(["Stored confirmation", "Second line"]);
      expect(scene?.openQuestions, id).toContain("Stored open question");
      expect(scene?.draftLines, id).toContain("Plan-agnostic goal");
    }
  });

  it("marks only the chosen shape, and none when no choice is stored", () => {
    const picked = buildPlanScene("video-intake", { planId: "video-intake", shapeChoice: "b" });
    expect(picked!.alternatives[0].chosen).toBe(false);
    expect(picked!.alternatives[1].chosen).toBe(true);
    const unpicked = buildPlanScene("video-intake");
    expect(unpicked!.alternatives.map((alt) => alt.chosen)).toEqual([false, false]);
    const invalid = buildPlanScene("video-intake", { planId: "video-intake", shapeChoice: "c" });
    expect(invalid!.alternatives.map((alt) => alt.chosen)).toEqual([false, false]);
  });

  it("marks the choice only for the plan the draft belongs to", () => {
    const other = buildPlanScene("rag-assistant", { planId: "video-intake", shapeChoice: "a" });
    expect(other!.alternatives.map((alt) => alt.chosen)).toEqual([false, false]);
    expect(other!.confirmations).toEqual([]);
  });

  it("marks nothing and shows no confirmations without a stored planId", () => {
    const scene = buildPlanScene("video-intake", {
      shapeChoice: "a",
      confirmed: "The intake form matters. The calendar stays shared.",
      goal: "Shape the intake flow",
    });
    expect(scene!.alternatives.map((alt) => alt.chosen)).toEqual([false, false]);
    expect(scene!.confirmations).toEqual([]);
    // Catalogue content and plan-agnostic beats still flow through.
    expect(scene!.planId).toBe("video-intake");
    expect(scene!.draftLines).toEqual(["Shape the intake flow"]);
  });

  it("splits a stored confirmation into lines, and stays empty without one", () => {
    const scene = buildPlanScene("rag-assistant", {
      planId: "rag-assistant",
      confirmed: "That matches. Ove confirms in writing",
    });
    expect(scene!.confirmations).toEqual(["That matches", "Ove confirms in writing"]);
    expect(buildPlanScene("rag-assistant")!.confirmations).toEqual([]);
    expect(buildPlanScene("rag-assistant", { planId: "rag-assistant", confirmed: "" })!.confirmations).toEqual([]);
  });

  it("hides another plan's confirmation text", () => {
    const scene = buildPlanScene("rag-assistant", {
      planId: "video-intake",
      confirmed: "That matches. Ove confirms in writing",
    });
    expect(scene!.confirmations).toEqual([]);
  });

  it("shows no confirmation from the draft a chooseShape plan change leaves behind", () => {
    // The fixed chooseShape drops confirmed on a plan switch, so the stored
    // draft carries the new planId, the new choice and the plan-agnostic
    // beats only: the new plan's scene marks the new choice, keeps the
    // beats, and produces no confirmation for the PDF or recap.
    const scene = buildPlanScene("rag-assistant", {
      planId: "rag-assistant",
      goal: "Ship the intake",
      shapeChoice: "b",
    });
    expect(scene!.confirmations).toEqual([]);
    expect(scene!.alternatives.map((alt) => alt.chosen)).toEqual([false, true]);
    expect(scene!.draftLines).toEqual(["Ship the intake"]);
  });

  it("appends the draft open question and carries draft beats verbatim", () => {
    const scene = buildPlanScene("member-dashboard", {
      planId: "member-dashboard",
      goal: "Replace the spreadsheet",
      openQuestion: "Who approves first?",
    });
    expect(scene!.openQuestions).toHaveLength(3);
    expect(scene!.openQuestions[2]).toBe("Who approves first?");
    expect(scene!.draftLines).toEqual(["Replace the spreadsheet"]);
  });

  it("keeps plan-agnostic notes but never another plan's question, choice, confirmations or id", () => {
    const other = buildPlanScene("rag-assistant", {
      planId: "video-intake",
      goal: "Shape the intake flow",
      openQuestion: "Who approves a new intake request?",
      shapeChoice: "a",
      confirmed: "The intake form matters. The calendar stays shared.",
    });
    expect(other!.draftLines).toEqual(["Shape the intake flow"]);
    expect(other!.openQuestions).toHaveLength(2);
    expect(other!.openQuestions).not.toContain("Who approves a new intake request?");
    expect(other!.alternatives.map((alt) => alt.chosen)).toEqual([false, false]);
    expect(other!.confirmations).toEqual([]);
    expect(other!.draftLines).not.toContain("video-intake");

    const own = buildPlanScene("video-intake", {
      planId: "video-intake",
      goal: "Shape the intake flow",
      openQuestion: "Who approves a new intake request?",
      shapeChoice: "a",
      confirmed: "The intake form matters. The calendar stays shared.",
    });
    expect(own!.draftLines).toEqual(["Shape the intake flow"]);
    expect(own!.openQuestions).toHaveLength(3);
    expect(own!.openQuestions[2]).toBe("Who approves a new intake request?");
    expect(own!.alternatives.map((alt) => alt.chosen)).toEqual([true, false]);
    expect(own!.confirmations).toEqual(["The intake form matters", "The calendar stays shared."]);
  });

  it("refuses a draft that smuggles a price or team size past storage", () => {
    expect(buildPlanScene("video-intake", { goal: "$40 and two engineers" })).toBeNull();
    expect(buildPlanScene("video-intake", { planId: "video-intake", confirmed: "Fine for $40" })).toBeNull();
  });

  it("skips empty-string beats instead of emitting blank lines", () => {
    const scene = buildPlanScene("consented-voice", { goal: "", firstSlice: "  " });
    expect(scene!.draftLines).toEqual([]);
    expect(scene!.openQuestions).toHaveLength(2);
  });

  it("builds the catalogue-only scene without a draft", () => {
    const scene = buildPlanScene("convex-and-supabase");
    expect(scene!.confirmations).toEqual([]);
    expect(scene!.draftLines).toEqual([]);
    expect(scene!.alternatives.map((alt) => alt.chosen)).toEqual([false, false]);
  });
});

describe("isBuildPlanSceneBlocked", () => {
  it("passes every catalogue scene and catches a smuggled line", () => {
    for (const id of PLAN_IDS) {
      const scene = buildPlanScene(id);
      expect(isBuildPlanSceneBlocked(scene!)).toBe(false);
    }
    const clean = buildPlanScene("video-intake")!;
    const smuggled: BuildPlanScene = {
      ...clean,
      draftLines: ["Fine for $40"],
    };
    expect(isBuildPlanSceneBlocked(smuggled)).toBe(true);
  });

  it("never lets a plan or shape line carry a price, date or team size", () => {
    for (const plan of Object.values(BUILD_PLANS)) {
      const text = [plan.title, plan.spoken, plan.firstSlice, ...plan.openQuestions, plan.boundaries].join("\n");
      expect(text).not.toMatch(BANNED);
      for (const shape of plan.shapes) expect(`${shape.label} ${shape.spoken}`).not.toMatch(BANNED);
    }
  });
});
