import type { Metadata } from "next";
import { shapeSpoken } from "@/lib/ming-plans";
import { convexCall } from "@/lib/convex/server";
import { RefreshDraft } from "@/components/draft/RefreshDraft";
import { AGENT } from "@/convex/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft notes",
  robots: { index: false, follow: false },
};

type Card = {
  goal?: string;
  constraints?: string;
  candidateArchitecture?: string;
  firstSlice?: string;
  openQuestion?: string;
  planId?: string;
  shapeChoice?: string;
  askNext?: string;
  splitA?: string;
  splitB?: string;
  voiceUrl?: string;
  observedOnScreen?: string;
  preferredContact?: string;
  preferredTimes?: string;
};

const ROWS: { key: keyof Card; label: string }[] = [
  { key: "goal", label: "Goal" },
  { key: "constraints", label: "Constraints" },
  { key: "candidateArchitecture", label: "Candidate architecture" },
  { key: "firstSlice", label: "First slice" },
  { key: "openQuestion", label: "Open question" },
];

function shell(title: string, body: string, retry = false) {
  return (
    <main style={{ maxWidth: 640, margin: "48px auto", padding: "0 24px", color: "#1a0f33", fontFamily: "inherit" }}>
      {retry ? <RefreshDraft /> : null}
      <h1 style={{ fontSize: 32, lineHeight: 1.2, margin: "0 0 12px" }}>{title}</h1>
      <p style={{ margin: 0, lineHeight: 1.5 }}>{body}</p>
    </main>
  );
}

export default async function DraftPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) return shell("Draft notes", "This draft link is not active.");
  let card: Card | null = null;
  try {
    card = await convexCall<Card | null>("query", "draft:publicCard", { token });
  } catch {
    // A temporary Convex error must not freeze the page: keep refreshing so the notes appear once it recovers.
    return shell("Draft notes", "Draft notes are not available just now. This page keeps trying.", true);
  }
  if (!card) return shell("Draft notes", "This draft link is not active.");

  const shape = card.planId && card.shapeChoice ? shapeSpoken(card.planId, card.shapeChoice) : null;
  const rows = ROWS.flatMap((row) => {
    const value = card?.[row.key];
    return typeof value === "string" && value ? [{ label: row.label, value }] : [];
  });
  const followUp = [card.preferredContact && `by ${card.preferredContact}`, card.preferredTimes].filter(Boolean).join(" ");
  const quiet = rows.length === 0 && !shape && !card.splitA && !card.splitB && !card.voiceUrl && !card.observedOnScreen && !followUp;

  return (
    <main style={{ maxWidth: 640, margin: "48px auto", padding: "0 24px 64px", color: "#1a0f33" }}>
      <RefreshDraft />
      <p style={{ margin: "0 0 8px", letterSpacing: "0.08em", textTransform: "uppercase", fontSize: 12, color: "#7137ea" }}>
        Spectrum Web Co
      </p>
      <h1 style={{ fontSize: 36, lineHeight: 1.15, margin: "0 0 12px" }}>Draft notes from this intro call</h1>
      <p style={{ margin: "0 0 28px", lineHeight: 1.5 }}>This is a draft, not agreed scope. Ove confirms it in writing.</p>
      {quiet ? <p>{AGENT} will add notes here during the call. Refresh if you don&apos;t see them yet.</p> : null}
      {rows.map((row) => (
        <section key={row.label} style={{ borderTop: "1px solid #ebe5f7", padding: "14px 0" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "#7137ea" }}>{row.label}</h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{row.value}</p>
        </section>
      ))}
      {shape ? (
        <section style={{ borderTop: "1px solid #ebe5f7", padding: "14px 0" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "#7137ea" }}>Closer shape</h2>
          <p style={{ margin: "0 0 6px", fontWeight: 700 }}>{shape.label}</p>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{shape.spoken}</p>
        </section>
      ) : null}
      {card.splitA || card.splitB ? (
        <section style={{ borderTop: "1px solid #ebe5f7", padding: "14px 0" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "#7137ea" }}>Two positions</h2>
          {card.askNext ? <p style={{ margin: "0 0 8px" }}>Ask next: {card.askNext}</p> : null}
          {card.splitA ? <p style={{ margin: "0 0 8px", lineHeight: 1.5 }}>{card.splitA}</p> : null}
          {card.splitB ? <p style={{ margin: 0, lineHeight: 1.5 }}>{card.splitB}</p> : null}
        </section>
      ) : null}
      {card.voiceUrl ? (
        <section style={{ borderTop: "1px solid #ebe5f7", padding: "14px 0" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "#7137ea" }}>Voice room</h2>
          <p style={{ margin: "0 0 8px" }}>
            <a href={card.voiceUrl} style={{ color: "#7137ea" }}>
              Open the voice room
            </a>
          </p>
          <p style={{ margin: 0 }}>Audio only. Not a phone call.</p>
        </section>
      ) : null}
      {card.observedOnScreen ? (
        <section style={{ borderTop: "1px solid #ebe5f7", padding: "14px 0" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "#7137ea" }}>Seen on screen</h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{card.observedOnScreen}</p>
        </section>
      ) : null}
      {followUp ? (
        <section style={{ borderTop: "1px solid #ebe5f7", padding: "14px 0" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "#7137ea" }}>Follow-up</h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{followUp}</p>
        </section>
      ) : null}
    </main>
  );
}
