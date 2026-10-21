import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { site } from "./content";
import type { ProductCaseStudy } from "./product-case-studies";

const BRAND = "Spectrum Web Co";

const styles = StyleSheet.create({
  page: { padding: 48, paddingBottom: 72, fontSize: 11, lineHeight: 1.5, color: "#1a1a2e" },
  header: { fontSize: 9, color: "#6b7280", marginBottom: 8 },
  title: { fontSize: 20, marginBottom: 8, color: "#0f172a", fontWeight: "bold" },
  subtitle: { fontSize: 11, color: "#4b5563", marginBottom: 16 },
  heading: { fontSize: 13, marginTop: 16, marginBottom: 6, color: "#0f172a", fontWeight: "bold" },
  lede: { fontSize: 11, color: "#4b5563", marginBottom: 16 },
  paragraph: { marginBottom: 8, color: "#1a1a2e" },
  bullet: { marginBottom: 4, paddingLeft: 12 },
  footer: { position: "absolute", bottom: 32, left: 48, right: 48, fontSize: 9, color: "#6b7280" },
});

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function CaseStudyPdfDocument({ study }: { study: ProductCaseStudy }) {
  const siteUrl = site.url.replace(/\/$/, "");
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
        <View style={styles.header}>
          <Text>
            {BRAND} | {siteUrl} | {study.product} product use case
          </Text>
        </View>
        <Text style={styles.title}>{study.title}</Text>
        <Text style={styles.subtitle}>{study.product}</Text>
        <Text style={styles.lede}>{study.summary}</Text>

        <Text style={styles.heading}>{study.problem ? "The Problem" : "Overview"}</Text>
        {study.problem && <Text style={styles.paragraph}>{study.problem}</Text>}

        {study.sections.map((section) => (
          <View key={section.id}>
            <Text style={styles.heading}>{section.title}</Text>
            <Text style={styles.paragraph}>{stripHtml(section.html)}</Text>
          </View>
        ))}

        {study.faq.length > 0 && (
          <View>
            <Text style={styles.heading}>Frequently Asked Questions</Text>
            {study.faq.map((faq, i) => (
              <View key={i} style={{ marginBottom: 12 }}>
                <Text style={{ fontWeight: "bold", marginBottom: 4 }}>{faq.q}</Text>
                <Text style={{ marginLeft: 12 }}>{faq.a}</Text>
              </View>
            ))}
          </View>
        )}

        {study.sources.length > 0 && (
          <View>
            <Text style={styles.heading}>Sources</Text>
            {study.sources.map((source, i) => (
              <Text key={i} style={{ marginBottom: 4 }}>
                <Text style={{ fontWeight: "bold" }}>{source.title}</Text>
                <Text style={{ color: "#6b7280", marginLeft: 8 }}>{source.path}</Text>
              </Text>
            ))}
          </View>
        )}

        <View style={styles.footer}>
          <Text>
            {BRAND} | {siteUrl} | Generated on {new Date().toLocaleDateString()} | {study.slug}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
