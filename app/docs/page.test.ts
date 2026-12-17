import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { products } from "@/lib/content";
import { GITHUB_OWNER, repos, repoUrl } from "@/lib/repos";
import DocsPage from "./page";

// Guards the rendered page, not its source: what reaches a visitor must name no private repository and mention GitHub
// only through the registry's public repository URLs and the products' own URLs.
const html = renderToStaticMarkup(createElement(await DocsPage));

// Private repositories the page previously named (live GitHub: private). The registry holds no name for them.
const formerPrivateNames = ["agent-skills", "grok-cloud-sessions", "ship-desk", "spectrumwebco-marketing", "ultrathink-ship-smoke"];

const privateRepos = repos.filter((repo) => repo.visibility === "private");
const publicRepos = repos.filter((repo) => repo.visibility === "public");
// Host-and-path form, so a bare "github.com/…" in text is checked as strictly as a link.
const publicPaths = new Set(publicRepos.map((repo) => repoUrl(repo)?.replace(/^https:\/\//, "")));
// Products are not registry-bound, but the page renders each product's own URL: a product URL that is
// itself a GitHub repository is a legitimate mention, held to the same host-and-path form.
const productPaths = products.items
  .map((product) => product.url)
  .filter((url) => url.startsWith("https://github.com/"))
  .map((url) => url.replace(/^https:\/\//, ""));
const allowedPaths = new Set([...publicPaths, ...productPaths]);

describe("/docs page", () => {
  it("names none of the private repositories it used to list", () => {
    for (const name of formerPrivateNames) expect(html, name).not.toContain(name);
  });

  it("mentions GitHub only at public registry repositories and product URLs", () => {
    const githubPaths = html.match(/github\.com\/[^\s"'<>&]*/g) ?? [];
    expect(githubPaths.length).toBeGreaterThan(0);
    for (const found of githubPaths) expect(allowedPaths, found).toContain(found);
  });

  it("shows no private repository path, and names a private repository only as private", () => {
    for (const repo of privateRepos) {
      expect(html, repo.id).not.toContain(`${GITHUB_OWNER}/${repo.id}`);
      expect(html, repo.id).toContain(`${repo.name} (private)`);
    }
  });

  it("takes links and tool-base labels from the registry for every public repository", () => {
    for (const repo of publicRepos) {
      expect(html, repo.id).toContain(`href="${repoUrl(repo)}"`);
      expect(html, repo.id).toContain(`${GITHUB_OWNER}/${repo.greptileName}`);
    }
  });
});
