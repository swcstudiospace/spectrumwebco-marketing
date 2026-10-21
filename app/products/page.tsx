import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ToolLinks } from "@/components/ToolLinks";
import { AgentCards } from "@/components/AgentCards";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { agents, products } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import { productsSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ ...products.seo, path: "/products" });

const bayLabels = products.items.map((p, n) => ({ key: `bay-${n}`, text: p.name }));

export default function ProductsPage() {
  return (
    <SpinePage rig="carousel" mode="Product turret" labels={bayLabels} label="Spectrum Web Co products">
      <JsonLd data={productsSchema()} />
      <IntroChapter scene="hero" chapter="Products" eyebrow="Products" title={products.headline}>
        <p className="lede" data-hero-item>
          {products.intro}
        </p>
      </IntroChapter>
      {products.items.map((p, n) => (
        <Chapter key={p.slug} scene={`p${n}`} chapter={p.name} dark={isDark("carousel", `p${n}`)}>
          <p className="eyebrow" data-reveal>
            Bay {String(n + 1).padStart(2, "0")}
          </p>
          <Link href={`/products/${p.slug}`} className="product-card" data-reveal>
            <span className="product-card__meta">
              <span className="product-card__index">
                {String(n + 1).padStart(2, "0")} · {p.category}
              </span>
              <span className="badge badge--live">{p.tag}</span>
            </span>
            <h2 className="product-card__name">{p.name}</h2>
            <span className="product-card__blurb">{p.blurb}</span>
            <span className="product-card__list">
              {p.highlights.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </span>
            <span className="product-card__more">
              View {p.name}
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </Chapter>
      ))}
      <Chapter scene="outro" chapter={agents.title} dark={isDark("carousel", "outro")}>
        <p className="eyebrow" data-reveal>
          {agents.title}
        </p>
        <h2 className="offer__title" data-split>
          {agents.headline}
        </h2>
        <p className="body-copy" data-reveal>
          {agents.intro}
        </p>
        <AgentCards items={agents.items} />
      </Chapter>
      <Chapter scene="outro" chapter="Build with us">
        <p className="eyebrow" data-reveal>
          Build with us
        </p>
        <p className="closing" data-reveal>
          {products.closing.lead}{" "}
          <Link href={products.closing.link.href} className="text-link">
            {products.closing.link.label}
          </Link>
        </p>
        <ToolLinks lead="Also from the studio:" />
      </Chapter>
    </SpinePage>
  );
}
