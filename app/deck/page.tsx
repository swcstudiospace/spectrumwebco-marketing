import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { site } from "@/lib/content";
import { deck } from "@/lib/deck";
import { isDark } from "@/lib/rigs/states";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ ...deck.seo, path: "/deck", noindex: true });

const pad = (n: number) => String(n).padStart(2, "0");

const labels = [
  { key: "tower", text: "Control tower" },
  { key: "bay-0", text: "KanbanOS" },
  { key: "bay-1", text: "Agent Swarm" },
  { key: "bay-2", text: "ClippyOS" },
  { key: "bay-3", text: "Desk Lanes" },
  { key: "bay-4", text: "Omega Prime" },
  { key: "bay-5", text: "Auctioning" },
  { key: "ramp", text: "$100K · 12 months" },
];

const dark = (scene: string) => isDark("grid", scene);

export default function DeckPage() {
  return (
    <SpinePage rig="grid" mode="Sandbox grid" labels={labels} label="Spectrum Web Co pitch deck for the Daytona Startup Grid">
      <IntroChapter scene="hero" chapter="Deck" eyebrow={deck.eyebrow} title={deck.headline}>
        <p className="lede" data-hero-item>
          {deck.intro}
        </p>
        <div className="actions" data-hero-item>
          <ButtonLink href="#ask" variant="secondary">
            Skip to the ask
          </ButtonLink>
        </div>
      </IntroChapter>

      <Chapter scene="who" chapter="Who we are" id="who" dark={dark("who")}>
        <p className="eyebrow" data-reveal>
          {pad(1)} — Who we are
        </p>
        <h2 className="chapter__title" data-split>
          {deck.who.title}
        </h2>
        <p className="lede" data-reveal>
          {deck.who.lead}
        </p>
        <ul className="tick-blocks" data-reveal>
          {deck.who.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="problem" chapter="The problem" id="problem" dark={dark("problem")}>
        <p className="eyebrow" data-reveal>
          {pad(2)} — The problem
        </p>
        <h2 className="chapter__title" data-split>
          {deck.problem.title}
        </h2>
        <p className="lede" data-reveal>
          {deck.problem.lead}
        </p>
        <dl className="offer__facts" data-reveal>
          {deck.problem.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter scene="products" chapter="Products" id="products" dark={dark("products")}>
        <p className="eyebrow" data-reveal>
          {pad(3)} — Products
        </p>
        <h2 className="chapter__title" data-split>
          {deck.products.title}
        </h2>
        <p className="lede" data-reveal>
          {deck.products.lead}
        </p>
        <ul className="chapter__links" data-reveal>
          {deck.products.items.map((p, n) => (
            <li key={p.name}>
              <Link href={p.href} className="chapter__link chapter__link--stacked">
                <span className="chapter__link-index">{pad(n + 1)}</span>
                <span className="chapter__link-body">
                  <span>{p.name}</span>
                  <span className="chapter__link-line">{p.line}</span>
                </span>
                <span className="chapter__link-meta">{p.category}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="offer__get-label offer__get-label--spaced" data-reveal>
          Open-source tools behind them
        </p>
        <ul className="ticks" data-reveal>
          {deck.products.tools.map((t) => (
            <li key={t.name}>
              <Link href={t.href} className="text-link">
                {t.name}
              </Link>
              {" — "}
              {t.line}
            </li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="fit" chapter="Why Daytona" id="fit" dark={dark("fit")}>
        <p className="eyebrow" data-reveal>
          {pad(4)} — Why Daytona
        </p>
        <h2 className="chapter__title" data-split>
          {deck.fit.title}
        </h2>
        <p className="lede" data-reveal>
          {deck.fit.lead}
        </p>
        <dl className="feature-list" data-reveal>
          {deck.fit.items.map((item) => (
            <div key={item.title} className="feature-list__item">
              <dt>{item.title}</dt>
              <dd>{item.line}</dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter scene="plan" chapter="The plan" id="plan" dark={dark("plan")}>
        <p className="eyebrow" data-reveal>
          {pad(5)} — Business justification
        </p>
        <h2 className="chapter__title" data-split>
          {deck.plan.title}
        </h2>
        <p className="body-copy" data-reveal>
          {deck.plan.lead}
        </p>
        <ul className="chapter__links" data-reveal>
          {deck.plan.phases.map((phase, n) => (
            <li key={phase.name}>
              <span className="chapter__link chapter__link--stacked">
                <span className="chapter__link-index">{pad(n + 1)}</span>
                <span className="chapter__link-body">
                  <span>
                    {phase.months} · {phase.name}
                  </span>
                  <span className="chapter__link-line">{phase.line}</span>
                </span>
                <span className="badge badge--live">{phase.credit}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="note" data-reveal>
          {deck.plan.total}
        </p>
      </Chapter>

      <Chapter scene="milestones" chapter="Milestones" id="milestones" dark={dark("milestones")}>
        <p className="eyebrow" data-reveal>
          {pad(6)} — Milestones
        </p>
        <h2 className="chapter__title" data-split>
          {deck.milestones.title}
        </h2>
        <p className="lede" data-reveal>
          {deck.milestones.lead}
        </p>
        <ul className="tick-blocks" data-reveal>
          {deck.milestones.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="give" chapter="What Daytona gets" id="give" dark={dark("give")}>
        <p className="eyebrow" data-reveal>
          {pad(7)} — What Daytona gets
        </p>
        <h2 className="chapter__title" data-split>
          {deck.give.title}
        </h2>
        <p className="lede" data-reveal>
          {deck.give.lead}
        </p>
        <dl className="feature-list" data-reveal>
          {deck.give.items.map((item) => (
            <div key={item.title} className="feature-list__item">
              <dt>{item.title}</dt>
              <dd>{item.line}</dd>
            </div>
          ))}
        </dl>
      </Chapter>

      <Chapter scene="ask" chapter="The ask" id="ask" dark={dark("ask")}>
        <p className="eyebrow" data-reveal>
          {pad(8)} — The ask
        </p>
        <h2 className="chapter__title" data-split>
          {deck.ask.title}
        </h2>
        <dl className="offer__facts" data-reveal>
          {deck.ask.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
        <p className="closing" data-reveal>
          {deck.ask.closing}
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href={`mailto:${site.email}`} variant="light" external>
            {site.email}
          </ButtonLink>
          <ButtonLink href="/book" variant="ghost-light">
            Book a meeting
          </ButtonLink>
          <ButtonLink href="/products" variant="ghost-light">
            See the products
          </ButtonLink>
        </div>
      </Chapter>

      <Outro scene="outro" />
    </SpinePage>
  );
}
