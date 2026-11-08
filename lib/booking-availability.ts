import { must } from "@/lib/must";

export type BookingAvailability = { slots: string[]; now: boolean; live: boolean };
export type BookingInventory = {
  data: BookingAvailability | null;
  phase: "loading" | "ready" | "error";
  request: number;
  day: string;
  slot: string;
  mode: "now" | "scheduled";
  notice: "checked" | "choose-time" | "now-unavailable" | "";
};
export type BookingInventoryAction =
  | { type: "loading"; request: number }
  | { type: "loaded"; request: number; data: BookingAvailability }
  | { type: "failed"; request: number }
  | { type: "day"; day: string }
  | { type: "slot"; slot: string }
  | { type: "mode"; mode: "now" | "scheduled" }
  | { type: "rejected"; reason?: string; status: number };

export const initialBookingInventory: BookingInventory = {
  data: null, phase: "loading", request: 0, day: "", slot: "", mode: "scheduled", notice: "",
};

function slotInstant(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!parts) return null;
  const [, year, month, day, hour, minute, second, offset] = parts;
  const zone = must(offset, "zone offset");
  const y = Number(year);
  const m = Number(month);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (m < 1 || m > 12 || Number(day) < 1 || Number(day) > must(monthDays[m - 1], "month length")
    || Number(hour) > 23 || Number(minute) > 59 || Number(second ?? 0) > 59
    || (zone !== "Z" && (Number(zone.slice(1, 3)) > 23 || Number(zone.slice(4)) > 59))) return null;
  const instant = Date.parse(value);
  return Number.isFinite(instant) ? instant : null;
}

export function parseBookingAvailability(value: unknown): BookingAvailability {
  if (typeof value !== "object" || value === null || Array.isArray(value)
    || !("slots" in value) || !Array.isArray(value.slots)
    || !("now" in value) || typeof value.now !== "boolean"
    || !("live" in value) || typeof value.live !== "boolean") {
    throw new Error("Invalid booking availability");
  }
  const slots: string[] = [];
  const seen = new Set<number>();
  for (const slot of value.slots) {
    const instant = slotInstant(slot);
    if (instant === null || typeof slot !== "string") throw new Error("Invalid booking slot");
    if (!seen.has(instant)) {
      seen.add(instant);
      slots.push(slot);
    }
  }
  return { slots, now: value.now, live: value.live };
}

export async function loadBookingAvailability(signal: AbortSignal): Promise<BookingAvailability> {
  signal.throwIfAborted();
  const response = await fetch("/api/meetings/slots", { cache: "no-store", signal });
  if (!response.ok) throw new Error("Booking availability request failed");
  const payload: unknown = await response.json();
  signal.throwIfAborted();
  return parseBookingAvailability(payload);
}

// Labels, grouping and submission use the same browser-local calendar, never the server's zone label.
export function bookingDayKey(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function bookingDays(data: BookingAvailability | null): [string, string[]][] {
  const groups = new Map<string, string[]>();
  for (const slot of data?.slots ?? []) {
    const key = bookingDayKey(slot);
    const group = groups.get(key);
    if (group) group.push(slot);
    else groups.set(key, [slot]);
  }
  return Array.from(groups.entries()).slice(0, 10);
}

export function canSubmitBooking(state: BookingInventory): boolean {
  if (state.phase !== "ready" || !state.data) return false;
  if (state.mode === "now") return state.data.now;
  return Boolean(state.slot && bookingDays(state.data).find(([day]) => day === state.day)?.[1].includes(state.slot));
}

export function reduceBookingInventory(state: BookingInventory, action: BookingInventoryAction): BookingInventory {
  switch (action.type) {
    case "loading":
      return { ...state, phase: "loading", request: action.request };
    case "failed":
      return action.request === state.request ? { ...state, phase: "error", notice: "" } : state;
    case "loaded": {
      if (action.request !== state.request) return state;
      const days = bookingDays(action.data);
      const retainedDay = days.find(([day]) => day === state.day);
      const day = retainedDay?.[0] ?? days[0]?.[0] ?? "";
      const slot = retainedDay?.[1].includes(state.slot) ? state.slot : "";
      const lostNow = state.mode === "now" && !action.data.now;
      return {
        ...state, data: action.data, phase: "ready", day, slot,
        mode: lostNow ? "scheduled" : state.mode,
        notice: lostNow ? "now-unavailable" : state.slot && !slot ? "choose-time"
          : state.notice === "choose-time" || state.notice === "now-unavailable" ? state.notice : "checked",
      };
    }
    case "day":
      if (state.phase !== "ready" || !bookingDays(state.data).some(([day]) => day === action.day)) return state;
      return action.day === state.day ? state : { ...state, day: action.day, slot: "", notice: "" };
    case "slot":
      if (state.phase !== "ready" || !bookingDays(state.data).find(([day]) => day === state.day)?.[1].includes(action.slot)) return state;
      return { ...state, slot: action.slot, notice: "" };
    case "mode":
      if (state.phase !== "ready" || (action.mode === "now" && !state.data?.now)) return state;
      return { ...state, mode: action.mode, notice: "" };
    case "rejected":
      if (action.reason === "busy" || action.reason === "unavailable") {
        return { ...state, mode: "scheduled", slot: "", notice: "now-unavailable" };
      }
      if (action.status === 503) return { ...state, phase: "error", notice: "" };
      return action.status === 409 ? { ...state, slot: "", notice: "choose-time" } : state;
  }
}
