import { describe, expect, it } from "vitest";
import { GET } from "./route";

function get(slug: string) {
  return GET(new Request("https://www.spectrumweb.co/aimee/presentations/" + slug), { params: Promise.resolve({ slug }) });
}

describe("GET /aimee/presentations/[slug]", () => {
  it("rejects traversal and unknown slugs", async () => {
    for (const slug of ["../package.json", "..%2F..%2Fpackage.json", "nope"]) {
      expect((await get(slug)).status).toBe(404);
    }
  });

  it("serves a chapter and the original deck", async () => {
    for (const slug of ["video-intake", "video-intake.pdf", "how-we-build"]) {
      const res = await get(slug);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("application/pdf");
      expect(await res.text()).toMatch(/^%PDF-/);
    }
  });
});
