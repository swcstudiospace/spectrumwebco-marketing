import { describe, expect, it } from "vitest";
import { applyDeckCue, CAMERA_CHAPTERS, chapterFrameTitle, chapterSlug, openChapter, reportChapterPick, slideView } from "@/lib/camera-deck";
import { BUILD_PLANS } from "@/lib/ming-plans";

describe("camera chapters", () => {
  it("offers how we build and every allowlisted plan, and nothing else", () => {
    expect(CAMERA_CHAPTERS.map((chapter) => chapter.slug)).toEqual(["how-we-build", ...Object.keys(BUILD_PLANS)]);
    expect(chapterSlug("member-dashboard")).toBe("member-dashboard");
    expect(chapterSlug("Member-Dashboard.PDF")).toBe("member-dashboard");
    expect(chapterSlug("../secret")).toBeNull();
    expect(chapterSlug("not-a-plan")).toBeNull();
    expect(openChapter("video-intake")).toEqual({ slug: "video-intake", page: 1 });
    expect(openChapter("not-a-plan")).toBeNull();
  });

  it("carries the real page count for every chapter", () => {
    expect(CAMERA_CHAPTERS.find((chapter) => chapter.slug === "how-we-build")?.pages).toBe(6);
    for (const id of Object.keys(BUILD_PLANS)) {
      expect(CAMERA_CHAPTERS.find((chapter) => chapter.slug === id)?.pages).toBe(1);
    }
  });
});

describe("chapterFrameTitle", () => {
  it("names no page on a 1-page deck", () => {
    expect(chapterFrameTitle("video-intake", 1)).toBe("Chapter deck: Video intake");
  });

  it("appends the page above page 1", () => {
    expect(chapterFrameTitle("how-we-build", 6)).toBe("Chapter deck: How we build, page 6");
  });

  it("titles the clamped page, never a page the deck lacks", () => {
    const planCue = applyDeckCue("canvas_show_page", { slug: "video-intake", page: 7 }, null, null);
    expect(planCue).toEqual({ slug: "video-intake", page: 1 });
    if (planCue) expect(chapterFrameTitle(planCue.slug, planCue.page)).toBe("Chapter deck: Video intake");
    const overviewCue = applyDeckCue("canvas_show_page", { slug: "how-we-build", page: 400 }, null, null);
    expect(overviewCue).toEqual({ slug: "how-we-build", page: 6 });
    if (overviewCue) expect(chapterFrameTitle(overviewCue.slug, overviewCue.page)).toBe("Chapter deck: How we build, page 6");
  });
});

describe("applyDeckCue", () => {
  const current = { slug: "video-intake", page: 1 };

  it("opens a named chapter and the page she asked for", () => {
    expect(applyDeckCue("canvas_show_page", { document_name: "member-dashboard", page: 2 }, null, null)).toEqual({
      slug: "member-dashboard",
      page: 1,
    });
    expect(applyDeckCue("canvas_show_page", { url: "https://spectrumweb.co/ming/presentations/how-we-build.pdf#page=3", page: "4" }, current, null)).toEqual({
      slug: "how-we-build",
      page: 4,
    });
  });

  it("follows the chapter already on screen when the Tavus document id is unknown", () => {
    expect(applyDeckCue("canvas_show_page", { document_id: "df-343eb12a328d", page: 3 }, current, "member-dashboard")).toEqual({
      slug: "video-intake",
      page: 1,
    });
  });

  it("uses the plan loaded on the notes when nothing is open yet", () => {
    expect(applyDeckCue("canvas_show_page", { document_id: "df-343eb12a328d", page: 2 }, null, "rag-assistant")).toEqual({
      slug: "rag-assistant",
      page: 1,
    });
    expect(applyDeckCue("canvas_show_page", { document_id: "df-343eb12a328d", page: 2 }, null, null)).toBeUndefined();
    expect(applyDeckCue("canvas_show_page", { document_id: "df-343eb12a328d", page: 2 }, null, "not-a-plan")).toBeUndefined();
  });

  it("clears the chapter on canvas_stop and ignores every other tool", () => {
    expect(applyDeckCue("canvas_stop", null, current, "video-intake")).toBeNull();
    expect(applyDeckCue("swc_lookup_build_plan", { plan: "member-dashboard" }, current, "video-intake")).toBeUndefined();
  });

  it("clamps a missing, zero or huge page instead of inventing one", () => {
    expect(applyDeckCue("canvas_show_page", { slug: "consented-voice" }, null, null)).toEqual({ slug: "consented-voice", page: 1 });
    expect(applyDeckCue("canvas_show_page", { slug: "consented-voice", page: 0 }, null, null)?.page).toBe(1);
    expect(applyDeckCue("canvas_show_page", { slug: "consented-voice", page: -3 }, null, null)?.page).toBe(1);
    expect(applyDeckCue("canvas_show_page", { slug: "consented-voice", page: 400 }, null, null)?.page).toBe(1);
    expect(applyDeckCue("canvas_show_page", { slug: "consented-voice", page_number: "2" }, null, null)?.page).toBe(1);
    expect(applyDeckCue("canvas_show_page", { slug: "how-we-build", page: 400 }, null, null)?.page).toBe(6);
    expect(applyDeckCue("canvas_show_page", { slug: "how-we-build", page: 7 }, null, null)?.page).toBe(6);
  });

  it("never resolves a page outside the chapter's PDF on any cue path", () => {
    const asked: unknown[] = [undefined, null, "", "abc", Number.NaN, Number.POSITIVE_INFINITY, -1, 0, 0.5, 1, 1.9, 2, 5, 6, 6.5, 7, 30, 31, 400, "2", "7", "1e3"];
    for (const chapter of CAMERA_CHAPTERS) {
      const routes: [Record<string, unknown>, { slug: string; page: number } | null, string | null][] = [
        [{ slug: chapter.slug }, null, null],
        [{ document_name: chapter.slug }, null, null],
        [{ url: `https://www.spectrumweb.co/ming/presentations/${chapter.slug}.pdf#page=9` }, null, null],
        [{ document_id: "df-unknown" }, { slug: chapter.slug, page: 1 }, null],
        [{ document_id: "df-unknown" }, null, chapter.slug],
      ];
      for (const [args, current, activePlanId] of routes) {
        for (const page of asked) {
          for (const key of ["page", "page_number"]) {
            const deck = applyDeckCue("canvas_show_page", { ...args, [key]: page }, current, activePlanId);
            expect(deck?.slug, `${chapter.slug} ${key}=${String(page)}`).toBe(chapter.slug);
            expect(deck?.page, `${chapter.slug} ${key}=${String(page)}`).toBeGreaterThanOrEqual(1);
            expect(deck?.page, `${chapter.slug} ${key}=${String(page)}`).toBeLessThanOrEqual(chapter.pages);
            expect(Number.isInteger(deck?.page), `${chapter.slug} ${key}=${String(page)}`).toBe(true);
          }
        }
      }
    }
  });
});

