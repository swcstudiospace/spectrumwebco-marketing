// Fixture data for the Ming room visual-QA harness.
//
// All room/card/join data is synthetic. Tokens are synthetic 32-hex strings;
// no real meeting token, email address or Convex endpoint is ever touched.
export type QAState =
  | "early"
  | "open"
  | "joining"
  | "live-empty"
  | "live-plan"
  | "chapter"
  | "sharing"
  | "over"
  | "unsupported"
  | "join-failed";

export type RoomFixture = {
  status: string;
  startsAt: number;
  endsAt: number;
  hasRoom: boolean;
  ready: boolean;
};

export type CardFixture = {
  goal?: string;
  constraints?: string;
  candidateArchitecture?: string;
  firstSlice?: string;
  openQuestion?: string;
  planId?: string;
  shapeChoice?: string;
  confirmed?: string;
};

export const QA_TOKEN = "abcdef0123456789abcdef0123456789";

const HOUR = 3600_000;

export function roomFor(state: QAState, now: number): RoomFixture {
  switch (state) {
    case "early":
      return { status: "booked", startsAt: now + HOUR, endsAt: now + HOUR + 1800_000, hasRoom: false, ready: true };
    case "over":
      return { status: "completed", startsAt: now - 2 * HOUR, endsAt: now - HOUR, hasRoom: false, ready: true };
    case "live-empty":
    case "live-plan":
    case "chapter":
    case "sharing":
      return { status: "booked", startsAt: now - 600_000, endsAt: now + HOUR, hasRoom: true, ready: true };
    case "open":
    case "joining":
    case "join-failed":
    case "unsupported":
    default:
      return { status: "booked", startsAt: now + 300_000, endsAt: now + HOUR, hasRoom: false, ready: true };
  }
}

export const FULL_CARD: CardFixture = {
  goal: "Take booking requests through a single form that books a call with Ove.",
  constraints: "Runs on the current site stack with a personal follow-up after every call.",
  candidateArchitecture: "Next.js page on Vercel with Convex owning the meeting workflow and Tavus hosting the video room.",
  firstSlice: "One form, one room, one agent and one recap inbox.",
  openQuestion: "Which slot should that one form offer first?",
  planId: "video-intake",
  shapeChoice: "a",
  confirmed: "Shape A, confirmed on the call.",
};

export function cardFor(state: QAState): CardFixture {
  switch (state) {
    case "live-empty":
      return {};
    case "live-plan":
    case "chapter":
    case "sharing":
      return { ...FULL_CARD };
    default:
      return { ...FULL_CARD };
  }
}

export type JoinBehavior = "ok" | "hang" | "fail";

export function joinFor(state: QAState): JoinBehavior {
  if (state === "joining") return "hang";
  if (state === "join-failed") return "fail";
  return "ok";
}
