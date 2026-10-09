// Rules for the browser room: the visitor meets Ming in a Tavus video room on the draft-notes page instead of Google Meet.
// Pure and dependency-free so the Convex claim and the page button apply the same rules.

// The room opens this long before the booked start; joining days early would only burn call minutes.
export const ROOM_LEAD_MS = 10 * 60_000;
// A claim older than this is treated as abandoned (the action died between claim and save).
export const ROOM_LEASE_MS = 90_000;
// A new room needs at least this long left in the booked slot.
export const ROOM_MIN_LEFT_MS = 2 * 60_000;
// An existing room can be rejoined this long after the slot ends (Tavus allows a five-minute grace on call length).
export const ROOM_GRACE_MS = 5 * 60_000;

export type RoomFacts = {
  status: string;
  startsAt: number;
  endsAt: number;
  // A browser room already exists for this meeting.
  hasRoom: boolean;
  // Ming already holds this meeting in Google Meet (or is joining it right now).
  onMeet: boolean;
};

export type RoomAccess =
  | { state: "open" }
  | { state: "rejoin" }
  | { state: "early"; opensAt: number }
  | { state: "on_meet" }
  | { state: "over" };

export function roomAccess(facts: RoomFacts, now: number): RoomAccess {
  if (facts.hasRoom) return now < facts.endsAt + ROOM_GRACE_MS ? { state: "rejoin" } : { state: "over" };
  if (facts.status === "completed") return { state: "over" };
  if (facts.onMeet) return { state: "on_meet" };
  if (now >= facts.endsAt - ROOM_MIN_LEFT_MS) return { state: "over" };
  const opensAt = facts.startsAt - ROOM_LEAD_MS;
  if (now < opensAt) return { state: "early", opensAt };
  return { state: "open" };
}

// What roomInfo tells the page: the facts above, plus whether Tavus is configured at all (the page hides the button if not).
export type RoomInfo = RoomFacts & { ready: boolean };

export type JoinFailure = "missing" | "early" | "on_meet" | "over" | "pending" | "not_configured" | "failed";
// `name` is the visitor's first name, so the video room can skip its "Enter your name" step; `conversationId` lets the page
// send the visitor's typed requests ("pull up this build plan") to Ming over the call's data channel.
export type JoinResult =
  | { ok: true; url: string; name: string; conversationId: string }
  | { ok: false; reason: JoinFailure; opensAt?: number };

// Ming is on the Meet when a Meet conversation exists or the Meet summon is in flight.
export const heldOnMeet = (m: { status: string; tavusConversationId?: string; roomUrl?: string }) =>
  !m.roomUrl && (Boolean(m.tavusConversationId) || m.status === "joining" || m.status === "live");
