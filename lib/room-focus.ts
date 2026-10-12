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
