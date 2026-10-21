import type { ReactNode } from "react";

type FlatPageProps = {
  label: string;
  children: ReactNode;
};

export function FlatPage({ label, children }: FlatPageProps) {
  return (
    <main id="main" className="page-spine" aria-label={label}>
      {children}
    </main>
  );
}
