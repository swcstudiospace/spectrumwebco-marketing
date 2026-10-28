// Regenerates docs/case-studies/seo/* (metadata sheet and JSON-LD) from the published case studies.
// Run from the repo root after any change to content/case-studies or the schema builders: npx tsx scripts/sync-case-study-seo.ts
import fs from "node:fs";
import path from "node:path";
import { buildCaseStudySeoArtifacts, diffArtifacts, SEO_ARTIFACT_DIR } from "@/lib/case-study-seo-artifacts";
import { getProductCaseStudies } from "@/lib/product-case-studies";

const expected = buildCaseStudySeoArtifacts(getProductCaseStudies());
const { missing, changed, stale } = diffArtifacts(expected);

fs.mkdirSync(SEO_ARTIFACT_DIR, { recursive: true });
for (const [file, content] of expected) if (missing.includes(file) || changed.includes(file)) fs.writeFileSync(path.join(SEO_ARTIFACT_DIR, file), content);
for (const file of stale) fs.rmSync(path.join(SEO_ARTIFACT_DIR, file));

console.log(`case-study SEO artifacts: ${missing.length} written, ${changed.length} updated, ${stale.length} removed, ${expected.size - missing.length - changed.length} unchanged`);
