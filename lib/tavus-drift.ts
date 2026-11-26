import { createHash } from "node:crypto";
import { formatChapterDocuments, parseChapterDocuments } from "../convex/lib/room";

// Pure comparison between the PAL authored in scripts/tavus-pal.mjs and the live GET /v2/pals/{id} payload.
// Missing or unreadable live data is reported as "unknown", never as drift.
// Unknowns beyond the allowlisted layers.knowledge_base make --check
// incomplete and fail it (WR-02); a partial API response cannot pass.

/** One authored tool with the delivery and parameter shape the script PATCHes verbatim. */
export type AuthoredTool = {
  /** Function name the LLM uses to call the tool. */
  name: string;
  /** HTTPS delivery; only url, method and the auth name/location enter the comparison. */
  delivery?: { api?: { url?: unknown; method?: unknown; auth?: { name?: unknown; location?: unknown } } };
  /** JSON Schema of the tool arguments; only the property and required name sets and the declared parameter types enter the comparison. */
  parameters?: { properties?: unknown; required?: unknown };
};

export type PalExpectation = {
  palName: string;
  systemPrompt: string;
  greeting: string;
  disclosureType: string;
  verbalDisclosure: string;
  visualDisclosure: string;
  /** Omitted when TAVUS_FACE_ID is not set; the row is then reported as unknown. */
  defaultFaceId?: string;
  /** Omitted when TAVUS_CHAPTER_DOCUMENTS is not set for the check; the row is then reported as unknown. */
  chapterDocuments?: string;
  documentTag: string;
  /** Authored PAL layers (llm, stt, knowledge_base, ...); only the keys the script sets are compared. */
  layers: Record<string, Record<string, unknown>>;
  objectiveNames: string[];
  guardrailNames: string[];
  /** Authored tools (recap, lookup, and the meeting tools, including Hindsight recall). */
  tools: AuthoredTool[];
  /** Skills the script attaches for the profile (honours TAVUS_SKILLS_OFF and the voice exclusions). */
  attachedSkills: string[];
  /** Name of the pronunciation dictionary the script upserts ("Spectrum Web Co terms"). */
  dictionaryName: string;
  /** Ready tagged documents expected under the tag (the /ming/kb manifest names plus the chapter decks). */
  documentNames: string[];
  /** Connector ids from TAVUS_CONNECTORS (empty when unset). */
  mcpConnectors: string[];
  /** Connector id to scoped tools from TAVUS_CONNECTORS (empty when unset). */
  mcpConnectorTools?: Record<string, string[]>;
};

export type PalLive = {
  /** GET /v2/pals/{id} JSON; any field may be missing. */
  pal: Record<string, unknown>;
  /** Objective names from GET /v2/objectives/{objectives_id}; null when that call failed or there is no objectives_id. */
  objectiveNames: string[] | null;
  /** Names of the tagged guardrails whose uuid is in pal.guardrail_ids; null when the list could not be read. */
  guardrailNames: string[] | null;
  /** Full tool definitions from GET /v2/pals/{id}/tools; null when that call failed. */
  liveTools: Record<string, unknown>[] | null;
  /** Attached skill ids from the PAL payload (or GET /v2/pals/{id}/skills); null when neither reported them. */
  liveAttachedSkills: string[] | null;
  /** Name of the dictionary the live PAL points at; null when there is none or it could not be read. */
  liveDictionaryName: string | null;
  /** Names of the tagged documents with status "ready"; null when the list could not be read. */
  liveReadyDocumentNames: string[] | null;
  /** Chapter document ids to slugs from the ready tagged chapter documents; null when the list could not be read or the profile carries no presentations. */
  liveChapterDocuments: Record<string, string> | null;
  /** Connector ids from the live layers.mcp; null when the layer is absent or unreadable. */
  liveMcpConnectors: string[] | null;
  /** Connector id to scoped tools from the live layers.mcp; null when the layer is absent or unreadable. */
  liveMcpConnectorTools?: Record<string, unknown> | null;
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

// Chapter documents compare as a map through the same parser the room uses:
// the expected env string is parsed, the live map comes from the ready
// tagged chapter documents only, and both render through the single writer
// of the pair format. With neither side present (the outbound profile, which
// carries no presentations) the row is skipped, never unknown.
const showChapterMap = (map: Record<string, string>) =>
  formatChapterDocuments(Object.entries(map).map(([id, slug]) => ({ slug, id })));

const sameChapterMap = (a: Record<string, string>, b: Record<string, string>) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && b[key] === a[key]);
};

