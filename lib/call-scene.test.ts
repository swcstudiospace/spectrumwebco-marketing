import { describe, expect, it } from "vitest";
import { acceptGenuiScene, applyEmphasis, buildCallScene, callSceneCardSignature, sceneIsSafe, stackNodes } from "./call-scene";
import type { CaseStudy } from "./case-studies";

function kinds(input: Parameters<typeof buildCallScene>[0] = {}) {
  return buildCallScene(input).slides.map((slide) => slide.kind);
}

const study: CaseStudy = {
  id: "fixture",
  consented: true,
  planIds: ["video-intake"],
  title: "A booking that lands one recap",
  outcome: "The recap reached the person who reads it.",
  shape: "One form, one room, one agent.",
};

describe("buildCallScene", () => {
  it("starts on the brand and the next question", () => {
    const scene = buildCallScene();
    expect(kinds()).toEqual(["brand", "questions"]);
    expect(scene.source).toBe("catalogue");
    expect(scene.planId).toBeNull();
    expect(scene.slides.find((slide) => slide.kind === "questions")).toMatchObject({ live: "What's the one job this has to do?" });
    expect(scene.whiteboard.map((item) => item.id)).toEqual(["brand", "prompt"]);
    expect(sceneIsSafe(scene)).toBe(true);
  });

  it("adds the plan, both shapes, and the board once a plan is on stage", () => {
    const scene = buildCallScene({ planId: "video-intake", shapeChoice: "b" });
    expect(kinds({ planId: "video-intake", shapeChoice: "b" })).toEqual(["brand", "questions", "architecture", "shapes", "resources"]);
    const architecture = scene.slides.find((slide) => slide.kind === "architecture");
    expect(architecture).toMatchObject({ title: "Video intake" });
    if (architecture?.kind === "architecture") expect(architecture.nodes).toEqual(["Next.js", "Vercel", "Convex", "Tavus", "Resend"]);
    const shapes = scene.slides.find((slide) => slide.kind === "shapes");
    if (shapes?.kind === "shapes") {
      expect(shapes.shapes.map((shape) => shape.chosen)).toEqual([false, true]);
    }
    expect(scene.whiteboard.map((item) => item.id)).toContain("shape-a");
    const withBeats = buildCallScene({
      planId: "video-intake",
      beats: { goal: "One recap lands", firstSlice: "One form and one room" },
    });
    expect(withBeats.whiteboard.map((item) => item.detail)).toEqual(expect.arrayContaining(["One recap lands", "One form and one room"]));
    expect(scene.whiteboard.map((item) => item.id)).toContain("boundary");
    expect(sceneIsSafe(scene)).toBe(true);
  });

  it("names the gateway once, not also as Vercel", () => {
    expect(stackNodes("Next.js, through the Vercel AI Gateway.")).toEqual(["Vercel AI Gateway", "Next.js"]);
  });

  it("moves the live question as beats land and drops a banned beat", () => {
    const scene = buildCallScene({ beats: { goal: "One recap lands with me" } });
    expect(scene.slides.find((slide) => slide.kind === "outcome")).toMatchObject({ lines: ["One recap lands with me"] });
    expect(scene.slides.find((slide) => slide.kind === "questions")).toMatchObject({ live: "Which tools or vendors have to stay?" });
    const blocked = buildCallScene({ beats: { goal: "It will cost $500 a week" } });
    expect(blocked.slides.some((slide) => slide.kind === "outcome")).toBe(false);
    expect(sceneIsSafe(blocked)).toBe(true);
    expect(JSON.stringify(blocked)).not.toContain("$");
  });

  it("shows a chapter with no plan, and a case study only when one is passed in", () => {
    const chapter = buildCallScene({ chapterSlug: "how-we-build" });
    expect(chapter.slides.map((slide) => slide.kind)).toContain("resources");
    expect(chapter.whiteboard.find((item) => item.id === "chapter")?.detail).toBe("How we build");
    expect(chapter.slides.some((slide) => slide.kind === "case")).toBe(false);
    const shown = buildCallScene({ planId: "video-intake", studies: [study] });
    expect(shown.slides.find((slide) => slide.kind === "case")).toMatchObject({ title: study.title, lines: [study.outcome, study.shape] });
    const named = buildCallScene({ planId: "video-intake", studies: [{ ...study, client: "Approved display name", built: "A booking form that lands one recap." }] });
    expect(named.slides.find((slide) => slide.kind === "case")).toMatchObject({
      lines: ["Approved display name", "A booking form that lands one recap.", study.outcome, study.shape],
    });
    expect(buildCallScene({ planId: "video-intake", studies: [{ ...study, consented: false }] }).slides.some((slide) => slide.kind === "case")).toBe(false);
  });

  it("never puts a banned word on a catalogue scene", () => {
    for (const id of ["video-intake", "convex-and-supabase", "rag-assistant", "consented-voice", "member-dashboard"]) {
      expect(sceneIsSafe(buildCallScene({ planId: id, shapeChoice: "a", beats: { goal: "One job", constraints: "Keep the tool" } }))).toBe(true);
    }
  });
});

