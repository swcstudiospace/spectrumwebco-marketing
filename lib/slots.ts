export const ZONE = "Australia/Sydney";
export const SLOT_MINUTES = 30;
const OPEN = 9;
const CLOSE = 17;
const DAYS = 14;
const LEAD_MS = 2 * 60 * 60 * 1000;

function offsetMinutes(at: Date) {
  const part = new Intl.DateTimeFormat("en-AU", { timeZone: ZONE, timeZoneName: "longOffset" })
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName")?.value;
  const m = part?.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!m) return 600;
  const sign = m[1] === "-" ? -1 : 1;
  return sign * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

function sydneyInstant(y: number, mo: number, d: number, h: number, mi: number) {
  let guess = Date.UTC(y, mo, d, h, mi) - offsetMinutes(new Date(Date.UTC(y, mo, d, h, mi))) * 60000;
  guess = Date.UTC(y, mo, d, h, mi) - offsetMinutes(new Date(guess)) * 60000;
  return new Date(guess);
}

function sydneyDate(at: Date) {
  const parts = new Intl.DateTimeFormat("en-AU", { timeZone: ZONE, year: "numeric", month: "numeric", day: "numeric", weekday: "short" }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { y: Number(get("year")), m: Number(get("month")) - 1, d: Number(get("day")), weekday: get("weekday") };
}

export function candidateSlots(now = new Date()) {
  const slots: Date[] = [];
  const today = sydneyDate(now);
  for (let k = 0; k < DAYS + 6 && slots.length < 400; k++) {
    const probe = sydneyInstant(today.y, today.m, today.d + k, 12, 0);
    const day = sydneyDate(probe);
    if (day.weekday === "Sat" || day.weekday === "Sun") continue;
    for (let h = OPEN; h < CLOSE; h++) {
      for (let mi = 0; mi < 60; mi += SLOT_MINUTES) {
        const at = sydneyInstant(day.y, day.m, day.d, h, mi);
        if (at.getTime() - now.getTime() >= LEAD_MS) slots.push(at);
      }
    }
    if (k >= DAYS) break;
  }
  return slots;
}

export function overlaps(start: Date, busy: { start: string | Date; end: string | Date }[]) {
  const s = start.getTime();
  const e = s + SLOT_MINUTES * 60000;
  return busy.some((b) => new Date(b.start).getTime() < e && new Date(b.end).getTime() > s);
}

export function whenLabel(at: Date, timeZone: string) {
  const zone = validZone(timeZone) ? timeZone : ZONE;
  return new Intl.DateTimeFormat("en-AU", {
    timeZone: zone,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(at);
}

export function validZone(zone: string) {
  try {
    new Intl.DateTimeFormat("en-AU", { timeZone: zone });
    return Boolean(zone);
  } catch {
    return false;
  }
}
