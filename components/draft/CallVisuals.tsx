"use client";

import { useState, type CSSProperties } from "react";
import { brand, colors, fonts } from "@/emails/theme";
import { AGENT } from "@/convex/lib/site";
import type { BoardItem, CallScene, SceneFocus, SceneSlide } from "@/lib/call-scene";
import { site } from "@/lib/content";

const chip: CSSProperties = {
  padding: "2px 8px",
  borderRadius: 999,
  background: colors.lilac100,
  color: colors.violet700,
  fontSize: 11,
  fontWeight: 700,
  fontFamily: fonts.sans,
};
const panel: CSSProperties = {
  borderRadius: 12,
  background: "rgba(255,255,255,0.96)",
  border: `1px solid ${colors.line}`,
  boxShadow: "0 10px 24px -16px rgba(26,15,51,0.6)",
};
const navBtn = (narrow: boolean, disabled: boolean): CSSProperties => ({
  padding: narrow ? "10px 14px" : "4px 10px",
  minHeight: narrow ? 44 : undefined,
  fontSize: narrow ? 13 : 12,
  fontWeight: 600,
  fontFamily: fonts.sans,
  color: disabled ? colors.violet300 : colors.violet600,
  background: colors.white,
  border: `1px solid ${colors.line}`,
  borderRadius: 6,
  cursor: disabled ? "default" : "pointer",
});

