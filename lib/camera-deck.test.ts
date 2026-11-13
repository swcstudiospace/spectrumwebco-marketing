import { describe, expect, it } from "vitest";
import {
  CAMERA_CHAPTERS,
  chapterFrameTitle,
  chapterSlug,
  cueStage,
  deckCue,
  EMPTY_STAGE,
  hideStage,
  openChapter,
  pickChapter,
  reportChapterPick,
  shareEnded,
  shareStarted,
  sharedSlideLabel,
  shownChapter,
  slideView,
  type CameraDeck,
  type StageCue,
  type StageDeck,
} from "@/lib/camera-deck";
import { formatChapterDocuments, parseChapterDocuments } from "@/convex/lib/room";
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
    const planCue = deckCue({ document_id: "qa-doc-video-intake", page: 7 }, { "qa-doc-video-intake": "video-intake" }, null, null);
    expect(planCue).toEqual({ slug: "video-intake", page: 1, mapped: true });
    if (planCue) expect(chapterFrameTitle(planCue.slug, planCue.page)).toBe("Chapter deck: Video intake");
    const overviewCue = deckCue({ document_id: "qa-doc-how-we-build", page: 400 }, { "qa-doc-how-we-build": "how-we-build" }, null, null);
    expect(overviewCue).toEqual({ slug: "how-we-build", page: 6, mapped: true });
    if (overviewCue) expect(chapterFrameTitle(overviewCue.slug, overviewCue.page)).toBe("Chapter deck: How we build, page 6");
  });
});

describe("deckCue", () => {
  const shown = { slug: "video-intake", page: 1 };

  it("resolves a mapped id to its chapter with mapped true, ignoring the tool name", () => {
    expect(deckCue({ document_id: "d123", page: 3 }, { d123: "how-we-build" }, null, null)).toEqual({
      slug: "how-we-build",
      page: 3,
      mapped: true,
    });
    expect(deckCue({ document_id: "  d123  " }, { d123: "member-dashboard" }, shown, "rag-assistant")).toEqual({
      slug: "member-dashboard",
      page: 1,
      mapped: true,
    });
  });

  it("keeps the shown chapter with mapped false when the id is unmapped", () => {
    expect(deckCue({ document_id: "df-unknown", page: 3 }, {}, shown, "member-dashboard")).toEqual({
      slug: "video-intake",
      page: 1,
      mapped: false,
    });
  });

  it("uses the plan loaded on the notes with mapped false when nothing is open yet", () => {
    expect(deckCue({ document_id: "df-unknown", page: 2 }, {}, null, "rag-assistant")).toEqual({
      slug: "rag-assistant",
      page: 1,
      mapped: false,
    });
    expect(deckCue({ document_id: "df-unknown", page: 2 }, {}, null, null)).toBeUndefined();
    expect(deckCue({ document_id: "df-unknown", page: 2 }, {}, null, "not-a-plan")).toBeUndefined();
  });

  it("treats a mapped id pointing outside the allowlist as unmapped", () => {
    expect(deckCue({ document_id: "d1" }, { d1: "not-a-plan" }, shown, null)).toEqual({
      slug: "video-intake",
      page: 1,
      mapped: false,
    });
    expect(deckCue({ document_id: "d1" }, { d1: "not-a-plan" }, null, null)).toBeUndefined();
  });

  it("resolves nothing without a non-empty string document_id", () => {
    for (const args of [null, {}, { document_id: "" }, { document_id: "   " }, { document_id: 42 }, { document_id: ["d123"] }]) {
      expect(deckCue(args as Record<string, unknown> | null, { d123: "how-we-build" }, shown, "member-dashboard")).toBeUndefined();
    }
    // Slug, chapter, name and URL arguments open nothing on their own.
    expect(deckCue({ slug: "member-dashboard", page: 2 }, {}, null, null)).toBeUndefined();
    expect(deckCue({ document_name: "member-dashboard", page: 2 }, {}, null, null)).toBeUndefined();
    expect(deckCue({ url: "https://spectrumweb.co/ming/presentations/how-we-build.pdf#page=3", page: 4 }, {}, null, null)).toBeUndefined();
  });

  it("opens only the chapter a known document_id maps to, never another chapter's PDF", () => {
    const documents = { d1: "how-we-build", d2: "video-intake" };
    expect(deckCue({ document_id: "d2", page: 1 }, documents, { slug: "how-we-build", page: 4 }, null)).toEqual({
      slug: "video-intake",
      page: 1,
      mapped: true,
    });
    expect(deckCue({ document_id: "d1", page: 6 }, documents, { slug: "video-intake", page: 1 }, null)).toEqual({
      slug: "how-we-build",
      page: 6,
      mapped: true,
    });
  });

  it("keeps the chapter already open for an unknown document_id, clamped to that chapter's PDF", () => {
    const documents = { d1: "how-we-build" };
    expect(deckCue({ document_id: "d9", page: 4 }, documents, { slug: "how-we-build", page: 2 }, "member-dashboard")).toEqual({
      slug: "how-we-build",
      page: 4,
      mapped: false,
    });
    expect(deckCue({ document_id: "d9", page: 400 }, documents, { slug: "video-intake", page: 1 }, null)).toEqual({
      slug: "video-intake",
      page: 1,
      mapped: false,
    });
  });

  it("reads the page from page then page_number and clamps it to the resolved chapter", () => {
    expect(deckCue({ document_id: "d1", page_number: "2" }, { d1: "how-we-build" }, null, null)).toEqual({
      slug: "how-we-build",
      page: 2,
      mapped: true,
    });
    // A 1-page chapter never names a page past 1.
    expect(deckCue({ document_id: "d1", page: 400 }, { d1: "consented-voice" }, null, null)?.page).toBe(1);
    expect(deckCue({ document_id: "d1", page_number: "2" }, { d1: "consented-voice" }, null, null)?.page).toBe(1);
    expect(deckCue({ document_id: "d1", page: 400 }, { d1: "how-we-build" }, null, null)?.page).toBe(6);
  });

  it("never resolves a page outside the chapter's PDF on any cue path", () => {
    const asked: unknown[] = [undefined, null, "", "abc", Number.NaN, Number.POSITIVE_INFINITY, -1, 0, 0.5, 1, 1.9, 2, 5, 6, 6.5, 7, 30, 31, 400, "2", "7", "1e3"];
    for (const chapter of CAMERA_CHAPTERS) {
      const id = `qa-doc-${chapter.slug}`;
      const routes: [Record<string, unknown>, Record<string, string>, { slug: string; page: number } | null, string | null][] = [
        [{ document_id: id }, { [id]: chapter.slug }, null, null],
        [{ document_id: "df-unknown" }, {}, { slug: chapter.slug, page: 1 }, null],
        [{ document_id: "df-unknown" }, {}, null, chapter.slug],
      ];
      for (const [args, documents, current, activePlanId] of routes) {
        for (const page of asked) {
          for (const key of ["page", "page_number"]) {
            const cue = deckCue({ ...args, [key]: page }, documents, current, activePlanId);
            expect(cue?.slug, `${chapter.slug} ${key}=${String(page)}`).toBe(chapter.slug);
            expect(cue?.page, `${chapter.slug} ${key}=${String(page)}`).toBeGreaterThanOrEqual(1);
            expect(cue?.page, `${chapter.slug} ${key}=${String(page)}`).toBeLessThanOrEqual(chapter.pages);
            expect(Number.isInteger(cue?.page), `${chapter.slug} ${key}=${String(page)}`).toBe(true);
          }
        }
      }
    }
  });
});

