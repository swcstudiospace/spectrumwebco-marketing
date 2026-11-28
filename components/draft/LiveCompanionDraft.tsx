"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useCreateStore, useSelector } from "@tanstack/react-store";
import { useQuery } from "convex/react";
import { makeFunctionReference } from "convex/server";
import { useConvexReady } from "@/components/ConvexProvider";
import { MingRoom, type AskMing, type ShowChapter } from "@/components/draft/MingRoom";
import { AGENT } from "@/convex/lib/site";
import { convexRegion } from "@/lib/convex/region";
import { flowFor, type FlowStep } from "@/lib/ming-plan-flows";
import { BUILD_PLANS, lookupPlan, type BuildPlan } from "@/lib/ming-plans";
import { captureEmailKey } from "@/lib/meeting-link";

export type CardData = {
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
  confirmed?: string;
};

// No codegen: the same plain-string reference style as lib/convex/server.ts.
const publicCardRef = makeFunctionReference<"query", { token: string }, CardData | null>("draft:publicCard");

const ROWS: { key: keyof CardData; label: string }[] = [
  { key: "goal", label: "Goal" },
  { key: "constraints", label: "Constraints" },
  { key: "candidateArchitecture", label: "Candidate architecture" },
  { key: "firstSlice", label: "First slice" },
  { key: "openQuestion", label: "Open question" },
  { key: "confirmed", label: "You confirmed" },
];

const heading: CSSProperties = { margin: "0 0 6px", fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "#7137ea" };
const rowBox: CSSProperties = { borderTop: "1px solid #ebe5f7", padding: "14px 0" };
const label: CSSProperties = { margin: "0 0 8px", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#7137ea", fontWeight: 700 };

// Mobile pass: inline styles cannot carry media queries, so one matchMedia listener drives the
// narrow-viewport style switches below. It defaults to false, so server render and desktop
// render exactly the styles they rendered before; only viewports at 640px or under switch over.
const NARROW_QUERY = "(max-width: 640px)";

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(NARROW_QUERY);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return narrow;
}

// Only offered while a call is open: each button sends Ming a typed request, as if the visitor had said it. She then looks
// the plan up (which loads it onto this page) or starts her presentation skill.
function AskMingButtons({ plan, ask, showChapter }: { plan: BuildPlan; ask: AskMing; showChapter: ShowChapter | null }) {
  const [sent, setSent] = useState<"walk" | "slides" | null>(null);
  const narrow = useNarrow();
  useEffect(() => {
    if (!sent) return;
    const id = setTimeout(() => setSent(null), 3000);
    return () => clearTimeout(id);
  }, [sent]);

  const fire = (which: "walk" | "slides", text: string) => {
    showChapter?.(plan.id);
    if (ask(text)) setSent(which);
  };
  const style: CSSProperties = { padding: narrow ? "10px 14px" : "6px 12px", fontSize: narrow ? 13 : 12, fontWeight: 600, color: "#7137ea", background: "#ffffff", border: "1px solid #7137ea", borderRadius: 6, cursor: "pointer", minHeight: narrow ? 44 : undefined };
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "0 0 14px" }}>
      <button type="button" style={style} onClick={() => fire("walk", `Could you pull up the ${plan.title} build plan example and walk me through it?`)}>
        {sent === "walk" ? `Asked ${AGENT} ✓` : `Ask ${AGENT} to walk me through it`}
      </button>
      <button type="button" style={style} onClick={() => fire("slides", `Could you put the ${plan.title} slides up on screen?`)}>
        {sent === "slides" ? `Asked ${AGENT} ✓` : `Ask ${AGENT} to show the slides`}
      </button>
    </div>
  );
}

