import { Document, Page, StyleSheet, Svg, Line, Rect, Circle, Text, View, renderToBuffer } from "@react-pdf/renderer";
import {
  BUILD_PLAN_PDF_DRAFT_LINE,
  buildPlanPdfLines,
  isBuildPlanPdfBlocked,
  type BuildPlanPdfInput,
} from "@/convex/lib/draft";
import type { BuildPlanScene } from "@/lib/ming-build-plan-scene";
import { checklistProgress, type ChecklistProgress } from "@/lib/discovery-checklist";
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
  header: { fontSize: 9, color: colors.muted, marginBottom: 6 },
  rule: { height: 2, backgroundColor: colors.violet600, marginBottom: 16 },
  title: { fontSize: 20, marginBottom: 8, color: colors.ink },
  lede: { marginBottom: 16, color: colors.inkSoft },
  heading: { fontSize: 13, marginTop: 16, marginBottom: 6, color: colors.night, fontWeight: "bold" },
  paragraph: { marginBottom: 8 },
  bullet: { marginBottom: 4, paddingLeft: 12 },
  diagram: { marginTop: 8, marginBottom: 8 },
  edgeLabel: { fontSize: 8, color: colors.muted, textAlign: "center", marginTop: 2, marginBottom: 2 },
  nodeBox: {
    border: `1px solid ${colors.line}`,
    backgroundColor: colors.paper,
    borderRadius: 6,
    padding: 8,
    marginBottom: 4,
  },
  nodeLabel: { fontSize: 11, color: colors.ink, fontWeight: "bold", marginBottom: 2 },
  nodeRole: { fontSize: 8, color: colors.violet700, marginBottom: 2 },
  nodeDetail: { fontSize: 9, color: colors.inkSoft },
  confirmed: { fontSize: 11, color: colors.violet700, fontWeight: "bold" },
  footer: { position: "absolute", bottom: 32, left: 48, right: 48, fontSize: 9, color: colors.muted },
});

const CONFIRMED_MARKER = "Confirmed";

// Pure outcome line for the discovery checklist: fixed words plus the stored
// beat state, so every string it emits is already BANNED-checked upstream.
export function sceneChecklistLine(checklist: ChecklistProgress): string {
  const base = `Discovery checklist: ${checklist.answered} of ${checklist.total} answered`;
  if (checklist.done) return `${base}, complete.`;
  return checklist.next ? `${base}. Next: ${checklist.next}` : `${base}.`;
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
    draft.preferredTimes,
    draft.confirmed,
    draft.checklistProgress,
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
    <View>
      <Text style={styles.heading}>What you put on the draft card</Text>
      {rows.map((row) => (
        <Text key={row.label} style={styles.paragraph}>
          {row.label}: {row.value}
        </Text>
      ))}
    </View>
  );
}

const DIAGRAM_WIDTH = 498;
const BOX_HEIGHT = 40;
const CONNECTOR_GAP = 26;

function edgeLabelFor(scene: BuildPlanScene, index: number): string | null {
  if (index === 0) return null;
  const prev = scene.nodes[index - 1];
  const node = scene.nodes[index];
  const edge = scene.edges.find((candidate) => candidate.from === prev.id && candidate.to === node.id);
  return edge?.label ?? null;
}

