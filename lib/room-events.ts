import { BANNED } from "@/convex/lib/draft";
import { must } from "@/lib/must";

// Turns the Tavus messages that arrive on a video room's data channel into a live transcript for the notes page.
// Pure (imports only the draft card's BANNED guard for the speech guard below) so it is unit-tested against
// payloads captured from a real room (lib/room-events.test.ts).
//
// What a room sends (Daily "app-message" events, `data` is the object parsed here):
// - conversation.utterance.streaming: progressive text for one turn, with `final` and `is_interrupted`. When the visitor
//   interrupts Ming it holds only the words actually spoken, so it is the source of truth for the transcript.
// - conversation.utterance: the finished text of a turn. Used only when no streaming events arrived for that turn
//   (for example a message the visitor typed).
// Ming's events arrive twice, once as the legacy role "replica" and once as "pal", sharing one inference_id, so both
// map to the same line.

export type RoomSpeaker = "ming" | "visitor";

export type TranscriptLine = {
  id: string;
  who: RoomSpeaker;
  text: string;
  final: boolean;
  interrupted: boolean;
  // Highest streaming content_index applied, so a late or duplicate event cannot move a line backwards. -1 = not streamed.
  index: number;
};

export type RoomMessage =
  | { kind: "utterance"; id: string; who: RoomSpeaker; text: string }
  | { kind: "streaming"; id: string; who: RoomSpeaker; text: string; index: number; final: boolean; interrupted: boolean }
  | { kind: "tool_call"; arguments: Record<string, unknown> | null }
  | { kind: "other" };

// Display-side speech guard (FIX-04): Ming's price, date, effort and
// team-size phrases never reach the screen as text. The guarantee is exactly
// BANNED, the same guard as the draft card — nothing more, nothing less.
export type SpeechPart = { text: string; held: boolean };

// Mirrors the ending of the draft card's SAY.blocked ("...Ove confirms that
// in writing."). BANNED-clean by unit assertion in lib/room-events.test.ts.
export const HELD_SPEECH = "(Ove confirms that in writing.)";

// A kept neighbour that already says what the placeholder says: Ming pairs
// nearly every refusal with an "Ove confirms … in writing" sentence, which
// the placeholder would otherwise echo (UI review fix 1).
const OVE_WRITING = /\bove\b[^.!?]*\bin writing\b/i;

// Results per line object: applyRoomMessage replaces only the changed line,
// so cached entries for untouched lines stay valid, and nothing here mutates
// a line after it is cached.
const speechCache = new WeakMap<TranscriptLine, SpeechPart[]>();

// Splits text into sentences at a run of `.`, `!` or `?` followed by
// whitespace or the end of the text. The terminator stays with its sentence
// so clean parts render exactly as spoken. The boundary regex is local to
// each call (never shared lastIndex state) and uses lookahead only —
// lookbehind breaks older iOS Safari — and BANNED itself is never copied
// into a global regex, which would carry lastIndex between tests.
function splitSentences(text: string): string[] {
  const end = /[.!?]+(?=\s|$)/g;
  const out: string[] = [];
  let start = 0;
  let match: RegExpExecArray | null;
  while ((match = end.exec(text)) !== null) {
    out.push(text.slice(start, match.index + match[0].length));
    start = match.index + match[0].length;
  }
  out.push(text.slice(start));
  return out.map((sentence) => sentence.trim()).filter((sentence) => sentence.length > 0);
}

export function speechParts(line: TranscriptLine): SpeechPart[] {
  const cached = speechCache.get(line);
  if (cached) return cached;
  const parts = splitSpeech(line);
  speechCache.set(line, parts);
  return parts;
}

function splitSpeech(line: TranscriptLine): SpeechPart[] {
  // Only Ming's lines are guarded. The visitor's own words render verbatim,
  // including amounts, dates and durations.
  if (line.who !== "ming") return [{ text: line.text, held: false }];
  const sentences = splitSentences(line.text);
  // A clean line renders as one part equal to its text, terminators and all.
  if (sentences.length <= 1) {
    return BANNED.test(line.text) ? [{ text: HELD_SPEECH, held: true }] : [{ text: line.text, held: false }];
  }
  const parts: SpeechPart[] = [];
  for (const sentence of sentences) {
    if (BANNED.test(sentence)) {
      // Adjacent held sentences merge into one placeholder per held run.
      const last = parts[parts.length - 1];
      if (last === undefined || !last.held) parts.push({ text: HELD_SPEECH, held: true });
    } else {
      parts.push({ text: sentence, held: false });
    }
  }
  // Straddle defense: dropping held sentences must never assemble a banned
  // phrase from clean neighbours. With terminator-faithful fragments no
  // BANNED alternative can span a boundary (none contains sentence
  // punctuation), so this cannot trigger today; it holds the invariant even
  // if the guard ever widens past contiguous phrases.
  const kept = parts
    .filter((part) => !part.held)
    .map((part) => part.text)
    .join(" ");
  if (kept && BANNED.test(kept)) return [{ text: HELD_SPEECH, held: true }];
  // Echo drop (UI review fix 1): a held part whose immediate neighbour
  // already says what the placeholder says goes, so the refusal and its
  // follow-up never print twice. Only held parts go, so the invariant is
  // untouched, and a lone held part (the whole line) always stays, so no
  // turn disappears.
  if (parts.length > 1) {
    return parts.filter((part, index) => {
      if (!part.held) return true;
      const prev = parts[index - 1];
      const next = parts[index + 1];
      if (prev && !prev.held && OVE_WRITING.test(prev.text)) return false;
      if (next && !next.held && OVE_WRITING.test(next.text)) return false;
      return true;
    });
  }
  return parts;
}

