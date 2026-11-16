"use client";

import type { ReactNode } from "react";
import { track } from "@vercel/analytics";

// Links to a case study PDF and records the download through Vercel Analytics, the provider Telemetry already mounts.
// `reveal` gives the link its own scroll reveal, for a link that sits outside a revealed card (the listing windows).
export function PdfDownloadLink({ slug, className, reveal, children }: { slug: string; className?: string; reveal?: boolean; children: ReactNode }) {
  return (
    <a
      href={`/api/case-studies/${slug}/pdf`}
      className={className}
      download={`${slug}-case-study.pdf`}
      data-reveal={reveal ? "" : undefined}
      onClick={() => track("case_study_pdf_download", { slug })}
    >
      {children}
    </a>
  );
}
