import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ProductCaseStudy } from "@/lib/product-case-studies";
import { caseStudySchema, siteSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

// Derived copies of what the case-study pages emit, kept for SEO review. Regenerate with `npx tsx scripts/sync-case-study-seo.ts`; never edit by hand.
// Repo-relative: the sync script writes the same files whatever the working directory.
export const SEO_ARTIFACT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs", "case-studies", "seo");
export const METADATA_SHEET = "metadata-sheet.csv";
const ARTIFACT_FILE = /^(metadata-sheet\.csv|schema-.+\.jsonld)$/;

const COLUMNS = [
  "slug",
  "page_title",
  "seo_title",
  "seo_title_chars",
  "seo_description",
  "seo_description_chars",
  "canonical",
  "og_title",
  "og_description",
  "twitter_card",
  "primary_keyword",
  "secondary_keywords",
] as const;

// The page's own metadata is the source of the social fields, so a change to pageMetadata reaches the sheet instead of drifting from it.
function sheetRow(study: ProductCaseStudy): string {
  const meta = pageMetadata({ title: study.seoTitle, description: study.seoDescription, path: `/case-studies/${study.slug}`, type: "article" });
  const canonical = meta.alternates?.canonical;
  const ogTitle = meta.openGraph?.title;
  const ogDescription = meta.openGraph?.description;
  const card = meta.twitter && "card" in meta.twitter ? meta.twitter.card : undefined;
  if (typeof canonical !== "string" || typeof ogTitle !== "string" || typeof ogDescription !== "string" || typeof card !== "string") {
    throw new Error(`Case study "${study.slug}": pageMetadata no longer yields plain canonical, Open Graph and Twitter card values`);
  }
  const [primary = "", ...secondary] = study.tags;
  const cells: Record<(typeof COLUMNS)[number], string | number> = {
    slug: study.slug,
    page_title: study.title,
    seo_title: study.seoTitle,
    seo_title_chars: study.seoTitle.length,
    seo_description: study.seoDescription,
    seo_description_chars: study.seoDescription.length,
    canonical,
    og_title: ogTitle,
    og_description: ogDescription,
    twitter_card: card,
    primary_keyword: primary,
    secondary_keywords: secondary.join("; "),
  };
  return COLUMNS.map((column) => `"${String(cells[column]).replaceAll('"', '""')}"`).join(",");
}

const json = (data: unknown) => `${JSON.stringify(data, null, 2)}\n`;

// Expected artifact files (name -> content) for the given published studies; the organization node is the one the site-wide graph emits.
export function buildCaseStudySeoArtifacts(studies: readonly ProductCaseStudy[]): Map<string, string> {
  const files = new Map<string, string>();
  files.set(METADATA_SHEET, `${[COLUMNS.join(","), ...studies.map(sheetRow)].join("\n")}\n`);
  files.set("schema-organization.jsonld", json({ "@context": "https://schema.org", ...siteSchema()["@graph"][0] }));
  for (const study of studies) files.set(`schema-${study.slug}.jsonld`, json(caseStudySchema(study)));
  return files;
}

// fs calls join the module-level SEO_ARTIFACT_DIR, never a parameter, so Turbopack traces that directory alone.
// No directory yet (before the first sync) means every expected artifact is missing.
export function artifactFilesOnDisk(): string[] {
  try {
    return fs.readdirSync(SEO_ARTIFACT_DIR).filter((file) => ARTIFACT_FILE.test(file)).sort();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
}

export type ArtifactDrift = { missing: string[]; changed: string[]; stale: string[] };

export function diffArtifacts(expected: ReadonlyMap<string, string>): ArtifactDrift {
  const onDisk = artifactFilesOnDisk();
  const read = (file: string) => fs.readFileSync(path.join(SEO_ARTIFACT_DIR, file), "utf8");
  return {
    missing: [...expected.keys()].filter((file) => !onDisk.includes(file)),
    changed: [...expected].filter(([file, content]) => onDisk.includes(file) && read(file) !== content).map(([file]) => file),
    stale: onDisk.filter((file) => !expected.has(file)),
  };
}

export const SYNC_COMMAND = "npx tsx scripts/sync-case-study-seo.ts";
