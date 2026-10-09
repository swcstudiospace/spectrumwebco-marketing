import type { Metadata } from "next";
import { convexCall } from "@/lib/convex/server";
import { RefreshDraft } from "@/components/draft/RefreshDraft";
import { LiveCompanionDraft, type CardData } from "@/components/draft/LiveCompanionDraft";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft notes",
  robots: { index: false, follow: false },
};

function shell(title: string, body: string, retry = false) {
  return (
    <main style={{ maxWidth: 680, margin: "48px auto", padding: "0 24px", color: "#1a0f33", fontFamily: "inherit" }}>
      {retry ? <RefreshDraft /> : null}
      <h1 style={{ fontSize: 32, lineHeight: 1.2, margin: "0 0 12px" }}>{title}</h1>
      <p style={{ margin: 0, lineHeight: 1.5 }}>{body}</p>
    </main>
  );
}

export default async function DraftPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) return shell("Draft notes", "This draft link is not active.");
  let card: CardData | null = null;
  try {
    card = await convexCall<CardData | null>("query", "draft:publicCard", { token });
  } catch {
    // A temporary Convex error must not freeze the page: keep refreshing so the notes appear once it recovers.
    return shell("Draft notes", "Draft notes are not available just now. This page keeps trying.", true);
  }
  if (!card) return shell("Draft notes", "This draft link is not active.");

  return (
    <main style={{ maxWidth: 1040, margin: "48px auto", padding: "0 24px 64px", color: "#1a0f33" }}>
      <LiveCompanionDraft token={token} initialCard={card} />
    </main>
  );
}
