import { createHmac, timingSafeEqual } from "node:crypto";
import { site } from "@/lib/content";

export const GOOGLE_OAUTH_PATH = "/api/auth/google/callback";
export const googleOAuthRedirectUri = () => `${site.url}${GOOGLE_OAUTH_PATH}`;
export const GOOGLE_OAUTH_SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.freebusy",
  "https://www.googleapis.com/auth/meetings.space.settings",
  "https://www.googleapis.com/auth/gmail.readonly",
];

const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

export function signOAuthState(secret: string, now = Date.now()) {
  const ts = String(now);
  const mac = createHmac("sha256", secret).update(`google-oauth:${ts}`).digest("hex");
  return `${ts}.${mac}`;
}

export function verifyOAuthState(secret: string, state: string, now = Date.now()) {
  const [ts, mac] = state.split(".");
  const issued = Number(ts);
  if (!ts || !mac || !Number.isFinite(issued) || Math.abs(now - issued) > OAUTH_STATE_TTL_MS) return false;
  const expected = createHmac("sha256", secret).update(`google-oauth:${ts}`).digest("hex");
  if (mac.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(mac, "utf8"), Buffer.from(expected, "utf8"));
}

export function googleAuthUrl(clientId: string, state: string) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: googleOAuthRedirectUri(),
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: GOOGLE_OAUTH_SCOPES.join(" "),
    state,
  }).toString();
  return url.toString();
}

type Token = { value: string; expires: number };

let cached: Token | null = null;

export const calendarReady = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);

const calendar = () => encodeURIComponent(process.env.GOOGLE_CALENDAR_ID || "primary");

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
  if (!res.ok) throw new Error("google_token");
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
  if (!res.ok) throw new Error(`google_${res.status}`);
  return (await res.json()) as T;
}

export async function busyTimes(from: Date, to: Date) {
  if (!calendarReady()) return [];
  const id = process.env.GOOGLE_CALENDAR_ID || "primary";
  const data = await google<{ calendars: Record<string, { busy?: { start: string; end: string }[] }> }>(
    "https://www.googleapis.com/calendar/v3/freeBusy",
    { method: "POST", body: JSON.stringify({ timeMin: from.toISOString(), timeMax: to.toISOString(), items: [{ id }] }) },
  );
  return Object.values(data.calendars ?? {}).flatMap((c) => c.busy ?? []);
}

type CalendarEvent = {
  id: string;
  hangoutLink?: string;
  conferenceData?: { conferenceId?: string; createRequest?: { status?: { statusCode?: string } } };
};

async function openSpace(code: string) {
  try {
    const space = await google<{ name: string }>(`https://meet.googleapis.com/v2/spaces/${code}`);
    await google(`https://meet.googleapis.com/v2/${space.name}?updateMask=config.accessType`, {
      method: "PATCH",
      body: JSON.stringify({ config: { accessType: "OPEN" } }),
    });
  } catch {
    return;
  }
}

export async function createMeetEvent(input: {
  requestId: string;
  summary: string;
  description: string;
  start: Date;
  end: Date;
  attendees: string[];
}) {
  const base = `https://www.googleapis.com/calendar/v3/calendars/${calendar()}/events`;
  let event = await google<CalendarEvent>(`${base}?conferenceDataVersion=1&sendUpdates=all`, {
    method: "POST",
    body: JSON.stringify({
      summary: input.summary,
      description: input.description,
      start: { dateTime: input.start.toISOString() },
      end: { dateTime: input.end.toISOString() },
      attendees: input.attendees.map((email) => ({ email })),
      transparency: "transparent",
      guestsCanModify: false,
      guestsCanInviteOthers: false,
      conferenceData: { createRequest: { requestId: input.requestId, conferenceSolutionKey: { type: "hangoutsMeet" } } },
    }),
  });
  for (let n = 0; n < 4 && !event.hangoutLink; n++) {
    await new Promise((r) => setTimeout(r, 700));
    event = await google<CalendarEvent>(`${base}/${event.id}`);
  }
  const code = event.conferenceData?.conferenceId;
  if (code) await openSpace(code);
  return { id: event.id, meetUrl: event.hangoutLink ?? "" };
}
