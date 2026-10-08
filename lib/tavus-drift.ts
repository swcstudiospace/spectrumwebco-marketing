import { createHash } from "node:crypto";

// Pure comparison between the PAL authored in scripts/tavus-pal.mjs and the live GET /v2/pals/{id} payload.
// Missing or unreadable live data is reported as "unknown", never as drift, so a partial API response cannot fail --check.

export type PalExpectation = {
  palName: string;
  systemPrompt: string;
  greeting: string;
  disclosureType: string;
  verbalDisclosure: string;
  visualDisclosure: string;
  /** Omitted when TAVUS_FACE_ID is not set; the row is then reported as unknown. */
  defaultFaceId?: string;
  documentTag: string;
  conferencing: { username: string; allowlist: string[] };
  objectiveNames: string[];
  guardrailNames: string[];
  /** Skills that must not be attached (PAL Maker defaults the script detaches). */
  detachedSkills: string[];
  /** Whether the presentation skill must be attached. */
  presentation: boolean;
};

export type PalLive = {
  /** GET /v2/pals/{id} JSON; any field may be missing. */
  pal: Record<string, unknown>;
  /** Objective names from GET /v2/objectives/{objectives_id}; null when that call failed or there is no objectives_id. */
  objectiveNames: string[] | null;
  /** Names of the tagged guardrails whose uuid is in pal.guardrail_ids; null when the list could not be read. */
  guardrailNames: string[] | null;
};

export type DriftStatus = "ok" | "drift" | "unknown";

export type DriftRow = { field: string; status: DriftStatus; expected: string; live: string };

export const UNREPORTED = "not reported by the API";

export const fingerprint = (text: string) =>
  `sha256:${createHash("sha256").update(text).digest("hex").slice(0, 12)} (${text.length} chars)`;

// GET /v2/pals/{id} returns `skills` as an object keyed by skill_id, older payloads as an array of ids or { skill_id }.
export const attachedSkills = (pal: Record<string, unknown> | null | undefined): string[] | null => {
  const skills = pal?.skills;
  if (Array.isArray(skills)) {
    return skills
      .map((skill) => (typeof skill === "string" ? skill : (skill as { skill_id?: unknown } | null)?.skill_id))
      .filter((skill): skill is string => typeof skill === "string" && skill.length > 0);
  }
  return skills && typeof skills === "object" ? Object.keys(skills) : null;
};

const isStringList = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");

const sameSet = (a: string[], b: string[]) => {
  const left = [...a].sort();
  const right = [...b].sort();
  return left.length === right.length && left.every((value, index) => value === right[index]);
};
const show = (values: string[]) => (values.length ? [...values].sort().join(", ") : "(none)");

const unknown = (field: string, expected: string, live = UNREPORTED): DriftRow => ({ field, status: "unknown", expected, live });
const compare = (field: string, same: boolean, expected: string, live: string): DriftRow => ({
  field,
  status: same ? "ok" : "drift",
  expected,
  live,
});

const text = (field: string, expected: string, live: unknown, render: (value: string) => string = (value) => value): DriftRow =>
  typeof live === "string" ? compare(field, live === expected, render(expected), render(live)) : unknown(field, render(expected));

const set = (field: string, expected: string[], live: unknown): DriftRow =>
  isStringList(live) ? compare(field, sameSet(expected, live), show(expected), show(live)) : unknown(field, show(expected));

export function diffPal(expected: PalExpectation, live: PalLive): DriftRow[] {
  const pal = live.pal ?? {};
  const conferencing = ((pal.layers as { conferencing?: unknown } | undefined)?.conferencing ?? null) as Record<string, unknown> | null;
  const skills = attachedSkills(pal);
  const attachedDetached = skills ? skills.filter((skill) => expected.detachedSkills.includes(skill)) : [];

  const rows: DriftRow[] = [
    text("pal_name", expected.palName, pal.pal_name),
    text("system_prompt", expected.systemPrompt, pal.system_prompt, fingerprint),
    text("greeting", expected.greeting, pal.greeting),
    text("disclosure_type", expected.disclosureType, pal.disclosure_type),
    text("verbal_disclosure", expected.verbalDisclosure, pal.verbal_disclosure),
    text("visual_disclosure", expected.visualDisclosure, pal.visual_disclosure),
    expected.defaultFaceId
      ? text("default_face_id", expected.defaultFaceId, pal.default_face_id)
      : unknown("default_face_id", "(unset)", "not compared: TAVUS_FACE_ID is not set"),
    isStringList(pal.document_tags)
      ? compare("document_tags", pal.document_tags.includes(expected.documentTag), `contains ${expected.documentTag}`, show(pal.document_tags))
      : unknown("document_tags", `contains ${expected.documentTag}`),
    text("conferencing.username", expected.conferencing.username, conferencing?.username),
    set("conferencing.allowlist", expected.conferencing.allowlist, conferencing?.allowlist),
    "objectives_id" in pal
      ? compare("objectives_id", typeof pal.objectives_id === "string" && pal.objectives_id.length > 0, "present", String(pal.objectives_id || "(none)"))
      : unknown("objectives_id", "present"),
    set("objectives", expected.objectiveNames, live.objectiveNames),
    set("guardrails", expected.guardrailNames, live.guardrailNames),
    skills
      ? compare("skills.detached", attachedDetached.length === 0, `none of ${show(expected.detachedSkills)}`, attachedDetached.length ? `attached ${show(attachedDetached)}` : "none attached")
      : unknown("skills.detached", `none of ${show(expected.detachedSkills)}`),
    skills
      ? compare("skills.presentation", !expected.presentation || skills.includes("presentation"), expected.presentation ? "attached" : "optional", skills.includes("presentation") ? "attached" : "not attached")
      : unknown("skills.presentation", expected.presentation ? "attached" : "optional"),
  ];
  return rows;
}

export const hasDrift = (rows: DriftRow[]) => rows.some((row) => row.status === "drift");
