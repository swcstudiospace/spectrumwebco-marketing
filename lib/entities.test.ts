import { describe, expect, it } from "vitest";
import { findToolMentions, TOOL_ENTITIES, toolPath, type ToolEntity } from "@/lib/entities";
import { must } from "@/lib/must";

const html = (...blocks: string[]) => ({ sections: [{ html: blocks.join("\n") }] });
const slugs = (...blocks: string[]) => findToolMentions(html(...blocks)).map((tool) => tool.slug);

describe("findToolMentions", () => {
  it("covers every tool the site has a page for", () => {
    expect(TOOL_ENTITIES.map((tool) => tool.slug)).toEqual(expect.arrayContaining(["swarm", "substrate", "omega", "ultrathink"]));
    const first = must(TOOL_ENTITIES[0], "first tool entity");
    expect(toolPath(first)).toBe(`/tools/${first.slug}`);
  });

  it("counts a link to the tool's own page", () => {
    expect(slugs('<p>Read about <a href="/tools/ultrathink">planning</a> first.</p>')).toEqual(["ultrathink"]);
    expect(slugs('<p>See <a href="https://www.spectrumweb.co/tools/omega/">the desk</a>.</p>')).toEqual(["omega"]);
  });

  it("counts a single-quoted link to the tool's own page", () => {
    expect(slugs("<p>Read about <a href='/tools/ultrathink'>planning</a> first.</p>")).toEqual(["ultrathink"]);
  });

  it("does not count a tool-shaped link on another site", () => {
    expect(slugs('<p>We looked at <a href="https://example.com/tools/omega">Omega Prime</a>.</p>')).toEqual([]);
  });

  it("counts the full name when the passage says it is ours", () => {
    expect(slugs("<p>Our open-source Ultrathink plans work before an agent codes.</p>")).toEqual(["ultrathink"]);
    expect(slugs("<p>Spectrum Web Co built Substrate as four planes.</p>")).toEqual(["substrate"]);
    expect(slugs("<p>Our Swarm runs the lifecycle behind fail-closed gates.</p>")).toEqual(["swarm"]);
  });

  it("ignores another company's product that shares a tool's name", () => {
    expect(slugs("<p>Moonshot AI ships a Swarm mode and Kimi Work.</p>")).toEqual([]);
    expect(slugs('<p>We checked how Kimi\'s <a href="https://www.kimi.com/agent">Swarm</a> splits work.</p>')).toEqual([]);
  });

  it("never matches a lower-case or hyphenated form", () => {
    expect(slugs("<p>We run on a shared substrate and a gated swarm of agents.</p>")).toEqual([]);
    expect(slugs("<p>We repackaged claude-ultrathink and Swarm-Kit for Ultrathinking fans.</p>")).toEqual([]);
  });

  it("ignores names in code", () => {
    expect(slugs("<p>We type <code>Swarm</code> and</p><pre><code>Ultrathink --our-flag</code></pre>")).toEqual([]);
  });

  it("returns tools in registry order whatever the text order", () => {
    const text = "<p>Our Omega Prime and our Swarm and our Ultrathink.</p>";
    const order = TOOL_ENTITIES.map((tool) => tool.slug);
    const found = slugs(text);
    expect(found).toEqual(order.filter((slug) => found.includes(slug)));
    expect(found).toHaveLength(3);
  });

  it("reads the intro as well as the sections", () => {
    expect(findToolMentions({ intro: "<p>We wrote Ultrathink.</p>", sections: [] }).map((tool) => tool.slug)).toEqual(["ultrathink"]);
  });

  describe("a tool named with an everyday word", () => {
    const realm: ToolEntity[] = [{ slug: "realm", name: "Realm" }];
    const found = (block: string) => findToolMentions(html(block), realm).length;

    it("matches the capitalised name only in a passage that claims it", () => {
      expect(found("<p>We built Realm to run agents.</p>")).toBe(1);
      expect(found("<p>Realm Security raised a Series A.</p>")).toBe(0);
    });

    it("never matches the common noun", () => {
      expect(found("<p>We think the realm of agents is wider than chat.</p>")).toBe(0);
    });
  });
});
