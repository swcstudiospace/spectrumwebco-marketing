import { describe, expect, it } from "vitest";
import { BANNED, SAY } from "@/convex/lib/draft";
import { must } from "@/lib/must";
import { applyAppMessage, applyRoomMessage, HELD_SPEECH, MAX_LINES, parseRoomMessage, speakerOf, speechParts, type TranscriptLine } from "@/lib/room-events";

// Payload layouts below are copied from a real browser-room call (field names and nesting as Tavus sent them; speech trimmed).
const INFERENCE = "8438c6ef-b4fd-4bb5-9d52-99d0da1d594f";
const base = { conversation_id: "c12096f0bbb654db", message_type: "conversation", inference_id: INFERENCE, turn_idx: 2 };
const streaming = (role: string, index: number, speech: string, extra: Record<string, unknown> = {}) => ({
  ...base,
  event_type: "conversation.utterance.streaming",
  properties: { content_index: index, final: false, is_interrupted: false, participant_id: "p3d4964b89c3", participant_name: "Ming Chen", role, speech, ...extra },
});
const utterance = (role: string, speech: string, inference = INFERENCE) => ({
  ...base,
  inference_id: inference,
  event_type: "conversation.utterance",
  properties: { participant_id: "p3d4964b89c3", participant_name: "Ming Chen", role, speech },
});
const feed = (payloads: unknown[], from: TranscriptLine[] = []) => payloads.reduce<TranscriptLine[]>((lines, payload) => applyAppMessage(lines, { data: payload }), from);

describe("speakerOf", () => {
  it("maps Tavus roles to the two people on the call, including the legacy replica role", () => {
    expect(speakerOf("user")).toBe("visitor");
    expect(speakerOf("pal")).toBe("ming");
    expect(speakerOf("replica")).toBe("ming");
    expect(speakerOf("system")).toBeNull();
    expect(speakerOf(undefined)).toBeNull();
  });
});

describe("parseRoomMessage", () => {
  it("reads a streaming event", () => {
    expect(parseRoomMessage(streaming("pal", 3, "The draft keeps the first release narrow.", { final: true, is_interrupted: true }))).toEqual({
      kind: "streaming",
      id: `ming:${INFERENCE}`,
      who: "ming",
      text: "The draft keeps the first release narrow.",
      index: 3,
      final: true,
      interrupted: true,
    });
  });

  it("reads a finished utterance and a visitor turn", () => {
    expect(parseRoomMessage(utterance("replica", "  Hi   there  "))).toEqual({ kind: "utterance", id: `ming:${INFERENCE}`, who: "ming", text: "Hi there" });
    expect(parseRoomMessage(utterance("user", "We want a members dashboard", "abc"))).toMatchObject({ who: "visitor", id: "visitor:abc" });
  });

  it("falls back to the turn index when there is no inference id", () => {
    const payload = { ...utterance("user", "Hello"), inference_id: undefined, turn_idx: 4 };
    expect(parseRoomMessage(payload)).toMatchObject({ id: "visitor:turn4" });
    expect(parseRoomMessage({ ...payload, turn_idx: undefined })).toEqual({ kind: "other" });
  });

  it("keeps a tool call's parsed arguments without carrying its name", () => {
    const call = { ...base, event_type: "conversation.tool_call", properties: { name: "present_document", arguments: '{"document_id":"df-343eb12a328d","page":1}' } };
    expect(parseRoomMessage(call)).toEqual({ kind: "tool_call", arguments: { document_id: "df-343eb12a328d", page: 1 } });
    expect(parseRoomMessage({ ...call, properties: { name: "present_document", arguments: { page: 2 } } })).toEqual({
      kind: "tool_call",
      arguments: { page: 2 },
    });
    expect(parseRoomMessage({ ...call, properties: { name: "present_document", arguments: "not json" } })).toEqual({
      kind: "tool_call",
      arguments: null,
    });
    expect(parseRoomMessage({ ...call, properties: { name: "" } })).toEqual({ kind: "other" });
  });

  it("ignores everything else without throwing", () => {
    expect(parseRoomMessage(null)).toEqual({ kind: "other" });
    expect(parseRoomMessage("text")).toEqual({ kind: "other" });
    expect(parseRoomMessage([])).toEqual({ kind: "other" });
    expect(parseRoomMessage({ event_type: "conversation.started_speaking", properties: { role: "pal" } })).toEqual({ kind: "other" });
    expect(parseRoomMessage({ event_type: "conversation.guardrail.violated", properties: { guardrail: "x", reason: "y" } })).toEqual({ kind: "other" });
    expect(parseRoomMessage(utterance("pal", "   "))).toEqual({ kind: "other" });
    expect(parseRoomMessage(utterance("system", "hello"))).toEqual({ kind: "other" });
    expect(parseRoomMessage({ event_type: "conversation.utterance", properties: null })).toEqual({ kind: "other" });
  });
});