const CHAPTER_DOCUMENTS_NOTE = "not compared: TAVUS_CHAPTER_DOCUMENTS is not set";

function chapterDocumentsRow(expected: PalExpectation, live: PalLive): DriftRow[] {
  const want = expected.chapterDocuments;
  const have = live.liveChapterDocuments;
  if (!want) {
    if (!have) return [];
    return [unknown("chapter_documents", "(unset)", `${showChapterMap(have)} (${CHAPTER_DOCUMENTS_NOTE})`)];
  }
  if (!have) return [unknown("chapter_documents", want)];
  return [compare("chapter_documents", sameChapterMap(parseChapterDocuments(want), have), want, showChapterMap(have))];
}

const set = (field: string, expected: string[], live: unknown): DriftRow =>
  isStringList(live) ? compare(field, sameSet(expected, live), show(expected), show(live)) : unknown(field, show(expected));

// Per-tool definition comparison. Only documented GET /v2/pals/{pal_id}/tools
// response fields enter the comparison: name, delivery.api.{url, method,
// auth.{name, location}}, the parameter and required name sets, and the
// declared parameter types.
// body_template text and schema ordering never count, and extra server fields
// (tool_id, created_at, ...) are ignored.

// Six definition rows for one authored tool. A tool the live payload does
// not carry gets unknown rows; the tools name-set row already reports drift.
// Declared JSON Schema type of one parameter, or null when the schema does not
// declare one. A live property without a string type is unreadable, never drift.
const declaredType = (schema: unknown): string | null =>
  schema && typeof schema === "object" && !Array.isArray(schema) && "type" in schema && typeof schema.type === "string"
    ? schema.type
    : null;

