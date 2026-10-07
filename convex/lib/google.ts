type Token = { value: string; expires: number };

let cached: Token | null = null;

export const googleReady = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);

const calendarId = () => process.env.GOOGLE_CALENDAR_ID || "primary";

async function accessToken() {
  if (cached && cached.expires > Date.now() + 60_000) return cached.value;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) {
    let detail = "";
    try {
      const body = (await res.json()) as { error?: unknown; error_description?: unknown };
      detail = [body.error, body.error_description].filter((x) => typeof x === "string" && x).join(": ");
    } catch {
      detail = "";
    }
    throw new Error(`google_token${detail ? `:${detail}` : ""}`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cached = { value: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return cached.value;
}

async function google<T>(url: string, init: RequestInit = {}) {
  const token = await accessToken();
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  if (!res.ok) {
    let reason = "";
    try {
      const body = (await res.json()) as { error?: { message?: string; status?: string } };
      reason = body.error?.status || body.error?.message || "";
    } catch {
      reason = "";
    }
    throw new Error(`google_${res.status}${reason ? `:${reason.slice(0, 160)}` : ""}`);
  }
  return (await res.json()) as T;
}

export async function busyTimes(from: number, to: number) {
  const data = await google<{ calendars: Record<string, { busy?: { start: string; end: string }[] }> }>(
    "https://www.googleapis.com/calendar/v3/freeBusy",
    {
      method: "POST",
      body: JSON.stringify({
        timeMin: new Date(from).toISOString(),
        timeMax: new Date(to).toISOString(),
        items: [{ id: calendarId() }],
      }),
    },
  );
  return Object.values(data.calendars ?? {})
    .flatMap((c) => c.busy ?? [])
    .map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
}

type CalendarEvent = {
  id: string;
  hangoutLink?: string;
  conferenceData?: { conferenceId?: string };
};

const conflict = (err: unknown) => err instanceof Error && err.message.startsWith("google_409");

async function openSpace(code: string) {
  try {
    const space = await google<{ name: string }>(`https://meet.googleapis.com/v2/spaces/${code}`);
    await google(`https://meet.googleapis.com/v2/${space.name}?updateMask=config.accessType`, {
      method: "PATCH",
      body: JSON.stringify({ config: { accessType: "OPEN" } }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function createMeetEvent(input: {
  eventId: string;
  requestId: string;
  summary: string;
  description: string;
  start: number;
  end: number;
  attendees: string[];
}) {
  const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId())}/events`;
  const createRequest = { requestId: input.requestId, conferenceSolutionKey: { type: "hangoutsMeet" } };
  let event: CalendarEvent;
  try {
    event = await google<CalendarEvent>(`${base}?conferenceDataVersion=1&sendUpdates=all`, {
      method: "POST",
      body: JSON.stringify({
        id: input.eventId,
        summary: input.summary,
        description: input.description,
        start: { dateTime: new Date(input.start).toISOString() },
        end: { dateTime: new Date(input.end).toISOString() },
        attendees: input.attendees.map((email) => ({ email })),
        transparency: "transparent",
        guestsCanModify: false,
        guestsCanInviteOthers: false,
        conferenceData: { createRequest },
      }),
    });
  } catch (err) {
    if (!conflict(err)) throw err;
    event = await google<CalendarEvent>(`${base}/${input.eventId}`);
    if (!event.hangoutLink && !event.conferenceData) {
      event = await google<CalendarEvent>(`${base}/${input.eventId}?conferenceDataVersion=1&sendUpdates=none`, {
        method: "PATCH",
        body: JSON.stringify({ conferenceData: { createRequest } }),
      });
    }
  }
  for (let n = 0; n < 5 && !event.hangoutLink; n++) {
    await new Promise((r) => setTimeout(r, 800));
    event = await google<CalendarEvent>(`${base}/${event.id}`);
  }
  if (!event.hangoutLink) throw new Error(`google_no_meet_link:${event.id}`);
  const code = event.conferenceData?.conferenceId;
  const open = code ? await openSpace(code) : false;
  return { id: event.id, meetUrl: event.hangoutLink, open };
}
