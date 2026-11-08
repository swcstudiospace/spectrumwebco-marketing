import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import type { StageLabel } from "@/components/EngineStage";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { products, services } from "@/lib/content";
import { must } from "@/lib/must";
import { isDark } from "@/lib/rigs/states";
import type { RigName } from "@/lib/rigs/types";
import { serviceSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.items.map((s) => ({ slug: s.id }));
}

function find(slug: string) {
  return services.items.find((s) => s.id === slug);
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const service = find(slug);
  if (!service) return {};
  return pageMetadata({ ...service.seo, path: `/services/${service.id}` });
}

const rigs: Record<string, { rig: RigName; labels: StageLabel[] }> = {
  "ship-a-product": {
    rig: "launch",
    labels: [{ key: "rocket", text: "Your product" }, ...products.items.map((p, n) => ({ key: `sat-${n}`, text: p.name }))],
  },
  recruiting: {
    rig: "sorter",
    labels: [
      { key: "hopper", text: "Applications" },
      { key: "scorecard", text: "Scorecards" },
      { key: "scanner", text: "Screened against the bar" },
      { key: "shortlist", text: "Shortlist" },
      { key: "seat", text: "Signed offer" },
    ],
  },
  "social-narratives": {
    rig: "mast",
    labels: [
      { key: "dish-0", text: "Shorts" },
      { key: "dish-1", text: "Reels" },
      { key: "dish-2", text: "TikTok" },
      { key: "dish-3", text: "X" },
      { key: "cart-0", text: "Desk Lanes" },
      { key: "cart-1", text: "Auctioning" },
    ],
  },
  "business-suite-engineering": {
    rig: "console",
    labels: [
      { key: "console", text: "Business Suite" },
      { key: "studio", text: "Requirements" },
      { key: "repos", text: "Workflows" },
      { key: "guides", text: "Records" },
      { key: "session", text: "Approvals" },
    ],
  },
};

export default async function ServicePage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const service = find(slug);
  if (!service) notFound();

  const rotor = services.items.indexOf(service);
  const nextIndex = (rotor + 1) % services.items.length;
  const next = must(services.items[nextIndex], "next service");
  const number = String(rotor + 1).padStart(2, "0");
  const { rig, labels } = must(rigs[service.id], "service rig");

  return (
    <SpinePage rig={rig} mode={service.name} labels={labels} label={`${service.name} — a Spectrum Web Co service`}>
      <JsonLd data={serviceSchema(service)} />
      <IntroChapter scene="hero" chapter={service.name} eyebrow={`Services / ${number} · ${service.name}`} title={service.headline}>
        <p className="status" data-hero-item>
          <span className="status__dot" aria-hidden="true" />
          {service.status}
        </p>
        <p className="lede lede--strong" data-hero-item>
          {service.definition}
        </p>
        <p className="lede" data-hero-item>
          {service.pitch}
        </p>
        <div className="actions" data-hero-item>
          {service.ctas.map((cta, c) => (
            <ButtonLink key={cta.label} href={cta.href} variant={c === 0 ? "primary" : "secondary"}>
              {cta.label}
            </ButtonLink>
          ))}
        </div>
      </IntroChapter>

      <Chapter scene="outcome" chapter={service.outcomeLabel} dark={isDark(rig, "outcome")}>
        <p className="eyebrow" data-reveal>
          {service.outcomeLabel}
        </p>
        <h2 className="chapter__title" data-split>
          {service.outcomeTitle}
        </h2>
        <p className="chapter__sub" data-reveal>
          {service.outcome}
        </p>
        <p className="offer__get-label offer__get-label--spaced" data-reveal>
          {service.getLabel}
        </p>
        <ul className="tick-blocks" data-reveal>
          {service.get.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </Chapter>

      {service.sections.map((section, k) => (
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
          {section.beat === "dock" ? (
            <ul className="chapter__links" data-reveal>
              {products.items.map((p, n) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className="chapter__link">
                    <span className="chapter__link-index">{String(n + 1).padStart(2, "0")}</span>
                    <span>{p.name}</span>
                    <span className="chapter__link-meta">{p.category}</span>
                  </Link>
                </li>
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
          {service.audienceTitle}
        </h2>
        <p className="chapter__sub" data-reveal>
          {service.audience}
        </p>
        <ul className="tick-blocks" data-reveal>
          {service.audienceList.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="audience" chapter="FAQ" dark={isDark(rig, "audience")} faq>
        <p className="eyebrow" data-reveal>
          FAQ
        </p>
        <h2 className="chapter__title" data-split>
          {service.name}, answered.
        </h2>
        <FaqList items={service.faq} name={`faq-${service.id}`} />
      </Chapter>

      <Chapter scene="start" chapter={service.engagement.eyebrow} dark={isDark(rig, "start")}>
        <p className="eyebrow" data-reveal>
          {service.engagement.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {service.engagement.title}
        </h2>
        <p className="body-copy" data-reveal>
          {service.engagement.body}
        </p>
        <ol className="steps-list" data-reveal>
          {service.engagement.points.map((point, n) => (
            <li key={point}>
              <span className="steps-list__num">{String(n + 1).padStart(2, "0")}</span>
              {point}
            </li>
          ))}
        </ol>
        {service.note ? (
          <p className="note" data-reveal>
            {service.note}
          </p>
        ) : null}
        <div className="actions" data-reveal>
          {service.ctas.map((cta, c) => (
            <ButtonLink key={cta.label} href={cta.href} variant={c === 0 ? "light" : "ghost-light"}>
              {cta.label}
            </ButtonLink>
          ))}
        </div>
      </Chapter>

      <Chapter scene="next" chapter="Next service" dark={isDark(rig, "next")}>
        <p className="eyebrow" data-reveal>
          Next service
        </p>
        <Link href={`/services/${next.id}`} className="product-card product-card--compact" data-reveal>
          <span className="product-card__meta">
            <span className="product-card__index">
              {String(nextIndex + 1).padStart(2, "0")} · {next.category}
            </span>
            <span className="badge badge--live">{next.status}</span>
          </span>
          <span className="product-card__name">{next.name}</span>
          <span className="product-card__blurb">{next.problem}</span>
        </Link>
        <p className="back-link" data-reveal>
          <Link href="/services" className="text-link">
            ← All services
          </Link>
          {" · "}
          <Link href="/products" className="text-link">
            See what we’ve shipped
          </Link>
        </p>
      </Chapter>
    </SpinePage>
  );
}
