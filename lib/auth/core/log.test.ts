import { describe, expect, it } from "vitest";
import { authLog, redact, REF_PATTERN, refId, userAgentClass, type AuthLogEvent } from "./log";
import { must } from "../../must";

const JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";
const ETH = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
const SOL = "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV";
const SIGNATURE = `0x${"ab12".repeat(32)}1b`;
const SENSITIVE = [JWT, ETH, SOL, SIGNATURE, "ove@spectrumweb.co", "+61412345678", "0412 345 678", "61412345678", "a".repeat(40), "sb-token_AbCdEfGhIjKlMnOpQrStUvWxYz0123456789", "f".repeat(64)];

function lines(event: AuthLogEvent) {
  const out: string[] = [];
  authLog(event, (line) => out.push(line), () => new Date("2026-10-28T00:00:00Z"));
  return out;
}

// Hostile callers can pass anything; the log must still be safe.
const hostile = (fields: Record<string, unknown>) => ({ event: "sign_in", outcome: "failure", ...fields }) as unknown as AuthLogEvent;

describe("redact", () => {
  it.each(SENSITIVE)("removes %s", (value) => {
    expect(redact(`before ${value} after`)).not.toContain(value);
    expect(redact(value)).toBe("[redacted]");
  });

  it("removes a secret embedded in a sentence and keeps the rest", () => {
    const out = redact(`wallet ${ETH} failed for ove@spectrumweb.co on retry`);
    expect(out).toBe("wallet [redacted] failed for [redacted] on retry");
  });

  it("leaves ordinary codes, references and classes alone", () => {
    for (const ok of ["otp_invalid", "ab23cd45", "ios-safari", "android-android_webview", "+61 4** *** 678", "rate_limited"]) expect(redact(ok)).toBe(ok);
  });
});

describe("authLog", () => {
  it("writes one JSON line with the documented fields and an ISO timestamp", () => {
    const [line, ...rest] = lines({ event: "sign_in", method: "wallet", outcome: "failure", code: "request_rejected", uaClass: "ios-safari", ref: "abcd2345", status: 400 });
    expect(rest).toEqual([]);
    expect(JSON.parse(must(line, "log line"))).toEqual({
      scope: "auth",
      ts: "2026-10-28T00:00:00.000Z",
      event: "sign_in",
      method: "wallet",
      outcome: "failure",
      code: "request_rejected",
      uaClass: "ios-safari",
      ref: "abcd2345",
      status: 400,
    });
  });

  it("omits undefined values and drops keys outside the closed set", () => {
    const [line] = lines(hostile({ method: undefined, extra: "x", cookie: "session=1" }));
    expect(Object.keys(JSON.parse(must(line, "log line")))).toEqual(["scope", "ts", "event", "outcome"]);
  });

  it("never lets a credential-shaped value through any string field", () => {
    for (const value of SENSITIVE) {
      const [line] = lines(hostile({ code: value, ref: value, uaClass: value, note: value }));
      expect(line).not.toContain(value);
    }
  });

  it("keeps a correctly masked phone number in the note but drops a full one", () => {
    const [masked] = lines({ event: "notice", outcome: "info", note: "otp send to +61 4** *** 678" });
    expect(JSON.parse(must(masked, "masked log line")).note).toBe("otp send to +61 4** *** 678");
    for (const full of ["+61412345678", "0412 345 678", "61412345678", "ove@spectrumweb.co", ETH, JWT]) {
      const [line] = lines({ event: "notice", outcome: "info", note: `otp send to ${full}` });
      expect(line).not.toContain(full);
    }
  });

  it("limits the note to 48 characters after redaction", () => {
    const [line] = lines({ event: "notice", outcome: "info", note: "otp sent ".repeat(30) });
    expect(JSON.parse(must(line, "log line")).note).toHaveLength(48);
  });

  it("keeps status a number", () => {
    expect(JSON.parse(must(lines({ event: "callback", outcome: "info", status: 302 })[0], "log line")).status).toBe(302);
  });
});

describe("refId", () => {
  it("is 8 base32 characters and does not repeat", () => {
    const ids = new Set(Array.from({ length: 1000 }, () => refId()));
    expect(ids.size).toBe(1000);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z2-7]{8}$/);
      expect(id).toMatch(REF_PATTERN);
    }
  });

  it("works with a deterministic source and without crypto", () => {
    expect(refId(() => new Uint8Array(8))).toBe("aaaaaaaa");
    expect(refId(() => new Uint8Array(8).fill(255))).toBe("77777777");
    const real = globalThis.crypto;
    Object.defineProperty(globalThis, "crypto", { value: undefined, configurable: true });
    try {
      expect(refId()).toMatch(/^[a-z2-7]{8}$/);
    } finally {
      Object.defineProperty(globalThis, "crypto", { value: real, configurable: true });
    }
  });
});

describe("userAgentClass", () => {
  it("classifies the request user agent and never echoes it", () => {
    const ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1";
    expect(userAgentClass(new Headers({ "user-agent": ua }))).toBe("ios-safari");
    expect(userAgentClass(new Headers())).toBe("other-other");
  });
});