function oneToolRows(tool: AuthoredTool, live: Record<string, unknown> | null): DriftRow[] {
  const name = tool.name;
  const delivery: unknown = live && "delivery" in live ? live.delivery : null;
  const api: unknown = delivery && typeof delivery === "object" && "api" in delivery ? delivery.api : null;
  const parameters: unknown = live && "parameters" in live ? live.parameters : null;
  const wantUrl = typeof tool.delivery?.api?.url === "string" ? tool.delivery.api.url : null;
  const gotUrl = api && typeof api === "object" && "url" in api && typeof api.url === "string" ? api.url : null;
  // The documented default when the tool omits it; a live payload that does
  // not report the method stays unknown, never drift.
  const wantMethod = typeof tool.delivery?.api?.method === "string" ? tool.delivery.api.method : "POST";
  const gotMethod =
    api && typeof api === "object" && "method" in api && typeof api.method === "string" ? api.method : null;
  const auth: unknown = api && typeof api === "object" && "auth" in api ? api.auth : null;
  const wantAuthRecord = tool.delivery?.api?.auth;
  const wantAuth =
    typeof wantAuthRecord?.name === "string" && typeof wantAuthRecord?.location === "string"
      ? `${wantAuthRecord.name} (${wantAuthRecord.location})`
      : null;
  const gotAuth =
    auth && typeof auth === "object" && "name" in auth && "location" in auth && typeof auth.name === "string" && typeof auth.location === "string"
      ? `${auth.name} (${auth.location})`
      : null;
  const wantProperties =
    tool.parameters?.properties && typeof tool.parameters.properties === "object" && !Array.isArray(tool.parameters.properties)
      ? Object.keys(tool.parameters.properties)
      : [];
  const properties: unknown =
    parameters && typeof parameters === "object" && "properties" in parameters ? parameters.properties : undefined;
  const gotProperties =
    properties && typeof properties === "object" && !Array.isArray(properties) ? Object.keys(properties) : properties;
  const wantRequired = isStringList(tool.parameters?.required) ? tool.parameters.required : [];
  const required: unknown =
    parameters && typeof parameters === "object" && "required" in parameters ? parameters.required : undefined;
  const wantSchemas =
    tool.parameters?.properties && typeof tool.parameters.properties === "object" && !Array.isArray(tool.parameters.properties)
      ? (tool.parameters.properties as Record<string, unknown>)
      : null;
  // Declared name:type pairs for every authored property with a string type,
  // covering boolean and array types alike rather than string-typed parameters only.
  const wantTypes =
    wantSchemas === null
      ? []
      : Object.entries(wantSchemas).flatMap(([key, schema]) => {
          const type = declaredType(schema);
          return type === null ? [] : [`${key}:${type}`];
        });
  const liveSchemas: Record<string, unknown> | null =
    properties && typeof properties === "object" && !Array.isArray(properties)
      ? (properties as Record<string, unknown>)
      : null;
  // Only authored names the live payload carries enter the comparison; missing
  // and extra names belong to the parameters row, so one rename cannot drift twice.
  const carriedNames = liveSchemas === null || wantSchemas === null ? [] : Object.keys(wantSchemas).filter((key) => key in liveSchemas);
  const liveReadable = liveSchemas !== null && Object.values(liveSchemas).every((schema) => declaredType(schema) !== null);
  const carriedTyped = carriedNames.filter((key) => declaredType((wantSchemas as Record<string, unknown>)[key]) !== null);
  const wantCarried = carriedTyped.map((key) => `${key}:${declaredType((wantSchemas as Record<string, unknown>)[key])}`);
  const liveCarried = carriedTyped.map((key) => `${key}:${declaredType((liveSchemas as Record<string, unknown>)[key])}`);
  // Trailing slashes are normalised before the URL comparison; template
  // placeholders inside body_template are never compared at all.
  const sameUrl =
    gotUrl !== null &&
    wantUrl !== null &&
    (gotUrl.length > 1 ? gotUrl.replace(/\/+$/, "") : gotUrl) ===
      (wantUrl.length > 1 ? wantUrl.replace(/\/+$/, "") : wantUrl);
  return [
    wantUrl !== null && gotUrl !== null
      ? compare(`tools.${name}.url`, sameUrl, wantUrl, gotUrl)
      : unknown(`tools.${name}.url`, wantUrl ?? "(unset)"),
    gotMethod !== null
      ? compare(`tools.${name}.method`, gotMethod === wantMethod, wantMethod, gotMethod)
      : unknown(`tools.${name}.method`, wantMethod),
    wantAuth !== null && gotAuth !== null
      ? compare(`tools.${name}.auth`, gotAuth === wantAuth, wantAuth, gotAuth)
      : unknown(`tools.${name}.auth`, wantAuth ?? "(unset)"),
    // A name set where both sides agree on empty stays ok; anything the live
    // payload does not report stays unknown, never drift.
    gotProperties === undefined && wantProperties.length === 0
      ? compare(`tools.${name}.parameters`, true, "(none)", "(none)")
      : set(`tools.${name}.parameters`, wantProperties, gotProperties),
    required === undefined && wantRequired.length === 0
      ? compare(`tools.${name}.required`, true, "(none)", "(none)")
      : set(`tools.${name}.required`, wantRequired, required),
    // A type map where both sides declare nothing stays ok; anything unreadable
    // stays unknown, never drift, so a re-typed consent fails --check here.
    liveSchemas === null && wantTypes.length === 0
      ? compare(`tools.${name}.types`, true, "(none)", "(none)")
      : !liveReadable
        ? unknown(`tools.${name}.types`, show(wantTypes))
        : set(`tools.${name}.types`, wantCarried, liveCarried),
  ];
}

