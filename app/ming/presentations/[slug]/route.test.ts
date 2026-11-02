import type * as fsPromises from "node:fs/promises";
import { readFile } from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BUILD_PLANS } from "@/lib/ming-plans";
import { GET } from "./route";

// The real read serves the fixtures; a test can inject one failure to exercise the error branch.
vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof fsPromises>();
  return { ...actual, readFile: vi.fn(actual.readFile) };
});

function get(slug: string) {
  return GET(new Request("https://www.spectrumweb.co/ming/presentations/" + slug), { params: Promise.resolve({ slug }) });
}

function fsError(code: string) {
  return Object.assign(new Error(code), { code });
}

afterEach(() => {
  vi.restoreAllMocks();
});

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

  it("404s an allow-listed slug whose file is missing", async () => {
    vi.mocked(readFile).mockRejectedValueOnce(fsError("ENOENT"));
    const res = await get("ming");
    expect(res.status).toBe(404);
  });

  it("answers a read failure with a logged, uncached 500 rather than a 404", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.mocked(readFile).mockRejectedValueOnce(fsError("EACCES"));
    const res = await get("ming");
    expect(res.status).toBe(500);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(log).toHaveBeenCalledWith("ming presentation read failed", { hop: "presentation-read", reason: "EACCES" });
  });
});
