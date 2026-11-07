import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { EngineStage, rotorLabels } from "@/components/EngineStage";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterForm } from "@/components/NewsletterForm";
import { PostCard } from "@/components/PostCard";
import { getPosts } from "@/lib/blog";
import { ToolLinks } from "@/components/ToolLinks";
import { home, products, services as servicesCatalogue, site } from "@/lib/content";
import { homeSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import "./home.css";

export const metadata = pageMetadata({ ...site.meta, path: "/", absolute: true });

const stepScenes = ["home-blueprint", "home-cadence", "home-ship"];
const bayLabels = products.items.map((p, n) => ({ key: `bay-${n}`, text: p.name }));
const pad = (n: number) => String(n).padStart(2, "0");
const FAQ_PAGE = 4;

export default function HomePage() {
  const { hero, about, services, build, how, who, proof, faq, newsletter, latest, final } = home;
  const faqGroups = Array.from({ length: Math.ceil(faq.items.length / FAQ_PAGE) }, (_, g) => faq.items.slice(g * FAQ_PAGE, g * FAQ_PAGE + FAQ_PAGE));
  const [post] = getPosts();
  return (
    <main id="main" className="home">
      <JsonLd data={homeSchema()} />
      <section className="spine" data-spine aria-label="Spectrum Web Co overview">
        <EngineStage labels={[...rotorLabels, ...bayLabels]} steps={how.steps.map((s) => s.title)} mode="Assembled" />
        <div className="spine__chapters">
          <article className="chapter chapter--hero" data-scene="home-core" data-chapter="Collective">
            <div className="chapter__inner" data-fx="out">
              <p className="eyebrow" data-hero-item>
                {site.brand} · {site.location}
              </p>
              <h1 className="hero__title" data-hero-title data-glitch={hero.title}>
                {hero.title}
              </h1>
              <p className="lede" data-hero-item>
                {hero.sub}
              </p>
              <div className="actions" data-hero-item>
                <ButtonLink href={site.cta.primary.href}>{site.cta.primary.label}</ButtonLink>
                <ButtonLink href={site.cta.secondary.href} variant="secondary">
                  {site.cta.secondary.label}
                </ButtonLink>
              </div>
            </div>
            <div className="scroll-cue" aria-hidden="true" data-hero-item data-nosnippet>
              <span className="scroll-cue__line" />
              <span data-ph="Scroll to run the engine" />
            </div>
          </article>

          <article className="chapter" id="about" data-scene="home-about" data-chapter={about.eyebrow}>
            <div className="chapter__inner">
              <p className="eyebrow" data-reveal>
                01 — {about.eyebrow}
              </p>
              <h2 className="chapter__title" data-split>
                {about.title}
              </h2>
              <p className="lede" data-reveal>
                {about.answer}
              </p>
              <ul className="tick-blocks" data-reveal>
                {about.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
          </article>

          <article className="chapter" id="what-we-sell" data-scene="home-offers" data-chapter="What we sell">
            <div className="chapter__inner">
              <p className="eyebrow" data-reveal>
                02 — Services
              </p>
              <h2 className="chapter__title" data-split>
                {services.title}
              </h2>
              <p className="lede" data-reveal>
                {services.line}
              </p>
              <ul className="chapter__links" data-reveal>
                {services.links.map((l, n) => {
                  const badge = servicesCatalogue.items.find((s) => `/services/${s.id}` === l.href)?.badge;
                  return (
                    <li key={l.href}>
                      <Link href={l.href} className="chapter__link chapter__link--stacked">
                        <span className="chapter__link-index">{pad(n + 1)}</span>
                        <span className="chapter__link-body">
                          <span>{l.label}</span>
                          <span className="chapter__link-line">{l.line}</span>
                        </span>
                        {badge ? <span className="badge badge--soft">{badge}</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>

          <article className="chapter" id="what-we-build" data-scene="home-build" data-chapter={build.eyebrow}>
            <div className="chapter__inner">
              <p className="eyebrow" data-reveal>
                03 — {build.eyebrow}
              </p>
              <h2 className="chapter__title" data-split>
                {build.title}
              </h2>
              <p className="lede" data-reveal>
                {build.line}
              </p>
              <dl className="feature-list" data-reveal>
                {build.items.map((item) => (
                  <div key={item.title} className="feature-list__item">
                    <dt>{item.title}</dt>
                    <dd>{item.line}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>

          {how.steps.map((step, n) => (
            <article
              key={step.title}
              className="chapter chapter--step"
              data-scene={stepScenes[n]}
              data-step={n}
              data-chapter="How we work"
            >
              <div className="chapter__inner">
                {n === 0 ? (
                  <>
                    <p className="eyebrow" data-reveal>
                      04 — Process
                    </p>
                    <h2 className="chapter__title" data-split>
                      {how.title}
                    </h2>
                  </>
                ) : null}
                <div className="step" data-reveal>
                  <span className="step__num">{pad(n + 1)}</span>
                  <h3 className="step__title">{step.title}</h3>
                  <p className="step__line">{step.line}</p>
                </div>
                {n === how.steps.length - 1 ? (
                  <div className="actions" data-reveal>
                    <ButtonLink href={how.cta.href} variant="light">
                      {how.cta.label}
                    </ButtonLink>
                  </div>
                ) : null}
              </div>
            </article>
          ))}

          <article className="chapter" id="who-we-work-with" data-scene="home-who" data-chapter={who.eyebrow}>
            <div className="chapter__inner">
              <p className="eyebrow" data-reveal>
                05 — {who.eyebrow}
              </p>
              <h2 className="chapter__title" data-split>
                {who.title}
              </h2>
              <p className="lede" data-reveal>
                {who.line}
              </p>
              <ul className="tick-blocks" data-reveal>
                {who.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </article>

          <article className="chapter" id="proof" data-scene="home-shelf" data-chapter="Proof">
            <div className="chapter__inner">
              <p className="eyebrow" data-reveal>
                06 — Proof
              </p>
              <h2 className="chapter__title" data-split>
                {proof.title}
              </h2>
              <p className="lede" data-reveal>
                {proof.line}
              </p>
              <ul className="chapter__links" data-reveal>
                {products.items.map((p, n) => (
                  <li key={p.slug}>
                    <Link href={`/products/${p.slug}`} className="chapter__link">
                      <span className="chapter__link-index">{pad(n + 1)}</span>
                      <span>{p.name}</span>
                      <span className="chapter__link-meta">{p.category}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <ToolLinks />
              <div className="actions" data-reveal>
                <ButtonLink href={proof.cta.href} variant="secondary">
                  {proof.cta.label}
                </ButtonLink>
              </div>
            </div>
          </article>

          {faqGroups.map((group, g) => (
            <article
              key={g}
              className="chapter chapter--faq"
              id={g === 0 ? "faq" : undefined}
              data-scene={`home-faq-${g}`}
              data-chapter={faq.eyebrow}
            >
              <div className="chapter__inner">
                <p className="eyebrow" data-reveal>
                  07 — {faq.eyebrow} · {pad(g + 1)}/{pad(faqGroups.length)}
                </p>
                {g === 0 ? (
                  <>
                    <h2 className="chapter__title" data-split>
                      {faq.title}
                    </h2>
                    <p className="lede" data-reveal>
                      {faq.line}
                    </p>
                  </>
                ) : null}
                <FaqList items={group} name={`faq-${g}`} start={g * FAQ_PAGE} />
                {g === faqGroups.length - 1 ? (
                  <div className="actions" data-reveal>
                    <ButtonLink href="/book">Book a meeting</ButtonLink>
                    <ButtonLink href={site.cta.primary.href} variant="secondary">
                      {site.cta.primary.label}
                    </ButtonLink>
                  </div>
                ) : null}
              </div>
            </article>
          ))}

          <div className="chapter chapter--outro" data-scene="home-outro" aria-hidden="true" />
        </div>
      </section>

      {post ? (
        <section className="latest" data-chapter={latest.eyebrow} aria-labelledby="latest-title">
          <div className="latest__inner">
            <div className="latest__head">
              <p className="eyebrow">08 — {latest.eyebrow}</p>
              <h2 className="section-title" id="latest-title">
                {latest.title}
              </h2>
              <p className="lede">{latest.line}</p>
              <div className="actions">
                <ButtonLink href={latest.cta.href} variant="secondary">
                  {latest.cta.label}
                </ButtonLink>
              </div>
            </div>
            <PostCard post={post} />
          </div>
        </section>
      ) : null}

      <section className="signup" data-chapter={newsletter.eyebrow} aria-labelledby="signup-title">
        <div className="signup__inner">
          <p className="eyebrow">{pad(post ? 9 : 8)} — {newsletter.eyebrow}</p>
          <h2 className="section-title" id="signup-title">
            {newsletter.title}
          </h2>
          <p className="lede">{newsletter.line}</p>
          <NewsletterForm source="home" />
        </div>
      </section>

      <section className="final" data-chapter="Ready to talk?">
        <div className="final__floor" aria-hidden="true">
          <span />
        </div>
        <div className="final__inner">
          <p className="eyebrow">{pad(post ? 10 : 9)} — Next</p>
          <h2 className="final__title">{final.title}</h2>
          <p className="lede">{final.sub}</p>
          <div className="actions actions--center">
            <ButtonLink href={final.cta.href}>{final.cta.label}</ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
