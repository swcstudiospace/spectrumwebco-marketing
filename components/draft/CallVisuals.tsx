"use client";

import { useState, type CSSProperties } from "react";
import { brand } from "@/emails/theme";
import { AGENT } from "@/convex/lib/site";
import type { BoardItem, CallScene, SceneFocus, SceneSlide } from "@/lib/call-scene";
import {
  GLASS_ACCENT,
  GLASS_TEXT,
  GLASS_TEXT_SECONDARY,
  glassChosen,
  glassControl,
  glassNested,
  glassSurface,
} from "./glass";
import { PanelShell } from "./OrbitPanels";

// On-video label: 11/600 uppercase in lilac, the only eyebrow voice on glass.
const label: CSSProperties = {
  margin: 0,
  fontFamily: "inherit",
  fontSize: 11,
  fontWeight: 600,
  lineHeight: "16px",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: GLASS_TEXT_SECONDARY,
};

// On-video body: 13/400 white with anywhere wrapping for long words.
const bodyText: CSSProperties = {
  margin: "8px 0 0",
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 400,
  lineHeight: "20px",
  overflowWrap: "anywhere",
  color: GLASS_TEXT,
};

// On-video badge: accent fill with white label text (Chosen/Closer/On-call).
const badge: CSSProperties = {
  padding: "0 8px",
  borderRadius: 999,
  background: GLASS_ACCENT,
  color: GLASS_TEXT,
  fontSize: 11,
  fontWeight: 600,
  lineHeight: "20px",
  fontFamily: "inherit",
  whiteSpace: "nowrap",
};

// Deck slide title: Control 13/600 white. The panel heading above it already
// carries the Label eyebrow voice, so the title never repeats it.
const slideTitle: CSSProperties = {
  margin: 0,
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 600,
  lineHeight: "20px",
  overflowWrap: "anywhere",
  color: GLASS_TEXT,
};

const counter: CSSProperties = {
  ...label,
  flex: "none",
};

export function BrandFrame() {
  // Top-left identity plate: brand mark plus the agent name label only. The
  // wordmark and tagline leave the stage (they stay in the About panel).
  // Plan 03 sizes the plate with min(320, zoneW); the label wraps to at most
  // two lines inside it and renders uppercase by CSS.
  return (
    <div
      data-glass-surface
      style={{
        ...glassSurface,
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        maxWidth: 320,
        padding: "8px 12px",
        overflowWrap: "anywhere",
      }}
    >
      {/* Fixed-size email asset: the optimizer buys nothing at 22x24. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 22x24 email brand mark: the optimizer buys nothing at that size */}
      <img src={brand.logo} alt="" style={{ width: 22, height: 24, display: "block", flex: "none" }} />
      <span style={{ ...label, overflowWrap: "anywhere" }}>
        {AGENT} · SI Solutions Architect
      </span>
    </div>
  );
}

export function SlideBody({ slide, focus }: { slide: SceneSlide; focus?: SceneFocus }) {
  if (slide.kind === "architecture") {
    return (
      <>
        {slide.nodes.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
            {slide.nodes.map((node, index) => (
              <span key={`${node}-${index}`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                {index > 0 ? (
                  <span aria-hidden="true" style={{ color: GLASS_TEXT }}>
                    →
                  </span>
                ) : null}
                <span style={badge}>{node}</span>
              </span>
            ))}
          </div>
        ) : null}
        {slide.lines.map((line, index) => (
          <p key={`${line}-${index}`} style={bodyText}>
            {line}
          </p>
        ))}
      </>
    );
  }
  if (slide.kind === "shapes") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
        {slide.shapes.map((shape) => (
          <div key={shape.id} style={shape.chosen ? glassChosen : glassNested}>
            <strong
              style={{
                fontSize: 13,
                fontWeight: 600,
                lineHeight: "20px",
                color: GLASS_TEXT,
                fontFamily: "inherit",
              }}
            >
              Shape {shape.id.toUpperCase()}: {shape.label}
            </strong>
            {shape.chosen ? <span style={{ ...badge, marginLeft: 8 }}>Closer on the call</span> : null}
            {focus?.alternative === shape.id ? <span style={{ ...badge, marginLeft: 8 }}>On the call</span> : null}
            <p style={{ ...bodyText, margin: "4px 0 0" }}>{shape.spoken}</p>
          </div>
        ))}
      </div>
    );
  }
  if (slide.kind === "resources") {
    return (
    <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
        {slide.items.map((item) => (
          <li
            key={item.id}
            style={{
              fontSize: 13,
              lineHeight: "20px",
              overflowWrap: "anywhere",
              color: GLASS_TEXT,
              fontFamily: "inherit",
            }}
          >
            <strong style={{ fontWeight: 600 }}>{item.label}. </strong>
            {item.detail}
          </li>
        ))}
      </ul>
    );
  }
  const lines = slide.kind === "questions" ? [slide.live] : slide.lines;
  return (
    <>
      {lines.map((line, index) => (
        <p key={`${line}-${index}`} style={bodyText}>
          {line}
        </p>
      ))}
    </>
  );
}

