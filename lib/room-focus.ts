// Keyboard focus targets for the room lifecycle: which control receives
// focus on each phase change so keyboard users continue in place. Pure and
// unit-tested; MingRoom maps the target to its refs (the Join control reads
// Join/Rejoin when idle and Try joining again after a failure).
import type { RoomPhase } from "./room-session";

export type RoomFocusTarget = "leave" | "cancel" | "action" | "none";

export function roomFocusTarget(phase: RoomPhase): RoomFocusTarget {
  if (phase === "joined") return "leave";
  if (phase === "opening" || phase === "joining") return "cancel";
  if (phase === "closing") return "none";
  return "action";
}

export type RoomFocusDecision = { focus: "leave" | "cancel" | "action" | "none"; clearPending: boolean };

// The full focus-effect decision as a pure function: pending survives
// opening/joining (Cancel focused, flag kept for arrival) and closing
// (nothing focused yet), is consumed on joined/idle/error, and focus
// outside the room is never stolen (pending cleared, nothing focused).
export function nextRoomFocus(params: {
  pending: boolean;
  target: RoomFocusTarget;
  focused: Element | null;
  inRoom: boolean;
}): RoomFocusDecision {
  if (!params.pending || params.target === "none") return { focus: "none", clearPending: false };
  if (params.focused !== null && !params.inRoom) return { focus: "none", clearPending: true };
  if (params.target === "cancel") return { focus: "cancel", clearPending: false };
  return { focus: params.target, clearPending: true };
}
