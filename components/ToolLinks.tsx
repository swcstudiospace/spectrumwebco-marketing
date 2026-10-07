import Link from "next/link";
import { tools } from "@/lib/content";

export function ToolLinks({ lead = "Under the hood:" }: { lead?: string }) {
  return (
    <p className="back-link" data-reveal>
      {lead}{" "}
      {tools.items.map((t, n) => (
        <span key={t.slug}>
          {n ? " · " : ""}
          <Link href={`/tools/${t.slug}`} className="text-link">
            {t.name}
          </Link>
        </span>
      ))}
    </p>
  );
}
