import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { products, services, site, tools } from "@/lib/content";
import { GITHUB_OWNER, isPublicRepo, repoById, repos, repoUrl, type RepoId } from "@/lib/repos";
import { isDark } from "@/lib/rigs/states";
import { pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

const title = "Documentation";
const description = "Spectrum Web Co documentation for services, products, and tools.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/docs" });

// `label` is the repository path for a public base; a private repository is named without its path or documents.
type KnowledgeBase = { label: string; paths: readonly string[] };

/** Greptile list_knowledge_bases + list_knowledge_base_documents, 2026-10-26. Paths are not links. */
const toolKnowledge: Partial<Record<RepoId, readonly string[]>> = {
  ultrathink: ["index.md", "docs/claude-adapter.md", "docs/cursor-host-support.md"],
  swarm: ["index.md", "docs/agent-artifact-generation.md", "docs/agent-capability-protocol.md"],
  "omega-prime": ["index.md", "docs/agent-delegation-and-modes.md", "docs/agent-prompt-and-models.md"],
  realm: ["index.md", "docs/acp-agent-stdio.md", "docs/agent-protocol-surfaces.md"],
};

/** Owner-curated bases, from the Greptile snapshot of 2026-10-09. */
const otherKnowledge: KnowledgeBase[] = [
  { label: `${GITHUB_OWNER}/agent-skills`, paths: ["index.md", "docs/agent-development-workflows.md", "docs/ai-platform-reference-skills.md"] },
  { label: `${GITHUB_OWNER}/aimeecodes`, paths: ["index.md", "docs/agents-skills-and-commands.md", "docs/anda-icp-pathways.md"] },
  { label: `${GITHUB_OWNER}/clippyos`, paths: ["index.md", "docs/access-and-integrations.md", "docs/agency-workspace.md"] },
  { label: `${GITHUB_OWNER}/grok-cloud-sessions`, paths: ["index.md", "docs/agent-governance-policy.md", "docs/agent-prompting.md"] },
  { label: `${GITHUB_OWNER}/grokrouter`, paths: ["index.md", "docs/bot-skills-interface.md", "docs/compatibility-probing-and-release-checks.md"] },
  { label: `${GITHUB_OWNER}/programming-desk`, paths: ["index.md", "docs/android-tooling.md", "docs/assembled-role-prompts.md"] },
  { label: `${GITHUB_OWNER}/rust-ai`, paths: ["index.md", "docs/ai-developer-tools.md", "docs/anda-agent-platform.md"] },
  { label: `${GITHUB_OWNER}/ship-desk`, paths: ["index.md", "docs/l1-l2-skills-and-python-tools.md", "docs/multi-desk-handoffs.md"] },
  { label: `${GITHUB_OWNER}/spectrumwebco-marketing`, paths: ["index.md", "docs/account-self-service.md", "docs/backend-data-and-workflows.md"] },
  { label: `${GITHUB_OWNER}/ultrathink-ship-smoke`, paths: ["index.md", "docs/clamp-behavioral-tests.md", "docs/clamp-operation.md"] },
];

// Tool bases name each repository as Greptile indexes it, taken from the registry so a rename cannot leave a stale label.
// A private repository is listed by name only, so its path and document layout never reach the page.
const knowledge: KnowledgeBase[] = [
  ...otherKnowledge,
  ...repos.flatMap((repo): KnowledgeBase[] => {
    if (!isPublicRepo(repo)) return [{ label: `${repo.name} (private)`, paths: [] }];
    const paths = toolKnowledge[repo.id];
    return paths ? [{ label: `${GITHUB_OWNER}/${repo.greptileName}`, paths }] : [];
  }),
].sort((a, b) => a.label.localeCompare(b.label));

function firstSentence(text: string) {
  const end = text.indexOf(". ");
  return end === -1 ? text : text.slice(0, end + 1);
}

