import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import type { StageLabel } from "@/components/EngineStage";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { tools } from "@/lib/content";
import { must } from "@/lib/must";
import { repoAccess, repoById, repoCount, repoCta, repoPath, repoTag, repoUrl } from "@/lib/repos";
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
  swarm: {
    rig: "hive",
    mode: "Swarm hive",
    labels: [
      { key: "orchestrator", text: "A01 Orchestrator" },
      { key: "bays", text: `${repoCount(repoById("swarm"), "agents") - 1} specialist agents` },
      { key: "gate", text: "Fail-closed gate" },
      { key: "human", text: "Human escalation" },
      { key: "release", text: "Release" },
    ],
  },
  substrate: {
    rig: "reactor",
    mode: "Substrate reactor",
    labels: [
      { key: "core", text: "Substrate" },
      { key: "memory", text: "Durable memory" },
      { key: "skills", text: "Synced skills" },
      { key: "sandbox", text: "Runtimes" },
      { key: "ledger", text: "Ledger" },
      { key: "protocols", text: "MCP · ACP" },
    ],
  },
  realm: {
    rig: "realm",
    mode: "Realm sandbox",
    labels: [
      { key: "realm", text: "Realm" },
      { key: "policy", text: "Policy" },
      { key: "cells", text: "Sandbox per session" },
      { key: "contract", text: `${repoCount(repoById("realm"), "tools")} tools` },
      { key: "gate", text: "Fail-closed mode" },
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
  "ussr-toolkit": {
    rig: "toolkit",
    mode: "Toolkit engine",
    labels: [
      { key: "toolkit", text: "USSR Toolkit" },
      { key: "loop", text: "Phase loop" },
      { key: "satellites", text: "Six members" },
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
  "claude-code-actions": {
    rig: "actions",
    mode: "Merge gate",
    labels: [
      { key: "gate", text: "Merge gate" },
      { key: "track", text: "Runway" },
      { key: "seal", text: "Verdict seal" },
    ],
  },
  core: {
    rig: "core",
    mode: "Core Engine",
    labels: [
      { key: "core", text: "Core" },
      { key: "loop", text: "Phase loop" },
      { key: "spokes", text: "Six workbooks" },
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
  const next = must(tools.items[(index + 1) % tools.items.length], "next tool");
  const nextIndex = (index + 1) % tools.items.length;
  const { rig, mode, labels } = must(rigs[tool.slug], "tool rig");
  const repo = repoById(tool.repoId);
  const url = repoUrl(repo);
  const path = repoPath(repo);
  const access = repoAccess(repo);
  const cta = repoCta(repo);
  const num = String(index + 1).padStart(2, "0");
  const stackPeers = tools.stack.members.includes(tool.slug)
    ? tools.stack.members.flatMap((member) => {
        const peer = find(member);
        return peer && peer.slug !== tool.slug ? [peer] : [];
      })
    : [];

  return (
    <SpinePage rig={rig} mode={mode} labels={labels} label={`${tool.name} by Spectrum Web Co`}>
      <JsonLd data={toolSchema(tool)} />
      <IntroChapter scene="hero" chapter={tool.name} eyebrow={`Tools / ${num} · ${tool.category}`} title={tool.name}>
        <p className="status" data-hero-item>
          <span className="status__dot" aria-hidden="true" />
          Status: {repoTag(repo)}
        </p>
        {repo.statusNote ? (
          <p className="lede" data-hero-item>
            {repo.statusNote}
          </p>
        ) : null}
        <p className="lede lede--strong" data-hero-item>
          {tool.definition}
        </p>
        <p className="lede" data-hero-item>
          {tool.pitch}
        </p>
        <div className="actions" data-hero-item>
          {url ? (
            <ButtonLink href={url} external>
              {cta}
            </ButtonLink>
          ) : (
            <ButtonLink href={tool.secondaryCta.href}>{cta}</ButtonLink>
          )}
          {url ? (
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
        {url && path ? (
          <a className="live-link" href={url} target="_blank" rel="noopener noreferrer" data-reveal>
            <span className="live-link__host">{path}</span>
            <span className="live-link__cta">{cta} ↗</span>
          </a>
        ) : (
          <p className="body-copy" data-reveal>
            {repo.statusNote} Tell us which coding agents your team runs.
          </p>
        )}
        <div className="actions" data-reveal>
          <ButtonLink href={tool.secondaryCta.href} variant="light">
            {tool.secondaryCta.label}
          </ButtonLink>
          {repo.docsUrl ? (
            <ButtonLink href={repo.docsUrl} external variant="ghost-light">
              Read the docs
            </ButtonLink>
          ) : null}
        </div>
        {stackPeers.length ? (
          <p className="back-link" data-reveal>
            Part of the {tools.stack.name}:{" "}
            {stackPeers.map((peer, n) => (
              <span key={peer.slug}>
                {n ? " · " : ""}
                <Link href={`/tools/${peer.slug}`} className="text-link">
                  {peer.name}
                </Link>
              </span>
            ))}
          </p>
        ) : null}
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
            <span className={next.status === "open" ? "badge badge--live" : "badge"}>{repoTag(repoById(next.repoId))}</span>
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
