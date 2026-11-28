import { describe, expect, it } from "vitest";
import { tools, type Tool } from "@/lib/content";
import { repoById, repoUrl } from "@/lib/repos";
import { toolSchema, toolsSchema } from "@/lib/schema";

type Node = Record<string, unknown>;
const nodes = (graph: { "@graph": object[] }): Node[] => graph["@graph"].map((node) => ({ ...node }));
const nodeOfType = (graph: { "@graph": object[] }, type: string): Node => {
  const node = nodes(graph).find((candidate) => candidate["@type"] === type);
  if (!node) throw new Error(`No ${type} node`);
  return node;
};
const appOf = (tool: Tool): Node => {
  const app = nodes(toolSchema(tool)).find((node) => String(node["@id"]).endsWith("#app"));
  if (!app) throw new Error(`${tool.slug} has no #app node`);
  return app;
};
const toolFor = (id: Tool["repoId"]): Tool => {
  const tool = tools.items.find((candidate) => candidate.repoId === id);
  if (!tool) throw new Error(`No tool for ${id}`);
  return tool;
};

describe("tool JSON-LD", () => {
  it("emits no repository link for a private repository", () => {
    const tool = toolFor("substrate");
    const app = appOf(tool);
    expect(app["@type"]).toBe("SoftwareApplication");
    expect(app).not.toHaveProperty("codeRepository");
    expect(app).not.toHaveProperty("sameAs");
    expect(JSON.stringify(toolSchema(tool))).not.toMatch(/github\.com/);
  });

  it("emits the registry repository URL for a public repository", () => {
    for (const tool of tools.items) {
      const url = repoUrl(repoById(tool.repoId));
      if (!url) continue;
      const app = appOf(tool);
      expect(app["@type"], tool.slug).toEqual(["SoftwareApplication", "SoftwareSourceCode"]);
      expect(app.codeRepository, tool.slug).toBe(url);
      expect(app.sameAs, tool.slug).toEqual([url]);
    }
  });

  it("takes licence, version and operating system from the registry, omitting what it does not record", () => {
    for (const tool of tools.items) {
      const repo = repoById(tool.repoId);
      const app = appOf(tool);
      if (repo.license) expect(app.license, tool.slug).toBe(repo.license.url);
      else expect(app, tool.slug).not.toHaveProperty("license");
      if (repo.version && !repo.releaseLine) expect(app.softwareVersion, tool.slug).toBe(repo.version.value);
      else expect(app, tool.slug).not.toHaveProperty("softwareVersion");
      if (repo.platforms.length) expect(app.operatingSystem, tool.slug).toBe(repo.platforms.join(", "));
      else expect(app, tool.slug).not.toHaveProperty("operatingSystem");
    }
  });

  it("claims Linux only for Realm, whose only verified platform it is", () => {
    expect(appOf(toolFor("realm")).operatingSystem).toBe("Linux");
  });

  it("keeps the #app anchor the page points at, and the FAQ node", () => {
    for (const tool of tools.items) {
      const graph = toolSchema(tool);
      expect(nodeOfType(graph, "ItemPage").mainEntity, tool.slug).toEqual({ "@id": appOf(tool)["@id"] });
      expect(nodeOfType(graph, "FAQPage").mainEntity, tool.slug).toHaveLength(tool.faq.length);
    }
  });

  it("lists every tool, Realm included, in order in the collection ItemList", () => {
    const page = nodeOfType(toolsSchema(), "CollectionPage");
    expect(page.mainEntity).toMatchObject({
      "@type": "ItemList",
      itemListElement: tools.items.map((tool, n) => expect.objectContaining({ position: n + 1, name: tool.name })),
    });
    expect(tools.items.map((tool) => tool.name)).toContain("Realm");
  });

  it("renders partially when a sourced fact is missing: omits the field, keeps the graph (EC-18/REG-17)", () => {
    // A missing optional fact (licence, version, platforms) must hide that field, not fail the page:
    // the #app node and the FAQ node stay, absent fields are omitted rather than null or "undefined".
    for (const tool of tools.items) {
      const graph = toolSchema(tool);
      expect(String(appOf(tool)["@id"]), tool.slug).toContain(`/tools/${tool.slug}#app`);
      expect(nodeOfType(graph, "FAQPage").mainEntity, tool.slug).toHaveLength(tool.faq.length);
      expect(JSON.stringify(graph), tool.slug).not.toContain("undefined");
    }
    // Realm persists a version but releases on every push, so softwareVersion is omitted by rule.
    expect(appOf(toolFor("realm"))).not.toHaveProperty("softwareVersion");
    expect(appOf(toolFor("realm")).codeRepository).toBe(repoUrl(repoById("realm")));
  });
});
