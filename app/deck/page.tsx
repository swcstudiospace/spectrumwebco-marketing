import Link from "next/link";
import type { ReactNode } from "react";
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
  { key: "bay-1", text: "Bounty Bots" },
  { key: "bay-2", text: "ClippyOS" },
  { key: "bay-3", text: "Desk Lanes" },
  { key: "bay-4", text: "Fleet Fund" },
  { key: "bay-5", text: "Auctioning" },
  { key: "ramp", text: "$100K · 12 months" },
];

type SlideProps = { n: number; scene: string; chapter: string; eyebrow: string; title: string; lead?: string; children: ReactNode };

function Slide({ n, scene, chapter, eyebrow, title, lead, children }: SlideProps) {
  return (
    <Chapter scene={scene} chapter={chapter} id={scene} dark={isDark("grid", scene)}>
      <p className="eyebrow" data-reveal>
        {pad(n)} — {eyebrow}
      </p>
      <h2 className="chapter__title" data-split>
        {title}
      </h2>
      {lead ? (
        <p className="lede" data-reveal>
          {lead}
        </p>
      ) : null}
      {children}
    </Chapter>
  );
}

function Features({ items }: { items: readonly { title: string; line: string }[] }) {
  return (
    <dl className="feature-list" data-reveal>
      {items.map((item) => (
        <div key={item.title} className="feature-list__item">
          <dt>{item.title}</dt>
          <dd>{item.line}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function DeckPage() {
  return (
    <SpinePage rig="grid" mode="Sandbox grid" labels={labels} label="Spectrum Web Co pitch deck for the Daytona Startup Grid">
      <IntroChapter scene="hero" chapter="Deck" eyebrow={deck.eyebrow} title={deck.headline}>
        <p className="lede" data-hero-item>
          {deck.intro}
        </p>
        <div className="actions" data-hero-item>
          <ButtonLink href="#demand" variant="secondary">
            Jump to the numbers
          </ButtonLink>
          <ButtonLink href="#ask" variant="ghost">
            The ask
          </ButtonLink>
        </div>
      </IntroChapter>

      <Slide n={1} scene="traction" chapter="Traction" eyebrow="Traction" title={deck.traction.title} lead={deck.traction.lead}>
        <dl className="offer__facts" data-reveal>
          {deck.traction.metrics.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>
                <span className="statement--xl">{m.value}</span>
                <br />
                {m.line}
              </dd>
            </div>
          ))}
        </dl>
      </Slide>

      <Slide n={2} scene="problem" chapter="The problem" eyebrow="The problem" title={deck.problem.title} lead={deck.problem.lead}>
        <dl className="offer__facts" data-reveal>
          {deck.problem.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>
      </Slide>

      <Slide n={3} scene="products" chapter="Products" eyebrow="Products" title={deck.products.title} lead={deck.products.lead}>
        <ul className="chapter__links" data-reveal>
          {deck.products.items.map((p, n) => (
            <li key={p.name}>
              <Link href={p.href} className="chapter__link chapter__link--stacked">
                <span className="chapter__link-index">{pad(n + 1)}</span>
                <span className="chapter__link-body">
                  <span>{p.name}</span>
                  <span className="chapter__link-line">{p.line}</span>
                </span>
                <span className="badge badge--live">Live</span>
              </Link>
            </li>
          ))}
          {deck.products.next.map((p, n) => (
            <li key={p.name}>
              <span className="chapter__link chapter__link--stacked">
                <span className="chapter__link-index">{pad(n + 5)}</span>
                <span className="chapter__link-body">
                  <span>{p.name}</span>
                  <span className="chapter__link-line">{p.line}</span>
                </span>
                <span className="badge">{p.category.split(" · ").pop()}</span>
              </span>
            </li>
          ))}
        </ul>
      </Slide>

      <Slide n={4} scene="timeline" chapter="Timeline" eyebrow="Timeline" title={deck.timeline.title} lead={deck.timeline.lead}>
        <ol className="steps-list" data-reveal>
          {deck.timeline.items.map((t) => (
            <li key={t.when}>
              <span className="steps-list__num">{t.when}</span>
              <span>{t.what}</span>
            </li>
          ))}
        </ol>
      </Slide>

      <Slide n={5} scene="dapps" chapter="dApps" eyebrow="dApps" title={deck.dapps.title} lead={deck.dapps.lead}>
        <Features items={deck.dapps.items} />
      </Slide>

      <Slide n={6} scene="fit" chapter="Why Daytona" eyebrow="Why Daytona" title={deck.fit.title} lead={deck.fit.lead}>
        <Features items={deck.fit.items} />
      </Slide>

      <Slide n={7} scene="demand" chapter="Demand" eyebrow="Growth · sandbox demand" title={deck.demand.title} lead={deck.demand.lead}>
        <dl className="offer__facts" data-reveal>
          {deck.demand.growth.map((g) => (
            <div key={g.quarter}>
              <dt>{g.quarter} · spawns a month</dt>
              <dd>
                <span className="statement--xl">{g.spawns}</span>
                <br />
                {g.hours} sandbox-hours · {g.concurrent} concurrent
              </dd>
            </div>
          ))}
        </dl>
        <p className="note" data-reveal>
          {deck.demand.note}
        </p>
        <p className="offer__get-label offer__get-label--spaced" data-reveal>
          Where the spawns come from
        </p>
        <ul className="ticks" data-reveal>
          {deck.demand.rows.map((r) => (
            <li key={r.product}>
              <span>
                <strong>{r.product}</strong> — {r.unit} · {r.volume}
              </span>
            </li>
          ))}
        </ul>
      </Slide>

      <Slide n={8} scene="plan" chapter="The plan" eyebrow="Business justification" title={deck.plan.title}>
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
      </Slide>

      <Slide n={9} scene="milestones" chapter="Milestones" eyebrow="Milestones" title={deck.milestones.title} lead={deck.milestones.lead}>
        <ul className="tick-blocks" data-reveal>
          {deck.milestones.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Slide>

      <Slide n={10} scene="give" chapter="What Daytona gets" eyebrow="What Daytona gets" title={deck.give.title} lead={deck.give.lead}>
        <Features items={deck.give.items} />
      </Slide>

      <Slide n={11} scene="ask" chapter="The ask" eyebrow="The ask" title={deck.ask.title}>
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
      </Slide>

      <Outro scene="outro" />
    </SpinePage>
  );
}
