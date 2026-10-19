import { BRAND } from "../convex/lib/site";

// Pure login-entry helpers. No I/O except the injected fetcher, so the state
// machine and redirect rules are testable without a network or a clock.

export type EntryConfig = { canonical: string; aliases: readonly string[] };

export type HealthConfig = {
  path: string;
  expectStatus: readonly number[];
  marker: string;
  timeoutMs: number;
  intervalMs: number;
  unhealthyAfter: number;
  healthyAfter: number;
};

export type NamedEntry = { name: string; url: string };

export type EntryHealth = "healthy" | "unhealthy";
export type EntryState = { health: EntryHealth; failures: number; successes: number };
export type Transition = { from: EntryHealth; to: EntryHealth; reason: string };
export type ProbeFailure = "timeout" | "network" | "status" | "marker";
export type Probe = { ok: true } | { ok: false; reason: ProbeFailure };
export type Fetcher = (url: string, init: { redirect: "manual"; signal: AbortSignal }) => Promise<Response>;

const MAX_RETURN_PATH = 512;
const ORIGIN_PROBE = "https://probe.invalid";

function hasControlCharacter(value: string) {
  return [...value].some((ch) => ch.charCodeAt(0) < 0x20 || ch.charCodeAt(0) === 0x7f);
}

// Same-origin relative path only. Browsers strip tabs and newlines and read a
// backslash as a slash, so "/\evil.example" and "/<TAB>/evil.example" both
// become a protocol-relative URL. Reject them before decoding, then again
// after percent-decoding, then confirm the URL resolves on our probe origin.
export function safeReturnPath(value: string | null | undefined, fallback: string): string {
  if (!value || value.length > MAX_RETURN_PATH) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (/[\\\s]/.test(value) || hasControlCharacter(value)) return fallback;
  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return fallback;
  }
  if (decoded.startsWith("//") || decoded.includes("\\") || hasControlCharacter(decoded)) return fallback;
  return new URL(value, ORIGIN_PROBE).origin === ORIGIN_PROBE ? value : fallback;
}

// A request arriving on an alias hostname is sent to the canonical host with
// the path and query copied byte-for-byte. The target host always comes from
// config, never from the request, so a crafted query cannot pick another host.
// One hop by construction: the canonical host is never an alias.
export function entryRedirect(
  input: { method: string; url: string },
  config: EntryConfig,
): { status: 302 | 307; location: string } | null {
  const requested = new URL(input.url);
  const canonical = new URL(config.canonical);
  if (requested.host === canonical.host) return null;
  const aliases = config.aliases.map((host) => host.toLowerCase());
  if (!aliases.includes(requested.host.toLowerCase())) return null;
  const method = input.method.toUpperCase();
  const status = method === "GET" || method === "HEAD" ? 302 : 307;
  return { status, location: `${canonical.origin}${requested.pathname}${requested.search}` };
}

function isTimeout(err: unknown) {
  return err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
}

// Probes the login route, not the root. A 3xx proves the route answered, and the
// marker only exists on the rendered page, so the marker is checked on 200 only.
// TLS verification is never disabled here.
export async function probeEntry(baseUrl: string, health: HealthConfig, fetcher: Fetcher = (url, init) => fetch(url, init)): Promise<Probe> {
  const url = new URL(health.path, baseUrl).toString();
  let res: Response;
  try {
    res = await fetcher(url, { redirect: "manual", signal: AbortSignal.timeout(health.timeoutMs) });
  } catch (err) {
    return { ok: false, reason: isTimeout(err) ? "timeout" : "network" };
  }
  if (!health.expectStatus.includes(res.status)) return { ok: false, reason: "status" };
  if (res.status >= 300) return { ok: true };
  try {
    const body = await res.text();
    return body.includes(health.marker) ? { ok: true } : { ok: false, reason: "marker" };
  } catch (err) {
    return { ok: false, reason: isTimeout(err) ? "timeout" : "network" };
  }
}

export const initialEntryState: EntryState = { health: "healthy", failures: 0, successes: 0 };

// Hysteresis: a single failure never marks an entry down, and a single success
// never brings one back. A success resets the failure run, so an alternating
// F,S pattern produces no transition.
export function advance(
  state: EntryState,
  probe: Probe,
  thresholds: Pick<HealthConfig, "unhealthyAfter" | "healthyAfter">,
): { state: EntryState; transition: Transition | null } {
  if (probe.ok) {
    const successes = state.successes + 1;
    if (state.health === "unhealthy" && successes >= thresholds.healthyAfter) {
      return { state: { health: "healthy", failures: 0, successes: 0 }, transition: { from: "unhealthy", to: "healthy", reason: "recovered" } };
    }
    return { state: { ...state, failures: 0, successes }, transition: null };
  }
  const failures = state.failures + 1;
  if (state.health === "healthy" && failures >= thresholds.unhealthyAfter) {
    return { state: { health: "unhealthy", failures: 0, successes: 0 }, transition: { from: "healthy", to: "unhealthy", reason: probe.reason } };
  }
  return { state: { ...state, failures, successes: 0 }, transition: null };
}

// A pin wins while the named entry exists, even if it is unhealthy: the pin is
// the manual override. Otherwise the first healthy entry in config order. Null
// means nothing is healthy, and the caller serves the maintenance response.
export function chooseRoute(entries: readonly NamedEntry[], states: Readonly<Record<string, EntryState>>, pinned: string | null): NamedEntry | null {
  if (pinned) {
    const hit = entries.find((entry) => entry.name === pinned);
    if (hit) return hit;
  }
  return entries.find((entry) => states[entry.name]?.health === "healthy") ?? null;
}

// Only fixed reason codes and config names reach the log. No URL, query string,
// cookie or token is ever formatted into this line.
export function transitionLine(at: Date, entry: string, transition: Transition): string {
  return `${at.toISOString()} level=warn entry=${entry} transition=${transition.from}->${transition.to} reason=${transition.reason}`;
}

export const MAINTENANCE_RETRY_SECONDS = 60;

export function maintenanceResponse(): Response {
  const html = [
    "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">",
    "<meta name=\"robots\" content=\"noindex\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
    `<title>Sign-in unavailable · ${BRAND}</title></head>`,
    "<body><main><h1>Sign-in is briefly unavailable</h1>",
    "<p>We are restoring access. Please try again in a few minutes.</p>",
    "<p><a href=\"/login\">Try again</a></p></main></body></html>",
  ].join("");
  return new Response(html, {
    status: 503,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "retry-after": String(MAINTENANCE_RETRY_SECONDS),
      "cache-control": "no-store",
    },
  });
}
