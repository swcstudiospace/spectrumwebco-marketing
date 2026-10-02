import Link from "next/link";
import type { ReactNode } from "react";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "ghost-light" | "light";
  external?: boolean;
  className?: string;
};

function Arrow({ external }: { external?: boolean }) {
  return (
    <svg className="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {external ? (
        <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function ButtonLink({ href, children, variant = "primary", external, className }: ButtonLinkProps) {
  const classes = ["btn", `btn--${variant}`, className].filter(Boolean).join(" ");
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" data-magnet>
        <span className="btn__label">{children}</span>
        <Arrow external />
      </a>
    );
  }
  return (
    <Link href={href} className={classes} data-magnet>
      <span className="btn__label">{children}</span>
      <Arrow />
    </Link>
  );
}
