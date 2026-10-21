import type { Agent } from "@/lib/content";

export function AgentCards({ items }: { items: Agent[] }) {
  return (
    <div className="post-list">
      {items.map((agent) => (
        <article key={agent.slug} className="form--card" data-reveal>
          <p className="product-card__meta">
            <span className="product-card__index">{agent.channel}</span>
            <span className={agent.status === "Live on booked calls" ? "badge badge--live" : "badge badge--soft"}>{agent.status}</span>
          </p>
          <h3 className="product-card__name">{agent.name}</h3>
          <p className="product-card__blurb">{agent.definition}</p>
          <ul className="ticks">
            {agent.architecture.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="body-copy">
            <strong>Build plan.</strong> {agent.buildPlan}
          </p>
        </article>
      ))}
    </div>
  );
}