describe("StageDeck transitions", () => {
  const pick: CameraDeck = { slug: "video-intake", page: 1 };
  const cued: StageCue = { slug: "how-we-build", page: 2, mapped: true };

  it("starts empty and holds a cue back until the track starts", () => {
    expect(shownChapter(EMPTY_STAGE)).toBeNull();
    expect(EMPTY_STAGE.sharing).toBe(false);
    expect(shownChapter({ pick, cue: cued, sharing: false })).toEqual(pick);
  });

  it("opens the frame on the cued chapter when the track starts, keeping the pick underneath", () => {
    const started = shareStarted({ pick, cue: cued, sharing: false });
    expect(started).toEqual({ pick, cue: cued, sharing: true });
    expect(shownChapter(started)).toEqual(cued);
    expect(shareStarted(started)).toBe(started);
    expect(shownChapter(shareStarted({ pick, cue: null, sharing: false }))).toEqual(pick);
    expect(shownChapter(shareStarted(EMPTY_STAGE))).toBeNull();
  });

  it("closes the frame when the track stops: the cue clears and the pick comes back", () => {
    const stopped = shareEnded({ pick, cue: cued, sharing: true });
    expect(stopped).toEqual({ pick, cue: null, sharing: false });
    expect(shownChapter(stopped)).toEqual(pick);
    expect(shareEnded(stopped)).toBe(stopped);
    expect(shareEnded(EMPTY_STAGE)).toBe(EMPTY_STAGE);
  });

  it("follows the track through a cue, a share and its end, with the pick returning afterwards", () => {
    let deck = pickChapter(EMPTY_STAGE, "video-intake");
    deck = cueStage(deck, deckCue({ document_id: "d1" }, { d1: "how-we-build" }, shownChapter(deck), null));
    expect(shownChapter(deck)).toEqual({ slug: "video-intake", page: 1 });
    deck = shareStarted(deck);
    expect(shownChapter(deck)?.slug).toBe("how-we-build");
    deck = shareEnded(deck);
    expect(deck).toEqual({ pick: { slug: "video-intake", page: 1 }, cue: null, sharing: false });
    expect(shownChapter(deck)).toEqual({ slug: "video-intake", page: 1 });
  });

  it("keeps the open chapter when a share cue names an unknown document_id", () => {
    const sharing = shareStarted(cueStage(EMPTY_STAGE, deckCue({ document_id: "d1" }, { d1: "how-we-build" }, null, null)));
    const after = cueStage(sharing, deckCue({ document_id: "d9" }, { d1: "how-we-build" }, shownChapter(sharing), null));
    expect(after.cue).toEqual({ slug: "how-we-build", page: 1, mapped: false });
    expect(shownChapter(after)?.slug).toBe("how-we-build");
  });

  it("sets pick and clears cue on a visitor pick, and changes nothing for an unknown slug", () => {
    const deck: StageDeck = { pick, cue: cued, sharing: true };
    const next = pickChapter(deck, "member-dashboard");
    expect(next).toEqual({ pick: { slug: "member-dashboard", page: 1 }, cue: null, sharing: true });
    expect(shownChapter(next)).toEqual({ slug: "member-dashboard", page: 1 });
    expect(pickChapter(deck, "not-a-plan")).toBe(deck);
    expect(pickChapter(EMPTY_STAGE, "not-a-plan")).toBe(EMPTY_STAGE);
  });

  it("clears both slots on hide, keeping the track state, and returns the same object when already empty", () => {
    expect(hideStage({ pick, cue: { slug: "how-we-build", page: 1, mapped: false }, sharing: true })).toEqual({
      pick: null,
      cue: null,
      sharing: true,
    });
    expect(hideStage(EMPTY_STAGE)).toBe(EMPTY_STAGE);
  });

  it("sets cue without touching pick, and keeps identity when the cue resolves nothing", () => {
    const deck: StageDeck = { pick, cue: null, sharing: false };
    const next = cueStage(deck, cued);
    expect(next).toEqual({ pick, cue: cued, sharing: false });
    expect(next.pick).toBe(deck.pick);
    expect(cueStage(deck, undefined)).toBe(deck);
  });
});

