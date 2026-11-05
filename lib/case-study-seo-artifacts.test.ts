import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildCaseStudySeoArtifacts, diffArtifacts, METADATA_SHEET, SEO_ARTIFACT_DIR, SYNC_COMMAND } from "./case-study-seo-artifacts";
import { must } from "./must";
import { getProductCaseStudies } from "./product-case-studies";

const studies = getProductCaseStudies();
const expected = buildCaseStudySeoArtifacts(studies);

// A minimal RFC 4180 reader for the sheet: every cell is quoted, quotes are doubled.
function parseCsv(text: string): string[][] {
  return text
    .trimEnd()
    .split("\n")
    .map((line) => [...line.matchAll(/"((?:[^"]|"")*)"|([^,]+)/g)].map((match) => must(match[1] ?? match[2], "csv cell").replaceAll('""', '"')));
}

describe("case study SEO artifacts", () => {
  it(`match the loader and schema builder (regenerate with: ${SYNC_COMMAND})`, () => {
    const drift = diffArtifacts(expected);

    expect(drift, `Artifacts under ${SEO_ARTIFACT_DIR} are out of date. Run \`${SYNC_COMMAND}\` and commit the result.`).toEqual({ missing: [], changed: [], stale: [] });
  });

  it("has a metadata row and a JSON-LD file for every published study and nothing else", () => {
    const rows = parseCsv(fs.readFileSync(path.join(SEO_ARTIFACT_DIR, METADATA_SHEET), "utf8")).slice(1);

    expect(rows.map((row) => row[0]).sort()).toEqual(studies.map((study) => study.slug).sort());
    for (const study of studies) expect(fs.existsSync(path.join(SEO_ARTIFACT_DIR, `schema-${study.slug}.jsonld`))).toBe(true);
  });

  it("keeps every sheet description within the 160-character search snippet limit", () => {
    const table = parseCsv(fs.readFileSync(path.join(SEO_ARTIFACT_DIR, METADATA_SHEET), "utf8"));
    const header = must(table[0], "sheet header row");
    const rows = table.slice(1);
    const descriptionAt = header.indexOf("seo_description");
    const countAt = header.indexOf("seo_description_chars");

    for (const row of rows) {
      const description = must(row[descriptionAt], "sheet description cell");
      expect(description.length).toBeLessThanOrEqual(160);
      expect(Number(row[countAt])).toBe(description.length);
    }
  });
});
