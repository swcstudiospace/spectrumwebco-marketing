import { readFile } from "node:fs/promises";
import path from "node:path";
import { Fragment } from "react";
import { Document, Page, StyleSheet, Svg, Line, Polyline, Text, View, Image, renderToBuffer } from "@react-pdf/renderer";
import {
  BUILD_PLAN_PDF_DRAFT_LINE,
  buildPlanPdfLines,
  isBuildPlanPdfBlocked,
  type BuildPlanPdfInput,
} from "@/convex/lib/draft";
import type { BuildPlanScene } from "@/lib/ming-build-plan-scene";
import { checklistProgress, type ChecklistProgress } from "@/lib/discovery-checklist";
import { must } from "@/lib/must";
import { brand, colors, firstName } from "@/emails/theme";

export type { BuildPlanPdfInput };
export { BUILD_PLAN_PDF_DRAFT_LINE };

// Scene input alongside BuildPlanPdfInput (which stays in convex/lib/draft.ts,
// owned by Phase 22): the Phase 22 scene plus the draft card it was built
// from, so the document, the guard and the mailer all read one model.
export type BuildPlanSceneInput = {
  name: string;
  scene: BuildPlanScene;
  draft?: BuildPlanPdfInput["draft"];
  cardUrl?: string;
  checklist?: ChecklistProgress;
};

const styles = StyleSheet.create({
  page: { padding: 48, paddingBottom: 72, fontSize: 11, lineHeight: 1.5, color: colors.ink },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  logoMark: { width: 18, height: 18, marginRight: 8 },
  header: { fontSize: 9, color: colors.muted },
  rule: { height: 2, backgroundColor: colors.violet600, marginBottom: 16 },
  title: { fontSize: 20, marginBottom: 8, color: colors.ink },
  lede: { marginBottom: 16, color: colors.inkSoft },
  heading: { fontSize: 13, marginTop: 16, marginBottom: 6, color: colors.night, fontWeight: "bold" },
  paragraph: { marginBottom: 8 },
  bullet: { marginBottom: 4, paddingLeft: 12 },
  diagramRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "stretch", marginTop: 8, marginBottom: 8 },
  connector: { width: 30, flexShrink: 0, justifyContent: "center", alignItems: "center", marginBottom: 6 },
  edgeLabel: { fontSize: 7, color: colors.muted, textAlign: "center", marginTop: 2 },
  nodeBox: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 95,
    border: `1px solid ${colors.line}`,
    backgroundColor: colors.paper,
    borderRadius: 6,
    padding: 6,
    marginBottom: 6,
  },
  nodeLabel: { fontSize: 10, color: colors.ink, fontWeight: "bold", marginBottom: 2 },
  nodeRole: { fontSize: 8, color: colors.violet700, marginBottom: 2 },
  nodeDetail: { fontSize: 9, color: colors.inkSoft },
  confirmed: { fontSize: 11, color: colors.violet700, fontWeight: "bold" },
  footer: { position: "absolute", bottom: 32, left: 48, right: 48, fontSize: 9, color: colors.muted },
});

const CONFIRMED_MARKER = "Your pick:";

// Attendee outcome line for the discovery checklist, read after the call:
// plain words, no repeated heading, no "Next:" pointer. Fixed words plus
// the stored beat state, so every string it emits is already BANNED-checked
// upstream.
export function sceneChecklistLine(checklist: ChecklistProgress): string {
  const total = checklist.total;
  if (checklist.done) return `Your draft card has notes on all ${total} discovery topics.`;
  if (checklist.answered === 0) {
    const first = checklist.next ? ` To start with: ${checklist.next}` : "";
    return `Your draft card has no discovery notes yet.${first}`;
  }
  const rest = checklist.next ? ` Still to cover with Ove: ${checklist.next}` : "";
  return `Your draft card has notes on ${checklist.answered} of ${total} discovery topics.${rest}`;
}

