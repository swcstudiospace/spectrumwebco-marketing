import type { BuildPlanScene } from "@/lib/ming-build-plan-scene";
import { BANNED, cleanBeat, cleanFollowupWindow, type CleanedBeat } from "@/convex/lib/draft";
import { chapterSlug as knownChapter, chapterTitle } from "@/lib/camera-deck";
import { caseStudyForPlan, type CaseStudy } from "@/lib/case-studies";
import { DISCOVERY_PROMPTS, deckLivePrompt } from "@/lib/discovery-prompts";
import { site } from "@/lib/content";
import { lookupPlan } from "@/lib/ming-plans";
import { checklistNextIndex, type DiscoveryInput } from "@/lib/discovery-checklist";

// Longer names first so "Vercel AI Gateway" is not also counted as "Vercel".
const STACK = ["Vercel AI Gateway", "Next.js", "Vercel", "Convex", "Supabase", "Tavus", "Resend"] as const;

export const SCENE_KINDS = ["brand", "outcome", "architecture", "shapes", "questions", "resources", "case"] as const;
export type SceneKind = (typeof SCENE_KINDS)[number];

export type BoardItem = { id: string; label: string; detail: string };

export type SceneSlide =
  | { kind: "brand"; title: string; lines: string[] }
  | { kind: "outcome"; title: string; lines: string[] }
  | { kind: "architecture"; title: string; lines: string[]; nodes: string[] }
  | { kind: "shapes"; title: string; shapes: { id: "a" | "b"; label: string; spoken: string; chosen: boolean }[] }
  | { kind: "questions"; title: string; lines: string[]; live: string }
  | { kind: "resources"; title: string; items: BoardItem[] }
  | { kind: "case"; title: string; lines: string[] };

export type SceneFocus = {
  plan?: string;
  pattern?: string;
  alternative?: "a" | "b" | null;
  nodes?: string[];
  checklist?: number;
  chapter?: string;
};

export type CallScene = {
  source: "catalogue" | "model";
  planId: string | null;
  slides: SceneSlide[];
  whiteboard: BoardItem[];
  sceneModel?: BuildPlanScene;
  focus?: SceneFocus;
};

export type CallSceneInput = {
  planId?: string | null;
  shapeChoice?: string;
  chapterSlug?: string | null;
  beats?: DiscoveryInput;
  studies?: readonly CaseStudy[];
};

const SAFE_BOUNDARY = "Draft only. Ove confirms the shape in writing.";

export function stackNodes(spoken: string): string[] {
  let rest = spoken;
  const found: string[] = [];
  for (const name of STACK) {
    if (!rest.includes(name)) continue;
    found.push(name);
    rest = rest.replaceAll(name, "");
  }
  return found;
}

function kept(value: string | undefined, clean: (text: string) => CleanedBeat = cleanBeat): string | null {
  if (!value) return null;
  const cleaned = clean(value);
  return cleaned.ok ? cleaned.text : null;
}

function board(items: BoardItem[], id: string, label: string, detail: string) {
  if (!label || !detail) return;
  if (BANNED.test(label) || BANNED.test(detail)) return;
  items.push({ id, label, detail });
}

export function sceneStrings(scene: CallScene): string[] {
  const out: string[] = [];
  for (const slide of scene.slides) {
    out.push(slide.title);
    if (slide.kind === "shapes") {
      for (const shape of slide.shapes) out.push(shape.label, shape.spoken);
    } else if (slide.kind === "resources") {
      for (const item of slide.items) out.push(item.label, item.detail);
    } else if (slide.kind === "architecture") {
      out.push(...slide.lines, ...slide.nodes);
    } else if (slide.kind === "questions") {
      out.push(slide.live, ...slide.lines);
    } else {
      out.push(...slide.lines);
    }
  }
  for (const item of scene.whiteboard) out.push(item.label, item.detail);
  return out;
}

export function sceneIsSafe(scene: CallScene): boolean {
  return sceneStrings(scene).every((line) => !BANNED.test(line));
}

// Defence in depth for a stale genui reply: a response scene is accepted
// when its plan is null (catalogue) or equals the requested plan. A non-null
// response plan that differs — including a stored-card plan answering a
// no-plan request — is a cross-plan replay and is ignored, keeping the
// catalogue scene the stamp gate already shows.
export function acceptGenuiScene(requestedPlanId: string | null, responsePlanId: string | null): boolean {
  if (responsePlanId === null) return true;
  return responsePlanId === requestedPlanId;
}

