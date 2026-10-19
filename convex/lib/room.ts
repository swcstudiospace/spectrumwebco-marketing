import { PLAN_IDS } from "./draft";

// Rules for the browser room: the visitor meets Ming in a Tavus video room on the draft-notes page. The room is the
// only venue. Pure so the Convex claim and the page button apply the same rules (`./draft` only carries plan ids here).

// The room opens this long before the booked start; joining days early would only burn call minutes.
export const ROOM_LEAD_MS = 10 * 60_000;
// A claim older than this is treated as abandoned (the action died between claim and save).
export const ROOM_LEASE_MS = 90_000;
// A new room needs at least this long left in the booked slot.
export const ROOM_MIN_LEFT_MS = 2 * 60_000;
// An existing room can be rejoined this long after the slot ends (Tavus allows a five-minute grace on call length).
export const ROOM_GRACE_MS = 5 * 60_000;
// The per-meeting email-ownership proof: a 32-hex secret minted at insert.
// Shape-checked on both sides before the constant-time compare, so a
// malformed value is silently "no key", never an error echo.
export const EMAIL_KEY = /^[a-f0-9]{32}$/;

export function emailKeyMatches(stored: string | undefined, presented: string | undefined): boolean {
  if (!stored || !presented) return false;
  if (!EMAIL_KEY.test(stored) || !EMAIL_KEY.test(presented)) return false;
  let diff = 0;
  for (let i = 0; i < stored.length; i++) diff |= stored.charCodeAt(i) ^ presented.charCodeAt(i);
  return diff === 0;
}

export type RoomFacts = {
  status: string;
  startsAt: number;
  endsAt: number;
  // A browser room already exists for this meeting.
  hasRoom: boolean;
};

export type RoomAccess =
  | { state: "open" }
  | { state: "rejoin" }
  | { state: "early"; opensAt: number }
  | { state: "over" };

export function roomAccess(facts: RoomFacts, now: number): RoomAccess {
  if (facts.hasRoom) return now < facts.endsAt + ROOM_GRACE_MS ? { state: "rejoin" } : { state: "over" };
  if (facts.status === "completed") return { state: "over" };
  if (now >= facts.endsAt - ROOM_MIN_LEFT_MS) return { state: "over" };
  const opensAt = facts.startsAt - ROOM_LEAD_MS;
  if (now < opensAt) return { state: "early", opensAt };
  return { state: "open" };
}

// What roomInfo tells the page: the facts above, plus whether Tavus is configured at all (the page hides the button if not).
export type RoomInfo = RoomFacts & { ready: boolean };

export type JoinFailure = "missing" | "early" | "over" | "pending" | "not_configured" | "failed";
// `name` is the visitor's first name, so the video room can skip its "Enter your name" step; `conversationId` lets the page
// send the visitor's typed requests ("pull up this build plan") to Ming over the call's data channel.
export type JoinResult =
  | { ok: true; url: string; name: string; conversationId: string; chapterDocuments?: Record<string, string> }
  | { ok: false; reason: JoinFailure; opensAt?: number };

// Chapters the provisioning script uploads as Tavus presentation documents:
// `how-we-build` plus every allowlisted plan. The only writer of the
// `slug=document_id` pair format below is formatChapterDocuments.
export const CHAPTER_SLUGS = ["how-we-build", ...PLAN_IDS] as const;

// Null-prototype lookups: a slug like `__proto__` or `constructor` must read
// as absent, never as Object.prototype.
const CHAPTER_SLUG_SET: Readonly<Record<string, true>> = Object.assign(
  Object.create(null),
  Object.fromEntries(CHAPTER_SLUGS.map((slug) => [slug, true])),
);
const DOCUMENT_ID = /^[A-Za-z0-9_-]{1,64}$/;

// Parses the operator-set TAVUS_CHAPTER_DOCUMENTS env value
// (`slug=document_id` pairs separated by commas) into a document_id to slug
// map. Skips blank or malformed pairs, unknown slugs and bad ids; when a
// slug or an id repeats, the first occurrence wins. Builds on a
// null-prototype object so `__proto__` ids stay data, and never throws.
export function parseChapterDocuments(raw: string | undefined): Record<string, string> {
  const out: Record<string, string> = Object.create(null);
  try {
    if (typeof raw !== "string") return out;
    const text = raw.trim();
    if (!text) return out;
    const seenSlugs: Record<string, true> = Object.create(null);
    for (const pair of text.split(",")) {
      const at = pair.indexOf("=");
      if (at === -1) continue;
      const slug = pair.slice(0, at).trim();
      const id = pair.slice(at + 1).trim();
      if (!CHAPTER_SLUG_SET[slug] || !DOCUMENT_ID.test(id)) continue;
      if (Object.prototype.hasOwnProperty.call(out, id) || seenSlugs[slug]) continue;
      out[id] = slug;
      seenSlugs[slug] = true;
    }
    return out;
  } catch {
    return out;
  }
}

// The only writer of the `slug=document_id` pair format the parser reads.
export function formatChapterDocuments(pairs: { slug: string; id: string }[]): string {
  return pairs.map((pair) => `${pair.slug}=${pair.id}`).join(",");
}
