import { Document, Page, Polygon, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import { colors } from "../emails/theme";
import { BRAND, BRAND_DOMAIN, PDF_FAMILY, PDF_WEIGHT } from "./case-study-pdf-brand";
import { formatDate } from "./dates";
import type { Faq } from "./content";
import { renderedSections, type CaseStudySource, type ProductCaseStudy } from "./product-case-studies";
import { must } from "./must";

export type CaseStudyBlock = { kind: "p" | "li"; text: string };

// Block-level containers whose text becomes one paragraph (p, td, th, headings,
// quotes, code) or one bullet (li). Matching is non-greedy, so a loose list item
// wrapping <p> keeps its text inside the bullet.
const BLOCK_TAG = /<(p|li|h[1-6]|blockquote|pre|td|th)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;

function pushBlock(blocks: CaseStudyBlock[], kind: CaseStudyBlock["kind"], fragment: string): void {
  const text = plainText(fragment);
  if (text) blocks.push({ kind, text });
}

// Inline tags go first, then entities. &amp; is decoded last so an escaped
// sequence such as &amp;lt; stays literal text instead of becoming "<".
function plainText(fragment: string): string {
  const withoutTags = fragment.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "");
  const decoded = withoutTags
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
  return decoded.replace(/\s+/g, " ").trim();
}

// Ordered blocks for a section's rendered HTML. Text between block containers
// (for example bare inline text or a bare list wrapper) is kept as a paragraph.
export function sectionBlocks(html: string): CaseStudyBlock[] {
  const blocks: CaseStudyBlock[] = [];
  let cursor = 0;
  for (const match of html.matchAll(BLOCK_TAG)) {
    const start = match.index ?? 0;
    pushBlock(blocks, "p", html.slice(cursor, start));
    pushBlock(blocks, must(match[1], "block tag").toLowerCase() === "li" ? "li" : "p", must(match[2], "block body"));
    cursor = start + match[0].length;
  }
  pushBlock(blocks, "p", html.slice(cursor));
  return blocks;
}

type Part = {
  title: string;
  blocks?: CaseStudyBlock[];
  faq?: Faq[];
  sources?: CaseStudySource[];
};

function documentParts(study: ProductCaseStudy): Part[] {
  const parts: Part[] = [];
  if (study.problem) parts.push({ title: "The Problem", blocks: [{ kind: "p", text: study.problem }] });
  for (const section of renderedSections(study)) parts.push({ title: section.title, blocks: sectionBlocks(section.html) });
  if (study.faq.length > 0) parts.push({ title: "Frequently Asked Questions", faq: study.faq });
  if (study.sources.length > 0) parts.push({ title: "Sources", sources: study.sources });
  return parts;
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 96,
    paddingBottom: 88,
    paddingHorizontal: 48,
    fontFamily: PDF_FAMILY.sans,
    fontWeight: PDF_WEIGHT.sans,
    fontSize: 10.5,
    color: colors.ink,
  },
  header: { position: "absolute", top: 32, left: 48, right: 48 },
  rule: { flexDirection: "row", height: 3 },
  ruleSegment: { flexGrow: 1, height: 3 },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 },
  brand: { flexDirection: "row", alignItems: "center" },
  logo: { width: 16, height: 17, marginRight: 8 },
  brandName: {
    fontFamily: PDF_FAMILY.display,
    fontWeight: PDF_WEIGHT.display,
    fontSize: 11,
    lineHeight: 1.5,
    color: colors.ink,
  },
  productName: {
    fontFamily: PDF_FAMILY.mono,
    fontWeight: PDF_WEIGHT.monoBold,
    fontSize: 7.5,
    lineHeight: 1.5,
    letterSpacing: 1,
    color: colors.violet700,
  },
  cover: { marginBottom: 22 },
  eyebrow: {
    fontFamily: PDF_FAMILY.mono,
    fontWeight: PDF_WEIGHT.monoBold,
    fontSize: 8.5,
    lineHeight: 1.5,
    letterSpacing: 1.2,
    color: colors.violet700,
    marginBottom: 10,
  },
  title: {
    fontFamily: PDF_FAMILY.display,
    fontWeight: PDF_WEIGHT.display,
    fontSize: 28,
    lineHeight: 1.1,
    color: colors.ink,
    marginBottom: 12,
  },
  summary: { fontSize: 12, lineHeight: 1.5, color: colors.inkSoft, marginBottom: 14 },
  meta: { fontFamily: PDF_FAMILY.mono, fontWeight: PDF_WEIGHT.mono, fontSize: 8, lineHeight: 1.5, color: colors.muted },
  part: { marginTop: 18 },
  partHead: { marginBottom: 6 },
  index: {
    fontFamily: PDF_FAMILY.mono,
    fontWeight: PDF_WEIGHT.mono,
    fontSize: 8,
    lineHeight: 1.5,
    color: colors.muted,
    marginBottom: 3,
  },
  heading: {
    fontFamily: PDF_FAMILY.display,
    fontWeight: PDF_WEIGHT.display,
    fontSize: 15,
    lineHeight: 1.2,
    color: colors.ink,
  },
  paragraph: { fontSize: 10.5, lineHeight: 1.5, marginBottom: 6 },
  bullet: { flexDirection: "row", marginBottom: 4 },
  bulletDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginTop: 6,
    marginRight: 8,
    backgroundColor: colors.violet600,
  },
  bulletText: { flexGrow: 1, fontSize: 10.5, lineHeight: 1.5 },
  question: {
    fontFamily: PDF_FAMILY.display,
    fontWeight: PDF_WEIGHT.display,
    fontSize: 11,
    lineHeight: 1.5,
    color: colors.ink,
    marginBottom: 3,
  },
  answer: { fontSize: 10.5, lineHeight: 1.5, marginBottom: 10 },
  sourceTitle: { fontFamily: PDF_FAMILY.mono, fontWeight: PDF_WEIGHT.mono, fontSize: 8.5, lineHeight: 1.5, color: colors.ink },
  sourcePath: {
    fontFamily: PDF_FAMILY.mono,
    fontWeight: PDF_WEIGHT.mono,
    fontSize: 8.5,
    lineHeight: 1.5,
    color: colors.muted,
    marginBottom: 8,
  },
  footer: { position: "absolute", bottom: 30, left: 48, right: 48 },
  footerRule: { height: 0.75, backgroundColor: colors.line, marginBottom: 8 },
  footerRow: { flexDirection: "row", justifyContent: "space-between" },
  footerText: { fontFamily: PDF_FAMILY.mono, fontWeight: PDF_WEIGHT.mono, fontSize: 7.5, color: colors.muted },
});