// What the deck watches to transform as the call progresses: the slide kinds
// and live question, the plan and its chosen shape, the whiteboard item ids
// (beats, chapter and plan presence), the chapter title, and the AI focus
// selection. A newly landed beat, a plan pick, or a focus change moves the
// deck back to the first slide.
export function deckSignature(scene: CallScene): string {
  const slides = scene.slides
    .map((slide) => {
      if (slide.kind === "questions") return `questions:${slide.live}`;
      if (slide.kind === "shapes") {
        return `shapes:${slide.shapes
          .filter((shape) => shape.chosen)
          .map((shape) => shape.id)
          .join(",")}`;
      }
      return slide.kind;
    })
    .join("|");
  const board = scene.whiteboard.map((item) => item.id).join(",");
  const chapter = scene.whiteboard.find((item) => item.id === "chapter")?.detail ?? "";
  return [slides, `plan:${scene.planId ?? ""}`, `board:${board}`, `chapter:${chapter}`, `focus:${JSON.stringify(scene.focus ?? null)}`].join("|");
}

export function GenDeck({
  scene,
  narrow,
  onAsk,
  bare = false,
}: {
  scene: CallScene;
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
  bare?: boolean;
}) {
  const [panelOpen, setPanelOpen] = useState(true);
  const signature = deckSignature(scene);
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(signature);
  if (seen !== signature) {
    setSeen(signature);
    setIndex(0);
  }
  const shown = seen === signature ? Math.min(index, Math.max(scene.slides.length - 1, 0)) : 0;
  const slide = scene.slides[shown];
  const atStart = shown <= 0;
  const atEnd = shown >= scene.slides.length - 1;
  return (
    <PanelShell id="call-deck-body" label="Deck" ariaLabel="Call deck" open={panelOpen} onToggle={() => setPanelOpen((was) => !was)} bare={bare}>
      {!slide ? (
        <p style={bodyText}>Slides appear here as the call takes shape.</p>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, marginTop: 8 }}>
            <p style={slideTitle}>{slide.title}</p>
            <span style={counter}>
              {shown + 1} / {scene.slides.length}
            </span>
          </div>
          <div aria-live="polite">
            <SlideBody slide={slide} focus={scene.focus} />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            <button
              type="button"
              data-glass-control
              onClick={() => setIndex((current) => Math.max(0, current - 1))}
              disabled={atStart}
              style={glassControl(narrow)}
            >
              Previous
            </button>
            <button
              type="button"
              data-glass-control
              onClick={() => setIndex((current) => Math.min(scene.slides.length - 1, current + 1))}
              disabled={atEnd}
              style={glassControl(narrow)}
            >
              Next
            </button>
            {slide.kind === "questions" && onAsk ? (
              <button type="button" data-glass-control onClick={() => onAsk(slide.live)} style={glassControl(narrow)}>
                Ask this
              </button>
            ) : null}
          </div>
        </>
      )}
    </PanelShell>
  );
}

// Keeps the visitor's open board row across list updates: a captured beat
// must not close the plan or chapter being read. Falls back to the first
// row only when the open id disappeared (or nothing was open).
export function nextBoardOpen(open: string | null, items: readonly BoardItem[]): string | null {
  if (open !== null && items.some((item) => item.id === open)) return open;
  return items[0]?.id ?? null;
}

export function ResourceBoard({
  items,
  narrow,
  onAsk,
  initialOpenId,
  bare = false,
}: {
  items: BoardItem[];
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
  initialOpenId?: string;
  bare?: boolean;
}) {
  const [panelOpen, setPanelOpen] = useState(true);
  const [open, setOpen] = useState<string | null>(() =>
    initialOpenId && items.some((item) => item.id === initialOpenId) ? initialOpenId : (items[0]?.id ?? null),
  );
  const [seenIds, setSeenIds] = useState<string>(items.map((item) => item.id).join(","));
  const ids = items.map((item) => item.id).join(",");
  // A plan switch replaces the rows: follow the new list instead of pointing
  // at a vanished row, but keep the visitor's open row while it still exists
  // (a captured beat must not close the plan or chapter being read).
  if (seenIds !== ids) {
    setSeenIds(ids);
    setOpen(nextBoardOpen(open, items));
  } else if (open !== null && !items.some((item) => item.id === open)) {
    setOpen(items[0]?.id ?? null);
  }
  return (
    <PanelShell id="call-board-body" label="On the board" open={panelOpen} onToggle={() => setPanelOpen((was) => !was)} bare={bare}>
      {!items.length ? (
        <p style={bodyText}>
          Nothing on the board yet. {AGENT} adds topics here as you talk.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          {items.map((item) => {
            const expanded = open === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  data-glass-control
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : item.id)}
                  style={{
                    ...glassControl(narrow),
                    borderRadius: 8,
                    width: "100%",
                    textAlign: "left",
                    whiteSpace: "normal",
                    overflowWrap: "anywhere",
                  }}
                >
                  {item.label}
                </button>
                {expanded ? (
                  <div style={{ ...glassNested, marginTop: 8 }}>
                    <p style={{ ...bodyText, margin: 0 }}>{item.detail}</p>
                    {onAsk ? (
                      <button
                        type="button"
                        data-glass-control
                        onClick={() => onAsk(`Can we look at ${item.label}?`)}
                        style={{ ...glassControl(narrow), marginTop: 8 }}
                      >
                        Ask {AGENT}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </PanelShell>
  );
}