function draftBeats(draft: BuildPlanPdfInput["draft"]): string[] {
  if (!draft) return [];
  const beats = [
    draft.goal,
    draft.constraints,
    draft.candidateArchitecture,
    draft.firstSlice,
    draft.openQuestion,
    draft.planId,
    draft.shapeChoice,
    draft.askNext,
    draft.splitA,
    draft.splitB,
    draft.observedOnScreen,
    draft.preferredContact,
    draft.confirmed,
  ];
  return beats.filter((beat): beat is string => typeof beat === "string" && beat.length > 0);
}

// Every string that lands in the scene document, collected for the BANNED
// guard: node and edge text, patterns, alternatives (plus the confirmed
// marker), open questions, confirmations, draft lines, the checklist outcome
// and the stored draft beats behind the rendered sections.
export function buildScenePdfLines(input: BuildPlanSceneInput): string[] {
  const { scene } = input;
  const lines: string[] = [
    input.name,
    scene.planId,
    scene.title,
    `${brand.name} - ${brand.location}`,
  ];
  for (const node of scene.nodes) lines.push(node.id, node.label, node.role, node.detail);
  for (const edge of scene.edges) {
    lines.push(edge.from, edge.to);
    if (edge.label) lines.push(edge.label);
  }
  lines.push(...scene.patterns);
  for (const alt of scene.alternatives) {
    lines.push(alt.id, alt.label, alt.spoken);
    if (alt.chosen) lines.push(CONFIRMED_MARKER);
  }
  lines.push(...scene.openQuestions, ...scene.confirmations, ...scene.draftLines);
  lines.push(sceneChecklistLine(input.checklist ?? checklistProgress(input.draft)));
  lines.push(...draftBeats(input.draft));
  if (input.cardUrl) lines.push(input.cardUrl);
  return lines;
}

function DraftCardRows({ draft }: { draft: NonNullable<BuildPlanPdfInput["draft"]> }) {
  const rows: { label: string; value: string }[] = [
    ...(draft.goal ? [{ label: "Goal", value: draft.goal }] : []),
    ...(draft.constraints ? [{ label: "Constraints", value: draft.constraints }] : []),
    ...(draft.candidateArchitecture ? [{ label: "Draft stack", value: draft.candidateArchitecture }] : []),
    ...(draft.firstSlice ? [{ label: "First slice", value: draft.firstSlice }] : []),
    ...(draft.openQuestion ? [{ label: "Open question", value: draft.openQuestion }] : []),
    ...(draft.observedOnScreen ? [{ label: "Seen on screen", value: draft.observedOnScreen }] : []),
    ...(draft.splitA || draft.splitB
      ? [{ label: "Two positions", value: [draft.splitA, draft.splitB].filter(Boolean).join(" / ") }]
      : []),
  ];
  if (rows.length === 0) return null;
  return (
    <View wrap={false}>
      <Text style={styles.heading}>What you put on the draft card</Text>
      {rows.map((row) => (
        <Text key={row.label} style={styles.paragraph}>
          {row.label}: {row.value}
        </Text>
      ))}
    </View>
  );
}

const CONNECTOR_WIDTH = 30;

function edgeLabelFor(scene: BuildPlanScene, index: number): string | null {
  if (index === 0) return null;
  const prev = must(scene.nodes[index - 1], "previous scene node");
  const node = must(scene.nodes[index], "scene node");
  const edge = scene.edges.find((candidate) => candidate.from === prev.id && candidate.to === node.id);
  return edge?.label ?? null;
}

function FlowArrow({ label }: { label: string | null }) {
  return (
    <View style={styles.connector}>
      <Svg width={CONNECTOR_WIDTH} height={14}>
        <Line x1={0} y1={7} x2={CONNECTOR_WIDTH - 8} y2={7} stroke={colors.violet400} strokeWidth={1.5} />
        <Polyline
          points={`${CONNECTOR_WIDTH - 14},3 ${CONNECTOR_WIDTH - 8},7 ${CONNECTOR_WIDTH - 14},11`}
          fill="none"
          stroke={colors.violet400}
          strokeWidth={1.5}
        />
      </Svg>
      {label ? <Text style={styles.edgeLabel}>{label}</Text> : null}
    </View>
  );
}

