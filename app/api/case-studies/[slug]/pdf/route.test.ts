import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const published = new Set(["alpha", "beta", "gamma", "delta", "epsilon"]);
const render = vi.hoisted(() => vi.fn());
const lookup = vi.hoisted(() => vi.fn());

vi.mock("@/lib/case-study-pdf", () => ({ renderCaseStudyPdf: render }));
vi.mock("@/lib/product-case-studies", () => ({ getProductCaseStudy: lookup }));

import { GET } from "./route";

const call = (slug: string) => GET(new Request(`https://www.spectrumweb.co/api/case-studies/${slug}/pdf`), { params: Promise.resolve({ slug }) });

// The route keeps a module-level render memo keyed by slug, so every test uses its own slug.
describe("GET /api/case-studies/[slug]/pdf", () => {
  beforeEach(() => {
    render.mockReset();
    lookup.mockReset();
    lookup.mockImplementation((slug: string) => (published.has(slug) ? { slug, title: `Study ${slug}` } : null));
    vi.stubEnv("NODE_ENV", "production");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("answers an explicit 404 for an unknown or unpublished slug and renders nothing", async () => {
    const res = await call("nope");
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(render).not.toHaveBeenCalled();
  });

  it("returns the rendered PDF as an attachment named after the slug, with a cache header", async () => {
    render.mockResolvedValue(Buffer.from("%PDF-1.7 alpha"));
    const res = await call("alpha");
    expect(res.status).toBe(200);
    expect(render).toHaveBeenCalledWith({ slug: "alpha", title: "Study alpha" });
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("content-disposition")).toBe('attachment; filename="alpha-case-study.pdf"');
    expect(res.headers.get("cache-control")).toBe("public, max-age=3600, stale-while-revalidate=86400");
    expect(Buffer.from(await res.arrayBuffer()).toString()).toBe("%PDF-1.7 alpha");
  });

  it("renders a slug once in production and serves repeat requests from the memo", async () => {
    render.mockResolvedValue(Buffer.from("%PDF-1.7 beta"));
    const bodies = await Promise.all([call("beta"), call("beta"), call("beta")].map(async (res) => Buffer.from(await (await res).arrayBuffer()).toString()));
    expect(bodies).toEqual(["%PDF-1.7 beta", "%PDF-1.7 beta", "%PDF-1.7 beta"]);
    expect(render).toHaveBeenCalledTimes(1);
  });

  it("answers 500 without leaking the error, and does not cache the failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render.mockRejectedValueOnce(new Error("font table corrupt"));
    const failed = await call("gamma");
    expect(failed.status).toBe(500);
    expect(await failed.text()).toBe("PDF generation failed");

    render.mockResolvedValue(Buffer.from("%PDF-1.7 gamma"));
    const retried = await call("gamma");
    expect(retried.status).toBe(200);
    expect(render).toHaveBeenCalledTimes(2);
  });

  it("re-renders on every request outside production so content edits show up", async () => {
    vi.stubEnv("NODE_ENV", "development");
    render.mockResolvedValue(Buffer.from("%PDF-1.7 delta"));
    await call("delta");
    await call("delta");
    expect(render).toHaveBeenCalledTimes(2);
  });
});