export default function DocsPage() {
  return (
    <SpinePage
      rig="library"
      mode="Library"
      labels={[
        { key: "stacks", text: "Documentation" },
        { key: "latest", text: "Services" },
        { key: "catalog", text: "Products and tools" },
      ]}
      label="Spectrum Web Co documentation"
    >
      <JsonLd
        data={pageSchema({
          type: "CollectionPage",
          path: "/docs",
          name: title,
          description,
          trail: [{ name: "Documentation", path: "/docs" }],
          extra: {
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                ...services.items.map((item, n) => ({
                  "@type": "ListItem",
                  position: n + 1,
                  name: item.name,
                  url: new URL(`/services/${item.id}`, site.url).toString(),
                })),
                ...products.items.map((item, n) => ({
                  "@type": "ListItem",
                  position: services.items.length + n + 1,
                  name: item.name,
                  url: new URL(`/products/${item.slug}`, site.url).toString(),
                })),
                ...tools.items.map((item, n) => ({
                  "@type": "ListItem",
                  position: services.items.length + products.items.length + n + 1,
                  name: item.name,
                  url: new URL(`/tools/${item.slug}`, site.url).toString(),
                })),
              ],
            },
          },
        })}
      />
      <IntroChapter scene="hero" chapter="Documentation" eyebrow="Documentation" title={title}>
        <p className="lede" data-hero-item>
          The Spectrum Web Co front door for SI &amp; Web3, meaning Super Intelligence and Web3: services, products, and tools.
        </p>
      </IntroChapter>

      <Chapter scene="latest" chapter="Services" dark={isDark("library", "latest")}>
        <p className="eyebrow" data-reveal>
          Services
        </p>
        <p className="body-copy" data-reveal>
          <Link href="/services" className="text-link">
            All services
          </Link>
        </p>
        <ul className="tick-blocks" data-reveal>
          {services.items.map((item) => (
            <li key={item.id}>
              <Link href={`/services/${item.id}`} className="text-link">
                {item.name}
              </Link>
              . {firstSentence(item.definition)}
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="archive" chapter="Products" dark={isDark("library", "archive")}>
        <p className="eyebrow" data-reveal>
          Products
        </p>
        <p className="body-copy" data-reveal>
          <Link href="/products" className="text-link">
            All products
          </Link>
        </p>
        <ul className="tick-blocks" data-reveal>
          {products.items.map((item) => (
            <li key={item.slug}>
              <Link href={`/products/${item.slug}`} className="text-link">
                {item.name}
              </Link>
              . {item.blurb}{" "}
              <a href={item.url} className="text-link" target="_blank" rel="noopener noreferrer">
                {item.url.replace(/^https:\/\//, "")}
              </a>
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="topics" chapter="Tools" dark={isDark("library", "topics")}>
        <p className="eyebrow" data-reveal>
          Tools
        </p>
        <p className="body-copy" data-reveal>
          <Link href="/tools" className="text-link">
            All tools
          </Link>
        </p>
        <ul className="tick-blocks" data-reveal>
          {tools.items.map((item) => {
            const url = repoUrl(repoById(item.repoId));
            return (
              <li key={item.slug}>
                <Link href={`/tools/${item.slug}`} className="text-link">
                  {item.name}
                </Link>
                . {item.blurb}
                {url ? (
                  <>
                    {" "}
                    <a href={url} className="text-link" target="_blank" rel="noopener noreferrer">
                      Repository
                    </a>
                  </>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Chapter>

      <Chapter scene="follow" chapter="Knowledge" dark={isDark("library", "follow")}>
        <p className="eyebrow" data-reveal>
          Knowledge
        </p>
        <p className="body-copy" data-reveal>
          These are Greptile knowledge bases for the product code.
        </p>
        <ul className="tick-blocks" data-reveal>
          {knowledge.map((base) => (
            <li key={base.label}>
              {base.label}
              {base.paths.length > 0 ? (
                <ul>
                  {base.paths.map((path) => (
                    <li key={path}>{path}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </Chapter>
    </SpinePage>
  );
}