function toolRows(expectedTools: AuthoredTool[], liveTools: PalLive["liveTools"]): DriftRow[] {
  const names = expectedTools.map((tool) => tool.name);
  if (liveTools === null) {
    return [unknown("tools", show(names)), ...expectedTools.flatMap((tool) => oneToolRows(tool, null))];
  }
  const liveNames: string[] = [];
  const liveByName: Record<string, Record<string, unknown>> = {};
  for (const entry of liveTools) {
    const entryName = typeof entry?.name === "string" ? entry.name : "";
    liveNames.push(entryName);
    if (typeof entry === "object" && entry !== null && entryName !== "") liveByName[entryName] = entry;
  }
  return [
    set("tools", names, liveNames),
    ...expectedTools.flatMap((tool) => oneToolRows(tool, liveByName[tool.name] ?? null)),
  ];
}

const json = (value: unknown) => JSON.stringify(value) ?? "undefined";
// Long strings (the stt hotwords) are shown as a fingerprint, like the system prompt.
const brief = (value: unknown) => (typeof value === "string" && value.length > 80 ? fingerprint(value) : json(value));
const MISSING = "(missing)";

// True when every authored value is present in the live value: nested objects are compared key by key so a
// server-side default next to an authored key is not drift, arrays and primitives must match exactly.
function covers(live: unknown, authored: unknown): boolean {
  if (Array.isArray(authored)) return Array.isArray(live) && live.length === authored.length && authored.every((item, i) => covers(live[i], item));
  if (authored && typeof authored === "object") {
    if (!live || typeof live !== "object" || Array.isArray(live)) return false;
    const current = live as Record<string, unknown>;
    return Object.entries(authored).every(([key, value]) => key in current && covers(current[key], value));
  }
  return json(live) === json(authored);
}

const showLayer = (layer: Record<string, unknown>, keys: string[]) =>
  keys.map((key) => `${key}=${key in layer ? brief(layer[key]) : MISSING}`).join(", ");

// One row per authored layer. A layer the API did not return, or an authored key it left out, is unknown;
// a key that is present with another value is drift. PAL Maker reverts show up here as a changed model or RAG setting.
function layerRows(expected: PalExpectation["layers"], pal: Record<string, unknown>): DriftRow[] {
  const live = (pal.layers && typeof pal.layers === "object" ? pal.layers : {}) as Record<string, unknown>;
  return Object.entries(expected).map(([name, authored]) => {
    const field = `layers.${name}`;
    const keys = Object.keys(authored);
    const current = live[name];
    if (!current || typeof current !== "object") return unknown(field, showLayer(authored, keys));
    const actual = current as Record<string, unknown>;
    const drifted = keys.some((key) => key in actual && !covers(actual[key], authored[key]));
    if (drifted) return compare(field, false, showLayer(authored, keys), showLayer(actual, keys));
    const missing = keys.some((key) => !(key in actual));
    return missing ? unknown(field, showLayer(authored, keys), showLayer(actual, keys)) : compare(field, true, showLayer(authored, keys), showLayer(actual, keys));
  });
}
// Per-connector tool scope comparison (WR-01): connector ids alone cannot show
// a widened scope (e.g. a second write tool added in PAL Maker).
const showConnectorTools = (tools: Record<string, string[]>) =>
  Object.entries(tools)
    .map(([id, names]) => `${id}: ${show(names)}`)
    .join(", ") || "(none)";

function connectorToolsRow(expected: PalExpectation, live: PalLive): DriftRow {
  const field = "layers.mcp.connector_tools";
  const expectedTools = expected.mcpConnectorTools ?? {};
  const liveTools = live.liveMcpConnectorTools ?? null;
  if (liveTools === null) {
    // Absent on both sides is converged; anything expected but unreadable is unknown.
    return Object.keys(expectedTools).length === 0 && expected.mcpConnectors.length === 0
      ? compare(field, true, "(none)", "(none)")
      : unknown(field, showConnectorTools(expectedTools));
  }
  if (typeof liveTools !== "object" || Array.isArray(liveTools) || !Object.values(liveTools).every(isStringList)) {
    return unknown(field, showConnectorTools(expectedTools), "unreadable live value");
  }
  const same =
    sameSet(Object.keys(expectedTools), Object.keys(liveTools)) &&
    Object.keys(expectedTools).every((id) => sameSet(expectedTools[id] ?? [], (liveTools[id] as string[]) ?? []));
  return compare(field, same, showConnectorTools(expectedTools), showConnectorTools(liveTools as Record<string, string[]>));
}

