"use client";

import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { LogoMark } from "@/components/Logo";
import { AGENT } from "@/convex/lib/site";
import { chapterTitle } from "@/lib/camera-deck";
import { home, services, site } from "@/lib/content";
import { lookupPlan } from "@/lib/ming-plans";
import {
  GLASS_ACCENT,
  GLASS_BORDER,
  GLASS_TEXT,
  GLASS_TEXT_SECONDARY,
  glassChosen,
  glassControl,
  glassLink,
  glassNested,
  glassSurface,
} from "./glass";

// Orbit panels on the stage. Pure functions of the same two feeds as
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

// Shared glass panel shell: label header plus a Show/Hide toggle. A collapsed
// body unmounts its children, but the controlled region element itself always
// stays mounted with its id (empty + hidden) so aria-controls resolves in
// both states; keepMounted instead keeps the children in the tree visually
// hidden so a live region inside (the agenda count line) keeps announcing. In
// a sheet the panel renders expanded with its heading but without the toggle
// (bare).
const panel: CSSProperties = { ...glassSurface, padding: 12 };

const heading: CSSProperties = {
  margin: 0,
  fontFamily: "inherit",
  fontSize: 11,
  fontWeight: 600,
  lineHeight: "16px",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: GLASS_TEXT_SECONDARY,
};

const body: CSSProperties = {
  margin: "8px 0 0",
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 400,
  lineHeight: "20px",
  overflowWrap: "anywhere",
  color: GLASS_TEXT,
};

const meta: CSSProperties = { ...body, color: GLASS_TEXT_SECONDARY };

const strong: CSSProperties = { fontWeight: 600 };