describe("applyRoomMessage", () => {
  it("grows one line as streaming text arrives, and closes it on the final event", () => {
    const lines = feed([streaming("pal", 0, "The draft"), streaming("pal", 1, "The draft keeps"), streaming("pal", 2, "The draft keeps the first release narrow.", { final: true })]);
    expect(lines).toEqual([{ id: `ming:${INFERENCE}`, who: "ming", text: "The draft keeps the first release narrow.", final: true, interrupted: false, index: 2 }]);
  });

  it("collapses the legacy replica copy and the pal copy of the same event into one line", () => {
    const lines = feed([streaming("replica", 0, "Absolutely,"), streaming("pal", 0, "Absolutely,"), streaming("replica", 1, "Absolutely, Sam."), streaming("pal", 1, "Absolutely, Sam.")]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ text: "Absolutely, Sam.", index: 1, final: false });
  });

  it("does not move a line backwards when an older event arrives late, or after the line is final", () => {
    const lines = feed([streaming("pal", 2, "one two three"), streaming("pal", 1, "one two"), streaming("pal", 3, "one two three four", { final: true }), streaming("pal", 3, "something else", { final: true }), streaming("pal", 2, "one two three")]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ text: "one two three four", final: true, index: 3 });
  });

  it("keeps only the words actually spoken when the visitor interrupts, even if the finished utterance is longer", () => {
    const lines = feed([
      streaming("pal", 0, "The draft keeps"),
      streaming("pal", 1, "The draft keeps the first", { final: true, is_interrupted: true }),
      utterance("pal", "The draft keeps the first release deliberately narrow, with one role and one screen."),
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ text: "The draft keeps the first", final: true, interrupted: true });
  });

  it("creates a finished line from an utterance that was never streamed, such as a typed message", () => {
    const lines = feed([utterance("user", "Could you pull up the member dashboard plan?", "typed1")]);
    expect(lines).toEqual([{ id: "visitor:typed1", who: "visitor", text: "Could you pull up the member dashboard plan?", final: true, interrupted: false, index: -1 }]);
    expect(feed([utterance("user", "Could you pull up the member dashboard plan?", "typed1")], lines)).toBe(lines);
  });

  it("keeps the visitor and Ming as separate lines in the order they spoke", () => {
    const lines = feed([utterance("user", "Hello Ming", "a"), streaming("pal", 0, "Hi Sam", { final: true }), utterance("user", "Show me a plan", "b")]);
    expect(lines.map((line) => [line.who, line.text])).toEqual([
      ["visitor", "Hello Ming"],
      ["ming", "Hi Sam"],
      ["visitor", "Show me a plan"],
    ]);
  });

  it("leaves lines untouched for messages it does not use", () => {
    const lines = feed([utterance("user", "Hello", "a")]);
    expect(applyRoomMessage(lines, { kind: "other" })).toBe(lines);
    expect(applyRoomMessage(lines, { kind: "tool_call", arguments: { document_id: "df-343eb12a328d", page: 1 } })).toBe(lines);
    expect(applyAppMessage(lines, { data: { event_type: "conversation.started_speaking" } })).toBe(lines);
    expect(applyAppMessage(lines, "not an event")).toBe(lines);
  });

  it("never lets a long call grow the transcript past the cap, dropping the oldest lines", () => {
    const payloads = Array.from({ length: MAX_LINES + 25 }, (_, n) => utterance("user", `line ${n}`, `id${n}`));
    const lines = feed(payloads);
    expect(lines).toHaveLength(MAX_LINES);
    expect(must(lines[0], "first line").text).toBe("line 25");
    expect(must(lines[lines.length - 1], "last line").text).toBe(`line ${MAX_LINES + 24}`);
  });

  it("does not mutate the previous state", () => {
    const first = feed([streaming("pal", 0, "Hello")]);
    const snapshot = JSON.stringify(first);
    applyAppMessage(first, { data: streaming("pal", 1, "Hello there") });
    expect(JSON.stringify(first)).toBe(snapshot);
  });
});

