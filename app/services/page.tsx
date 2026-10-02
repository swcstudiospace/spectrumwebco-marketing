import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { services } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import { servicesSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ ...services.seo, path: "/services" });

const scenes = ["ship", "recruiting", "social"];
const labels = services.items.map((item, n) => ({ key: `arm-${n}`, text: item.badge ? `${item.name} · soon` : item.name }));

export default function ServicesPage() {
  return (
    <SpinePage rig="hub" mode="Service hub" labels={labels} label="Spectrum Web Co services">
      <JsonLd data={servicesSchema()} />
      <IntroChapter scene="hero" chapter="Services" eyebrow="Services" title={services.headline}>
        <p className="lede" data-hero-item>
          {services.intro}
        </p>
      </IntroChapter>
      {services.items.map((item, n) => (
        <Chapter key={item.id} id={item.id} scene={scenes[n]} chapter={item.name} dark={isDark("hub", scenes[n])}>
          <div className="offer">
            <div className="offer__head" data-reveal>
              <span className="offer__index">{String(n + 1).padStart(2, "0")}</span>
              {item.badge ? <span className="badge">{item.badge}</span> : <span className="badge badge--live">Booking conversations</span>}
            </div>
            <h2 className="offer__title" data-split>
              {item.name}
            </h2>
            <p className="body-copy" data-reveal>
              {item.definition}
            </p>
            <dl className="offer__facts" data-reveal>
              <div>
                <dt>Problem</dt>
                <dd>{item.problem}</dd>
              </div>
              <div>
                <dt>{item.outcomeLabel}</dt>
                <dd>{item.outcome}</dd>
              </div>
            </dl>
            <div className="offer__get" data-reveal>
              <p className="offer__get-label">{item.getLabel}</p>
              <ul className="ticks">
                {item.get.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
            {item.note ? (
              <p className="note" data-reveal>
                {item.note}
              </p>
            ) : null}
            <div className="actions" data-reveal>
              <ButtonLink href={`/services/${item.id}`} variant={item.badge ? "light" : "primary"}>
                Explore {item.name}
              </ButtonLink>
              {item.ctas.map((cta) => (
                <ButtonLink key={cta.label} href={cta.href} variant={item.badge ? "ghost-light" : "secondary"}>
                  {cta.label}
                </ButtonLink>
              ))}
            </div>
          </div>
        </Chapter>
      ))}
      <Outro scene="outro" />
    </SpinePage>
  );
}