export function CaseStudyPdfDocument({ study }: { study: ProductCaseStudy }) {
  const parts = documentParts(study);
  const meta = [
    study.publishedOn && `Published ${formatDate(study.publishedOn)}`,
    `Updated ${formatDate(study.modified)}`,
    `${BRAND_DOMAIN}/case-studies/${study.slug}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const total = String(parts.length).padStart(2, "0");

  return (
    <Document
      title={study.title}
      author={BRAND}
      subject={study.summary}
      keywords={study.tags.join(", ")}
      creator={BRAND}
      producer={BRAND}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header} fixed>
          <View style={styles.rule}>
            <View style={[styles.ruleSegment, { backgroundColor: colors.violet600 }]} />
            <View style={[styles.ruleSegment, { backgroundColor: colors.neon }]} />
            <View style={[styles.ruleSegment, { backgroundColor: colors.violet300 }]} />
          </View>
          <View style={styles.brandRow}>
            <View style={styles.brand}>
              <Svg style={styles.logo} viewBox="0 0 32 34">
                <Polygon points="16,1 31,8.5 16,16 1,8.5" fill={colors.violet300} />
                <Polygon points="1,8.5 16,16 16,33 1,25.5" fill={colors.violet500} />
                <Polygon points="16,16 31,8.5 31,25.5 16,33" fill={colors.violet700} />
                <Polygon points="16,5.5 22,8.5 16,11.5 10,8.5" fill={colors.white} />
              </Svg>
              <Text style={styles.brandName}>{BRAND}</Text>
            </View>
            <Text style={styles.productName}>{study.product.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.cover}>
          <Text style={styles.eyebrow}>{study.product.toUpperCase()}</Text>
          <Text style={styles.title}>{study.title}</Text>
          <Text style={styles.summary}>{study.summary}</Text>
          <Text style={styles.meta}>{meta}</Text>
        </View>

        {parts.map((part, i) => (
          <View key={i} style={styles.part}>
            <View style={styles.partHead} wrap={false}>
              <Text style={styles.index}>{`${String(i + 1).padStart(2, "0")} / ${total}`}</Text>
              <Text style={styles.heading}>{part.title}</Text>
            </View>
            {part.blocks?.map((block, j) =>
              block.kind === "li" ? (
                <View key={j} style={styles.bullet}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.bulletText}>{block.text}</Text>
                </View>
              ) : (
                <Text key={j} style={styles.paragraph}>
                  {block.text}
                </Text>
              ),
            )}
            {part.faq?.map((item, j) => (
              <View key={j}>
                <Text style={styles.question}>{item.q}</Text>
                <Text style={styles.answer}>{item.a}</Text>
              </View>
            ))}
            {part.sources?.map((source, j) => (
              <View key={j}>
                <Text style={styles.sourceTitle}>{source.title}</Text>
                <Text style={styles.sourcePath}>{source.path}</Text>
              </View>
            ))}
          </View>
        ))}

        <View style={styles.footer} fixed>
          <View style={styles.footerRule} />
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>{`${BRAND} · ${BRAND_DOMAIN}`}</Text>
            <Text
              style={styles.footerText}
              render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
            />
          </View>
        </View>
      </Page>
    </Document>
  );
}