export function buildCallScene(input: CallSceneInput = {}): CallScene {
  const plan = input.planId ? lookupPlan(input.planId) : null;
  const chapter = knownChapter(input.chapterSlug);
  // D-10: the live line derives from checklistProgress of the stored beats,
  // the same next topic the agenda shows. Cleaned first so the line agrees
  // with what the board actually displays (banned or blank beats are off).
  const stored: DiscoveryInput = {
    goal: kept(input.beats?.goal) ?? undefined,
    constraints: kept(input.beats?.constraints) ?? undefined,
    observedOnScreen: kept(input.beats?.observedOnScreen) ?? undefined,
    candidateArchitecture: kept(input.beats?.candidateArchitecture) ?? undefined,
    firstSlice: kept(input.beats?.firstSlice) ?? undefined,
    // The follow-up window is the visitor's own preference and may name a weekday.
    preferredTimes: kept(input.beats?.preferredTimes, cleanFollowupWindow) ?? undefined,
    preferredContact: kept(input.beats?.preferredContact) ?? undefined,
  };
  const beats = {
    goal: stored.goal,
    constraints: stored.constraints,
    candidateArchitecture: stored.candidateArchitecture,
    firstSlice: stored.firstSlice,
  };
  const openQuestion = kept(input.beats?.openQuestion);
  const live = deckLivePrompt(checklistNextIndex(stored));
  const questions = [live, ...DISCOVERY_PROMPTS.filter((prompt) => prompt !== live)];

  const whiteboard: BoardItem[] = [];
  board(whiteboard, "brand", site.brand, `${site.tagline}. ${site.location}.`);
  board(whiteboard, "prompt", "Ask next", live);
  if (plan) {
    board(whiteboard, "plan", plan.title, plan.spoken);
    board(whiteboard, "slice", "First slice", plan.firstSlice);
    for (const shape of plan.shapes) board(whiteboard, `shape-${shape.id}`, `Shape ${shape.id.toUpperCase()}: ${shape.label}`, shape.spoken);
    plan.openQuestions.forEach((question, index) => board(whiteboard, `q-${index}`, "Open question", question));
    board(whiteboard, "boundary", "Boundary", SAFE_BOUNDARY);
  }
  if (chapter) board(whiteboard, "chapter", "Chapter", chapterTitle(chapter));
  board(whiteboard, "beat-goal", "Goal", beats.goal ?? "");
  board(whiteboard, "beat-constraints", "Constraints", beats.constraints ?? "");
  board(whiteboard, "beat-architecture", "Draft stack", beats.candidateArchitecture ?? "");
  board(whiteboard, "beat-slice", "First slice from the call", beats.firstSlice ?? "");
  if (openQuestion) board(whiteboard, "beat-question", "Open question from the call", openQuestion);

  const slides: SceneSlide[] = [
    {
      kind: "brand",
      title: site.brand,
      lines: [site.brand, site.tagline, site.location],
    },
    { kind: "questions", title: "Ask next", lines: questions, live },
  ];
  if (beats.goal) slides.push({ kind: "outcome", title: "What we heard", lines: [beats.goal] });
  if (plan && !BANNED.test(plan.title) && !BANNED.test(plan.spoken) && plan.shapes.every((shape) => !BANNED.test(shape.label) && !BANNED.test(shape.spoken))) {
    const lines = [plan.spoken, plan.firstSlice].filter((line) => !BANNED.test(line));
    slides.push({ kind: "architecture", title: plan.title, lines, nodes: stackNodes(plan.spoken) });
    const choice = input.shapeChoice === "a" || input.shapeChoice === "b" ? input.shapeChoice : "";
    slides.push({
      kind: "shapes",
      title: "Two drafts",
      shapes: plan.shapes.map((shape) => ({ id: shape.id, label: shape.label, spoken: shape.spoken, chosen: choice === shape.id })),
    });
  }
  const study = caseStudyForPlan(plan?.id ?? null, input.studies);
  if (study) {
    const lines = [study.client, study.built, study.outcome, study.shape].filter((line): line is string => Boolean(line));
    slides.push({ kind: "case", title: study.title, lines });
  }
  const shown = whiteboard.slice(0, 16);
  const resources = shown.filter((item) => item.id !== "brand" && item.id !== "prompt");
  if ((plan || chapter) && resources.length) slides.push({ kind: "resources", title: "What's on the board", items: resources });

  return { source: "catalogue", planId: plan?.id ?? null, slides, whiteboard: shown };
}

// Every beat key the scene reads: goal, constraints, candidateArchitecture
// and firstSlice feed the "What we heard" slide and the board, openQuestion
// and observedOnScreen feed the board, preferredTimes/preferredContact feed
// the checklist behind the live question, and confirmed feeds the build-plan
// board. A stored beat can advance the checklist without any transcript line
// changing, so the room and the genui cache stamp the remote scene with this
// signature and fall back to the fresh local scene once it differs.
const SCENE_BEAT_KEYS = [
  "goal",
  "constraints",
  "candidateArchitecture",
  "firstSlice",
  "openQuestion",
  "observedOnScreen",
  "preferredContact",
  "preferredTimes",
  "confirmed",
] as const;

type SceneStampCard = DiscoveryInput & { confirmed?: string };

// Compact stable signature of the scene-read beats. Fixed key order makes it
// independent of object key order; a missing card and a blank card hash the
// same, matching the scene (whitespace-only beats count as unanswered).
export function callSceneCardSignature(card?: SceneStampCard): string {
  const body = SCENE_BEAT_KEYS.map((key) => {
    const raw = card?.[key];
    return typeof raw === "string" ? raw.trim() : "";
  }).join("|");
  let hash = 0x811c9dc5;
  for (let i = 0; i < body.length; i++) {
    hash ^= body.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

// The checklist owns the live question (buildCallScene derives it from the
// stored beats): emphasis may only reorder slides that already exist, so the
// deck's live question and the agenda's next question always resolve to the
// same checklist item. Unknown or absent kinds are dropped; a no-op reorder
// returns the input scene.
export function applyEmphasis(scene: CallScene, emphasis: { order?: string[] }): CallScene {
  const present = new Set(scene.slides.map((slide) => slide.kind));
  const seen = new Set<string>();
  const ordered: SceneSlide[] = [];
  for (const kind of emphasis.order ?? []) {
    if (!present.has(kind as SceneKind) || seen.has(kind)) continue;
    const slide = scene.slides.find((item) => item.kind === kind);
    if (!slide) continue;
    ordered.push(slide);
    seen.add(kind);
  }
  for (const slide of scene.slides) {
    if (!seen.has(slide.kind)) ordered.push(slide);
  }
  const orderChanged = ordered.some((slide, index) => slide.kind !== scene.slides[index]?.kind);
  if (!orderChanged) return scene;
  const next: CallScene = { ...scene, source: "model", slides: ordered };
  return sceneIsSafe(next) ? next : scene;
}
