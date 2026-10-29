import { detectEnvironment, uaClass } from "./environment";
import type { AuthErrorCode } from "./errors";
import type { AuthMethod } from "./types";

// Shared by the client reporter, the event route and the server log so the three never drift.
export const AUTH_EVENTS = ["sign_in", "callback", "notice", "support", "environment"] as const;
export type AuthEventName = (typeof AUTH_EVENTS)[number];

export const AUTH_OUTCOMES = ["start", "success", "failure", "cancel", "info"] as const;
export type AuthOutcome = (typeof AUTH_OUTCOMES)[number];

// What a reference is allowed to look like when it arrives from a URL or a client.
export const REF_PATTERN = /^[a-z0-9]{6,16}$/;

// RFC 4648 base32 in lowercase: no 0, 1, 8 or 9, so a reference read out loud is not ambiguous.
const REF_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
const REF_LENGTH = 8;

function randomBytes(length: number) {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") return crypto.getRandomValues(bytes);
  for (let i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return bytes;
}

// 32 symbols divide 256 evenly, so taking five bits of a byte is unbiased.
export function refId(random: (length: number) => Uint8Array = randomBytes): string {
  let out = "";
  for (const byte of random(REF_LENGTH)) out += REF_ALPHABET[byte & 31];
  return out;
}

const JWT = /\beyJ[\w-]{4,}\.[\w-]{4,}\.[\w-]*/g;
const EMAIL = /[\w.%+'-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
const HEX_ADDRESS = /\b0x[0-9a-fA-F]{40,}\b/g;
const HEX_RUN = /\b[0-9a-fA-F]{64,}\b/g;
// Digits with optional separators; a masked number such as "+61 4** *** 678" has no 8-digit run and survives.
const PHONE = /\+?\d[\d\s().-]{6,}\d/g;
// Base58 addresses (32 to 44), base64 and any other long opaque run of URL-safe characters.
const OPAQUE = /[A-Za-z0-9+/=_-]{32,}/g;

export function redact(value: string): string {
  return value
    .replace(JWT, "[redacted]")
    .replace(EMAIL, "[redacted]")
    .replace(HEX_ADDRESS, "[redacted]")
    .replace(HEX_RUN, "[redacted]")
    .replace(OPAQUE, "[redacted]")
    .replace(PHONE, "[redacted]");
}

const NOTE_MAX = 48;

export type AuthLogEvent = {
  event: AuthEventName;
  method?: AuthMethod;
  outcome: AuthOutcome;
  code?: AuthErrorCode;
  uaClass?: string;
  ref?: string;
  status?: number;
  // Short free text (max 48 chars). Callers mask phone numbers themselves; it still goes through the redactor.
  note?: string;
};

// A closed list: a key a caller adds by mistake is dropped, not logged.
const LOG_KEYS = ["event", "method", "outcome", "code", "uaClass", "ref", "status", "note"] as const;

type Sink = (line: string) => void;

// One JSON line per event. Every string is redacted, so a mistake by a caller cannot leak a credential.
export function authLog(event: AuthLogEvent, sink: Sink = (line) => console.info(line), now: () => Date = () => new Date()): void {
  const line: Record<string, unknown> = { scope: "auth", ts: now().toISOString() };
  for (const key of LOG_KEYS) {
    const value = event[key];
    if (value === undefined) continue;
    const text = typeof value === "string" ? redact(value) : value;
    line[key] = key === "note" && typeof text === "string" ? text.slice(0, NOTE_MAX) : text;
  }
  sink(JSON.stringify(line));
}

export function userAgentClass(headers: Pick<Headers, "get">): string {
  return uaClass(detectEnvironment(headers.get("user-agent")));
}
