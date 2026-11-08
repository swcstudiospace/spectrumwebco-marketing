const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
// Every line break is escaped as \n, including a lone CR, so no raw break can end a content line.
const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");

const MAX_LINE_OCTETS = 75;

// UTF-8 octet length of one code point; a lone surrogate encodes as U+FFFD (3 octets).
const utf8Octets = (ch: string) => {
  const cp = ch.codePointAt(0) ?? 0;
  return cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
};

// RFC 5545 section 3.1: fold at 75 octets. Continuation lines start with one space and carry up to 74 octets. Code points are never split.
const foldContentLine = (line: string): string[] => {
  const physical: string[] = [];
  let current = "";
  let used = 0;
  let limit = MAX_LINE_OCTETS;
  for (const ch of line) {
    const size = utf8Octets(ch);
    if (used + size > limit) {
      physical.push(current);
      current = "";
      used = 0;
      limit = MAX_LINE_OCTETS - 1;
    }
    current += ch;
    used += size;
  }
  physical.push(current);
  return physical.map((segment, i) => (i === 0 ? segment : ` ${segment}`));
};

export function icsInvite(input: { uid: string; start: Date; end: Date; summary: string; description: string; url?: string; organizer: string }) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Spectrum Web Co//Intro call//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${input.uid}@spectrumweb.co`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(input.start)}`,
    `DTEND:${stamp(input.end)}`,
    `SUMMARY:${esc(input.summary)}`,
    `DESCRIPTION:${esc(input.description)}`,
    ...(input.url ? [`URL:${input.url}`, `LOCATION:${esc(input.url)}`] : []),
    `ORGANIZER:mailto:${input.organizer}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.flatMap(foldContentLine).join("\r\n") + "\r\n";
}
