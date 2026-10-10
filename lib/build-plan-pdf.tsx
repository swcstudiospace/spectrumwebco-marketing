import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import {
  BUILD_PLAN_PDF_DRAFT_LINE,
  buildPlanPdfLines,
  isBuildPlanPdfBlocked,
  type BuildPlanPdfInput,
} from "@/convex/lib/draft";
import { firstName } from "@/emails/theme";

export type { BuildPlanPdfInput };
export { BUILD_PLAN_PDF_DRAFT_LINE };

const styles = StyleSheet.create({
  page: { padding: 48, paddingBottom: 72, fontSize: 11, lineHeight: 1.5, color: "#1a1a1a" },
  title: { fontSize: 20, marginBottom: 8 },
  lede: { marginBottom: 16, color: "#444444" },
  heading: { fontSize: 13, marginTop: 16, marginBottom: 6 },
  paragraph: { marginBottom: 8 },
  bullet: { marginBottom: 4, paddingLeft: 12 },
  footer: { position: "absolute", bottom: 32, left: 48, right: 48, fontSize: 9, color: "#666666" },
});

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

export function BuildPlanPdfDocument({ input }: { input: BuildPlanPdfInput }) {
  const first = firstName(input.name) ?? input.name;
  // Reproducibility metadata only, not the visitor's meeting or generation time.
  return (
    <Document creationDate={new Date(0)} modificationDate={new Date(0)}>
      <Page size="A4" style={styles.page}>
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
