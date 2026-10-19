import type { AnchorHTMLAttributes, ReactNode } from "react";

type LinkProps = {
  href: string | { pathname?: string };
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

// next/link passthrough stub for the harness: renders a plain anchor.
// components/Logo.tsx imports next/link and OrbitPanels pulls Logo into the bundle.
export default function Link({ href, children, ...rest }: LinkProps): ReactNode {
  const resolved = typeof href === "string" ? href : href.pathname ?? "/";
  return (
    <a href={resolved} {...rest}>
      {children}
    </a>
  );
}
