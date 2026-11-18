// Client-safe date display, shared by server pages and the client-rendered news feed.

/** A `YYYY-MM-DD` content date as "17 November 2026". Anything unparseable is returned as given. */
export function formatDate(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
