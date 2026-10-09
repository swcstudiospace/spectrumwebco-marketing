import { BUILD_PLANS } from "@/lib/ming-plans";

// Chapters Ming can put on the notes page during a browser-room call.
// `how-we-build` plus every allowlisted plan. The PDF route serves the same set.
export const CAMERA_CHAPTERS: readonly { slug: string; title: string }[] = [
  { slug: "how-we-build", title: "How we build" },
  ...Object.values(BUILD_PLANS).map((plan) => ({ slug: plan.id, title: plan.title })),
];

const SLUGS = new Set(CAMERA_CHAPTERS.map((chapter) => chapter.slug));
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

export function openChapter(slug: string): CameraDeck | null {
  const safe = chapterSlug(slug);
  return safe ? { slug: safe, page: 1 } : null;
}

function pageNumber(value: unknown): number {
  const raw = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : Number.NaN;
  if (!Number.isFinite(raw)) return 1;
  const page = Math.floor(raw);
  if (page < 1) return 1;
  return Math.min(page, MAX_PAGE);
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
  const page = pageNumber(args?.page ?? args?.page_number);
  const named = slugFromArgs(args);
  if (named) return { slug: named, page };
  const fallback = chapterSlug(current?.slug) ?? chapterSlug(activePlanId);
  if (!fallback) return undefined;
  return { slug: fallback, page };
}

// A manual chapter open (stage chip, Ask-Ming button) takes the notes pick;
// an automatic tool cue only moves the stage and must never steal it.
// Returns the picked plan id to report, or null when nothing should move.
export function reportChapterPick(origin: "manual" | "cue", slug: string | null): string | null {
  if (origin !== "manual" || !slug) return null;
  return chapterSlug(slug);
}
