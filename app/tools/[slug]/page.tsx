import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import type { StageLabel } from "@/components/EngineStage";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { tools } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import type { RigName } from "@/lib/rigs/types";
import { toolSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.items.map((t) => ({ slug: t.slug }));
}

function find(slug: string) {
  return tools.items.find((t) => t.slug === slug);
}

const rigs: Record<string, { rig: RigName; mode: string; labels: StageLabel[] }> = {
  "agent-swarm": {
    rig: "hive",
    mode: "Swarm hive",
    labels: [
      { key: "orchestrator", text: "A01 Orchestrator" },
      { key: "bays", text: "14 specialist agents" },
      { key: "gate", text: "Fail-closed gate" },
      { key: "human", text: "Human escalation" },
      { key: "release", text: "Release" },
    ],
  },
  "agent-substrate": {
    rig: "reactor",
    mode: "Substrate reactor",
    labels: [
      { key: "core", text: "Agent Substrate" },
      { key: "memory", text: "Durable memory" },
      { key: "skills", text: "Synced skills" },
      { key: "sandbox", text: "Sandboxed runtimes" },
      { key: "ledger", text: "Ledger" },
      { key: "protocols", text: "MCP · ACP" },
    ],
  },
  omega: {
    rig: "omega",
    mode: "Omega Prime",
    labels: [
      { key: "arch", text: "Omega Prime" },
      { key: "runtime", text: "Hermes behaviour port" },
      { key: "harness", text: "oh-my-pi behaviour port" },
      { key: "skills", text: "Skills" },
      { key: "tools", text: "Tools" },
      { key: "prompts", text: "Prompts" },
      { key: "seat", text: "Single seat" },
    ],
  },
  ultrathink: {
    rig: "prism",
    mode: "Planning prism",
    labels: [
      { key: "prompt", text: "Your prompt" },
      { key: "prism", text: "XML spec" },
      { key: "questions", text: "Clarifying questions" },
      { key: "graph", text: "Graph of thought" },
      { key: "ship", text: "Ship · PR · review" },
    ],
  },
};

export async function generateMetadata(props: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const tool = find(slug);
  if (!tool) return {};
  return pageMetadata({ ...tool.seo, path: `/tools/${tool.slug}` });
}

export default async function ToolPage(props: PageProps<"/tools/[slug]">) {
  const { slug } = await props.params;
  const tool = find(slug);
  if (!tool) notFound();

  const index = tools.items.indexOf(tool);
  const next = tools.items[(index + 1) % tools.items.length];
  const nextIndex = (index + 1) % tools.items.length;
  const { rig, mode, labels } = rigs[tool.slug];
  const access = tool.license ? "Open source" : tool.url ? "Public code" : "Early access";
  const num = String(index + 1).padStart(2, "0");
  const repoPath = tool.url ? `${new URL(tool.url).host}${new URL(tool.url).pathname}` : "";

  return (
    <SpinePage rig={rig} mode={mode} labels={labels} label={`${tool.name} by Spectrum Web Co`}>
      <JsonLd data={toolSchema(tool)} />
      <IntroChapter scene="hero" chapter={tool.name} eyebrow={`Tools / ${num} · ${tool.category}`} title={tool.name}>
        <p className="status" data-hero-item>
          <span className="status__dot" aria-hidden="true" />
          Status: {tool.tag}
        </p>
        <p className="lede lede--strong" data-hero-item>
          {tool.definition}
        </p>
        <p className="lede" data-hero-item>
          {tool.pitch}
        </p>
        <div className="actions" data-hero-item>
          {tool.url ? (
            <ButtonLink href={tool.url} external>
              {tool.primaryCta}
            </ButtonLink>
          ) : (
            <ButtonLink href={tool.secondaryCta.href}>{tool.primaryCta}</ButtonLink>
          )}
          {tool.url ? (
            <ButtonLink href={tool.secondaryCta.href} variant="secondary">
              {tool.secondaryCta.label}
            </ButtonLink>
          ) : null}
        </div>
      </IntroChapter>

      <Chapter scene="about" chapter="About" dark={isDark(rig, "about")}>
        <p className="eyebrow" data-reveal>
          About
        </p>
        <h2 className="chapter__title" data-split>
          {tool.aboutTitle}
        </h2>
        <p className="chapter__sub" data-reveal>
          {tool.about}
        </p>
        <ul className="tick-blocks" data-reveal>
          {tool.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </Chapter>

      {tool.sections.map((section, k) => {
        const id = `s${k}`;
        return (
          <Chapter key={section.title} scene={id} chapter={section.eyebrow} dark={isDark(rig, id)}>
            <p className="eyebrow" data-reveal>
              {String(k + 1).padStart(2, "0")} — {section.eyebrow}
            </p>
            <h2 className="chapter__title" data-split>
              {section.title}
            </h2>
            <p className="body-copy" data-reveal>
              {section.body}
            </p>
            {section.points ? (
              <ul className="tick-blocks" data-reveal>
                {section.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : null}
          </Chapter>
        );
      })}

      <Chapter scene="who" chapter="Who it’s for" dark={isDark(rig, "who")}>
        <p className="eyebrow" data-reveal>
          Who it’s for
        </p>
        <h2 className="chapter__title" data-split>
          {tool.audienceTitle}
        </h2>
        <p className="chapter__sub" data-reveal>
          {tool.audience}
        </p>
        <ul className="tick-blocks" data-reveal>
          {tool.audienceList.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="faq" chapter="FAQ" dark={isDark(rig, "faq")} faq>
        <p className="eyebrow" data-reveal>
          FAQ
        </p>
        <h2 className="chapter__title" data-split>
          {tool.name}, answered.
        </h2>
        <FaqList items={tool.faq} name={`faq-${tool.slug}`} />
      </Chapter>

      <Chapter scene="get" chapter={access} dark={isDark(rig, "get")}>
        <p className="eyebrow" data-reveal>
          {access}
        </p>
        {tool.url ? (
          <a className="live-link" href={tool.url} target="_blank" rel="noopener noreferrer" data-reveal>
            <span className="live-link__host">{repoPath}</span>
            <span className="live-link__cta">{tool.primaryCta} ↗</span>
          </a>
        ) : (
          <p className="body-copy" data-reveal>
            Agent Substrate is in build and early access is by request. Tell us which coding agents your team runs.
          </p>
        )}
        <div className="actions" data-reveal>
          <ButtonLink href={tool.secondaryCta.href} variant="light">
            {tool.secondaryCta.label}
          </ButtonLink>
        </div>
      </Chapter>

      <Chapter scene="next" chapter="Next tool" dark={isDark(rig, "next")}>
        <p className="eyebrow" data-reveal>
          Next on the bench
        </p>
        <Link href={`/tools/${next.slug}`} className="product-card product-card--compact" data-reveal>
          <span className="product-card__meta">
            <span className="product-card__index">
              {String(nextIndex + 1).padStart(2, "0")} · {next.category}
            </span>
            <span className={next.status === "open" ? "badge badge--live" : "badge"}>{next.tag}</span>
          </span>
          <span className="product-card__name">{next.name}</span>
          <span className="product-card__blurb">{next.blurb}</span>
        </Link>
        <p className="back-link" data-reveal>
          <Link href="/tools" className="text-link">
            ← All tools
          </Link>
        </p>
      </Chapter>
    </SpinePage>
  );
}
