import { BUILD_PLANS } from "@/lib/ming-plans";
import { AGENT } from "@/convex/lib/site";
import { must } from "@/lib/must";

// Chapters Ming can put on the notes page during a browser-room call.
// `how-we-build` plus every allowlisted plan. The PDF route serves the same set.
export const CAMERA_CHAPTERS: readonly { slug: string; title: string; pages: number }[] = [
  { slug: "how-we-build", title: "How we build", pages: 6 },
  ...Object.values(BUILD_PLANS).map((plan) => ({ slug: plan.id, title: plan.title, pages: 1 })),
];

const SLUGS = new Set(CAMERA_CHAPTERS.map((chapter) => chapter.slug));
const PAGES: Record<string, number> = Object.fromEntries(CAMERA_CHAPTERS.map((chapter) => [chapter.slug, chapter.pages]));
const MAX_PAGE = 30;

export type CameraDeck = { slug: string; page: number };

// A cue chapter carries how it resolved: `mapped` is true only for an
// own-property hit in the session chapter map, false for the shown-chapter
// and notes-plan fallbacks. It is a field on the cue, not a pick/cue origin
// flag: which slot a chapter sits in still carries the origin.
export type StageCue = CameraDeck & { mapped: boolean };

// The stage holds two chapter slots and the screen track's sharing state. A
// visitor pick (chip, Plan panel, notes "Show this chapter") fills `pick`; a
// document_id cue fills `cue` with the chapter of the slide Ming names. Neither
// opens the frame alone: the frame opens when her screenVideo track starts and
// closes when it stops, and while she shares it holds `cue ?? pick`.
export type StageDeck = { pick: CameraDeck | null; cue: StageCue | null; sharing: boolean };
export const EMPTY_STAGE: StageDeck = { pick: null, cue: null, sharing: false };

// The chapter the frame holds: the cued or picked chapter while the track
// plays, the visitor's pick otherwise. A cue held before the track starts
// waits for it.
export const shownChapter = (deck: StageDeck): CameraDeck | null => (deck.sharing ? (deck.cue ?? deck.pick) : deck.pick);

// A visitor pick sets `pick` to the allowlisted chapter and clears `cue`.
// An unknown slug leaves the deck unchanged (same object), so no effect
// re-fires and nothing reports.
export function pickChapter(deck: StageDeck, slug: string): StageDeck {
  const next = openChapter(slug);
  if (!next) return deck;
  if (deck.cue === null && deck.pick?.slug === next.slug && deck.pick.page === next.page) return deck;
  return { ...deck, pick: next, cue: null };
}

// Hide chapter clears both slots. Returns the same object when already empty.
export function hideStage(deck: StageDeck): StageDeck {
  if (deck.pick === null && deck.cue === null) return deck;
  return { ...deck, pick: null, cue: null };
}

// A cue sets `cue` and never touches `pick`, so a pick made before or
// during a share comes back when the share ends. `undefined` (a tool call
// without a document_id, or an unresolvable one) leaves the deck unchanged
// (same object).
export function cueStage(deck: StageDeck, cue: StageCue | undefined): StageDeck {
  if (cue === undefined) return deck;
  const current = deck.cue;
  if (current !== null && current.slug === cue.slug && current.page === cue.page && current.mapped === cue.mapped) return deck;
  return { ...deck, cue };
}

// The track stopping closes the frame: `cue` clears and `pick` comes back, so a
// pick made before or during the share returns. Returns the same object when
// the frame is already closed.
export function shareEnded(deck: StageDeck): StageDeck {
  if (!deck.sharing && deck.cue === null) return deck;
  return { ...deck, cue: null, sharing: false };
}

// The track starting opens the frame on the cued chapter, or on the pick when
// no cue is held. Returns the same object when already sharing.
export function shareStarted(deck: StageDeck): StageDeck {
  return deck.sharing ? deck : { ...deck, sharing: true };
}

export function chapterSlug(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const slug = value.trim().toLowerCase().replace(/\.pdf$/i, "");
  return SLUGS.has(slug) ? slug : null;
}

export function chapterTitle(slug: string): string {
  return CAMERA_CHAPTERS.find((chapter) => chapter.slug === slug)?.title ?? slug;
}

// One title rule for both chapter frames (regular and compact): the chapter
// title, with `, page N` only when the clamped page is past page 1. A
// 1-page deck never names a page.
export function chapterFrameTitle(slug: string, page: number): string {
  return `Chapter deck: ${chapterTitle(slug)}${page > 1 ? `, page ${page}` : ""}`;
}

export function openChapter(slug: string): CameraDeck | null {
  const safe = chapterSlug(slug);
  return safe ? { slug: safe, page: 1 } : null;
}