export function diffPal(expected: PalExpectation, live: PalLive): DriftRow[] {
  const pal = live.pal ?? {};
  const layers: unknown = pal.layers;
  const conferencing: unknown =
    layers && typeof layers === "object" && "conferencing" in layers ? layers.conferencing : null;
  const liveUsername: unknown =
    conferencing && typeof conferencing === "object" && "username" in conferencing ? conferencing.username : null;
  const liveAllowlist: unknown =
    conferencing && typeof conferencing === "object" && "allowlist" in conferencing ? conferencing.allowlist : null;
  // Documents compare by name set: a duplicated ready name is not drift,
  // only a missing or extra name is. Tool and other name rows keep the
  // strict sameSet behaviour (counts included).
  const expectedDocumentNames = [...new Set(expected.documentNames)];
  const liveDocumentNames = isStringList(live.liveReadyDocumentNames) ? [...new Set(live.liveReadyDocumentNames)] : null;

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
    // Neither profile carries a conferencing identity: any live username or
    // allowlist is drift, absence/empty is ok, and a present-but-malformed
    // value is unknown (never ok): an unexpected shape must not read converged.
    liveUsername === null || liveUsername === undefined || (typeof liveUsername === "string" && liveUsername.length === 0)
      ? compare("conferencing.username", true, "(none)", "(none)")
      : typeof liveUsername === "string"
        ? compare("conferencing.username", false, "(none)", liveUsername)
        : unknown("conferencing.username", "(none)", "unreadable live value"),
    liveAllowlist === null || liveAllowlist === undefined || (isStringList(liveAllowlist) && liveAllowlist.length === 0)
      ? compare("conferencing.allowlist", true, "(none)", "(none)")
      : isStringList(liveAllowlist)
        ? compare("conferencing.allowlist", false, "(none)", show(liveAllowlist))
        : unknown("conferencing.allowlist", "(none)", "unreadable live value"),
    ...layerRows(expected.layers, pal),
    "objectives_id" in pal
      ? compare("objectives_id", typeof pal.objectives_id === "string" && pal.objectives_id.length > 0, "present", String(pal.objectives_id || "(none)"))
      : unknown("objectives_id", "present"),
    set("objectives", expected.objectiveNames, live.objectiveNames),
    set("guardrails", expected.guardrailNames, live.guardrailNames),
    ...toolRows(expected.tools, live.liveTools),
    set("skills.attached", expected.attachedSkills, live.liveAttachedSkills),
    text("tts.pronunciation_dictionary", expected.dictionaryName, live.liveDictionaryName),
    set("documents", expectedDocumentNames, liveDocumentNames),
    ...chapterDocumentsRow(expected, live),
    set("layers.mcp.connectors", expected.mcpConnectors, live.liveMcpConnectors),
    connectorToolsRow(expected, live),
  ];
  return rows;
}

export const hasDrift = (rows: DriftRow[]) => rows.some((row) => row.status === "drift");

// Unknowns that exit 0 cannot prove convergence (WR-02). The one permanent
// unknown is allowlisted: the API never reports layers.knowledge_base, so it
// never makes --check incomplete. Every other unknown means unreadable live
// data and --check must not pass.
export const ALLOWLISTED_UNKNOWN_FIELDS: readonly string[] = ["layers.knowledge_base"];

export const incompleteRows = (rows: DriftRow[]): DriftRow[] =>
  rows.filter((row) => row.status === "unknown" && !ALLOWLISTED_UNKNOWN_FIELDS.includes(row.field));

export const hasIncomplete = (rows: DriftRow[]) => incompleteRows(rows).length > 0;
