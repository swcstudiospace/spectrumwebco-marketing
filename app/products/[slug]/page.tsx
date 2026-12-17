import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import type { StageLabel } from "@/components/EngineStage";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { ToolLinks } from "@/components/ToolLinks";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { products } from "@/lib/content";
import { must } from "@/lib/must";
import { repoById, repoCount } from "@/lib/repos";
import { isDark } from "@/lib/rigs/states";
import type { RigName } from "@/lib/rigs/types";
import { productSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.items.map((p) => ({ slug: p.slug }));
}

function find(slug: string) {
  return products.items.find((p) => p.slug === slug);
}

const lanes = ["Sales", "Recruiting", "Engineering", "Marketing", "Operations", "Content", "Support", "Research", "Agency", "Trading", "Personal", "Other"];

const rigs: Record<string, { rig: RigName; mode: string; labels: StageLabel[] }> = {
  kanbanos: {
    rig: "kanban",
    mode: "Delivery board",
    labels: [
      { key: "col-0", text: "To do" },
      { key: "col-1", text: "Doing" },
      { key: "col-2", text: "Done" },
      { key: "gate", text: "Human merge gate" },
      { key: "graph", text: "Graph ID" },
      { key: "substrate", text: "Substrate" },
      { key: "drones", text: `Swarm · ${repoCount(repoById("swarm"), "agents")} agents` },
    ],
  },
  clippyos: {
    rig: "reels",
    mode: "Clip machine",
    labels: [
      { key: "reels", text: "Footage in" },
      { key: "cutter", text: "Caption · render · cut" },
      { key: "command", text: "Command" },
      { key: "port-0", text: "X" },
      { key: "port-1", text: "YouTube" },
      { key: "port-2", text: "Instagram" },
      { key: "port-3", text: "TikTok" },
      { key: "inbox-0", text: "Telegram" },
      { key: "inbox-1", text: "WhatsApp" },
      { key: "inbox-2", text: "Discord" },
      { key: "stamp", text: "Sign-off" },
      { key: "vault", text: "Immutable library" },
    ],
  },
  "desk-lanes": {
    rig: "stadium",
    mode: "Lane stadium",
    labels: [
      { key: "crown", text: "#1 seat" },
      { key: "ladder", text: "Open $5 · raise +$5" },
      { key: "scanner", text: "Official x.ai links only" },
      ...lanes.map((text, n) => ({ key: `lane-${n}`, text })),
    ],
  },
  auctioning: {
    rig: "circuit",
    mode: "Race control",
    labels: [
      { key: "start", text: "Everyone starts at 0 RP" },
      { key: "tower", text: "P1 – P10" },
      { key: "pit", text: "RP fuel · Phantom" },
      { key: "garage", text: "10-metric telemetry" },
      { key: "podium", text: "Podium" },
      { key: "stand", text: "Public catalogue" },
    ],
  },
  katalyst: {
    rig: "katalyst",
    mode: "Framework engine",
    labels: [
      { key: "core", text: "Rust core" },
      { key: "pools", text: "Named Pools" },
      { key: "queue", text: "Queued work" },
      { key: "shelf", text: "Shipped shelf" },
      { key: "halo", text: "Halo" },
    ],
  },
};

export async function generateMetadata(props: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = find(slug);
  if (!product) return {};
  return pageMetadata({ ...product.seo, path: `/products/${product.slug}` });
}

export default async function ProductPage(props: PageProps<"/products/[slug]">) {
  const { slug } = await props.params;
  const product = find(slug);
  if (!product) notFound();

  const index = products.items.indexOf(product);
  const nextIndex = (index + 1) % products.items.length;
  const next = must(products.items[nextIndex], "next product");
  const host = new URL(product.url).host;
  const bay = String(index + 1).padStart(2, "0");
  const { rig, mode, labels } = must(rigs[product.slug], "rig for product");

  return (
    <SpinePage rig={rig} mode={mode} labels={labels} label={`${product.name} by Spectrum Web Co`}>
      <JsonLd data={productSchema(product)} />
      <IntroChapter scene="hero" chapter={product.name} eyebrow={`Products / ${bay} · ${product.category}`} title={product.name}>
        <p className="status" data-hero-item>
          <span className="status__dot" aria-hidden="true" />
          Status: {product.tag}
        </p>
        <p className="lede lede--strong" data-hero-item>
          {product.definition}
        </p>
        <p className="lede" data-hero-item>
          {product.pitch}
        </p>
        <div className="actions" data-hero-item>
          <ButtonLink href={product.url} external>
            {product.primaryCta}
          </ButtonLink>
          <ButtonLink href={product.secondaryCta.href} variant="secondary">
            {product.secondaryCta.label}
          </ButtonLink>
        </div>
      </IntroChapter>

      <Chapter scene="about" chapter="About" dark={isDark(rig, "about")}>
        <p className="eyebrow" data-reveal>
          About
        </p>
        <h2 className="chapter__title" data-split>
          {product.aboutTitle}
        </h2>
        <p className="chapter__sub" data-reveal>
          {product.about}
        </p>
        <ul className="tick-blocks" data-reveal>
          {product.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        {product.slug === "kanbanos" ? <ToolLinks lead="Built on our tools:" /> : null}
      </Chapter>

      {product.sections.map((section, k) => (
        <Chapter
          key={section.title}
          scene={`s${k}`}
          chapter={section.eyebrow}
          dark={isDark(rig, `s${k}`)}
        >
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
      ))}

      <Chapter scene="audience" chapter="Who it’s for" dark={isDark(rig, "audience")}>
        <p className="eyebrow" data-reveal>
          Who it’s for
        </p>
        <h2 className="chapter__title" data-split>
          {product.audienceTitle}
        </h2>
        <p className="chapter__sub" data-reveal>
          {product.audience}
        </p>
        <ul className="tick-blocks" data-reveal>
          {product.audienceList.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="audience" chapter="FAQ" dark={isDark(rig, "audience")} faq>
        <p className="eyebrow" data-reveal>
          FAQ
        </p>
        <h2 className="chapter__title" data-split>
          {product.name}, answered.
        </h2>
        <FaqList items={product.faq} name={`faq-${product.slug}`} />
      </Chapter>

      <Chapter scene="live" chapter="Live product" dark={isDark(rig, "live")}>
        <p className="eyebrow" data-reveal>
          Live product
        </p>
        <p className="body-copy" data-reveal>
          {product.liveNote}
        </p>
        <a className="live-link" href={product.url} target="_blank" rel="noopener noreferrer" data-reveal>
          <span className="live-link__host">{host}</span>
          <span className="live-link__cta">{product.primaryCta} ↗</span>
        </a>
        <div className="actions" data-reveal>
          <ButtonLink href={product.secondaryCta.href} variant="light">
            {product.secondaryCta.label}
          </ButtonLink>
        </div>
      </Chapter>

      <Chapter scene="next" chapter="Next product" dark={isDark(rig, "next")}>
        <p className="eyebrow" data-reveal>
          Next on the shelf
        </p>
        <Link href={`/products/${next.slug}`} className="product-card product-card--compact" data-reveal>
          <span className="product-card__meta">
            <span className="product-card__index">
              {String(nextIndex + 1).padStart(2, "0")} · {next.category}
            </span>
            <span className="badge badge--live">{next.tag}</span>
          </span>
          <span className="product-card__name">{next.name}</span>
          <span className="product-card__blurb">{next.blurb}</span>
        </Link>
        <p className="back-link" data-reveal>
          <Link href="/products" className="text-link">
            ← All products
          </Link>
        </p>
      </Chapter>
    </SpinePage>
  );
}
