import { describe, expect, it } from "vitest";
import { readToolBody, toolText } from "./tavus-tool-body";

describe("readToolBody", () => {
  it("reads a Tavus arguments string and the conversation id", () => {
    expect(readToolBody({ conversation_id: "conv1", arguments: JSON.stringify({ beat: "goal", text: "Ship it" }) })).toEqual({
      conversationId: "conv1",
      args: { conversation_id: "conv1", beat: "goal", text: "Ship it" },
    });
  });

  it("returns an empty body for junk", () => {
    expect(readToolBody(null)).toEqual({ conversationId: "", args: {} });
    expect(readToolBody({ arguments: "not-json" }).conversationId).toBe("");
    expect(toolText(1)).toBe("");
    expect(toolText("pace")).toBe("pace");
  });
});
