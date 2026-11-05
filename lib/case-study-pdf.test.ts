import type * as Fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { must } from "@/lib/must";
import { renderCaseStudyPdf } from "./case-study-pdf";
import { sectionBlocks } from "./case-study-pdf-document";
import type { ProductCaseStudy } from "./product-case-studies";

// PostScript names read from each WOFF name table (nameID 6, Windows English):
//   anybody-800-condensed.woff -> AnybodyThinCondensed-ExtraBold
//   dm-sans-500.woff           -> DMSans9pt-Medium
//   space-mono-400.woff        -> SpaceMono-Regular
//   space-mono-700.woff        -> SpaceMono-Bold
// @react-pdf/renderer embeds each font through pdfkit 0.20.1, which writes
// /BaseFont /<six-letter subset tag>+<postscript name with spaces as _>. The
// subset tag depends on the document, so only the stable name is asserted.
const EMBEDDED_FONT_NAMES = ["AnybodyThinCondensed-ExtraBold", "DMSans9pt-Medium", "SpaceMono-Regular", "SpaceMono-Bold"];

const study: ProductCaseStudy = {
  slug: "openflow",
  title: "OpenFlow intake routing",
  product: "OpenFlow",
  summary: "Route intake forms into a shared calendar.",
  problem: "Intake requests stall in email.",
  seoTitle: "OpenFlow intake routing",
  seoDescription: "How OpenFlow routes intake forms.",
  modified: "2026-10-01",
  publishedOn: "2026-09-15",
  tags: ["intake", "scheduling"],
  sources: [{ title: "Intake audit", path: "content/case-studies/openflow.md" }],
  sections: [
    {
      id: "approach",
      title: "Approach",
      html: '<p>Forms feed <strong>one</strong> queue &amp; calendar.</p>\n<ul>\n<li>Triage &quot;fast&quot; &#39;safe&#39; &nbsp;done</li>\n</ul>',
    },
  ],
  faq: [{ q: "Does it sync?", a: "Yes, both ways." }],
  minutes: 3,
  words: 25,
};

describe("renderCaseStudyPdf", () => {
  it("renders a PDF that embeds the Anybody, DM Sans and Space Mono brand fonts", async () => {
    const pdf = await renderCaseStudyPdf(study);
    expect(pdf).toBeInstanceOf(Buffer);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    const raw = pdf.toString("latin1");
    for (const name of EMBEDDED_FONT_NAMES) expect(raw).toContain(name);
  });

  it("renders a long study across many pages without a layout error", async () => {
    const sentence = "Forms feed one queue and calendar so each request is routed to a named owner with a visible deadline. ";
    const html = Array.from({ length: 6 }, () => `<p>${sentence.repeat(4)}</p>`).join("\n");
    const long: ProductCaseStudy = {
      ...study,
      problem: "",
      faq: [],
      sources: [],
      sections: Array.from({ length: 16 }, (_, i) => ({ id: `section-${i}`, title: `Section ${i + 1}`, html })),
    };
    const pdf = await renderCaseStudyPdf(long);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    const pages = pdf.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0;
    expect(pages).toBeGreaterThanOrEqual(12);
  });
});

describe("sectionBlocks", () => {
  it("turns paragraphs and list items into plain text blocks with entities decoded", () => {
    expect(sectionBlocks(must(study.sections[0], "first section").html)).toEqual([
      { kind: "p", text: "Forms feed one queue & calendar." },
      { kind: "li", text: 'Triage "fast" \'safe\' done' },
    ]);
  });

  it("keeps an escaped entity sequence as literal text", () => {
    expect(sectionBlocks("<p>Use &amp;lt; literally</p>")).toEqual([{ kind: "p", text: "Use &lt; literally" }]);
  });
});

describe("case study PDF fonts", () => {
  it("throws when a brand font file is missing instead of falling back", async () => {
    vi.resetModules();
    vi.doMock("node:fs", async (importOriginal) => ({
      ...(await importOriginal<typeof Fs>()),
      existsSync: () => false,
    }));
    try {
      // Dynamic import is intentional here: the module must be evaluated after
      // node:fs is mocked, so its module-level state starts unregistered.
      const brand = await import("./case-study-pdf-brand");
      expect(() => brand.registerCaseStudyPdfFonts()).toThrow("Case study PDF font missing");
    } finally {
      vi.doUnmock("node:fs");
      vi.resetModules();
    }
  });
});
