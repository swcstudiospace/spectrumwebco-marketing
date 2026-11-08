import { describe, expect, it } from "vitest";
import { CASE_STUDY_VARIANTS, caseStudyVariant } from "@/lib/case-study-engine";
import { must } from "@/lib/must";
import { MOTIF_NAMES } from "@/lib/rigs/choreography";

// The eight published studies (D11). openflow stays unpublished and has no variant.
const PUBLISHED_SLUGS = [
  "autonogrammer",
  "ompos",
  "purple-team",
  "programming-desk",
  "recruitment-desk",
  "hypergrok-trading-desk",
  "pumpgrok",
  "faceless-desk",
] as const;

const UNPUBLISHED_SLUGS = ["openflow", "business-automation-suites", "does-not-exist"] as const;

describe("case study variant table", () => {
  it("has exactly one variant per published slug", () => {
    expect(PUBLISHED_SLUGS).toHaveLength(8);
    expect(Object.keys(CASE_STUDY_VARIANTS).sort()).toEqual([...PUBLISHED_SLUGS].sort());
  });

  it.each(PUBLISHED_SLUGS)("%s keys its variant by slug", (slug) => {
    expect(must(CASE_STUDY_VARIANTS[slug], "variant").key).toBe(slug);
  });

  it("gives every study a distinct accent", () => {
    const accents = PUBLISHED_SLUGS.map((slug) => must(CASE_STUDY_VARIANTS[slug], "variant").accent);
    expect(new Set(accents).size, accents.join(", ")).toBe(PUBLISHED_SLUGS.length);
  });

  it("gives every study a distinct label set", () => {
    const labels = PUBLISHED_SLUGS.map((slug) => JSON.stringify(must(CASE_STUDY_VARIANTS[slug], "variant").labels));
    expect(new Set(labels).size).toBe(PUBLISHED_SLUGS.length);
  });

  it("uses at least four distinct motifs across the studies", () => {
    const motifs = new Set(PUBLISHED_SLUGS.map((slug) => must(CASE_STUDY_VARIANTS[slug], "variant").motif));
    expect(motifs.size).toBeGreaterThanOrEqual(4);
  });

  it("names only motifs the choreography knows, so none silently falls back to orbit", () => {
    for (const slug of PUBLISHED_SLUGS) expect(MOTIF_NAMES, slug).toContain(must(CASE_STUDY_VARIANTS[slug], "variant").motif);
  });

  it.each(PUBLISHED_SLUGS)("%s survives a JSON round trip", (slug) => {
    const variant = CASE_STUDY_VARIANTS[slug];
    expect(JSON.parse(JSON.stringify(variant))).toEqual(variant);
  });

  it.each(PUBLISHED_SLUGS)("caseStudyVariant(%s) returns the table entry", (slug) => {
    expect(caseStudyVariant(slug)).toBe(CASE_STUDY_VARIANTS[slug]);
  });

  it.each(UNPUBLISHED_SLUGS)("caseStudyVariant(%s) is undefined", (slug) => {
    expect(caseStudyVariant(slug)).toBeUndefined();
  });
});
