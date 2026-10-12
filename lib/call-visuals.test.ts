import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { brand, colors } from "../emails/theme";
import { buildCallScene } from "./call-scene";
import type { CaseStudy } from "./case-studies";
import { site } from "./content";
import { BrandFrame, GenDeck, SlideBody, deckSignature, nextBoardOpen, ResourceBoard } from "../components/draft/CallVisuals";

const el = React.createElement;

const CONSENTED: CaseStudy = {
  id: "harbour-recap",
  consented: true,
  planIds: ["video-intake"],
  title: "Harbour recap",
  outcome: "One recap inbox the whole crew reads.",
  shape: "Room intake",
  client: "Harbour Studio",
  built: "A booking page with one room and one recap inbox.",
};

describe("BrandFrame", () => {
  it("carries the brand name, tagline and logo from the token files", () => {
    const markup = renderToStaticMarkup(el(BrandFrame, null));
    expect(markup).toContain(site.brand);
    expect(markup).toContain(site.tagline);
    expect(markup).toContain(brand.logo);
    expect(markup).toContain(colors.night);
    expect(markup).toContain(colors.white);
  });

  it("leaves normal flow only while floating", () => {
    expect(renderToStaticMarkup(el(BrandFrame, null))).toContain("position:absolute");
    expect(renderToStaticMarkup(el(BrandFrame, { floating: false }))).not.toContain("position:absolute");
  });
});

describe("deckSignature", () => {
  it("moves when beats, plan, shape choice, chapter or focus change", () => {
    const base = buildCallScene({ planId: "video-intake" });
    const withBeat = buildCallScene({ planId: "video-intake", beats: { goal: "One recap lands" } });
    expect(deckSignature(withBeat)).not.toBe(deckSignature(base));
    const otherPlan = buildCallScene({ planId: "rag-assistant" });
    expect(deckSignature(otherPlan)).not.toBe(deckSignature(base));
    const chosen = buildCallScene({ planId: "video-intake", shapeChoice: "a" });
    expect(deckSignature(chosen)).not.toBe(deckSignature(base));
    const chapter = buildCallScene({ planId: "video-intake", chapterSlug: "how-we-build" });
    expect(deckSignature(chapter)).not.toBe(deckSignature(base));
    const focused = { ...base, focus: { nodes: ["video-intake-n0"] } };
    expect(deckSignature(focused)).not.toBe(deckSignature(base));
    expect(deckSignature(buildCallScene({ planId: "video-intake" }))).toBe(deckSignature(base));
  });

  it("renders stored beats and the What we heard slide with no server scene", () => {
    const base = buildCallScene({ planId: "video-intake" });
    const stored = buildCallScene({ planId: "video-intake", beats: { goal: "One recap lands in the inbox" } });
    expect(deckSignature(stored)).not.toBe(deckSignature(base));
    expect(stored.slides.some((slide) => slide.kind === "outcome" && slide.title === "What we heard")).toBe(true);
    expect(base.slides.some((slide) => slide.kind === "outcome")).toBe(false);
    expect(stored.whiteboard.map((item) => item.id)).toContain("beat-goal");
  });
});

describe("GenDeck", () => {
  it("renders the first slide with deck nav and token accents", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const markup = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: null, narrow: false, onAsk: null }));
    expect(markup).toContain("1 / ");
    expect(markup).toContain("Previous");
    expect(markup).toContain("Next");
    expect(markup).toContain(colors.violet600);
  });

  it("floats at the measured width and keeps the stacked frame in normal flow", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const floating = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: 220, narrow: false, onAsk: null }));
    expect(floating).toContain("width:220px");
    expect(floating).toContain("46%");
    expect(floating).toContain("position:absolute");
    const stacked = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: null, narrow: false, onAsk: null }));
    expect(stacked).not.toContain("position:absolute");
  });

  it("pins the floating header and controls outside the scrolling body", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const floating = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: 220, narrow: false, onAsk: null }));
    expect(floating).toContain("flex-direction:column");
    expect(floating).toContain("overflow:auto");
    expect(floating).toContain("min-height:0");
    expect(floating).toContain("background-attachment:local, scroll");
    expect(floating).toContain('tabindex="0"');
    expect(floating).toContain('role="region"');
    expect(floating).toContain("Deck body:");
    // The control row opens only after the live region's div depth returns
    // to zero: Previous/Next can never sit inside the scroller.
    const liveOpen = floating.indexOf('aria-live="polite"');
    expect(liveOpen).toBeGreaterThan(-1);
    const divStart = floating.lastIndexOf("<div", liveOpen);
    let depth = 0;
    let liveEnd = -1;
    const tags = floating.slice(divStart).match(/<\/?div\b[^>]*>/g) ?? [];
    let at = divStart;
    for (const tag of tags) {
      depth += tag.startsWith("</") ? -1 : 1;
      at = floating.indexOf(tag, at) + tag.length;
      if (depth === 0) {
        liveEnd = at;
        break;
      }
    }
    expect(liveEnd).toBeGreaterThan(-1);
    expect(floating.indexOf(">Previous<")).toBeGreaterThan(liveEnd);
    const stacked = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: null, narrow: false, onAsk: null }));
    expect(stacked).not.toContain("flex-direction:column");
    expect(stacked).not.toContain("tabindex=");
  });

  it("keeps 44px nav targets on narrow", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const narrow = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: null, narrow: true, onAsk: null }));
    expect(narrow).toContain("min-height:44px");
    const wide = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: null, narrow: false, onAsk: null }));
    expect(wide).not.toContain("min-height:44px");
  });
});