describe("sharedSlideLabel", () => {
  it("names only the shared slide without a mapped cue", () => {
    expect(sharedSlideLabel(null)).toBe("The slide Ming is sharing");
    for (const chapter of CAMERA_CHAPTERS) {
      expect(sharedSlideLabel({ slug: chapter.slug, page: 1, mapped: false })).toBe("The slide Ming is sharing");
    }
  });

  it("appends the chapter title only for a mapped cue", () => {
    expect(sharedSlideLabel({ slug: "how-we-build", page: 1, mapped: true })).toBe("The slide Ming is sharing: How we build");
    expect(sharedSlideLabel({ slug: "video-intake", page: 1, mapped: true })).toBe("The slide Ming is sharing: Video intake");
    expect(sharedSlideLabel({ slug: "convex-and-supabase", page: 1, mapped: true })).toBe(
      "The slide Ming is sharing: Convex and Supabase",
    );
    expect(sharedSlideLabel({ slug: "rag-assistant", page: 1, mapped: true })).toBe("The slide Ming is sharing: RAG assistant");
    expect(sharedSlideLabel({ slug: "consented-voice", page: 1, mapped: true })).toBe("The slide Ming is sharing: Consented voice");
    expect(sharedSlideLabel({ slug: "member-dashboard", page: 1, mapped: true })).toBe("The slide Ming is sharing: Member dashboard");
  });
});

describe("parseChapterDocuments", () => {
  it("round-trips through the only writer of the format", () => {
    const pairs = [
      { slug: "how-we-build", id: "d123" },
      { slug: "video-intake", id: "d456" },
    ];
    expect(parseChapterDocuments(formatChapterDocuments(pairs))).toEqual({ d123: "how-we-build", d456: "video-intake" });
    expect(formatChapterDocuments([])).toBe("");
    expect(parseChapterDocuments("")).toEqual({});
    expect(parseChapterDocuments(undefined)).toEqual({});
    expect(parseChapterDocuments("   ")).toEqual({});
  });

  it("skips unknown slugs, bad ids, blanks and malformed pairs, keeping the first duplicate", () => {
    expect(parseChapterDocuments("how-we-build=d1, not-a-plan=d2, video-intake=bad id!, , =d3, d4, video-intake=d5")).toEqual({
      d1: "how-we-build",
      d5: "video-intake",
    });
    // A repeated id or slug keeps its first occurrence.
    expect(parseChapterDocuments("how-we-build=d1,video-intake=d1")).toEqual({ d1: "how-we-build" });
    expect(parseChapterDocuments("how-we-build=d1,how-we-build=d2")).toEqual({ d1: "how-we-build" });
    // Whitespace around pairs is trimmed; the split is at the first equals sign.
    expect(parseChapterDocuments("  how-we-build = d1 , video-intake=d2=extra ")).toEqual({ d1: "how-we-build" });
  });

  it("treats __proto__ and constructor ids as data on a null-prototype result and never throws", () => {
    const parsed = parseChapterDocuments("how-we-build=__proto__,video-intake=constructor");
    expect(Object.getPrototypeOf(parsed)).toBeNull();
    expect(Object.prototype.hasOwnProperty.call(parsed, "__proto__")).toBe(true);
    expect(parsed["__proto__"]).toBe("how-we-build");
    expect(parsed["constructor"]).toBe("video-intake");
    for (const junk of [null, 42, {}, []] as unknown[]) {
      expect(parseChapterDocuments(junk as string | undefined)).toEqual({});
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
