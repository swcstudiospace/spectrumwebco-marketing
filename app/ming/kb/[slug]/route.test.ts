import { describe, expect, it } from "vitest";
import { KB_HEADERS, listDocuments } from "@/lib/ming-kb";
import { must } from "@/lib/must";
import { GET } from "./route";

// Next decodes the dynamic route segment before handing params.slug to the route handler. The Request
// URL carries the percent-encoded segment (the encoded form of a traversal input such as %2E%2E%2F), so
// no raw "/" or ".." path segment reaches the URL parser; params.slug is the decoded value the handler must reject.
const call = (segment: string) =>
  GET(new Request(`https://www.spectrumweb.co/ming/kb/${encodeURIComponent(segment)}`), {
    params: Promise.resolve({ slug: decodeURIComponent(segment) }),
  });

describe("GET /ming/kb/[slug]", () => {
  it("serves a shipped document as markdown with the knowledge-base cache and robots headers", async () => {
    const doc = must((await listDocuments())[0], "a shipped knowledge-base document");
    const res = await call(doc.slug);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(res.headers.get("cache-control")).toBe(KB_HEADERS["Cache-Control"]);
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect((await res.text()).length).toBeGreaterThan(0);
  });

  it("accepts the .md suffix and returns the same document", async () => {
    const doc = must((await listDocuments())[0], "a shipped knowledge-base document");
    const [plain, suffixed] = await Promise.all([call(doc.slug), call(`${doc.slug}.md`)]);
    expect(suffixed.status).toBe(200);
    expect(await suffixed.text()).toBe(await plain.text());
  });

  it.each(["no-such-document", "../package.json", "..%2Fpackage.json", "%2E%2E%2Fpackage.json", "a/b", "README"])("answers 404 text/plain for out-of-corpus slug segment %s", async (segment) => {
    const res = await call(segment);
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    expect(await res.text()).toBe("Not found");
  });
});
