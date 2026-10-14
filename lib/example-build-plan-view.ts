// Visitor-facing shape for an example build plan. Sources stay on the
// data module; this view never lists them.

export type ExampleBuildPlanView = {
  id: string;
  name: string;
  catalogueIds: readonly string[];
  outcome: string;
  audience: string;
  goals: readonly string[];
  inScope: readonly string[];
  outOfScope: readonly string[];
  sequence: readonly { title: string; detail: string }[];
  deliverables: readonly string[];
  acceptance: readonly string[];
  clientInputs: readonly string[];
  risks: readonly { risk: string; mitigation: string }[];
  assumptions: readonly string[];
  openDecisions: readonly string[];
  definitionOfDone: string;
  sources: readonly string[];
};

export const EXAMPLE_PLANS_HEADING = "Example build plans";
export const EXAMPLE_PLANS_EMPTY = "This meeting has no build plans attached.";
export const EXAMPLE_PLAN_UNKNOWN = "This build plan is not part of this meeting.";

export const PLAN_CONTENTS = [
  { key: "scope", label: "Scope" },
  { key: "sequence", label: "Sequence" },
  { key: "deliverables", label: "Deliverables" },
  { key: "acceptance", label: "Acceptance" },
  { key: "risks", label: "Risks" },
  { key: "decisions", label: "Open decisions" },
] as const;

export type PlanContentsKey = (typeof PLAN_CONTENTS)[number]["key"];

export function openPlanName(name: string): string {
  return `Open the ${name} build plan`;
}

export function closePlanName(name: string): string {
  return `Close the ${name} build plan`;
}

export function planButtonText(name: string, onThisCall: boolean): string {
  const open = openPlanName(name);
  return onThisCall ? `${open} On this call` : open;
}

export function onThisCall(catalogueIds: readonly string[], activePlanId: string | null): boolean {
  return activePlanId !== null && catalogueIds.includes(activePlanId);
}

export function planHeadingId(planId: string): string {
  return `example-plan-${planId}-title`;
}

export function sectionHeadingId(planId: string, key: PlanContentsKey | string): string {
  return `example-plan-${planId}-${key}`;
}

/**
 * True when the URL names an example plan this meeting actually has.
 * Used once on load to open the Plan panel; a later tab change must not
 * read this again or the visitor cannot leave the panel.
 */
export function shouldRestorePlanPanel(search: string, isKnown: (id: string) => boolean): boolean {
  const raw = planParam(search);
  return raw !== null && raw !== "" && isKnown(raw);
}

/** True for this meeting's plan id or one of its catalogue aliases. */
export function meetingHasPlan(
  id: string,
  plans: readonly { id: string; catalogueIds: readonly string[] }[],
): boolean {
  return plans.some((plan) => plan.id === id || plan.catalogueIds.includes(id));
}

/** Raw `plan` query value, or null when the parameter is absent. */
export function planParam(search: string): string | null {
  const query = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(query);
  if (!params.has("plan")) return null;
  return params.get("plan") ?? "";
}

/** Same URL with `plan` set or removed. Other query keys and the hash stay. */
export function hrefWithPlan(href: string, planId: string | null): string {
  const absolute = /^[a-z][a-z0-9+.-]*:/i.test(href);
  const url = new URL(href, "http://localhost");
  if (planId === null) url.searchParams.delete("plan");
  else url.searchParams.set("plan", planId);
  const local = `${url.pathname}${url.search}${url.hash}`;
  return absolute ? `${url.origin}${local}` : local;
}

export type PlanBlock =
  | { kind: "heading"; id: string; text: string; jump: boolean }
  | { kind: "paragraph"; text: string }
  | { kind: "items"; items: readonly string[] }
  | { kind: "steps"; steps: readonly { title: string; detail: string }[] }
  | { kind: "risks"; items: readonly { risk: string; mitigation: string }[] };

function heading(planId: string, key: string, text: string, jump: boolean): PlanBlock {
  return { kind: "heading", id: sectionHeadingId(planId, key), text, jump };
}

/** Sections in visitor order. Sources are omitted. */
export function planBlocks(plan: ExampleBuildPlanView): readonly PlanBlock[] {
  const id = plan.id;
  return [
    heading(id, "outcome", "Outcome", false),
    { kind: "paragraph", text: plan.outcome },
    heading(id, "audience", "Audience", false),
    { kind: "paragraph", text: plan.audience },
    heading(id, "goals", "Goals", false),
    { kind: "items", items: plan.goals },
    heading(id, "scope", "Scope", true),
    heading(id, "in-scope", "In scope", false),
    { kind: "items", items: plan.inScope },
    heading(id, "out-of-scope", "Out of scope", false),
    { kind: "items", items: plan.outOfScope },
    heading(id, "sequence", "Sequence", true),
    { kind: "steps", steps: plan.sequence },
    heading(id, "deliverables", "Deliverables", true),
    { kind: "items", items: plan.deliverables },
    heading(id, "acceptance", "Acceptance", true),
    { kind: "items", items: plan.acceptance },
    heading(id, "inputs", "Client inputs", false),
    { kind: "items", items: plan.clientInputs },
    heading(id, "risks", "Risks", true),
    { kind: "risks", items: plan.risks },
    heading(id, "assumptions", "Assumptions", false),
    { kind: "items", items: plan.assumptions },
    heading(id, "decisions", "Open decisions", true),
    { kind: "items", items: plan.openDecisions },
    heading(id, "done", "Definition of done", false),
    { kind: "paragraph", text: plan.definitionOfDone },
  ];
}

export function contentsTargets(planId: string): readonly { id: string; label: string }[] {
  return PLAN_CONTENTS.map((item) => ({ id: sectionHeadingId(planId, item.key), label: item.label }));
}