describe("focused alternative", () => {
  it("highlights the focused shape on the deck and ignores unknown ids", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const shapes = scene.slides.find((slide) => slide.kind === "shapes");
    expect(shapes).toBeTruthy();
    if (!shapes || shapes.kind !== "shapes") return;
    const other = shapes.shapes.find((shape) => !shape.chosen)?.id ?? "b";
    const plain = renderToStaticMarkup(el(SlideBody, { slide: shapes }));
    expect(plain).not.toContain("On the call");
    const marked = renderToStaticMarkup(el(SlideBody, { slide: shapes, focus: { alternative: other } }));
    expect(marked).toContain("On the call");
    const junk = renderToStaticMarkup(el(SlideBody, { slide: shapes, focus: { alternative: "c" as "a" } }));
    expect(junk).not.toContain("On the call");
  });
});
describe("case slide", () => {
  it("renders nothing case-like for the empty catalogue", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    expect(scene.slides.some((slide) => slide.kind === "case")).toBe(false);
    const markup = renderToStaticMarkup(el(GenDeck, { scene, floatingWidth: null, narrow: false, onAsk: null }));
    expect(markup).not.toContain("Harbour recap");
  });

  it("renders a consented BANNED-clean study and refuses the rest", () => {
    const scene = buildCallScene({ planId: "video-intake", studies: [CONSENTED] });
    const study = scene.slides.find((slide) => slide.kind === "case");
    expect(study).toBeTruthy();
    if (!study || study.kind !== "case") return;
    expect(study.title).toBe("Harbour recap");
    const markup = renderToStaticMarkup(el(SlideBody, { slide: study }));
    expect(markup).toContain("Harbour Studio");
    expect(markup).toContain("One recap inbox the whole crew reads.");
    const unconsented = buildCallScene({ planId: "video-intake", studies: [{ ...CONSENTED, consented: false }] });
    expect(unconsented.slides.some((slide) => slide.kind === "case")).toBe(false);
    const banned = buildCallScene({
      planId: "video-intake",
      studies: [{ ...CONSENTED, outcome: "The price is $500 a week" }],
    });
    expect(banned.slides.some((slide) => slide.kind === "case")).toBe(false);
  });
});

describe("nextBoardOpen", () => {
  const rows = [
    { id: "plan", label: "Plan", detail: "The plan" },
    { id: "slice", label: "Slice", detail: "The slice" },
  ];
  it("keeps the open row while it still exists", () => {
    expect(nextBoardOpen("slice", rows)).toBe("slice");
    expect(nextBoardOpen("slice", [...rows, { id: "beat", label: "Beat", detail: "A new beat" }])).toBe("slice");
  });
  it("falls back to the first row only when the open id disappeared", () => {
    expect(nextBoardOpen("gone", rows)).toBe("plan");
    expect(nextBoardOpen(null, rows)).toBe("plan");
    expect(nextBoardOpen("plan", [])).toBeNull();
  });
});

describe("ResourceBoard initial open", () => {
  const rows = [
    { id: "plan", label: "Plan", detail: "The plan" },
    { id: "slice", label: "Slice", detail: "The slice" },
  ];
  it("opens the requested row when it exists and the first row otherwise", () => {
    const picked = renderToStaticMarkup(el(ResourceBoard, { items: rows, narrow: false, onAsk: null, initialOpenId: "slice" }));
    expect(picked).toContain("aria-expanded=\"true\"");
    expect(picked).toContain("The slice");
    const fallback = renderToStaticMarkup(el(ResourceBoard, { items: rows, narrow: false, onAsk: null, initialOpenId: "gone" }));
    expect(fallback).toContain("The plan");
  });
});
