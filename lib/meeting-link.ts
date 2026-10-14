// Emailed-link key hand-off: the per-meeting emailKey rides the meeting URL
// fragment (`/meeting/<cardToken>#k=<emailKey>`), never a server, a log or
// telemetry. No window, document or Convex server import — only a per-token
// remount store — so the node test project covers it and client components call it in effects.

import { EMAIL_KEY } from "@/convex/lib/room";

export type EmailKeyRead = { present: boolean; key: string | null };

// Parse a location hash. `present` is true whenever a k parameter exists,
// valid or malformed, so the reader still clears it from the address bar;
// `key` is the first k value only when it matches EMAIL_KEY.
export function readEmailKey(hash: string): EmailKeyRead {
  const params = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
  if (!params.has("k")) return { present: false, key: null };
  const key = params.get("k") ?? "";
  return { present: true, key: EMAIL_KEY.test(key) ? key : null };
}

type FragmentLocation = Pick<Location, "hash" | "pathname" | "search">;
type FragmentHistory = Pick<History, "replaceState">;

// Remount-safe capture: the provider tree changes shape once the lazy Convex
// client resolves, remounting the page and wiping component refs. The first
// mount's key survives here, keyed by card token, so the remount re-reads it.
const capturedKeys = new Map<string, string>();

// Capture once and survive remounts: when the hash carries k, clear the
// fragment through the live pathname plus search and remember a valid key
// for that token. Always returns the remembered key for the token, or null:
// a different token gets null, and a malformed key is cleared but never stored.
export function captureEmailKey(token: string, location: FragmentLocation, history: FragmentHistory): string | null {
  const found = readEmailKey(location.hash);
  if (found.present) {
    history.replaceState(null, "", location.pathname + location.search);
    if (found.key !== null) capturedKeys.set(token, found.key);
  }
  return capturedKeys.get(token) ?? null;
}

// Telemetry redaction: every analytics event carries the page URL, fragment
// included, so the beforeSend hook cuts everything from the first hash.
export function stripFragment<T extends { url: string }>(event: T): T {
  const url = event.url.split("#")[0];
  if (url === event.url) return event;
  return { ...event, url };
}
