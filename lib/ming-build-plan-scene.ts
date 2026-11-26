import { BANNED, canonicalPlanId, isShapeChoice } from "@/convex/lib/draft";
import type { DraftCard } from "@/convex/lib/draft";
import { flowFor } from "@/lib/ming-plan-flows";
import { lookupPlan, type PlanId } from "@/lib/ming-plans";
import { must } from "@/lib/must";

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
  // Stable field ids for the same strings as draftLines. Absent on older scenes.
  draftBeats?: readonly { id: string; text: string }[];
};

function present(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// Honest design-pattern names per plan, drawn only from BUILD_PLANS and
// PLAN_FLOWS wording: what the sketch does, never a quote, timeline,
// vendor claim or invented client. BANNED-checked at author time and
// re-checked by the catalogue sweep in lib/ming-build-plan-scene.test.ts.
const PLAN_PATTERNS: Record<PlanId, readonly string[]> = {
  "video-intake": ["Single intake form", "Retryable meeting workflow", "Embedded room with a written recap"],
  "convex-and-supabase": ["Durable records in Supabase", "Timed work in Convex", "One operator screen"],
  "rag-assistant": ["Retrieval over owned documents", "Source-cited answers", "Gateway-routed model calls"],
  "consented-voice": [
    "Explicit consent before audio",
    "Audio-only room, never the phone network",
    "Written recap to Ove",
  ],
  "member-dashboard": [
    "Passwordless sign-in",
    "Durable records in Supabase",
    "Live status in Convex",
    "One role, one screen",
  ],
  "omega-prime": ["One conversation loop", "MCP tool host", "Prime capabilities left off"],
  substrate: ["One Graph ID", "Shared brief", "Append-only event ledger"],
  swarm: ["One specialist per artifact", "Fail-closed gate", "A person keeps the irreversible call"],
  "purple-team": ["Written permission first", "Finding, detection and verdict", "Nothing written to the target"],
  ming: ["One booking form", "Embedded room", "One recap inbox"],
};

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
  // Expected-empty cases (unknown plan, missing flow, BANNED-blocked scene)
  // return null below; anything else that throws is a programmer error and
  // surfaces loudly instead of being swallowed as an empty scene (WR-04).
  const plan = lookupPlan(canonicalPlanId(planId) ?? planId);
  if (!plan) return null;
  // A plan with no flow has no scene; lib/ming-plan-flows.test.ts pins every build plan to one.
  const flow = flowFor(plan.id);
  if (!flow) return null;

  const nodes: SceneNode[] = flow.map((step, index) => ({
    id: `${plan.id}-n${index}`,
    label: step.step,
    role: step.role,
    detail: step.desc,
  }));
  const edges: SceneEdge[] = nodes.slice(1).map((node, index) => ({
    from: must(nodes[index], "scene node").id,
    to: node.id,
    label: "then",
  }));

  // Stored-field plan binding: the visitor's call notes (goal, constraints,
  // candidate architecture, first slice, seen on screen) are plan-agnostic
  // and travel with the draft card across plans; the chosen shape, the
  // stored confirmation text and the stored open question belong to the
  // plan they were captured for, so they apply only on a planId match. The
  // stored planId itself is a catalogue slug, never visitor content, so it
  // stays out of the draft lines entirely.
  // The stored id may be a pre-rename legacy id; canonicalise it before the
  // plan-bound comparison so shape/confirmations/open question survive the
  // phase 59 rename (WR-04).
  const samePlan = (canonicalPlanId(draft?.planId) ?? draft?.planId) === plan.id;
  const choice = draft && samePlan && isShapeChoice(draft.shapeChoice ?? "") ? draft.shapeChoice : null;
  const alternatives: [SceneAlternative, SceneAlternative] = [
    { id: "a", label: plan.shapes[0].label, spoken: plan.shapes[0].spoken, chosen: choice === "a" },
    { id: "b", label: plan.shapes[1].label, spoken: plan.shapes[1].spoken, chosen: choice === "b" },
  ];

  const openQuestions: string[] = [...plan.openQuestions];
  if (draft && samePlan && present(draft.openQuestion)) openQuestions.push(draft.openQuestion);

  // Plan-bound like the choice above: the visitor's stored confirmation
  // text ("What you confirmed") belongs to the confirmed plan only.
  const confirmations: string[] =
    draft && samePlan && present(draft.confirmed)
      ? draft.confirmed
          .split(". ")
          .map((line) => line.trim())
          .filter((line) => line.length > 0)
      : [];

  const draftBeats: { id: string; text: string }[] = [];
  if (draft) {
    const fields = [
      ["goal", draft.goal],
      ["constraints", draft.constraints],
      ["candidateArchitecture", draft.candidateArchitecture],
      ["firstSlice", draft.firstSlice],
      ["observedOnScreen", draft.observedOnScreen],
    ] as const;
    for (const [field, beat] of fields) {
      if (present(beat)) draftBeats.push({ id: `beat:${field}`, text: beat });
    }
  }
  const draftLines = draftBeats.map((beat) => beat.text);

  const scene: BuildPlanScene = {
    planId: plan.id,
    title: plan.title,
    nodes,
    edges,
    patterns: [...PLAN_PATTERNS[plan.id as PlanId]],
    alternatives,
    openQuestions,
    confirmations,
    draftLines,
    draftBeats,
  };
  if (isBuildPlanSceneBlocked(scene)) return null;
  return scene;
}
