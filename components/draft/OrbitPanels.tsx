"use client";

import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { LogoMark } from "@/components/Logo";
import { AGENT } from "@/convex/lib/site";
import { chapterTitle } from "@/lib/camera-deck";
import { home, services, site } from "@/lib/content";
import { lookupPlan } from "@/lib/ming-plans";

// Orbit panels beside the stage. Pure functions of the same two feeds as
// ChapterStage (no AI SDK): `chapterSlug` carries the room events
// (applyDeckCue/openChapter in MingRoom) and `planId`/`shapeChoice` carry the
// Convex card subscription (via activePlanId). All copy is read from
// lib/content.ts and lib/ming-plans.ts; nothing is invented here.
export type OrbitPanelsProps = {
  chapterSlug: string | null;
  planId: string | null;
  shapeChoice?: string;
  onShowChapter?: ((slug: string) => void) | null;
};

// Mobile pass: inline styles cannot carry media queries, so one matchMedia listener drives the
// narrow-viewport style switches below. It defaults to false, so server render and desktop
// render exactly the styles they rendered before; only viewports at 640px or under switch over.
const NARROW_QUERY = "(max-width: 640px)";

function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function narrowSnapshot(): boolean {
  return window.matchMedia(NARROW_QUERY).matches;
}

function useNarrow() {
  // The server snapshot is always wide, so the first client render matches
  // the served tree exactly; the viewport value applies after hydration, and
  // mobile shifts to the narrow tree in an update, never as a mismatch.
  return useSyncExternalStore(subscribeNarrow, narrowSnapshot, () => false);
}

// Label tokens mirror the EngineStage readout/eyebrow styling; the corner
// ticks echo the stage__corner frame. Normal flow only: these panels sit
// beside the video in flex layout and never overlay it.
const eyebrow: CSSProperties = { margin: "0 0 4px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#7137ea" };
const panel: CSSProperties = {
  position: "relative",
  padding: "14px 14px 12px",
  borderRadius: 12,
  background: "#ffffff",
  border: "1px solid #e2d9f7",
};
const corner: CSSProperties = { position: "absolute", width: 10, height: 10, borderColor: "#c9b8f0", borderStyle: "solid" };
// Touch-sized toggles on narrow viewports; desktop keeps the compact toggle.
const toggle = (narrow: boolean): CSSProperties => ({
  padding: narrow ? "10px 14px" : "4px 10px",
  minHeight: narrow ? 44 : undefined,
  fontSize: narrow ? 13 : 12,
  fontWeight: 600,
  color: "#7137ea",
  background: "#ffffff",
  border: "1px solid #e2d9f7",
  borderRadius: 6,
  cursor: "pointer",
});
const body: CSSProperties = { margin: "8px 0 0", fontSize: 13, lineHeight: 1.5, color: "#372c50" };
const fine: CSSProperties = { margin: "8px 0 0", fontSize: 12, lineHeight: 1.5, color: "#665880" };
function Corners() {
  return (
    <span aria-hidden="true">
      <span style={{ ...corner, top: 6, left: 6, borderWidth: "2px 0 0 2px", borderRadius: "4px 0 0 0" }} />
      <span style={{ ...corner, top: 6, right: 6, borderWidth: "2px 2px 0 0", borderRadius: "0 4px 0 0" }} />
      <span style={{ ...corner, bottom: 6, left: 6, borderWidth: "0 0 2px 2px", borderRadius: "0 0 0 4px" }} />
      <span style={{ ...corner, bottom: 6, right: 6, borderWidth: "0 2px 2px 0", borderRadius: "0 0 4px 0" }} />
    </span>
  );
}

function PanelShell({
  id,
  label,
  open,
  onToggle,
  children,
}: {
  id: string;
  label: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const narrow = useNarrow();
  return (
    <section aria-label={label} style={panel}>
      <Corners />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <p style={{ ...eyebrow, margin: 0 }}>{label}</p>
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} style={toggle(narrow)}>
          {open ? "Hide" : "Show"}
        </button>
      </div>
      {open ? (
        <div id={id} role="region" aria-label={label}>
          {children}
        </div>
      ) : null}
    </section>
  );
}

