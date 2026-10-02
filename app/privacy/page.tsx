import { LegalDocument } from "@/components/LegalDocument";
import { privacy } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: privacy.title, description: privacy.summary, path: "/privacy" });

const labels = [
  { key: "rings", text: "Sydney-hosted database" },
  { key: "shackle", text: "Locked to you" },
  { key: "key", text: "Your keys stay yours" },
  { key: "shield", text: "No ad cookies" },
];

export default function PrivacyPage() {
  return <LegalDocument doc={privacy} path="/privacy" rig="cipher" mode="Cipher lock" labels={labels} other={{ label: "Read the Terms of Service →", href: "/terms" }} />;
}
