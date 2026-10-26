import Link from "next/link";
import "./seo.css";

export type BreadcrumbItem = { name: string; href?: string };

// The last item is the page being read, so it is never a link; everything before it is.
export function Breadcrumbs({ items }: { items: readonly BreadcrumbItem[] }) {
  const last = items.length - 1;
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {items.map(({ name, href }, n) =>
          n === last || !href ? (
            <li key={name} aria-current={n === last ? "page" : undefined}>
              {name}
            </li>
          ) : (
            <li key={name}>
              <Link href={href} className="text-link">
                {name}
              </Link>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