// Brand and services proof. Every line below is a field from lib/content.ts:
// site identity, the home services links (with each service's booking status
// matched from services.items by name), and the home proof facts.
function BrandPanel() {
  const [open, setOpen] = useState(true);
  const narrow = useNarrow();
  return (
    <PanelShell id="orbit-brand" label={`About ${site.brand}`} open={open} onToggle={() => setOpen((was) => !was)}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
        <LogoMark />
        <div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#1a0f33" }}>{site.brand}</p>
          <p style={{ margin: 0, fontSize: 12, color: "#665880" }}>
            {site.tagline} · {site.location}
          </p>
        </div>
      </div>
      <ul style={{ margin: "10px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
        {home.services.links.map((link) => {
          const status = services.items.find((item) => item.name === link.label)?.status;
          return (
            <li key={link.href} style={{ borderTop: "1px solid #ebe5f7", paddingTop: 8 }}>
              <a
                href={link.href}
                style={
                  narrow
                    ? { display: "inline-block", padding: "10px 14px 10px 0", minHeight: 44, fontSize: 13, fontWeight: 700, color: "#7137ea", textDecoration: "none" }
                    : { fontSize: 13, fontWeight: 700, color: "#7137ea", textDecoration: "none" }
                }
              >
                {link.label}
              </a>
              {status ? (
                narrow ? (
                  <span style={{ display: "block", fontSize: 11, color: "#665880", marginTop: 2 }}>{status}</span>
                ) : (
                  <span style={{ fontSize: 11, color: "#665880" }}> · {status}</span>
                )
              ) : null}
              <p style={{ ...fine, marginTop: 2 }}>{link.line}</p>
            </li>
          );
        })}
      </ul>
      <p style={{ ...eyebrow, margin: "12px 0 0" }}>{home.proof.title}</p>
      <ul style={{ margin: "6px 0 0", paddingLeft: 16, display: "flex", flexDirection: "column", gap: 4 }}>
        {home.about.facts.map((fact) => (
          <li key={fact} style={{ fontSize: 12, lineHeight: 1.5, color: "#54466b" }}>
            {fact}
          </li>
        ))}
      </ul>
    </PanelShell>
  );
}

// Plan shapes for whatever the room and the card agree is under discussion.
// The plan id resolves from card data first, then from the staged chapter
// (room events); shapes, first slice, boundaries and open questions all come
// from lib/ming-plans.ts via lookupPlan.
function PlanPanel({ chapterSlug, planId, shapeChoice, onShowChapter }: Omit<OrbitPanelsProps, "chapterSlug"> & { chapterSlug: string | null }) {
  const [open, setOpen] = useState(true);
  const narrow = useNarrow();
  const stagedPlanId = chapterSlug && lookupPlan(chapterSlug) ? chapterSlug : null;
  const effectiveId = planId ?? stagedPlanId;
  const plan = effectiveId ? lookupPlan(effectiveId) : null;
  const label = "Build plan shapes";
  return (
    <PanelShell id="orbit-plan" label={label} open={open} onToggle={() => setOpen((was) => !was)}>
      {plan ? (
        <div>
          <h3 style={{ margin: "10px 0 4px", fontSize: 16, color: "#1a0f33" }}>{plan.title}</h3>
          {onShowChapter ? (
            <button type="button" onClick={() => onShowChapter(plan.id)} style={{ ...toggle(narrow), margin: "2px 0 6px" }}>
              Show this chapter
            </button>
          ) : null}
          <p style={body}>{plan.spoken}</p>
          <p style={body}>
            <strong>First slice:</strong> {plan.firstSlice}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
            {plan.shapes.map((shape) => {
              const chosen = shapeChoice === shape.id;
              return (
                <div
                  key={shape.id}
                  style={{ padding: "8px 10px", borderRadius: 8, border: chosen ? "2px solid #7137ea" : "1px solid #ded6f0", background: "#fdfcff" }}
                >
                  <strong style={{ fontSize: 12, color: "#1a0f33" }}>
                    Shape {shape.id.toUpperCase()}: {shape.label}
                  </strong>
                  {chosen ? (
                    <span style={{ marginLeft: 6, fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: "#ffffff", background: "#7137ea", padding: "1px 5px", borderRadius: 3 }}>
                      Chosen on the call
                    </span>
                  ) : null}
                  <p style={{ ...fine, marginTop: 4 }}>{shape.spoken}</p>
                </div>
              );
            })}
          </div>
          <p style={fine}>
            <strong>Open questions:</strong> {plan.openQuestions.join(" ")}
          </p>
          <p style={{ ...fine, marginTop: 6 }}>
            <strong>Boundary:</strong> {plan.boundaries}
          </p>
        </div>
      ) : chapterSlug ? (
        <p style={body}>
          On stage now: {chapterTitle(chapterSlug)}. {AGENT} will load the matching build plan here when the call turns to one.
        </p>
      ) : (
        <p style={body}>Nothing on stage yet. Pick a chapter under the video and its shapes will orbit here.</p>
      )}
    </PanelShell>
  );
}

export function OrbitPanels({ chapterSlug, planId, shapeChoice, onShowChapter }: OrbitPanelsProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <BrandPanel />
      <PlanPanel chapterSlug={chapterSlug} planId={planId} shapeChoice={shapeChoice} onShowChapter={onShowChapter} />
    </div>
  );
}
