import type * as FsPromises from "node:fs/promises";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { must } from "@/lib/must";

const fixture = vi.hoisted(() => ({ dir: "" }));

vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof FsPromises>();
  // This hoisted filesystem mock loads path before the test module's imports initialize.
  const { default: path } = await import("node:path");
  const root = path.join(process.cwd(), "docs", "ming");
  return {
    ...actual,
    readdir: (dir: string) => actual.readdir(dir === root ? fixture.dir : dir),
    readFile: (file: string, encoding: "utf8") => actual.readFile(
      path.dirname(file) === root ? path.join(fixture.dir, path.basename(file)) : file,
      encoding,
    ),
  };
});

import { GET as document } from "./[slug]/route";

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

beforeAll(async () => {
  fixture.dir = await mkdtemp(path.join(tmpdir(), "ming-kb-route-"));
  await writeFile(path.join(fixture.dir, "00-ming-brief.md"), "# Ming brief\n\nHello.\n");
  await writeFile(path.join(fixture.dir, "README.md"), "# Ming knowledge base\n");
});

afterAll(async () => {
  await rm(fixture.dir, { recursive: true, force: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /ming/kb/[slug]", () => {
  it("serves markdown with cache and noindex headers, with or without .md", async () => {
    for (const slug of ["00-ming-brief.md", "00-ming-brief"]) {
      const res = await document(new Request(`https://www.spectrumweb.co/ming/kb/${slug}`), params(slug));
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      expect(res.headers.get("cache-control")).toBe("public, max-age=300, s-maxage=300");
      expect(res.headers.get("x-robots-tag")).toBe("noindex");
      expect(await res.text()).toBe("# Ming brief\n\nHello.\n");
    }
  });

  it.each(["missing.md", "..%2F..%2Fetc%2Fpasswd", "../etc/passwd", "README.md.md", "README.md", "README", "readme"])("returns a plain-text 404 for %j", async (slug) => {
    const res = await document(new Request(`https://www.spectrumweb.co/ming/kb/${slug}`), params(slug));
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
  });
});

describe("GET /ming/kb", () => {
  // Reload each env case: content.ts captures site.url at import time, so a static route import would retain ambient configuration.
  it.each([undefined, "", " \t\n "])("returns absolute canonical .md urls with unset or blank configuration %j", async (configured) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
    vi.resetModules();
    const { GET } = await import("./route");
    const manifest: (request: Request) => Promise<Response> = GET;
    const res = await manifest(new Request("https://attacker.test/ming/kb", {
      headers: {
        host: "host.attacker.test",
        origin: "https://origin.attacker.test",
        forwarded: "host=forwarded.attacker.test;proto=http",
        "x-forwarded-host": "proxy.attacker.test",
        "x-forwarded-proto": "http",
      },
    }));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(res.headers.get("cache-control")).toBe("public, max-age=300, s-maxage=300");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect(await res.json()).toEqual({
      documents: [
        { slug: "00-ming-brief", title: "Ming brief", url: "https://www.spectrumweb.co/ming/kb/00-ming-brief.md" },
      ],
    });
  });

  it.each([
    ["https://www.spectrumweb.co", "https://www.spectrumweb.co/ming/kb/00-ming-brief.md"],
    [" \thttps://canonical.example.test:8443/deployment/path?source=env#fragment\n", "https://canonical.example.test:8443/ming/kb/00-ming-brief.md"],
    ["http://canonical.example.test:8080/deployment/path", "http://canonical.example.test:8080/ming/kb/00-ming-brief.md"],
  ])("uses the configured canonical authority from %j despite hostile request headers", async (configured, expected) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
    vi.resetModules();
    const { GET } = await import("./route");
    const manifest: (request: Request) => Promise<Response> = GET;
    const res = await manifest(new Request("https://attacker.test/ming/kb", {
      headers: {
        host: "host.attacker.test",
        origin: "https://origin.attacker.test",
        forwarded: "host=forwarded.attacker.test;proto=https",
        "x-forwarded-host": "proxy.attacker.test",
        "x-forwarded-proto": "https",
      },
    }));
    const body = (await res.json()) as { documents: { url: string }[] };
    expect(must(body.documents[0], "first kb document").url).toBe(expected);
  });
});
