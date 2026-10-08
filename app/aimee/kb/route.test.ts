import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({ dir: "" }));

vi.mock("@/lib/aimee-kb", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/aimee-kb")>();
  return {
    ...actual,
    listDocuments: (dir = fixture.dir) => actual.listDocuments(dir),
    readDocument: (slug: string, dir = fixture.dir) => actual.readDocument(slug, dir),
  };
});

import { GET as manifest } from "./route";
import { GET as document } from "./[slug]/route";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

beforeAll(async () => {
  fixture.dir = await mkdtemp(path.join(tmpdir(), "aimee-kb-route-"));
  await writeFile(path.join(fixture.dir, "00-aimee-brief.md"), "# Aimee brief\n\nHello.\n");
  await writeFile(path.join(fixture.dir, "README.md"), "# Aimee knowledge base\n");
});

afterAll(async () => {
  await rm(fixture.dir, { recursive: true, force: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /aimee/kb/[slug]", () => {
  it("serves markdown with cache and noindex headers, with or without .md", async () => {
    for (const slug of ["00-aimee-brief.md", "00-aimee-brief"]) {
      const res = await document(new Request(`https://www.spectrumweb.co/aimee/kb/${slug}`), params(slug));
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      expect(res.headers.get("cache-control")).toBe("public, max-age=300, s-maxage=300");
      expect(res.headers.get("x-robots-tag")).toBe("noindex");
      expect(await res.text()).toBe("# Aimee brief\n\nHello.\n");
    }
  });

  it.each(["missing.md", "..%2F..%2Fetc%2Fpasswd", "../etc/passwd", "README.md.md"])("returns a plain-text 404 for %j", async (slug) => {
    const res = await document(new Request(`https://www.spectrumweb.co/aimee/kb/${slug}`), params(slug));
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
  });
});

describe("GET /aimee/kb", () => {
  it("returns the manifest with absolute .md urls from the request origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    const res = await manifest(new Request("http://localhost:3000/aimee/kb"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(res.headers.get("cache-control")).toBe("public, max-age=300, s-maxage=300");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect(await res.json()).toEqual({
      documents: [
        { slug: "00-aimee-brief", title: "Aimee brief", url: "http://localhost:3000/aimee/kb/00-aimee-brief.md" },
        { slug: "README", title: "Aimee knowledge base", url: "http://localhost:3000/aimee/kb/README.md" },
      ],
    });
  });

  it("prefers NEXT_PUBLIC_SITE_URL over the request origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
    const res = await manifest(new Request("http://localhost:3000/aimee/kb"));
    const body = (await res.json()) as { documents: { url: string }[] };
    expect(body.documents[0].url).toBe("https://www.spectrumweb.co/aimee/kb/00-aimee-brief.md");
  });
});
