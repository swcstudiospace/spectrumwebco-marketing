import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { SocialLinks } from "@/components/SocialLinks";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { about, products, site } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import { ORG_ID, pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ ...about.seo, path: "/about" });

const labels = [
  { key: "sydney", text: "Sydney HQ" },
  { key: "perth", text: "Perth" },
  { key: "darwin", text: "Darwin" },
  { key: "melbourne", text: "Melbourne" },
  { key: "brisbane", text: "Brisbane" },
  { key: "chain", text: "Web3 · Solana" },
  { key: "neural", text: "SI · agents" },
  { key: "team", text: "Small team" },
  ...products.items.map((p, n) => ({ key: `bay-${n}`, text: p.name })),
];

export default function AboutPage() {
  return (
    <SpinePage rig="constellation" mode="Sydney node" labels={labels} label="About Spectrum Web Co">
      <JsonLd
        data={pageSchema({
          type: "AboutPage",
          path: "/about",
          name: about.seo.title,
          description: about.seo.description,
          trail: [{ name: "About", path: "/about" }],
          extra: { about: { "@id": ORG_ID }, mainEntity: { "@id": ORG_ID } },
        })}
      />
      <IntroChapter scene="hero" chapter="About" eyebrow={`About · ${about.location}`} title={about.title}>
        <p className="lede lede--wide" data-hero-item>
          {about.intro}
        </p>
      </IntroChapter>

      {about.chapters.map((c) => (
        <Chapter key={c.key} scene={c.key} chapter={c.eyebrow} dark={isDark("constellation", c.key)}>
          <p className="eyebrow" data-reveal>
            {c.eyebrow}
          </p>
          <h2 className="chapter__title" data-split>
            {c.title}
          </h2>
          <p className="body-copy" data-reveal>
            {c.body}
          </p>
          {"points" in c && c.points ? (
            <ul className="tick-blocks" data-reveal>
              {c.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : null}
          {c.key === "team" ? (
            <div className="founder" id="founder" data-reveal>
              <p className="eyebrow">{about.founder.eyebrow}</p>
              <p className="founder__name">{site.founder.name}</p>
              <p className="founder__role">
                {site.founder.role}, {site.brand}
              </p>
              <p className="body-copy">{about.founder.line}</p>
              <a href={`mailto:${site.email}`} className="text-link">
                {site.email}
              </a>
            </div>
          ) : null}
          {c.key === "proof" ? (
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

      <Chapter scene="solved" chapter="Solved problems" dark={isDark("constellation", "solved")}>
        <p className="statement statement--xl" data-reveal>
          {about.closer}
        </p>
      </Chapter>

      <Chapter scene="find" chapter="Find us" dark={isDark("constellation", "find")}>
        <p className="eyebrow" data-reveal>
          Find us
        </p>
        <p className="statement" data-reveal>
          {about.location}
        </p>
        <div data-reveal>
          <SocialLinks />
        </div>
        <div className="actions" data-reveal>
          <ButtonLink href={about.cta.href}>{about.cta.label}</ButtonLink>
        </div>
      </Chapter>
    </SpinePage>
  );
}
