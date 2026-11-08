import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { icsInvite } from "./ics";
import { must } from "./must";

const START = new Date("2026-10-20T09:00:00Z");
const END = new Date("2026-10-20T09:30:00Z");

const base = {
  uid: "abc123",
  start: START,
  end: END,
  summary: "Intro call",
  description: "Join the call",
  organizer: "hello@spectrumweb.co",
};

describe("icsInvite line folding", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-01T00:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("leaves short fields unchanged and keeps CRLF joins", () => {
    const out = icsInvite({ ...base, url: "https://www.spectrumweb.co/meeting/abc" });
    expect(out).toBe(
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Spectrum Web Co//Intro call//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:abc123@spectrumweb.co",
        "DTSTAMP:20261001T000000Z",
        "DTSTART:20261020T090000Z",
        "DTEND:20261020T093000Z",
        "SUMMARY:Intro call",
        "DESCRIPTION:Join the call",
        "URL:https://www.spectrumweb.co/meeting/abc",
        "LOCATION:https://www.spectrumweb.co/meeting/abc",
        "ORGANIZER:mailto:hello@spectrumweb.co",
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n") + "\r\n",
    );
    expect(out.replace(/\r\n/g, "")).not.toContain("\n");
  });

  it("folds a 300-character ASCII description at 75 octets and unfolds to the original", () => {
    const description = "Plan your intro call. ".repeat(20).slice(0, 300);
    expect(description).toHaveLength(300);

    const out = icsInvite({ ...base, description });
    const lines = out.slice(0, -2).split("\r\n");
    const start = lines.findIndex((line) => line.startsWith("DESCRIPTION:"));
    const fieldLines = [must(lines[start], "DESCRIPTION line")];
    for (const line of lines.slice(start + 1)) {
      if (!line.startsWith(" ")) break;
      fieldLines.push(line);
    }

    expect(fieldLines.length).toBeGreaterThan(1);
    for (const line of lines) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    for (const line of fieldLines.slice(0, -1)) expect(new TextEncoder().encode(line).length).toBe(75);
    for (const line of fieldLines.slice(1)) expect(line.startsWith(" ")).toBe(true);

    expect(out.replace(/\r\n /g, "").split("\r\n")).toContain(`DESCRIPTION:${description}`);
  });

  it("never splits a multi-byte code point when folding accented text and emoji", () => {
    const description = "Café résumé naïve 🎉 Zoë 👩‍💻 — ünïcödé ✔ Ça va? 日本語のテキスト 🚀🚀🚀 ".repeat(4);

    const out = icsInvite({ ...base, description });
    const lines = out.slice(0, -2).split("\r\n");

    for (const line of lines) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
      // A split code point leaves a lone surrogate (UTF-16 split) or U+FFFD
      // (byte split). TextEncoder silently swaps a lone surrogate for U+FFFD,
      // so the round trip must give back the exact line, not merely decode.
      expect(line).not.toContain("\uFFFD");
      expect(new TextDecoder("utf-8", { fatal: true }).decode(new TextEncoder().encode(line))).toBe(line);
    }

    expect(out.replace(/\r\n /g, "").split("\r\n")).toContain(`DESCRIPTION:${description}`);
  });

  it("escapes a lone CR like CRLF and LF so no raw break can end a content line", () => {
    const out = icsInvite({ ...base, description: "first\rsecond\r\nthird\nfourth" });
    expect(out.replace(/\r\n/g, "")).not.toContain("\r");
    expect(out.replace(/\r\n /g, "").split("\r\n")).toContain("DESCRIPTION:first\\nsecond\\nthird\\nfourth");
  });
});
