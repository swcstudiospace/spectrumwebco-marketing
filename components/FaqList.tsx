import type { Faq } from "@/lib/content";

const pad = (n: number) => String(n).padStart(2, "0");

export function FaqList({ items, name, start = 0 }: { items: Faq[]; name: string; start?: number }) {
  return (
    <div className="faq-list" data-faq-list>
      {items.map((item, n) => (
        <details key={item.q} className="faq-list__item" name={name} data-faq>
          <summary className="faq-list__q">
            <span className="faq-list__index">{pad(start + n + 1)}</span>
            <h3 className="faq-list__title">{item.q}</h3>
            <i className="faq__icon faq-list__icon" aria-hidden="true" />
          </summary>
          <div className="faq-list__a" data-faq-body>
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
