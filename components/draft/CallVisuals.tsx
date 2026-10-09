"use client";

import { useState, type CSSProperties } from "react";
import { LogoMark } from "@/components/Logo";
import { AGENT } from "@/convex/lib/site";
import type { BoardItem, CallScene, SceneSlide } from "@/lib/call-scene";
import { site } from "@/lib/content";

const chip: CSSProperties = {
  padding: "2px 8px",
  borderRadius: 999,
  background: "#f3eefa",
  color: "#5b21b6",
  fontSize: 11,
  fontWeight: 700,
};
const panel: CSSProperties = {
  borderRadius: 12,
  background: "rgba(255,255,255,0.96)",
  border: "1px solid #e2d9f7",
  boxShadow: "0 10px 24px -16px rgba(26,15,51,0.6)",
};
const navBtn = (narrow: boolean, disabled: boolean): CSSProperties => ({
  padding: narrow ? "10px 14px" : "4px 10px",
  minHeight: narrow ? 44 : undefined,
  fontSize: narrow ? 13 : 12,
  fontWeight: 600,
  color: disabled ? "#b7adc9" : "#7137ea",
  background: "#ffffff",
  border: "1px solid #e2d9f7",
  borderRadius: 6,
  cursor: disabled ? "default" : "pointer",
});

export function BrandFrame() {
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
        background: "rgba(15,10,31,0.72)",
        pointerEvents: "none",
      }}
    >
      <LogoMark style={{ width: 22, height: 24, display: "block" }} />
      <span>
        <span style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#ffffff", lineHeight: 1.2 }}>{site.brand}</span>
        <span style={{ display: "block", fontSize: 10, color: "#d9cff2", lineHeight: 1.2 }}>{site.tagline}</span>
      </span>
    </div>
  );
}

function SlideBody({ slide }: { slide: SceneSlide }) {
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
          <p key={line} style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.45, color: "#372c50" }}>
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
          <div key={shape.id} style={{ padding: "8px 10px", borderRadius: 8, border: shape.chosen ? "2px solid #7137ea" : "1px solid #ded6f0" }}>
            <strong style={{ fontSize: 12, color: "#1a0f33" }}>
              Shape {shape.id.toUpperCase()}: {shape.label}
            </strong>
            {shape.chosen ? <span style={{ ...chip, marginLeft: 6 }}>Closer on the call</span> : null}
            <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.45, color: "#54466b" }}>{shape.spoken}</p>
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
            <strong style={{ fontSize: 12, color: "#1a0f33" }}>{item.label}. </strong>
            <span style={{ fontSize: 12, lineHeight: 1.45, color: "#54466b" }}>{item.detail}</span>
          </li>
        ))}
      </ul>
    );
  }
  const lines = slide.kind === "questions" ? [slide.live] : slide.lines;
  return (
    <>
      {lines.map((line) => (
        <p key={line} style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.45, color: "#372c50" }}>
          {line}
        </p>
      ))}
    </>
  );
}

export function GenDeck({
  scene,
  floating,
  narrow,
  onAsk,
}: {
  scene: CallScene;
  floating: boolean;
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
}) {
  const signature = scene.slides.map((slide) => (slide.kind === "questions" ? `questions:${slide.live}` : slide.kind)).join("|");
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
  const frame: CSSProperties = floating
    ? { ...panel, position: "absolute", top: 12, right: 12, zIndex: 2, width: "min(220px, 42%)", maxHeight: "46%", overflow: "auto", padding: "10px 12px" }
    : { ...panel, marginTop: 12, padding: "12px 14px" };
  return (
    <section aria-label={`Deck beside ${AGENT}`} style={frame}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#7137ea" }}>{slide.title}</p>
        <span style={{ fontSize: 11, color: "#665880" }}>
          {shown + 1} / {scene.slides.length}
        </span>
      </div>
      <div aria-live="polite">
        <SlideBody slide={slide} />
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

export function ResourceBoard({
  items,
  narrow,
  onAsk,
}: {
  items: BoardItem[];
  narrow: boolean;
  onAsk: ((text: string) => boolean) | null;
}) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  if (!items.length) return null;
  return (
    <section
      aria-label="Resource board"
      style={{
        ...panel,
        marginBottom: 12,
        padding: "12px 14px",
        backgroundColor: "#fbfaff",
        backgroundImage: "linear-gradient(#efeaf8 1px, transparent 1px), linear-gradient(90deg, #efeaf8 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#7137ea" }}>On the board</p>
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
                <div style={{ marginTop: 6, padding: "8px 10px", borderRadius: 8, background: "#ffffff" }}>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: "#372c50" }}>{item.detail}</p>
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