// One box per node: step number + label as the title, role as the subtitle,
// detail as the body. Boxes flow horizontally with arrow connectors and wrap
// to a second row past four nodes.
function PlanDiagram({ scene }: { scene: BuildPlanScene }) {
  if (scene.nodes.length === 0) return null;
  return (
    <View style={styles.diagramRow}>
      {scene.nodes.map((node, index) => (
        <Fragment key={node.id}>
          {index > 0 ? <FlowArrow label={edgeLabelFor(scene, index)} /> : null}
          <View style={styles.nodeBox}>
            <Text style={styles.nodeLabel}>{node.label}</Text>
            <Text style={styles.nodeRole}>{node.role}</Text>
            <Text style={styles.nodeDetail}>{node.detail}</Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

// Local logo mark: read from the repo's public asset at render time so no
// remote URL is ever embedded. A missing or unreadable file falls back to
// the text header; never throws.
async function brandLogoUri(): Promise<string | null> {
  try {
    const file = await readFile(path.join(process.cwd(), "public", "logo-512.png"));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

function DocHeader({ logo }: { logo: string | null }) {
  return (
    <View>
      <View style={styles.headerRow}>
        {/* react-pdf Image is a PDF primitive, not an HTML img: it takes no alt prop. The mark is decorative beside the brand text. */}
        {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image is a PDF primitive with no alt prop; the mark is decorative */}
        {logo ? <Image src={logo} style={styles.logoMark} /> : null}
        <Text style={styles.header}>
          {brand.name} - {brand.location}
        </Text>
      </View>
      <View style={styles.rule} />
    </View>
  );
}

export function BuildPlanSceneDocument({ input, logo }: { input: BuildPlanSceneInput; logo?: string | null }) {
  const { scene } = input;
  const first = firstName(input.name) ?? input.name;
  const checklist = input.checklist ?? checklistProgress(input.draft);
  // Reproducibility metadata only, not the visitor's meeting or generation time.
  // Each section keeps its heading with its content (wrap={false}) so a
  // heading never strands at the bottom of a page.
  return (
    <Document creationDate={new Date(0)} modificationDate={new Date(0)}>
      <Page size="A4" style={styles.page}>
        <DocHeader logo={logo ?? null} />
        <Text style={styles.title}>
          Your {scene.title} build plan, {first}.
        </Text>
        <Text style={styles.lede}>
          Ming sketched this {scene.title} plan during your intro call, next to the draft card you kept while you
          talked.
        </Text>
        <View wrap={false}>
          <Text style={styles.heading}>Plan diagram</Text>
          <PlanDiagram scene={scene} />
        </View>
        <View wrap={false}>
          <Text style={styles.heading}>Design patterns</Text>
          {scene.patterns.map((pattern) => (
            <Text key={pattern} style={styles.bullet}>
              {pattern}
            </Text>
          ))}
        </View>
        <View wrap={false}>
          <Text style={styles.heading}>Two shapes</Text>
          {scene.alternatives.map((alt) => (
            <Text key={alt.id} style={styles.paragraph}>
              {alt.chosen ? <Text style={styles.confirmed}>{CONFIRMED_MARKER} </Text> : null}
              {alt.label}: {alt.spoken}
            </Text>
          ))}
        </View>
        <View wrap={false}>
          <Text style={styles.heading}>Open questions</Text>
          {scene.openQuestions.map((question, index) => (
            <Text key={`${index}-${question}`} style={styles.bullet}>
              {index + 1}. {question}
            </Text>
          ))}
        </View>
        {scene.confirmations.length > 0 ? (
          <View wrap={false}>
            <Text style={styles.heading}>What you confirmed</Text>
            {scene.confirmations.map((line) => (
              <Text key={line} style={styles.bullet}>
                {line}
              </Text>
            ))}
          </View>
        ) : null}
        <View wrap={false}>
          <Text style={styles.heading}>Discovery checklist</Text>
          <Text style={styles.paragraph}>{sceneChecklistLine(checklist)}</Text>
        </View>
        {input.draft ? <DraftCardRows draft={input.draft} /> : null}
        {input.cardUrl ? <Text style={styles.paragraph}>Draft notes: {input.cardUrl}</Text> : null}
        <Text style={styles.footer} fixed>
          {BUILD_PLAN_PDF_DRAFT_LINE}
        </Text>
      </Page>
    </Document>
  );
}

export function BuildPlanPdfDocument({ input, logo }: { input: BuildPlanPdfInput; logo?: string | null }) {
  const first = firstName(input.name) ?? input.name;
  // Reproducibility metadata only, not the visitor's meeting or generation time.
  return (
    <Document creationDate={new Date(0)} modificationDate={new Date(0)}>
      <Page size="A4" style={styles.page}>
        <DocHeader logo={logo ?? null} />
        <Text style={styles.title}>
          Your {input.planTitle} build plan, {first}.
        </Text>
        <Text style={styles.lede}>
          Ming sketched this {input.planTitle} plan during your intro call, next to the draft card you kept while you
          talked.
        </Text>
        <Text style={styles.heading}>Draft sketch</Text>
        <Text style={styles.paragraph}>{input.spoken}</Text>
        <Text style={styles.heading}>First slice</Text>
        <Text style={styles.paragraph}>{input.firstSlice}</Text>
        <Text style={styles.heading}>Open questions</Text>
        {input.openQuestions.map((question, index) => (
          <Text key={`${index}-${question}`} style={styles.bullet}>
            {index + 1}. {question}
          </Text>
        ))}
        <Text style={styles.heading}>Two shapes</Text>
        {input.shapes.map((shape) => (
          <Text key={shape.label} style={styles.paragraph}>
            {shape.label}: {shape.spoken}
          </Text>
        ))}
        {input.draft ? <DraftCardRows draft={input.draft} /> : null}
        <Text style={styles.heading}>Boundaries</Text>
        <Text style={styles.paragraph}>{input.boundaries}</Text>
        {input.cardUrl ? <Text style={styles.paragraph}>Draft notes: {input.cardUrl}</Text> : null}
        <Text style={styles.footer} fixed>
          {BUILD_PLAN_PDF_DRAFT_LINE}
        </Text>
      </Page>
    </Document>
  );
}

// No dynamic PDF without a passing BANNED guard: every generated line is tested
// before anything renders, so a blocked line means no bytes at all.
export async function renderBuildPlanPdf(
  input: BuildPlanPdfInput,
): Promise<{ ok: true; bytes: Buffer } | { ok: false; reason: "blocked" }> {
  if (isBuildPlanPdfBlocked(buildPlanPdfLines(input), input.draft?.preferredTimes)) return { ok: false, reason: "blocked" };
  const logo = await brandLogoUri();
  const bytes = await renderToBuffer(<BuildPlanPdfDocument input={input} logo={logo} />);
  return { ok: true, bytes: Buffer.from(bytes) };
}
// Scene entry point with the same guard contract: a blocked scene line
// returns {ok:false, reason:"blocked"} with no bytes, exactly like the text
// path. The text-only layout above stays as the fallback when the scene
// builder returns null.
export async function renderSceneBuildPlanPdf(
  input: BuildPlanSceneInput,
): Promise<{ ok: true; bytes: Buffer } | { ok: false; reason: "blocked" }> {
  if (isBuildPlanPdfBlocked(buildScenePdfLines(input), input.draft?.preferredTimes)) return { ok: false, reason: "blocked" };
  const logo = await brandLogoUri();
  const bytes = await renderToBuffer(<BuildPlanSceneDocument input={input} logo={logo} />);
  return { ok: true, bytes: Buffer.from(bytes) };
}
