import Link from "next/link";
import "./seo.css";

export type RelatedLink = { name: string; href: string };

// A titled list of internal links, e.g. the tools a story mentions.
export function RelatedLinks({ title, links }: { title: string; links: readonly RelatedLink[] }) {
  if (!links.length) return null;
  return (
    <nav aria-label={title} className="related-links" data-reveal>
      <p className="eyebrow">{title}</p>
      <ul>
        {links.map(({ name, href }) => (
          <li key={href}>
            <Link href={href} className="text-link">
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
