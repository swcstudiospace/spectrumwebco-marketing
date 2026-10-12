import type { Metadata } from "next";
import { convexCall } from "@/lib/convex/server";
import { RefreshDraft } from "@/components/draft/RefreshDraft";
import { LiveCompanionDraft, type CardData } from "@/components/draft/LiveCompanionDraft";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft notes",
  robots: { index: false, follow: false },
};

// The fixed site header (64px desktop, 60px phone) would cover the top of the
// page: both mains below start at 76px. The decorative global Hud collides
// with the call controls, so this page hides it with a page-scoped sibling
// rule (the Hud follows <main> in the root layout); no layout change.
const HUD_OFF = "main[data-meeting-page] ~ .hud{display:none}";

function shell(title: string, body: string, retry = false) {
  return (
    <main data-meeting-page="" style={{ maxWidth: 680, margin: "76px auto", padding: "0 24px", color: "#1a0f33", fontFamily: "inherit" }}>
      <style>{HUD_OFF}</style>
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
    <main data-meeting-page="" style={{ maxWidth: 1040, margin: "76px auto", padding: "0 24px 64px", color: "#1a0f33" }}>
      <style>{HUD_OFF}</style>
      <LiveCompanionDraft token={token} initialCard={card} />
    </main>
  );
}
