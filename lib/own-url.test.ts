import { describe, expect, it, vi } from "vitest";
import { site } from "@/lib/content";
import { isOwnUrl } from "./own-url";

// Client components import this module graph, so reaching node:fs from it is a build-time bug.
vi.mock("node:fs", () => {
  throw new Error("node:fs must stay out of the client module graph");
});

const host = new URL(site.url).hostname.replace(/^www\./, "");

describe("isOwnUrl", () => {
  it("matches the site host and its subdomains, with or without www", () => {
    expect(isOwnUrl(`https://${host}/news/x`)).toBe(true);
    expect(isOwnUrl(`https://www.${host}/`)).toBe(true);
    expect(isOwnUrl(`https://docs.${host}/`)).toBe(true);
  });

  it("rejects other hosts, look-alike suffixes and unparsable URLs", () => {
    expect(isOwnUrl("https://example.com/")).toBe(false);
    expect(isOwnUrl(`https://${host}.evil.test/`)).toBe(false);
    expect(isOwnUrl("not a url")).toBe(false);
  });
});

describe("XPostCard client module graph", () => {
  it("loads without pulling node:fs", async () => {
    await expect(import("@/components/news/XPostCard")).resolves.toHaveProperty("XPostCard");
  });
});
