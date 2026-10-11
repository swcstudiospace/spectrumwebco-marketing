import { BANNED, isShapeChoice } from "@/convex/lib/draft";
import type { DraftCard } from "@/convex/lib/draft";
import { PLAN_FLOWS } from "@/lib/ming-plan-flows";
import { lookupPlan, type PlanId } from "@/lib/ming-plans";

// Typed Build Plan scene: the single source the room (Phase 23) and the PDF
// (Phase 24) read. Every string originates in BUILD_PLANS, PLAN_FLOWS or a
// draft-card beat; no AI model writes free text that reaches the screen.

export type SceneNode = { id: string; label: string; role: string; detail: string };

export type SceneEdge = { from: string; to: string; label?: string };

export type SceneAlternative = { id: "a" | "b"; label: string; spoken: string; chosen: boolean };

export type BuildPlanScene = {
  planId: string;
  title: string;
  nodes: readonly SceneNode[];
  edges: readonly SceneEdge[];
  patterns: readonly string[];
  alternatives: readonly [SceneAlternative, SceneAlternative];
  openQuestions: readonly string[];
  confirmations: readonly string[];
  draftLines: readonly string[];
};

function present(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function sceneStrings(scene: BuildPlanScene): string[] {
  const lines: string[] = [scene.planId, scene.title];
  for (const node of scene.nodes) lines.push(node.id, node.label, node.role, node.detail);
  for (const edge of scene.edges) {
    lines.push(edge.from, edge.to);
    if (edge.label) lines.push(edge.label);
  }
  lines.push(...scene.patterns);
  for (const alt of scene.alternatives) lines.push(alt.id, alt.label, alt.spoken);
  lines.push(...scene.openQuestions, ...scene.confirmations, ...scene.draftLines);
  return lines;
}

// Mirrors isBuildPlanPdfBlocked: any BANNED line blocks the render, so the
// caller falls back to the deterministic catalogue scene instead.
export function isBuildPlanSceneBlocked(scene: BuildPlanScene): boolean {
  return sceneStrings(scene).some((line) => BANNED.test(line));
}

export function buildPlanScene(planId: string, draft?: DraftCard): BuildPlanScene | null {
  try {
    const plan = lookupPlan(planId);
    if (!plan) return null;
    // Keyed by PlanId so a plan without a flow fails the type check.
    const flow = PLAN_FLOWS[plan.id as PlanId];
    if (!flow) return null;

    const nodes: SceneNode[] = flow.map((step, index) => ({
      id: `${plan.id}-n${index}`,
      label: step.step,
      role: step.role,
      detail: step.desc,
    }));
    const edges: SceneEdge[] = nodes.slice(1).map((node, index) => ({
      from: nodes[index].id,
      to: node.id,
      label: index === nodes.length - 2 ? "recaps by" : "flows to",
    }));

    const choice = draft && isShapeChoice(draft.shapeChoice ?? "") ? draft.shapeChoice : null;
    const alternatives: [SceneAlternative, SceneAlternative] = [
      { id: "a", label: plan.shapes[0].label, spoken: plan.shapes[0].spoken, chosen: choice === "a" },
      { id: "b", label: plan.shapes[1].label, spoken: plan.shapes[1].spoken, chosen: choice === "b" },
    ];

    const openQuestions: string[] = [...plan.openQuestions];
    if (draft && present(draft.openQuestion)) openQuestions.push(draft.openQuestion);

    const confirmations: string[] =
      draft && present(draft.confirmed)
        ? draft.confirmed
            .split(". ")
            .map((line) => line.trim())
            .filter((line) => line.length > 0)
        : [];

    const draftLines: string[] = [];
    if (draft) {
      for (const beat of [
        draft.goal,
        draft.constraints,
        draft.candidateArchitecture,
        draft.firstSlice,
        draft.observedOnScreen,
        draft.planId,
      ]) {
        if (present(beat)) draftLines.push(beat);
      }
    }

    const scene: BuildPlanScene = {
      planId: plan.id,
      title: plan.title,
      nodes,
      edges,
      patterns: [plan.shapes[0].label, plan.shapes[1].label, plan.boundaries],
      alternatives,
      openQuestions,
      confirmations,
      draftLines,
    };
    if (isBuildPlanSceneBlocked(scene)) return null;
    return scene;
  } catch {
    return null;
  }
}