function PlanDiagram({ scene }: { scene: BuildPlanScene }) {
  if (scene.nodes.length === 0) return null;
  return (
    <View style={styles.diagram}>
      {scene.nodes.map((node, index) => {
        const edgeLabel = edgeLabelFor(scene, index);
        return (
          <View key={node.id}>
            {index > 0 ? (
              <View>
                <Svg width={DIAGRAM_WIDTH} height={CONNECTOR_GAP - 8}>
                  <Line
                    x1={DIAGRAM_WIDTH / 2}
                    y1={0}
                    x2={DIAGRAM_WIDTH / 2}
                    y2={CONNECTOR_GAP - 8}
                    stroke={colors.violet400}
                    strokeWidth={1.5}
                  />
                  <Circle cx={DIAGRAM_WIDTH / 2} cy={CONNECTOR_GAP - 9} r={2} fill={colors.violet400} />
                </Svg>
                {edgeLabel ? <Text style={styles.edgeLabel}>{edgeLabel}</Text> : null}
              </View>
            ) : null}
            <Svg width={DIAGRAM_WIDTH} height={BOX_HEIGHT}>
              <Rect
                x={0}
                y={0}
                width={DIAGRAM_WIDTH}
                height={BOX_HEIGHT}
                rx={6}
                fill={colors.lilac50}
                stroke={colors.line}
                strokeWidth={1}
              />
              <Text x={12} y={25} style={{ fontSize: 11, fill: colors.ink, fontWeight: 700 }}>
                {node.label}
              </Text>
            </Svg>
            <View style={styles.nodeBox}>
              <Text style={styles.nodeLabel}>
                {node.label} ({node.role})
              </Text>
              <Text style={styles.nodeDetail}>{node.detail}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function BuildPlanSceneDocument({ input }: { input: BuildPlanSceneInput }) {
  const { scene } = input;
  const first = firstName(input.name) ?? input.name;
  const checklist = input.checklist ?? checklistProgress(input.draft);
  // Reproducibility metadata only, not the visitor's meeting or generation time.
  return (
    <Document creationDate={new Date(0)} modificationDate={new Date(0)}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.header}>
          {brand.name} - {brand.location}
        </Text>
        <View style={styles.rule} />
        <Text style={styles.title}>
          Your {scene.title} build plan, {first}.
        </Text>
        <Text style={styles.lede}>
          Ming sketched this {scene.title} plan during your intro call, next to the draft card you kept while you
          talked.
        </Text>
        <Text style={styles.heading}>Plan diagram</Text>
        <PlanDiagram scene={scene} />
        <Text style={styles.heading}>Design patterns</Text>
        {scene.patterns.map((pattern) => (
          <Text key={pattern} style={styles.bullet}>
            {pattern}
          </Text>
        ))}
        <Text style={styles.heading}>Two shapes</Text>
        {scene.alternatives.map((alt) => (
          <Text key={alt.id} style={styles.paragraph}>
            {alt.chosen ? <Text style={styles.confirmed}>{CONFIRMED_MARKER}: </Text> : null}
            {alt.label}: {alt.spoken}
          </Text>
        ))}
        <Text style={styles.heading}>Open questions</Text>
        {scene.openQuestions.map((question, index) => (
          <Text key={`${index}-${question}`} style={styles.bullet}>
            {index + 1}. {question}
          </Text>
        ))}
        {scene.confirmations.length > 0 ? (
          <View>
            <Text style={styles.heading}>What you confirmed</Text>
            {scene.confirmations.map((line) => (
              <Text key={line} style={styles.bullet}>
                {line}
              </Text>
            ))}
          </View>
        ) : null}
        <Text style={styles.heading}>Discovery checklist</Text>
        <Text style={styles.paragraph}>{sceneChecklistLine(checklist)}</Text>
        {input.draft ? <DraftCardRows draft={input.draft} /> : null}
        {input.cardUrl ? <Text style={styles.paragraph}>Draft notes: {input.cardUrl}</Text> : null}
        <Text style={styles.footer} fixed>
          {BUILD_PLAN_PDF_DRAFT_LINE}
        </Text>
      </Page>
    </Document>
  );
}

export function BuildPlanPdfDocument({ input }: { input: BuildPlanPdfInput }) {
  const first = firstName(input.name) ?? input.name;
  // Reproducibility metadata only, not the visitor's meeting or generation time.
  return (
    <Document creationDate={new Date(0)} modificationDate={new Date(0)}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.header}>
          {brand.name} - {brand.location}
        </Text>
        <View style={styles.rule} />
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
  if (isBuildPlanPdfBlocked(buildPlanPdfLines(input))) return { ok: false, reason: "blocked" };
  const bytes = await renderToBuffer(<BuildPlanPdfDocument input={input} />);
  return { ok: true, bytes: Buffer.from(bytes) };
}

// Scene entry point with the same guard contract: a blocked scene line
// returns {ok:false, reason:"blocked"} with no bytes, exactly like the text
// path. The text-only layout above stays as the fallback when the scene
// builder returns null.
export async function renderSceneBuildPlanPdf(
  input: BuildPlanSceneInput,
): Promise<{ ok: true; bytes: Buffer } | { ok: false; reason: "blocked" }> {
  if (isBuildPlanPdfBlocked(buildScenePdfLines(input))) return { ok: false, reason: "blocked" };
  const bytes = await renderToBuffer(<BuildPlanSceneDocument input={input} />);
  return { ok: true, bytes: Buffer.from(bytes) };
}
