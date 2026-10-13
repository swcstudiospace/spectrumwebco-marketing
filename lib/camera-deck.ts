import { BUILD_PLANS } from "@/lib/ming-plans";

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

// `undefined` leaves the deck alone. `null` clears it. A deck shows that chapter.
export type DeckDecision = CameraDeck | null | undefined;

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

function slugFromUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /\/ming\/presentations\/([a-z0-9-]+)(?:\.pdf)?(?:$|[?#])/i.exec(value);
  return match ? chapterSlug(match[1]) : null;
}

function slugFromArgs(args: Record<string, unknown> | null): string | null {
  if (!args) return null;
  return (
    chapterSlug(args.slug) ??
    chapterSlug(args.chapter) ??
    chapterSlug(args.name) ??
    chapterSlug(args.document_name) ??
    chapterSlug(args.document_id) ??
    slugFromUrl(args.url) ??
    slugFromUrl(args.document_url) ??
    null
  );
}

// Turns a presentation tool call into the chapter under the camera.
// Tavus document ids are not written back by the provisioning script, so an unknown
// `document_id` never guesses a chapter. It stays on the one already open, or the
// plan loaded on the notes, and only the page number moves.
export function applyDeckCue(
  name: string,
  args: Record<string, unknown> | null,
  current: CameraDeck | null,
  activePlanId: string | null,
): DeckDecision {
  const tool = name.trim().toLowerCase();
  if (tool === "canvas_stop") return null;
  if (tool !== "canvas_show_page") return undefined;
  const named = slugFromArgs(args);
  if (named) return { slug: named, page: pageNumber(args?.page ?? args?.page_number, named) };
  const fallback = chapterSlug(current?.slug) ?? chapterSlug(activePlanId);
  if (!fallback) return undefined;
  return { slug: fallback, page: pageNumber(args?.page ?? args?.page_number, fallback) };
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
// face in picture-in-picture and fall back to her face otherwise. A picked
// chapter fills the stage in the chapter frame with Ming in picture-in-picture; nothing here changes the deck contract.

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
  const pal = remotes.find(([, remote]) => stateOf(remote, "video") === "playable") ?? remotes[0];
  const raw = stateOf(pal[1], "screenVideo");
  const screen: SlideScreen = raw === "playable" || raw === "loading" ? raw : "off";
  return { palId: pal[0], screen, sharing: screen !== "off" };
}