describe("speechParts", () => {
  const ming = (text: string, over: Partial<TranscriptLine> = {}): TranscriptLine => ({
    id: "ming:test",
    who: "ming",
    text,
    final: true,
    interrupted: false,
    index: -1,
    ...over,
  });
  const visitor = (text: string): TranscriptLine => ({ ...ming(text), id: "visitor:test", who: "visitor" });

  it("holds one banned Ming sentence to the exact placeholder", () => {
    expect(HELD_SPEECH).toBe("(Ove confirms that in writing.)");
    expect(BANNED.test(HELD_SPEECH)).toBe(false);
    expect(speechParts(ming("The first slice takes about two weeks."))).toEqual([{ text: HELD_SPEECH, held: true }]);
    expect(speechParts(ming("The first slice takes about two weeks. Shall we look at the first slice?"))).toEqual([
      { text: HELD_SPEECH, held: true },
      { text: "Shall we look at the first slice?", held: false },
    ]);
  });

  it("renders a clean line as one part equal to its text", () => {
    expect(speechParts(ming("Then Ove confirms the plan in writing."))).toEqual([
      { text: "Then Ove confirms the plan in writing.", held: false },
    ]);
    expect(speechParts(ming("We could start with the intake form."))).toEqual([
      { text: "We could start with the intake form.", held: false },
    ]);
  });

  it("holds any Ming sentence naming a month, weekday or quarter, and May only as a date", () => {
    for (const text of [
      "We could ship by March.",
      "I will check that next Tuesday.",
      "Let's talk Tuesday.",
      "We meet on Fridays.",
      "We aim for Q3.",
      "We could ship by May.",
      "Ove follows up May 3.",
      "The review is on the 3rd of May.",
      "Costs vary.",
      "The pricing comes in writing.",
      "Mar 3 is the demo.",
    ]) {
      expect(speechParts(ming(text)), text).toEqual([{ text: HELD_SPEECH, held: true }]);
    }
    for (const text of ["We may start with the API.", "Use the sat nav for the field team."]) {
      expect(speechParts(ming(text)), text).toEqual([{ text, held: false }]);
    }
  });

  it("passes visitor lines through verbatim, including amounts and dates", () => {
    expect(speechParts(visitor("Our budget is about $50k."))).toEqual([{ text: "Our budget is about $50k.", held: false }]);
    expect(speechParts(visitor("We could ship by March, maybe May 3."))).toEqual([
      { text: "We could ship by March, maybe May 3.", held: false },
    ]);
    expect(speechParts(visitor("The first slice takes about two weeks."))).toEqual([
      { text: "The first slice takes about two weeks.", held: false },
    ]);
  });

  it("merges adjacent held sentences and keeps clean ones separate", () => {
    expect(
      speechParts(ming("Thanks for joining. That would cost around $40k. It is a team of three. Shall we look at the first slice?")),
    ).toEqual([
      { text: "Thanks for joining.", held: false },
      { text: HELD_SPEECH, held: true },
      { text: "Shall we look at the first slice?", held: false },
    ]);
    // A clean sentence between two held ones stays its own part.
    expect(speechParts(ming("It costs $40k. Thanks for joining. It is a team of three."))).toEqual([
      { text: HELD_SPEECH, held: true },
      { text: "Thanks for joining.", held: false },
      { text: HELD_SPEECH, held: true },
    ]);
  });

  it("keeps separate parts when the kept text is clean (straddle check passes through)", () => {
    // The whole-line hold below only fires when dropping held sentences
    // would assemble a banned phrase from clean neighbours. With
    // terminator-faithful fragments no BANNED alternative can span a
    // boundary, so a mixed line keeps its parts here.
    expect(speechParts(ming("We could start with the intake form. The first slice takes about two weeks."))).toEqual([
      { text: "We could start with the intake form.", held: false },
      { text: HELD_SPEECH, held: true },
    ]);
    expect(speechParts(ming("We could ship by March. Shall we look at the first slice?"))).toEqual([
      { text: HELD_SPEECH, held: true },
      { text: "Shall we look at the first slice?", held: false },
    ]);
  });

  it("flips a growing streaming line to held exactly when the banned word arrives", () => {
    const growing = feed([streaming("pal", 0, "The first slice takes about two")]);
    expect(speechParts(must(growing[0], "growing line"))).toEqual([{ text: "The first slice takes about two", held: false }]);
    const held = feed([streaming("pal", 1, "The first slice takes about two weeks", { final: true })], growing);
    expect(speechParts(must(held[0], "held line"))).toEqual([{ text: HELD_SPEECH, held: true }]);
  });

  it("never leaves BANNED-matching text in a rendered non-held part (Finding 6 sweep)", () => {
    const probes = [
      "The first slice takes about two weeks.",
      "Ove follows up this week.",
      "That would cost around $40k.",
      "We could ship by March.",
      "A first-rate stack.",
      "It is a team of three.",
      "Roughly 1.5m in revenue.",
      "We need three engineers.",
      "I will check that next Tuesday.",
      "Ove confirms this in writing.",
      "(Ove confirms this in writing.)",
      "Costs vary.",
      "about 6 sprints",
      "2026-10-13",
      "We start this May. Shall we look at the first slice?",
      "We aim for Q3, then the 3rd of May.",
      "Mar 3 is the demo. The pricing comes in writing.",
    ];
    for (const text of probes) {
      const rendered = speechParts(ming(text))
        .filter((part) => !part.held)
        .map((part) => part.text)
        .join(" ");
      expect(BANNED.test(rendered), text).toBe(false);
    }
  });

  it("holds the accepted over-block trio to one held part each", () => {
    for (const text of ["Ove follows up this week.", "A first-rate stack.", "Do you have a rough cost in mind?"]) {
      expect(speechParts(ming(text)), text).toEqual([{ text: HELD_SPEECH, held: true }]);
    }
  });

  it("caches per line object without mutating it", () => {
    const line = ming("The first slice takes about two weeks.");
    const snapshot = JSON.stringify(line);
    expect(speechParts(line)).toBe(speechParts(line));
    expect(JSON.stringify(line)).toBe(snapshot);
  });
});

