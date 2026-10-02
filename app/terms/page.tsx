import { LegalDocument } from "@/components/LegalDocument";
import { terms } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: terms.title, description: terms.summary, path: "/terms" });

const labels = [
  { key: "balance", text: "Fair terms" },
  { key: "yours", text: "Your rights" },
  { key: "ours", text: "Our obligations" },
  { key: "clauses", text: "Plain-English clauses" },
  { key: "gavel", text: "NSW law" },
];

export default function TermsPage() {
  return <LegalDocument doc={terms} path="/terms" rig="scales" mode="Treaty scales" labels={labels} other={{ label: "Read the Privacy Policy →", href: "/privacy" }} />;
}
