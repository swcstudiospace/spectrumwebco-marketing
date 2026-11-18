import { describe, expect, it } from "vitest";
import {
  buildTagIndex,
  canonicalTags,
  feedWindows,
  filterSearch,
  filterStories,
  isFiltered,
  NO_FILTER,
  readFilter,
  searchEntry,
  tagKey,
  tagLabels,
  windowCount,
  type FeedStory,
} from "@/lib/news-filter";

function story(slug: string, fields: Partial<FeedStory> = {}): FeedStory {
  return {
    slug,
    title: slug,
    summary: "",
    category: "Tech",
    tags: [],
    date: "2026-11-17",
    published: "2026-11-17T00:00:00.000Z",
    image: null,
    ...fields,
  };
}

const DESKS = ["SI", "Tech", "Web3"];

describe("tagKey", () => {
  it("folds case and collapses whitespace into one key", () => {
    expect(tagKey("Open Weights")).toBe("open weights");
    expect(tagKey("  open   weights ")).toBe("open weights");
  });

  it("maps a clear synonym to its target", () => {
    expect(tagKey("AI Agents")).toBe("agents");
    expect(tagKey("AI agents")).toBe("agents");
    expect(tagKey("PhysicalAI")).toBe("physical ai");
  });

  it("does not treat an Object.prototype name as an alias", () => {
    expect(tagKey("constructor")).toBe("constructor");
  });
});

describe("buildTagIndex", () => {
  it("merges case and alias variants and counts each tag once per story", () => {
    const index = buildTagIndex([
      ["Open Weights", "Agents"],
      ["Open weights", "AI agents"],
      ["Open weights", "AI Agents", "Agents"],
      ["Robotics"],
    ]);
    expect(index).toEqual([
      { key: "agents", label: "Agents", count: 3 },
      { key: "open weights", label: "Open weights", count: 3 },
      { key: "robotics", label: "Robotics", count: 1 },
    ]);
  });

  it("breaks a tie between spellings in favour of sentence case", () => {
    expect(buildTagIndex([["Data Centers"], ["Data centers"]])).toEqual([{ key: "data centers", label: "Data centers", count: 2 }]);
  });

  it("never labels a target with an alias spelling", () => {
    expect(buildTagIndex([["AI Agents"]])).toEqual([{ key: "agents", label: "Agents", count: 1 }]);
  });
});

describe("canonicalTags", () => {
  it("swaps each raw tag for its canonical label and drops repeats", () => {
    const labels = tagLabels(buildTagIndex([["Open weights", "Agents"], ["Open weights"]]));
    expect(canonicalTags(["Open Weights", "AI agents", "Agents", "open weights", " "], labels)).toEqual(["Open weights", "Agents"]);
  });
});

describe("filterStories", () => {
  const entries = [
    story("qwen", { title: "Qwen ships open weights", summary: "A new model from Alibaba.", category: "SI", tags: ["Open weights", "China"] }),
    story("figure", { title: "Figure raises $1B", summary: "Humanoid robots attract record funding.", category: "Tech", tags: ["Robotics", "Funding"] }),
    story("tether", { title: "Tether mints on Solana", summary: "Stablecoin supply grows.", category: "Web3", tags: ["Stablecoins"] }),
    story("deepseek", { title: "DeepSeek V4", summary: "Another open release.", category: "Tech", tags: ["Open weights", "China"] }),
  ].map(searchEntry);
  const slugs = (filter: Partial<typeof NO_FILTER>) => filterStories(entries, { ...NO_FILTER, ...filter }).map((s) => s.slug);

  it("returns every story without filters", () => {
    expect(slugs({})).toEqual(["qwen", "figure", "tether", "deepseek"]);
  });

  it("matches every word of a query across title, summary and tags, in any order and case", () => {
    expect(slugs({ q: "WEIGHTS qwen" })).toEqual(["qwen"]);
    expect(slugs({ q: "record robots" })).toEqual(["figure"]);
    expect(slugs({ q: "open china" })).toEqual(["qwen", "deepseek"]);
  });

  it("combines desk and tag", () => {
    expect(slugs({ tag: "open weights" })).toEqual(["qwen", "deepseek"]);
    expect(slugs({ desk: "Tech", tag: tagKey("Open Weights") })).toEqual(["deepseek"]);
    expect(slugs({ desk: "Tech", tag: "open weights", q: "deepseek" })).toEqual(["deepseek"]);
  });

  it("returns nothing when no story matches", () => {
    expect(slugs({ desk: "Web3", tag: "robotics" })).toEqual([]);
    expect(slugs({ q: "qwen tether" })).toEqual([]);
  });
});

describe("isFiltered", () => {
  it("ignores a query of spaces", () => {
    expect(isFiltered({ ...NO_FILTER, q: "   " })).toBe(false);
    expect(isFiltered({ ...NO_FILTER, desk: "SI" })).toBe(true);
  });
});

describe("feed windows", () => {
  it("slices a list into the first windows of nine", () => {
    const items = Array.from({ length: 20 }, (_, i) => i);
    expect(windowCount(items.length)).toBe(3);
    expect(feedWindows(items, 1)).toEqual([items.slice(0, 9)]);
    expect(feedWindows(items, 2)).toEqual([items.slice(0, 9), items.slice(9, 18)]);
    expect(feedWindows(items, 9)).toEqual([items.slice(0, 9), items.slice(9, 18), items.slice(18)]);
  });

  it("has no window for an empty list", () => {
    expect(windowCount(0)).toBe(0);
    expect(feedWindows([], 1)).toEqual([]);
  });
});

describe("URL state", () => {
  it("round-trips a filter through the query string", () => {
    const filter = { q: "open weights", desk: "Web3", tag: "agents" };
    expect(filterSearch(filter)).toBe("?q=open+weights&desk=Web3&tag=agents");
    expect(readFilter(filterSearch(filter), DESKS)).toEqual(filter);
  });

  it("writes nothing for no filter", () => {
    expect(filterSearch(NO_FILTER)).toBe("");
    expect(readFilter("", DESKS)).toEqual(NO_FILTER);
  });

  it("reads a desk in any case, drops an unknown one and canonicalises the tag", () => {
    expect(readFilter("?desk=web3&tag=AI+Agents&q=+robots+", DESKS)).toEqual({ q: "robots", desk: "Web3", tag: "agents" });
    expect(readFilter("?desk=sports", DESKS).desk).toBe("");
  });
});
