import { describe, expect, it } from "vitest";
import { applyAppMessage, applyRoomMessage, MAX_LINES, parseRoomMessage, speakerOf, type TranscriptLine } from "@/lib/room-events";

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

  it("keeps a tool call's name and its parsed arguments", () => {
    const call = { ...base, event_type: "conversation.tool_call", properties: { name: "canvas_show_page", arguments: '{"document_id":"df-343eb12a328d","page":1}' } };
    expect(parseRoomMessage(call)).toEqual({ kind: "tool_call", name: "canvas_show_page", arguments: { document_id: "df-343eb12a328d", page: 1 } });
    expect(parseRoomMessage({ ...call, properties: { name: "canvas_show_page", arguments: { page: 2 } } })).toEqual({
      kind: "tool_call",
      name: "canvas_show_page",
      arguments: { page: 2 },
    });
    expect(parseRoomMessage({ ...call, properties: { name: "canvas_stop", arguments: "not json" } })).toEqual({
      kind: "tool_call",
      name: "canvas_stop",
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
    expect(applyRoomMessage(lines, { kind: "tool_call", name: "canvas_show_page", arguments: { document_id: "df-343eb12a328d", page: 1 } })).toBe(lines);
    expect(applyAppMessage(lines, { data: { event_type: "conversation.started_speaking" } })).toBe(lines);
    expect(applyAppMessage(lines, "not an event")).toBe(lines);
  });

  it("never lets a long call grow the transcript past the cap, dropping the oldest lines", () => {
    const payloads = Array.from({ length: MAX_LINES + 25 }, (_, n) => utterance("user", `line ${n}`, `id${n}`));
    const lines = feed(payloads);
    expect(lines).toHaveLength(MAX_LINES);
    expect(lines[0].text).toBe("line 25");
    expect(lines[lines.length - 1].text).toBe(`line ${MAX_LINES + 24}`);
  });

  it("does not mutate the previous state", () => {
    const first = feed([streaming("pal", 0, "Hello")]);
    const snapshot = JSON.stringify(first);
    applyAppMessage(first, { data: streaming("pal", 1, "Hello there") });
    expect(JSON.stringify(first)).toBe(snapshot);
  });
});
