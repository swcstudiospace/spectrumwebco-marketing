"use client";

import type { ReactNode } from "react";
import { track } from "@vercel/analytics";

// Links to a case study PDF and records the download through Vercel Analytics, the provider Telemetry already mounts.
export function PdfDownloadLink({ slug, className, children }: { slug: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`/api/case-studies/${slug}/pdf`}
      className={className}
      download={`${slug}-case-study.pdf`}
      onClick={() => track("case_study_pdf_download", { slug })}
    >
      {children}
    </a>
  );
}
