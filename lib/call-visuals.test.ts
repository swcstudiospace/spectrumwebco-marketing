import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { brand } from "../emails/theme";
import { AGENT } from "../convex/lib/site";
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
  it("shows the mark and the agent name label without page copy", () => {
    const markup = renderToStaticMarkup(el(BrandFrame, null));
    expect(markup).toContain(brand.logo);
    expect(markup).toContain(`${AGENT} · SI Solutions Architect`);
    expect(markup).not.toContain(site.brand);
    expect(markup).not.toContain(site.tagline);
  });

  it("renders a glass plate with no absolute positioning", () => {
    const markup = renderToStaticMarkup(el(BrandFrame, null));
    expect(markup).not.toContain("position:absolute");
    expect(markup).toContain("rgba(15,10,31,0.70)");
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
  it("renders the first slide with deck nav, counter and the Call deck name", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const markup = renderToStaticMarkup(el(GenDeck, { scene, narrow: false, onAsk: null }));
    expect(markup).toContain('aria-label="Call deck"');
    expect(markup).toContain("1 / ");
    expect(markup).toContain("Previous");
    expect(markup).toContain("Next");
  });

  it("starts open with a toggle wired to the panel body", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const markup = renderToStaticMarkup(el(GenDeck, { scene, narrow: false, onAsk: null }));
    expect(markup).toContain('aria-expanded="true"');
    expect(markup).toContain('aria-controls="call-deck-body"');
    expect(markup).toContain('id="call-deck-body"');
  });

  it("keeps 44px nav targets on narrow", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const narrow = renderToStaticMarkup(el(GenDeck, { scene, narrow: true, onAsk: null }));
    expect(narrow).toContain("min-height:44px");
    const wide = renderToStaticMarkup(el(GenDeck, { scene, narrow: false, onAsk: null }));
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
    const markup = renderToStaticMarkup(el(GenDeck, { scene, narrow: false, onAsk: null }));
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

  it("starts open with a toggle wired to the panel body", () => {
    const markup = renderToStaticMarkup(el(ResourceBoard, { items: rows, narrow: false, onAsk: null }));
    expect(markup).toContain('aria-label="On the board"');
    expect(markup).toContain('aria-controls="call-board-body"');
    expect(markup).toContain('id="call-board-body"');
  });
});