describe("reportChapterPick", () => {
  it("reports manual opens of allowlisted chapters", () => {
    expect(reportChapterPick("manual", "video-intake")).toBe("video-intake");
    expect(reportChapterPick("manual", "Member-Dashboard.PDF")).toBe("member-dashboard");
  });

  it("never reports automatic tool cues, so a cue cannot steal the notes pick", () => {
    expect(reportChapterPick("cue", "video-intake")).toBeNull();
    expect(reportChapterPick("cue", "member-dashboard")).toBeNull();
  });

  it("reports nothing for a cleared stage or an unknown slug", () => {
    expect(reportChapterPick("manual", null)).toBeNull();
    expect(reportChapterPick("cue", null)).toBeNull();
    expect(reportChapterPick("manual", "not-a-plan")).toBeNull();
  });

  it("leaves the notes on the server plan after a cue when the visitor never browsed", () => {
    // Greptile P1: Ming cues video-intake, then draft:setPlan moves the card
    // to member-dashboard. With no manual pick, the notes follow the card.
    const picked: string | null = reportChapterPick("cue", "video-intake");
    expect(picked ?? "member-dashboard").toBe("member-dashboard");
  });
});

describe("slideView", () => {
  const seat = (over: Record<string, unknown> = {}) => ({
    local: false,
    tracks: { video: { state: "playable" }, audio: { state: "playable" }, screenVideo: { state: "off" } },
    ...over,
  });

  it("picks the remote seat with playable video over the video-less helper", () => {
    const view = slideView({ helper: seat({ tracks: { video: { state: "off" } } }), ming: seat() });
    expect(view).toEqual({ palId: "ming", screen: "off", sharing: false });
  });

  it("falls back to the first remote seat when nobody has video yet", () => {
    const view = slideView({ helper: seat({ tracks: {} }), soon: seat({ tracks: { video: { state: "loading" } } }) });
    expect(view).toEqual({ palId: "helper", screen: "off", sharing: false });
  });

  it("reads loading and playable screen tracks as sharing, everything else as face-only", () => {
    expect(slideView({ ming: seat({ tracks: { video: { state: "playable" }, screenVideo: { state: "loading" } } }) })).toEqual({
      palId: "ming",
      screen: "loading",
      sharing: true,
    });
    expect(slideView({ ming: seat({ tracks: { video: { state: "playable" }, screenVideo: { state: "playable" } } }) })).toEqual({
      palId: "ming",
      screen: "playable",
      sharing: true,
    });
    for (const state of ["off", "interrupted", "blocked", "sendable", "", 42, null]) {
      expect(slideView({ ming: seat({ tracks: { video: { state: "playable" }, screenVideo: { state } } }) })).toEqual({
        palId: "ming",
        screen: "off",
        sharing: false,
      });
    }
    expect(slideView({ ming: seat({ tracks: { video: { state: "playable" } } }) }).sharing).toBe(false);
  });

  it("never throws on junk input, and skips the visitor seat", () => {
    for (const junk of [null, undefined, "ming", 42, [], { me: seat({ local: true }) }, {}]) {
      expect(slideView(junk)).toEqual({ palId: null, screen: "off", sharing: false });
    }
  });
});
