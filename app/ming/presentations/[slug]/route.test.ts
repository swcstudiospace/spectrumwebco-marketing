import { describe, expect, it } from "vitest";
import { BUILD_PLANS } from "@/lib/ming-plans";
import { GET } from "./route";

function get(slug: string) {
  return GET(new Request("https://www.spectrumweb.co/ming/presentations/" + slug), { params: Promise.resolve({ slug }) });
}

describe("GET /ming/presentations/[slug]", () => {
  it("rejects traversal and unknown slugs", async () => {
    for (const slug of ["../package.json", "..%2F..%2Fpackage.json", "nope"]) {
      const res = await get(slug);
      expect(res.status).toBe(404);
      expect(res.headers.get("x-robots-tag")).toBe("noindex");
      expect(res.headers.get("cache-control")).toBe("public, max-age=300, s-maxage=300");
    }
  });

  it("serves a chapter and the original deck", async () => {
    for (const slug of [...Object.keys(BUILD_PLANS), "video-intake.pdf", "how-we-build"]) {
      const res = await get(slug);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("application/pdf");
      expect(await res.text()).toMatch(/^%PDF-/);
    }
  });
});