function pageNumber(value: unknown, slug: string | null): number {
  const raw = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : Number.NaN;
  if (!Number.isFinite(raw)) return 1;
  const page = Math.floor(raw);
  if (page < 1) return 1;
  // The clamp is the chapter's own page count; MAX_PAGE stays only for an
  // unknown slug, which never opens the frame through the slug allowlist.
  return Math.min(page, slug ? PAGES[slug] ?? MAX_PAGE : MAX_PAGE);
}

// Turns a presentation tool call into the cue chapter. Only a non-empty
// trimmed top-level string `arguments.document_id` makes a cue; the tool
// name is ignored, and slug, chapter, name, document_name, url and
// document_url arguments open nothing. A mapped id (own-property lookup in
// the session chapter map) resolves to its chapter with `mapped: true`; an
// unmapped id keeps the shown chapter, else the plan loaded on the notes,
// with `mapped: false`; with neither there is no cue. The page comes from
// `page`, then `page_number`, clamped to the resolved chapter's own PDF, so
// no cue names a page outside its chapter or a chapter outside the allowlist.
export function deckCue(
  args: Record<string, unknown> | null,
  documents: Readonly<Record<string, string>>,
  shown: CameraDeck | null,
  activePlanId: string | null,
): StageCue | undefined {
  const id = typeof args?.document_id === "string" ? args.document_id.trim() : "";
  if (!id) return undefined;
  const docs: Readonly<Record<string, string>> = documents ?? {};
  const mapped = chapterSlug(Object.prototype.hasOwnProperty.call(docs, id) ? docs[id] : null);
  if (mapped) return { slug: mapped, page: pageNumber(args?.page ?? args?.page_number, mapped), mapped: true };
  const fallback = chapterSlug(shown?.slug) ?? chapterSlug(activePlanId);
  if (!fallback) return undefined;
  return { slug: fallback, page: pageNumber(args?.page ?? args?.page_number, fallback), mapped: false };
}

// Accessible name for the shared slide. Only a mapped cue names its chapter:
// an unmapped id resolved to the shown chapter or the notes plan, which is
// the room's best guess at a chapter, not a fact about what Ming shares.
export function sharedSlideLabel(cue: StageCue | null): string {
  const base = `The slide ${AGENT} is sharing`;
  return cue?.mapped === true ? `${base}: ${chapterTitle(cue.slug)}` : base;
}

// A manual chapter open (stage chip, Ask-Ming button) takes the notes pick;
// an automatic tool cue only moves the stage and must never steal it.
// Returns the picked plan id to report, or null when nothing should move.
export function reportChapterPick(origin: "manual" | "cue", slug: string | null): string | null {
  if (origin !== "manual" || !slug) return null;
  return chapterSlug(slug);
}
// --- Slide track (in-call presentation) ---------------------------------------
// When Ming presents a slide, the deck is not a separate participant: it is a
// `screenVideo` track on the same Daily participant as her face video. These
// helpers decide which participant is Ming and whether she is sharing, without
// touching the call object, so the room can render the slide large with her
// face in picture-in-picture and fall back to her face otherwise. The track is
// the only start and stop signal for a presented slide: its start opens the
// frame and its stop closes it (`shareStarted` and `shareEnded` above).

// The screen track is lazy: `off` until she shares, then `loading` while the
// first frame arrives and `playable` after. Anything else (interrupted,
// blocked, missing) reads as face-only, never as sharing.
export type SlideScreen = "off" | "loading" | "playable";
export type SlideView = { palId: string | null; screen: SlideScreen; sharing: boolean };

const NONE_VIEW: SlideView = { palId: null, screen: "off", sharing: false };

const isObj = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

// Ming is the remote participant with a playable face video. A Tavus room can
// also hold a helper participant with no video that only sends app-messages,
// so a playable track wins over the first remote seat, which is only the
// fallback when nobody has video yet. Never throws on foreign shapes.
export function slideView(participants: unknown): SlideView {
  if (!isObj(participants)) return NONE_VIEW;
  const remotes = Object.entries(participants).filter(
    (entry): entry is [string, Record<string, unknown>] => isObj(entry[1]) && entry[1].local !== true,
  );
  if (remotes.length === 0) return NONE_VIEW;
  const stateOf = (participant: Record<string, unknown>, key: string) => {
    const tracks = isObj(participant.tracks) ? participant.tracks : null;
    const state = tracks && isObj(tracks[key]) ? tracks[key].state : null;
    return typeof state === "string" ? state : "off";
  };
  const pal = remotes.find(([, remote]) => stateOf(remote, "video") === "playable") ?? must(remotes[0], "remote participant");
  const raw = stateOf(pal[1], "screenVideo");
  const screen: SlideScreen = raw === "playable" || raw === "loading" ? raw : "off";
  return { palId: pal[0], screen, sharing: screen !== "off" };
}