describe("speechParts echo drop (UI review fix 1)", () => {
  const ming = (text: string): TranscriptLine => ({
    id: "ming:echo",
    who: "ming",
    text,
    final: true,
    interrupted: false,
    index: -1,
  });

  it("renders SAY.blocked as exactly one kept part, with no placeholder echo", () => {
    expect(speechParts(ming(SAY.blocked))).toEqual([{ text: "Ove confirms that in writing.", held: false }]);
  });

  it("drops the placeholder when the next sentence already says it", () => {
    expect(speechParts(ming("The first slice takes about two weeks. Then Ove confirms the plan in writing."))).toEqual([
      { text: "Then Ove confirms the plan in writing.", held: false },
    ]);
  });

  it("drops the placeholder when the previous sentence already says it", () => {
    expect(speechParts(ming("Ove confirms that in writing. That would cost around $40k."))).toEqual([
      { text: "Ove confirms that in writing.", held: false },
    ]);
  });

  it("keeps the placeholder next to an unrelated clean sentence", () => {
    expect(speechParts(ming("That would cost around $40k. Shall we look at the first slice?"))).toEqual([
      { text: HELD_SPEECH, held: true },
      { text: "Shall we look at the first slice?", held: false },
    ]);
  });

  it("keeps the placeholder on a fully held line", () => {
    expect(speechParts(ming("That would cost around $40k."))).toEqual([{ text: HELD_SPEECH, held: true }]);
  });
});

describe("transcript path guard (FIX-04)", () => {
  const ming = (text: string) => feed([utterance("pal", text)]);

  it("hides a banned Ming line that arrives over the data channel", () => {
    const lines = ming("The first slice takes about two weeks.");
    expect(speechParts(must(lines[0], "ming line"))).toEqual([{ text: HELD_SPEECH, held: true }]);
  });

  it("hides a banned Ming line while it streams, once the banned words arrive", () => {
    const lines = feed([
      streaming("pal", 0, "We could start with the intake form."),
      streaming("pal", 1, "We could start with the intake form. That would cost around $40k."),
    ]);
    expect(speechParts(must(lines[0], "streamed line"))).toEqual([
      { text: "We could start with the intake form.", held: false },
      { text: HELD_SPEECH, held: true },
    ]);
  });

  it("renders a clean Ming line verbatim", () => {
    const lines = ming("We could start with the intake form.");
    expect(speechParts(must(lines[0], "ming line"))).toEqual([{ text: "We could start with the intake form.", held: false }]);
  });

  it("leaves the stored line text untouched, so the guard only changes what is displayed", () => {
    const raw = "The first slice takes about two weeks.";
    const lines = ming(raw);
    expect(must(lines[0], "ming line").text).toBe(raw);
    expect(must(lines[0], "ming line").who).toBe("ming");
  });

  it("never holds the visitor's own words, even when they carry a banned phrase", () => {
    const lines = feed([utterance("user", "Our budget is about $50k.")]);
    expect(speechParts(must(lines[0], "visitor line"))).toEqual([{ text: "Our budget is about $50k.", held: false }]);
  });
});