// Badge for the chosen-shape marker: accent fill with white label text.
const badge: CSSProperties = {
  marginLeft: 8,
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

export function PanelShell({
  id,
  label,
  open,
  onToggle,
  keepMounted = false,
  bare = false,
  layout,
  ariaLabel,
  fill = false,
  children,
}: {
  id: string;
  label: string;
  open: boolean;
  onToggle: () => void;
  keepMounted?: boolean;
  // Sheet rule: panels in a sheet render expanded with their heading but
  // without the Show/Hide toggle.
  bare?: boolean;
  // Viewport-derived layout marker (agenda, whiteboard) preserved for parity.
  layout?: "stacked" | "side";
  // Accessible name override when the contract fixes a name that differs
  // from the visible heading (the deck reads "Deck" but is named "Call deck").
  ariaLabel?: string;
  // Fill the parent flex column (transcript sheet): section and open region
  // become column flex boxes so the log is the only scroller.
  fill?: boolean;
  children: ReactNode;
}) {
  const narrow = useNarrow();
  const name = ariaLabel ?? label;
  // Fill mode only when the body is open; collapsed/hidden branches are
  // untouched so a collapsed panel never stretches its container.
  const stretch: CSSProperties = { flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column" };
  const sectionStyle = fill && (bare || open) ? { ...panel, ...stretch } : panel;
  const regionStyle = fill && (bare || open) ? stretch : undefined;
  return (
    <section aria-label={name} data-glass-surface data-layout={layout} style={sectionStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <p style={heading}>{label}</p>
        {bare ? null : (
          <button
            type="button"
            data-glass-control
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={id}
            style={glassControl(narrow)}
          >
            {open ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {bare || open ? (
        <div id={id} role="region" aria-label={name} style={regionStyle}>
          {children}
        </div>
      ) : keepMounted ? (
        <div id={id} role="region" aria-label={name} className="visually-hidden">
          {children}
        </div>
      ) : (
        // Dangling-reference guard (same rule as review W2): aria-controls
        // must resolve in both states, so the region stays mounted with its
        // id while collapsed. Empty + hidden keeps collapsed panels light;
        // keepMounted above covers the live-region case instead.
        <div id={id} role="region" aria-label={name} hidden />
      )}
    </section>
  );
}

// Brand and services proof. Every line below is a field from lib/content.ts:
// site identity, the home services links (with each service's booking status
// matched from services.items by name), and the home proof facts.
export function BrandPanel({ bare = false }: { bare?: boolean }) {
  const [open, setOpen] = useState(false);
  const narrow = useNarrow();
  return (
    <PanelShell id="orbit-brand" label={`About ${site.brand}`} open={open} onToggle={() => setOpen((was) => !was)} bare={bare}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <LogoMark />
        <div>
          <p
            style={{
              margin: 0,
              fontFamily: "inherit",
              fontSize: 16,
              fontWeight: 600,
              lineHeight: "22px",
              overflowWrap: "anywhere",
              color: GLASS_TEXT,
            }}
          >
            {site.brand}
          </p>
          <p style={{ ...meta, margin: 0 }}>
            {site.tagline} · {site.location}
          </p>
        </div>
      </div>
      <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
        {home.services.links.map((link) => {
          const status = services.items.find((item) => item.name === link.label)?.status;
          return (
            <li key={link.href} style={{ borderTop: GLASS_BORDER, paddingTop: 8 }}>
              <a
                href={link.href}
                style={
                  narrow
                    ? {
                        ...glassLink,
                        display: "inline-block",
                        padding: "10px 14px 10px 0",
                        minHeight: 44,
                        fontSize: 13,
                        fontWeight: 600,
                        lineHeight: "20px",
                        fontFamily: "inherit",
                      }
                    : {
                        ...glassLink,
                        fontSize: 13,
                        fontWeight: 600,
                        lineHeight: "20px",
                        fontFamily: "inherit",
                      }
                }
              >
                {link.label}
              </a>
              {status ? (
                narrow ? (
                  <span style={{ display: "block", fontSize: 13, lineHeight: "20px", color: GLASS_TEXT_SECONDARY, marginTop: 4 }}>
                    {status}
                  </span>
                ) : (
                  <span style={{ fontSize: 13, lineHeight: "20px", color: GLASS_TEXT_SECONDARY }}> · {status}</span>
                )
              ) : null}
              <p style={{ ...meta, marginTop: 4 }}>{link.line}</p>
            </li>
          );
        })}
      </ul>
      <p style={{ ...heading, margin: "12px 0 0" }}>{home.proof.title}</p>
      <ul style={{ margin: "8px 0 0", paddingLeft: 16, display: "flex", flexDirection: "column", gap: 4 }}>
        {home.about.facts.map((fact) => (
          <li key={fact} style={{ fontSize: 13, lineHeight: "20px", overflowWrap: "anywhere", color: GLASS_TEXT_SECONDARY }}>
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
export function PlanPanel({ chapterSlug, planId, shapeChoice, onShowChapter, bare = false }: Omit<OrbitPanelsProps, "chapterSlug"> & { chapterSlug: string | null; bare?: boolean }) {
  const [open, setOpen] = useState(true);
  const narrow = useNarrow();
  const stagedPlanId = chapterSlug && lookupPlan(chapterSlug) ? chapterSlug : null;
  const effectiveId = planId ?? stagedPlanId;
  const plan = effectiveId ? lookupPlan(effectiveId) : null;
  const label = "Build plan shapes";
  return (
    <PanelShell id="orbit-plan" label={label} open={open} onToggle={() => setOpen((was) => !was)} bare={bare}>
      {plan ? (
        <div>
          <h3
            style={{
              margin: "8px 0 4px",
              fontFamily: "inherit",
              fontSize: 16,
              fontWeight: 600,
              lineHeight: "22px",
              overflowWrap: "anywhere",
              color: GLASS_TEXT,
            }}
          >
            {plan.title}
          </h3>
          {onShowChapter ? (
            <button
              type="button"
              data-glass-control
              onClick={() => onShowChapter(plan.id)}
              style={{ ...glassControl(narrow), margin: "4px 0 8px" }}
            >
              Show this chapter
            </button>
          ) : null}
          <p style={body}>{plan.spoken}</p>
          <p style={body}>
            <strong style={strong}>First slice:</strong> {plan.firstSlice}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
            {plan.shapes.map((shape) => {
              const chosen = shapeChoice === shape.id;
              return (
                <div key={shape.id} style={chosen ? glassChosen : glassNested}>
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
                  {chosen ? <span style={badge}>Chosen on the call</span> : null}
                  <p style={{ ...body, marginTop: 4 }}>{shape.spoken}</p>
                </div>
              );
            })}
          </div>
          <p style={meta}>
            <strong style={strong}>Open questions:</strong> {plan.openQuestions.join(" ")}
          </p>
          <p style={{ ...meta, marginTop: 8 }}>
            <strong style={strong}>Boundary:</strong> {plan.boundaries}
          </p>
        </div>
      ) : chapterSlug ? (
        <p style={body}>
          On stage now: {chapterTitle(chapterSlug)}. {AGENT} will load the matching build plan here when the call turns to one.
        </p>
      ) : (
        <p style={body}>Nothing on stage yet. Pick a chapter in Chapters and its shapes show here.</p>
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