export function BrandFrame({ floating = true }: { floating?: boolean }) {
  // Over the video only while the frame clears the protected face band (see
  // brandFrameFits in lib/stage-float); otherwise a normal-flow block above
  // the canvas with the same pill visuals.
  if (!floating) {
    return (
      <div
        aria-hidden="true"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          maxWidth: "100%",
          marginBottom: 8,
          padding: "6px 10px",
          borderRadius: 8,
          background: colors.night,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brand.logo} alt="" style={{ width: 22, height: 24, display: "block" }} />
        <span>
          <span style={{ display: "block", fontSize: 12, fontWeight: 700, color: colors.white, lineHeight: 1.2, fontFamily: fonts.display }}>{site.brand}</span>
          <span style={{ display: "block", fontSize: 10, color: colors.moon, lineHeight: 1.2, fontFamily: fonts.sans }}>{site.tagline}</span>
        </span>
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        top: 12,
        left: 12,
        zIndex: 2,
        display: "flex",
        alignItems: "center",
        gap: 8,
        maxWidth: "46%",
        padding: "6px 10px",
        borderRadius: 8,
        background: colors.night,
        pointerEvents: "none",
      }}
    >
      {/* Fixed-size email asset: the optimizer buys nothing at 22x24. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={brand.logo} alt="" style={{ width: 22, height: 24, display: "block" }} />
      <span>
        <span style={{ display: "block", fontSize: 12, fontWeight: 700, color: colors.white, lineHeight: 1.2, fontFamily: fonts.display }}>{site.brand}</span>
        <span style={{ display: "block", fontSize: 10, color: colors.moon, lineHeight: 1.2, fontFamily: fonts.sans }}>{site.tagline}</span>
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
              <span key={node} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                {index > 0 ? <span aria-hidden="true">→</span> : null}
                <span style={chip}>{node}</span>
              </span>
            ))}
          </div>
        ) : null}
        {slide.lines.map((line) => (
          <p key={line} style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.45, color: colors.inkSoft, fontFamily: fonts.sans }}>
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
          <div key={shape.id} style={{ padding: "8px 10px", borderRadius: 8, border: shape.chosen ? `2px solid ${colors.violet600}` : `1px solid ${colors.line}` }}>
            <strong style={{ fontSize: 12, color: colors.ink, fontFamily: fonts.display }}>
              Shape {shape.id.toUpperCase()}: {shape.label}
            </strong>
            {shape.chosen ? <span style={{ ...chip, marginLeft: 6 }}>Closer on the call</span> : null}
            {focus?.alternative === shape.id ? <span style={{ ...chip, marginLeft: 6 }}>On the call</span> : null}
            <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.45, color: colors.inkSoft, fontFamily: fonts.sans }}>{shape.spoken}</p>
          </div>
        ))}
      </div>
    );
  }
  if (slide.kind === "resources") {
    return (
      <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
        {slide.items.map((item) => (
          <li key={item.id}>
            <strong style={{ fontSize: 12, color: colors.ink, fontFamily: fonts.display }}>{item.label}. </strong>
            <span style={{ fontSize: 12, lineHeight: 1.45, color: colors.inkSoft, fontFamily: fonts.sans }}>{item.detail}</span>
          </li>
        ))}
      </ul>
    );
  }
  const lines = slide.kind === "questions" ? [slide.live] : slide.lines;
  return (
    <>
      {lines.map((line) => (
        <p key={line} style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.45, color: colors.inkSoft, fontFamily: fonts.sans }}>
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
  floatingWidth,
  narrow,
  onAsk,
}: {
  scene: CallScene;
  // Measured floating width in px (see floatingDeckWidth in lib/stage-float):
  // null renders the deck in normal flow below the video, exactly as narrow
  // layouts always did. The width always clears the protected face band.
  floatingWidth: number | null;
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
}) {
  const signature = deckSignature(scene);
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(signature);
  if (seen !== signature) {
    setSeen(signature);
    setIndex(0);
  }
  const shown = seen === signature ? Math.min(index, Math.max(scene.slides.length - 1, 0)) : 0;
  const slide = scene.slides[shown];
  if (!slide) return null;
  const atStart = shown <= 0;
  const atEnd = shown >= scene.slides.length - 1;
  // Floating cards pin the header and the control row: only the slide body
  // scrolls (flex column with a min-height-0 scroller). In-flow decks keep
  // their fully expanded layout, where the buttons are never below a fold.
  const floating = floatingWidth !== null;
  const frame: CSSProperties = floating
    ? { ...panel, position: "absolute", top: 12, right: 12, zIndex: 2, width: floatingWidth, maxHeight: "46%", overflow: "hidden", padding: "10px 12px", display: "flex", flexDirection: "column" }
    : { ...panel, marginTop: 12, padding: "12px 14px" };
  // Scroll cue that shows only while more body sits below the fold: a
  // content-attached cover (local) hides the viewport-attached shadow
  // (scroll) exactly when the end is reached. Pure CSS, no measuring.
  const scroller: CSSProperties = floating
    ? {
        flex: "1 1 auto",
        overflow: "auto",
        minHeight: 0,
        backgroundRepeat: "no-repeat",
        backgroundSize: "100% 28px, 100% 12px",
        backgroundPosition: "center bottom, center bottom",
        backgroundAttachment: "local, scroll",
        backgroundImage:
          "linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.96) 70%), radial-gradient(farthest-side at 50% 100%, rgba(26,15,51,0.22), rgba(255,255,255,0))",
      }
    : {};
  return (
    <section aria-label={`Deck beside ${AGENT}`} style={frame}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.violet600, fontFamily: fonts.display }}>{slide.title}</p>
        <span style={{ fontSize: 11, color: colors.muted, fontFamily: fonts.sans }}>
          {shown + 1} / {scene.slides.length}
        </span>
      </div>
      <div aria-live="polite" {...(floating ? { tabIndex: 0, role: "region", "aria-label": `Deck body: ${slide.title}` } : {})} style={scroller}>
        <SlideBody slide={slide} focus={scene.focus} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
        <button type="button" onClick={() => setIndex((current) => Math.max(0, current - 1))} disabled={atStart} style={navBtn(narrow, atStart)}>
          Previous
        </button>
        <button type="button" onClick={() => setIndex((current) => Math.min(scene.slides.length - 1, current + 1))} disabled={atEnd} style={navBtn(narrow, atEnd)}>
          Next
        </button>
        {slide.kind === "questions" && onAsk ? (
          <button type="button" onClick={() => onAsk(slide.live)} style={navBtn(narrow, false)}>
            Ask this
          </button>
        ) : null}
      </div>
    </section>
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
}: {
  items: BoardItem[];
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
  initialOpenId?: string;
}) {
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
  if (!items.length) return null;
  return (
    <section
      aria-label="Resource board"
      style={{
        ...panel,
        marginBottom: 12,
        padding: "12px 14px",
        backgroundColor: colors.paper,
        backgroundImage: `linear-gradient(${colors.lilac100} 1px, transparent 1px), linear-gradient(90deg, ${colors.lilac100} 1px, transparent 1px)`,
        backgroundSize: "16px 16px",
      }}
    >
      <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: colors.violet600, fontFamily: fonts.display }}>On the board</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {items.map((item) => {
          const expanded = open === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : item.id)}
                style={{ ...navBtn(narrow, false), width: "100%", textAlign: "left" }}
              >
                {item.label}
              </button>
              {expanded ? (
                <div style={{ marginTop: 6, padding: "8px 10px", borderRadius: 8, background: colors.white }}>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: colors.inkSoft, fontFamily: fonts.sans }}>{item.detail}</p>
                  {onAsk ? (
                    <button type="button" onClick={() => onAsk(`Can we look at ${item.label}?`)} style={{ ...navBtn(narrow, false), marginTop: 8 }}>
                      Ask {AGENT}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
