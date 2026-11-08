import { describe, expect, it } from "vitest";
import { absUrl } from "@/lib/feed";
import { must } from "@/lib/must";
import { getPosts } from "@/lib/blog";
import * as route from "./route";

const { GET, generateStaticParams } = route;

const call = (collection: string, slug: string) =>
  GET(new Request("http://localhost/"), { params: Promise.resolve({ collection, slug }) } as Parameters<typeof GET>[1]);

describe("/md/[collection]/[slug]", () => {
  it("serves markdown that is noindex and canonical to the HTML page", async () => {
    const post = must(getPosts()[0], "blog post");
    const res = await call("blog", post.slug);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(res.headers.get("X-Robots-Tag")).toContain("noindex");
    expect(res.headers.get("Link")).toBe(`<${absUrl(`/blog/${post.slug}`)}>; rel="canonical"`);
    expect(await res.text()).toContain(`# ${post.title}`);
  });

  it("fails the prerender, rather than caching a 404, for a page the loaders do not publish", async () => {
    await expect(call("guides", "anything")).rejects.toThrow("No markdown twin for guides/anything");
    await expect(call("news", "no-such-story")).rejects.toThrow("No markdown twin for news/no-such-story");
  });

  it("exports GET as its only request handler, so Next answers every other method with 405", () => {
    const handlers = Object.keys(route).filter((name) => ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"].includes(name));
    expect(handlers).toEqual(["GET"]);
  });

  it("prerenders one param set per published page across all three collections", () => {
    const params = generateStaticParams();
    expect(new Set(params.map((p) => p.collection))).toEqual(new Set(["news", "blog", "case-studies"]));
    expect(new Set(params.map((p) => `${p.collection}/${p.slug}`)).size).toBe(params.length);
  });
});