// A call is at most an hour; this keeps a long one from growing the page without bound.
export const MAX_LINES = 200;
const MAX_TEXT = 4000;

const OTHER: RoomMessage = { kind: "other" };

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const str = (value: unknown) => (typeof value === "string" ? value : "");
const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);

// Tavus sends tool arguments as a JSON string. An object is accepted too. Anything else is dropped, never thrown.
function toolArguments(value: unknown): Record<string, unknown> | null {
  if (isRecord(value)) return value;
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function speakerOf(role: unknown): RoomSpeaker | null {
  if (role === "user") return "visitor";
  if (role === "pal" || role === "replica") return "ming";
  return null;
}

// One line per speaker per inference. A turn without an inference id falls back to its turn index.
function lineId(who: RoomSpeaker, message: Record<string, unknown>) {
  const inference = str(message.inference_id);
  if (inference) return `${who}:${inference}`;
  const turn = num(message.turn_idx);
  return turn === undefined ? "" : `${who}:turn${turn}`;
}

export function parseRoomMessage(payload: unknown): RoomMessage {
  if (!isRecord(payload)) return OTHER;
  const event = str(payload.event_type);
  const props = isRecord(payload.properties) ? payload.properties : {};

  if (event === "conversation.tool_call") {
    const name = str(props.name);
    // The transcript ignores tool calls. The arguments stay so the notes page can open the chapter she started.
    // The name only gates the event shape and is never carried: no tool-call name opens or closes anything.
    return name ? { kind: "tool_call", arguments: toolArguments(props.arguments) } : OTHER;
  }
  if (event !== "conversation.utterance" && event !== "conversation.utterance.streaming") return OTHER;

  const who = speakerOf(props.role);
  const text = str(props.speech).replace(/\s+/g, " ").trim().slice(0, MAX_TEXT);
  if (!who || !text) return OTHER;
  const id = lineId(who, payload);
  if (!id) return OTHER;

  if (event === "conversation.utterance") return { kind: "utterance", id, who, text };
  return {
    kind: "streaming",
    id,
    who,
    text,
    index: num(props.content_index) ?? 0,
    final: props.final === true,
    interrupted: props.is_interrupted === true,
  };
}

function cap(lines: TranscriptLine[]) {
  return lines.length > MAX_LINES ? lines.slice(lines.length - MAX_LINES) : lines;
}

export function applyRoomMessage(lines: TranscriptLine[], message: RoomMessage): TranscriptLine[] {
  if (message.kind !== "utterance" && message.kind !== "streaming") return lines;
  const at = lines.findIndex((line) => line.id === message.id);

  if (message.kind === "streaming") {
    if (at === -1) {
      return cap([...lines, { id: message.id, who: message.who, text: message.text, final: message.final, interrupted: message.interrupted, index: message.index }]);
    }
    const current = must(lines[at], "streamed line");
    // The same event delivered twice (replica and pal copies) or an older one arriving late changes nothing.
    if (message.index < current.index || (message.index === current.index && current.final)) return lines;
    const next = [...lines];
    next[at] = { ...current, text: message.text, final: current.final || message.final, interrupted: current.interrupted || message.interrupted, index: message.index };
    return next;
  }

  // A finished utterance: create the line if nothing streamed, otherwise keep the streamed words (they are what was
  // actually spoken) and just close the line.
  if (at === -1) return cap([...lines, { id: message.id, who: message.who, text: message.text, final: true, interrupted: false, index: -1 }]);
  const existing = must(lines[at], "utterance line");
  if (existing.final) return lines;
  const next = [...lines];
  next[at] = { ...existing, final: true };
  return next;
}

// Reads a Daily app-message event (`{ data }`) and applies it. Anything that is not a Tavus conversation message is ignored.
export function applyAppMessage(lines: TranscriptLine[], event: unknown): TranscriptLine[] {
  const data = isRecord(event) ? event.data : undefined;
  return applyRoomMessage(lines, parseRoomMessage(data));
}
