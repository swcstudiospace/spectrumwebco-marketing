import type { Faq } from "@/lib/content";

const pad = (n: number) => String(n).padStart(2, "0");

export function FaqBento({ items, name, start = 0, stack }: { items: Faq[]; name: string; start?: number; stack?: boolean }) {
  return (
    <div className={stack ? "bento bento--stack" : "bento"} data-bento>
      {items.map((item, n) => (
        <div key={item.q} className={`bento__cell bento__cell--${n}`} data-bento-cell data-reveal>
          <details className="bento__item" name={name} data-faq>
            <summary className="bento__q">
              <span className="bento__index">{pad(start + n + 1)}</span>
              <h3 className="bento__title">{item.q}</h3>
              <i className="faq__icon" aria-hidden="true" />
            </summary>
            <div className="bento__a" data-faq-body>
              <p>{item.a}</p>
            </div>
          </details>
        </div>
      ))}
    </div>
  );
}
