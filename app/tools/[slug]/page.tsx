import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { FaqBento } from "@/components/FaqBento";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { tools } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import { toolSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return tools.items.map((t) => ({ slug: t.slug }));
}

function find(slug: string) {
  return tools.items.find((t) => t.slug === slug);
}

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
  const focus = tool.focus;
  const scene = (id: string) => `${focus}.${id}`;
  const labels = tool.labels;
  const num = String(index + 1).padStart(2, "0");
  const repoPath = tool.url ? `${new URL(tool.url).host}${new URL(tool.url).pathname}` : "";

  return (
    <SpinePage rig="tools" mode={`${tool.name} station`} labels={labels} label={`${tool.name} by Spectrum Web Co`}>
      <JsonLd data={toolSchema(tool)} />
      <IntroChapter scene={focus} chapter={tool.name} eyebrow={`Tools / ${num} · ${tool.category}`} title={tool.name}>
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

      <Chapter scene={scene("about")} chapter="About" dark={isDark("tools", scene("about"))}>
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
        const id = scene(`s${k}`);
        return (
          <Chapter key={section.title} scene={id} chapter={section.eyebrow} dark={isDark("tools", id)}>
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

      <Chapter scene={scene("who")} chapter="Who it’s for" dark={isDark("tools", scene("who"))}>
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

      <Chapter scene={scene("faq")} chapter="FAQ" dark={isDark("tools", scene("faq"))} bento>
        <p className="eyebrow" data-reveal>
          FAQ
        </p>
        <h2 className="chapter__title" data-split>
          {tool.name}, answered.
        </h2>
        <FaqBento items={tool.faq} name={`faq-${tool.slug}`} />
      </Chapter>

      <Chapter scene={scene("get")} chapter={tool.url ? "Open source" : "Early access"} dark={isDark("tools", scene("get"))}>
        <p className="eyebrow" data-reveal>
          {tool.url ? "Open source" : "Early access"}
        </p>
        {tool.url ? (
          <a className="live-link" href={tool.url} target="_blank" rel="noopener noreferrer" data-reveal>
            <span className="live-link__host">{repoPath}</span>
            <span className="live-link__cta">{tool.primaryCta} ↗</span>
          </a>
        ) : (
          <p className="body-copy" data-reveal>
            Agent Substrate is in build. Tell us what you are running and we will be in touch when your layer is ready.
          </p>
        )}
        <div className="actions" data-reveal>
          <ButtonLink href={tool.secondaryCta.href} variant="light">
            {tool.secondaryCta.label}
          </ButtonLink>
        </div>
      </Chapter>

      <Chapter scene="hero" chapter="Next tool" dark={isDark("tools", "hero")}>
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