describe("applyEmphasis", () => {
  it("reorders existing slides and drops unknown kinds", () => {
    const scene = buildCallScene({ planId: "video-intake" });
    const next = applyEmphasis(scene, { order: ["questions", "architecture", "case"] });
    expect(next.source).toBe("model");
    expect(next.slides[0]?.kind).toBe("questions");
    expect(next.slides.some((slide) => slide.kind === "case")).toBe(false);
    expect(sceneIsSafe(next)).toBe(true);
  });

  it("leaves the live question on the checklist selection", () => {
    const scene = buildCallScene({ planId: "video-intake", beats: { goal: "One recap lands with me" } });
    const live = scene.slides.find((slide) => slide.kind === "questions");
    const next = applyEmphasis(scene, { order: ["questions", "brand", "architecture"] });
    expect(next.slides.find((slide) => slide.kind === "questions")).toEqual(live);
  });

  it("leaves the catalogue scene when the model changes nothing", () => {
    const scene = buildCallScene();
    expect(applyEmphasis(scene, { order: ["brand", "questions"] })).toBe(scene);
    expect(applyEmphasis(scene, { order: ["case"] })).toBe(scene);
    expect(applyEmphasis(scene, {})).toBe(scene);
  });
});

describe("callSceneCardSignature", () => {
  const BEATS = {
    goal: "One recap lands with me",
    constraints: "Only the studio crew may use it",
    candidateArchitecture: "A small service beside the site",
    firstSlice: "A single recap email",
    openQuestion: "Who reads the recap?",
    observedOnScreen: "A landing page with a signup form",
    preferredContact: "Email suits us",
    preferredTimes: "Evenings suit us",
  };

  it("is stable for a missing card", () => {
    expect(callSceneCardSignature()).toBe(callSceneCardSignature(undefined));
    expect(callSceneCardSignature({})).toBe(callSceneCardSignature(undefined));
    expect(callSceneCardSignature({ goal: "   " })).toBe(callSceneCardSignature(undefined));
    expect(typeof callSceneCardSignature(undefined)).toBe("string");
  });

  it("changes when any scene-read beat changes", () => {
    const base = callSceneCardSignature(BEATS);
    for (const key of Object.keys(BEATS) as (keyof typeof BEATS)[]) {
      expect(callSceneCardSignature({ ...BEATS, [key]: "Something else entirely" }), key).not.toBe(base);
    }
    expect(callSceneCardSignature({})).not.toBe(base);
  });

  it("ignores fields the scene never reads", () => {
    expect(callSceneCardSignature({ ...BEATS, extra: "not a beat" } as typeof BEATS)).toBe(callSceneCardSignature(BEATS));
  });

  it("changes when the stored confirmation changes", () => {
    expect(callSceneCardSignature({ ...BEATS, confirmed: "The draft stays editable" })).not.toBe(callSceneCardSignature(BEATS));
    expect(callSceneCardSignature({ confirmed: "   " })).toBe(callSceneCardSignature(undefined));
  });

  it("is independent of key order", () => {
    expect(callSceneCardSignature({ goal: "a", constraints: "b", firstSlice: "c" })).toBe(
      callSceneCardSignature({ firstSlice: "c", goal: "a", constraints: "b" }),
    );
  });
});

describe("acceptGenuiScene", () => {
  it("accepts a null response plan and an equal plan, and rejects anything else", () => {
    expect(acceptGenuiScene("video-intake", null)).toBe(true);
    expect(acceptGenuiScene(null, null)).toBe(true);
    expect(acceptGenuiScene("video-intake", "video-intake")).toBe(true);
    expect(acceptGenuiScene("video-intake", "rag-assistant")).toBe(false);
    expect(acceptGenuiScene(null, "video-intake")).toBe(false);
  });
});
