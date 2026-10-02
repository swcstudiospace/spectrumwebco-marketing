import { busyTimes, calendarReady } from "@/lib/google";
import { candidateSlots, overlaps, SLOT_MINUTES } from "@/lib/slots";
import { dbReady, rpcPublic } from "@/lib/supabase/rpc";
import { tavusReady } from "@/lib/tavus";

export type Meeting = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  topic: string | null;
  notes: string | null;
  mode: "now" | "scheduled";
  starts_at: string;
  ends_at: string;
  timezone: string | null;
  meet_url: string | null;
  tavus_conversation_id: string | null;
  status: string;
};

export function bookingStatus() {
  return { db: dbReady(), calendar: calendarReady(), tavus: tavusReady(), now: dbReady() && calendarReady() && tavusReady() };
}

export async function openSlots() {
  const slots = candidateSlots();
  if (!slots.length) return [];
  const from = slots[0];
  const to = new Date(slots[slots.length - 1].getTime() + SLOT_MINUTES * 60000);
  const [taken, busy] = await Promise.all([
    dbReady() ? rpcPublic<{ starts_at: string; ends_at: string }[]>("site_meetings_taken", { p_from: from.toISOString(), p_to: to.toISOString() }).catch(() => []) : [],
    busyTimes(from, to).catch(() => []),
  ]);
  const blocked = [...taken.map((t) => ({ start: t.starts_at, end: t.ends_at })), ...busy];
  return slots.filter((s) => !overlaps(s, blocked));
}
