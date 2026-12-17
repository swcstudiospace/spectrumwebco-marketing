import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, SpinePage } from "@/components/Spine";
import { tools, type Tool } from "@/lib/content";
import { repoById, repoTag } from "@/lib/repos";
import { isDark } from "@/lib/rigs/states";
import { toolsSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ ...tools.seo, path: "/tools" });

const labels = [
  { key: "beacon", text: "Toolbench" },
  { key: "toolkit", text: "USSR Toolkit" },
  { key: "core", text: "Core" },
  { key: "orchestrator", text: "Swarm" },
  { key: "substrate", text: "Substrate" },
  { key: "sandbox", text: "Realm" },
  { key: "harness", text: "Omega Prime" },
  { key: "spec", text: "Ultrathink" },
  { key: "gate", text: "Code Actions" },
];

const scenes: Record<Tool["focus"], string> = { toolkit: "toolkit", core: "core", think: "plan", substrate: "stack", swarm: "agents", realm: "sandbox", omega: "desk", actions: "gate" };

export default function ToolsPage() {
  return (
    <SpinePage rig="tools" mode="Toolbench" labels={labels} label="Spectrum Web Co tools">
      <JsonLd data={toolsSchema()} />
      <IntroChapter scene="hero" chapter="Tools" eyebrow="Tools" title={tools.headline}>
        <p className="lede" data-hero-item>
          {tools.intro}
        </p>
      </IntroChapter>
      {tools.items.map((t, n) => (
        <Chapter key={t.slug} scene={scenes[t.focus]} chapter={t.name} dark={isDark("tools", scenes[t.focus])}>
          <p className="eyebrow" data-reveal>
            Tool {String(n + 1).padStart(2, "0")}
          </p>
          <Link href={`/tools/${t.slug}`} className="product-card" data-reveal>
            <span className="product-card__meta">
              <span className="product-card__index">
                {String(n + 1).padStart(2, "0")} · {t.category}
              </span>
              <span className={t.status === "open" ? "badge badge--live" : "badge"}>{repoTag(repoById(t.repoId))}</span>
            </span>
            <h2 className="product-card__name">{t.name}</h2>
            <span className="product-card__blurb">{t.blurb}</span>
            <span className="product-card__list">
              {t.highlights.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </span>
            <span className="product-card__more">
              View {t.name}
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </Chapter>
      ))}
      <Chapter scene="outro" chapter="Build with us" dark={isDark("tools", "outro")}>
        <p className="eyebrow" data-reveal>
          Build with us
        </p>
        <p className="closing" data-reveal>
          {tools.closing.lead}{" "}
          <Link href={tools.closing.link.href} className="text-link">
            {tools.closing.link.label}
          </Link>
        </p>
      </Chapter>
    </SpinePage>
  );
}