function PlanArchitecture({ plan, chosenShape, ask, showChapter }: { plan: BuildPlan; chosenShape?: string; ask: AskMing | null; showChapter: ShowChapter | null }) {
  const [showDeck, setShowDeck] = useState(false);
  const narrow = useNarrow();
  const flow: readonly FlowStep[] = flowFor(plan.id) ?? [];
  const pdf = `/ming/presentations/${plan.id}.pdf`;

  return (
    <section
      style={{
        margin: "20px 0",
        padding: 20,
        borderRadius: 12,
        background: "linear-gradient(180deg, #f9f7fe 0%, #f4f0fc 100%)",
        border: "1px solid #e2d9f7",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        <div>
          <span style={{ display: "inline-block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#7137ea", background: "#ede5fc", padding: "2px 8px", borderRadius: 4, marginBottom: 6 }}>
            Candidate architecture
          </span>
          <h3 style={{ margin: 0, fontSize: 20, color: "#1a0f33" }}>{plan.title}</h3>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setShowDeck((open) => !open)}
            style={{ padding: narrow ? "10px 14px" : "6px 12px", fontSize: narrow ? 13 : 12, fontWeight: 600, color: "#7137ea", background: showDeck ? "#ede5fc" : "#ffffff", border: "1px solid #7137ea", borderRadius: 6, cursor: "pointer", minHeight: narrow ? 44 : undefined }}
          >
            {showDeck ? "Hide chapter deck" : "View chapter deck"}
          </button>
          <a
            href={pdf}
            target="_blank"
            rel="noopener noreferrer"
            style={{ padding: narrow ? "10px 14px" : "6px 12px", fontSize: narrow ? 13 : 12, fontWeight: 600, color: "#ffffff", background: "#7137ea", border: "1px solid #7137ea", borderRadius: 6, textDecoration: "none", minHeight: narrow ? 44 : undefined, display: "inline-flex", alignItems: "center" }}
          >
            {/* Inline-flex trims a trailing space from the text, so the gap before the arrow is a no-break space. */}
            Open PDF<span aria-hidden="true">{"\u00a0"}↗</span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      {ask ? <AskMingButtons plan={plan} ask={ask} showChapter={showChapter} /> : null}

      <p style={{ margin: "0 0 16px", fontSize: 14, lineHeight: 1.5, color: "#372c50" }}>{plan.spoken}</p>

      {flow.length ? (
        <div style={{ margin: "16px 0" }}>
          <p style={label}>Dataflow</p>
          <div style={{ display: "grid", gridTemplateColumns: narrow ? "1fr" : "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
            {flow.map((node) => (
              <div key={node.step} style={{ background: "#ffffff", padding: "10px 12px", borderRadius: 8, border: "1px solid #e6dff5", display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#7137ea" }}>{node.step}</span>
                <strong style={{ fontSize: 12, color: "#1a0f33" }}>{node.role}</strong>
                <span style={{ fontSize: 11, color: "#665880", lineHeight: 1.3 }}>{node.desc}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div style={{ margin: "18px 0 12px" }}>
        <p style={label}>Two shapes it could take</p>
        <div style={{ display: "grid", gridTemplateColumns: narrow ? "1fr" : "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
          {plan.shapes.map((shape) => {
            const chosen = chosenShape === shape.id;
            return (
              <div key={shape.id} style={{ padding: "10px 12px", borderRadius: 8, border: chosen ? "2px solid #7137ea" : "1px solid #ded6f0", background: "#ffffff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong style={{ fontSize: 13, color: "#1a0f33" }}>
                    Shape {shape.id.toUpperCase()}: {shape.label}
                  </strong>
                  {chosen ? (
                    <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: "#ffffff", background: "#7137ea", padding: "1px 5px", borderRadius: 3 }}>
                      Chosen on the call
                    </span>
                  ) : null}
                </div>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: "#54466b", lineHeight: 1.4 }}>{shape.spoken}</p>
              </div>
            );
          })}
        </div>
      </div>

      {showDeck ? (
        <div style={{ marginTop: 16, borderTop: "1px solid #ded6f0", paddingTop: 14 }}>
          <iframe
            src={pdf}
            title={`Chapter deck: ${plan.title}`}
            style={{ width: "100%", height: 400, border: "1px solid #d4c8ef", borderRadius: 8, background: "#ffffff" }}
          />
        </div>
      ) : null}

      <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 6, background: "#f0ebfc", fontSize: 11, color: "#594080" }}>
        <strong>Boundary:</strong> {plan.boundaries}
      </div>
    </section>
  );
}

function LiveBanner({ isLive }: { isLive: boolean }) {
  const region = isLive ? convexRegion() : null;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        margin: "0 0 20px",
        padding: "6px 12px",
        borderRadius: 6,
        background: isLive ? "#ecfdf5" : "#f5f3ff",
        border: `1px solid ${isLive ? "#a7f3d0" : "#ddd6fe"}`,
        fontSize: 12,
        color: isLive ? "#065f46" : "#6d28d9",
      }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: isLive ? "#10b981" : "#8b5cf6" }} />
        {isLive ? `Live: this page updates as ${AGENT} takes notes` : "Connecting…"}
      </span>
      {region ? <span style={{ fontSize: 11, color: "#047857" }}>{region}</span> : null}
    </div>
  );
}

// A whitespace-only stored value is no value: without the trim an empty
// "You confirmed" (or beat) row would render. Shared by every row.
export function visibleCardRows(card: CardData): { label: string; value: string }[] {
  return ROWS.flatMap((row) => {
    const value = card[row.key];
    return typeof value === "string" && value.trim() ? [{ label: row.label, value }] : [];
  });
}

function LiveContent({
  card,
  isLive,
  room,
  ask,
  showChapter,
  picked,
  onPick,
}: {
  card: CardData;
  isLive: boolean;
  room: ReactNode;
  ask: AskMing | null;
  showChapter: ShowChapter | null;
  picked: string | null;
  onPick: (id: string) => void;
}) {
  const activeId = picked ?? card.planId ?? null;
  const narrow = useNarrow();
  const plan = activeId ? lookupPlan(activeId) : null;
  const rows = visibleCardRows(card);
  const followUp = [card.preferredContact && `by ${card.preferredContact}`, card.preferredTimes].filter(Boolean).join(" ");
  const quiet = rows.length === 0 && !card.splitA && !card.splitB && !card.voiceUrl && !card.observedOnScreen && !followUp && !card.planId;

  return (
    <div>
      <LiveBanner isLive={isLive} />

      <p style={{ margin: "0 0 8px", letterSpacing: "0.08em", textTransform: "uppercase", fontSize: 12, color: "#7137ea" }}>Spectrum Web Co</p>
      <h1 style={{ fontSize: 34, lineHeight: 1.15, margin: "0 0 12px" }}>Draft notes from this intro call</h1>
      <p style={{ margin: "0 0 24px", lineHeight: 1.5, color: "#4c3e66" }}>This is a draft, not agreed scope. Ove confirms it in writing.</p>

      {room}

      {quiet ? (
        <p style={{ color: "#665880", lineHeight: 1.5 }}>{AGENT} will add notes here during the call. They appear as she takes them.</p>
      ) : null}

      <div style={{ margin: "20px 0 4px" }}>
        <p style={label}>Build plan examples</p>
        <p style={{ margin: "0 0 10px", fontSize: 13, lineHeight: 1.5, color: "#665880" }}>
          {AGENT} loads the one you are discussing. Pick another to browse it yourself.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {Object.values(BUILD_PLANS).map((example) => {
            const selected = activeId === example.id;
            return (
              <button
                key={example.id}
                type="button"
                onClick={() => onPick(example.id)}
                aria-pressed={selected}
                style={{
                  fontSize: narrow ? 13 : 12,
                  padding: narrow ? "10px 14px" : "6px 10px",
                  borderRadius: 6,
                  border: selected ? "1.5px solid #7137ea" : "1px solid #e2d9f7",
                  background: selected ? "#f3eefa" : "#ffffff",
                  color: selected ? "#7137ea" : "#372c50",
                  cursor: "pointer",
                  fontWeight: selected ? 600 : 400,
                  minHeight: narrow ? 44 : undefined,
                }}
              >
                {card.planId === example.id ? "● " : ""}
                {example.title}
              </button>
            );
          })}
        </div>
      </div>

      {plan ? <PlanArchitecture plan={plan} chosenShape={card.planId === plan.id ? card.shapeChoice : undefined} ask={ask} showChapter={showChapter} /> : null}

      {rows.map((row) => (
        <section key={row.label} style={rowBox}>
          <h2 style={heading}>{row.label}</h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{row.value}</p>
        </section>
      ))}

      {card.splitA || card.splitB ? (
        <section style={rowBox}>
          <h2 style={heading}>Two positions</h2>
          {card.askNext ? <p style={{ margin: "0 0 8px", fontWeight: 600 }}>Ask next: {card.askNext}</p> : null}
          {card.splitA ? (
            <div style={{ margin: "0 0 8px", padding: "8px 12px", background: "#fdfcff", borderLeft: "3px solid #7137ea" }}>
              <strong style={{ fontSize: 11, color: "#7137ea", textTransform: "uppercase" }}>Position A:</strong>
              <p style={{ margin: "4px 0 0", lineHeight: 1.5 }}>{card.splitA}</p>
            </div>
          ) : null}
          {card.splitB ? (
            <div style={{ margin: 0, padding: "8px 12px", background: "#fdfcff", borderLeft: "3px solid #9065f0" }}>
              <strong style={{ fontSize: 11, color: "#9065f0", textTransform: "uppercase" }}>Position B:</strong>
              <p style={{ margin: "4px 0 0", lineHeight: 1.5 }}>{card.splitB}</p>
            </div>
          ) : null}
        </section>
      ) : null}

      {card.voiceUrl ? (
        <section style={rowBox}>
          <h2 style={heading}>Voice room</h2>
          <p style={{ margin: "0 0 8px" }}>
            <a
              href={card.voiceUrl}
              style={{ display: "inline-block", padding: narrow ? "10px 16px" : "8px 16px", background: "#7137ea", color: "#ffffff", borderRadius: 6, textDecoration: "none", fontWeight: 600, minHeight: narrow ? 44 : undefined }}
            >
              Open the voice room ↗
            </a>
          </p>
          <p style={{ margin: 0, fontSize: 12, color: "#665880" }}>Audio only. Not a phone call.</p>
        </section>
      ) : null}

      {card.observedOnScreen ? (
        <section style={rowBox}>
          <h2 style={heading}>Seen on screen</h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{card.observedOnScreen}</p>
        </section>
      ) : null}

      {followUp ? (
        <section style={rowBox}>
          <h2 style={heading}>Follow-up</h2>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{followUp}</p>
        </section>
      ) : null}
    </div>
  );
}

function LiveSubscriber({ token, initialCard, emailKey }: { token: string; initialCard: CardData; emailKey?: () => string | undefined }) {
  const liveCard = useQuery(publicCardRef, { token });
  const card = liveCard ?? initialCard;
  // The room registers a way to talk to Ming while a call is open; the plan examples use it to offer their buttons.
  const [ask, setAsk] = useState<AskMing | null>(null);
  const [showChapter, setShowChapter] = useState<ShowChapter | null>(null);
  // Store (alpha 0.11.4) for the browsed plan pick: synchronous reads shared
  // by the notes and the orbit panels without prop drilling. Alpha churn
  // note: if blocked by policy, fall back to useState (only this read/write
  // pair changes; LiveContent keeps its picked/onPick props either way).
  const pickedStore = useCreateStore<string | null>(null);
  const picked = useSelector(pickedStore, (state) => state);
  const setPicked = useCallback((id: string) => { pickedStore.setState(() => id); }, [pickedStore]);
  const register = useCallback((next: AskMing | null) => setAsk(() => next), []);
  const registerShow = useCallback((next: ShowChapter | null) => setShowChapter(() => next), []);
  // Manual picks only: MingRoom reports chapter opens from stage chips and
  // Ask-Ming buttons here. Automatic tool cues move the stage without
  // touching `picked`, so the notes keep following `card.planId`.
  const onChapter = useCallback((slug: string) => {
    if (lookupPlan(slug)) pickedStore.setState(() => slug);
  }, [pickedStore]);
  // Orbit panels follow the same pick as the notes: a manual pick wins, the
  // card's plan otherwise. The shape marker only applies while the orbit
  // follows the card's own plan, never a browsed one.
  const activeId = picked ?? card.planId ?? null;
  const shapeChoice = activeId != null && activeId === card.planId ? card.shapeChoice : undefined;
  return (
    <LiveContent
      card={card}
      isLive={liveCard !== undefined}
      room={<MingRoom token={token} onAsk={register} onShowChapter={registerShow} onChapter={onChapter} activePlanId={activeId} callPlanId={card.planId ?? null} shapeChoice={shapeChoice} card={card} emailKey={emailKey} />}
      ask={ask}
      showChapter={showChapter}
      picked={picked}
      onPick={setPicked}
    />
  );
}

export function LiveCompanionDraft({ token, initialCard }: { token: string; initialCard: CardData }) {
  const ready = useConvexReady();
  // The emailed-link key lives only in the URL fragment, so capture and
  // clear it on first client render, before MingRoom mounts. No setState:
  // the provider remount and the second Strict Mode mount both find an
  // empty hash and re-read the remembered key instead of wiping it.
  const emailKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const key = captureEmailKey(token, window.location, window.history);
    if (key !== null) emailKeyRef.current ??= key;
  }, [token]);
  const readEmailKey = useCallback(() => emailKeyRef.current ?? undefined, []);
  // Server render, or no Convex client yet: show the stored card and no browser room (it needs the live client).
  if (!ready) return <OfflineDraft card={initialCard} />;
  return <LiveSubscriber key={token} token={token} initialCard={initialCard} emailKey={readEmailKey} />;
}

function OfflineDraft({ card }: { card: CardData }) {
  const pickedStore = useCreateStore<string | null>(null);
  const picked = useSelector(pickedStore, (state) => state);
  const setPicked = useCallback((id: string) => { pickedStore.setState(() => id); }, [pickedStore]);
  return <LiveContent card={card} isLive={false} room={null} ask={null} showChapter={null} picked={picked} onPick={setPicked} />;
}
