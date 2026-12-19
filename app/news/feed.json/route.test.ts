import { describe, expect, it } from "vitest";
import { feedStory, getNewsWithMedia } from "@/lib/news";
import { must } from "@/lib/must";
import { GET, dynamic, revalidate } from "./route";

describe("GET /news/feed.json", () => {
  it("returns one card-field entry per story, in the order getNewsWithMedia gives", async () => {
    const [res, stories] = await Promise.all([GET(), getNewsWithMedia()]);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body = (await res.json()) as unknown[];
    expect(body).toEqual(JSON.parse(JSON.stringify(stories.map(({ item, media }) => feedStory(item, must(media, "news media").hero)))));
  });

  it("carries only the fields the /news client feed reads", async () => {
    const body = (await (await GET()).json()) as Record<string, unknown>[];
    expect(body.length).toBeGreaterThan(0);
    for (const story of body) {
      expect(Object.keys(story).sort()).toEqual(["category", "date", "image", "published", "slug", "summary", "tags", "title"]);
    }
  });

  it("is statically generated and revalidated every 15 minutes", () => {
    expect(dynamic).toBe("force-static");
    expect(revalidate).toBe(900);
  });
});
