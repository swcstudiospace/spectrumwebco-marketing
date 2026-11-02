import { describe, expect, it } from "vitest";
import { voiceAgentInstructions, voiceAgentReady, voiceAgentSession, voiceAgentTools } from "./voice-agent";
import { VOICE_PROMPT_TOKEN_LIMIT } from "./preflight";

describe("phone voice agent", () => {
  it("follows the PAL call flow and stays under the phone prompt budget", () => {
    const text = voiceAgentInstructions("Ada", "intake");
    const ready = voiceAgentReady(text);
    expect(ready.ok).toBe(true);
    expect(ready.missing).toEqual([]);
    expect(ready.tokens).toBeLessThan(VOICE_PROMPT_TOKEN_LIMIT);
    expect(text).toContain("Question checklist");
    expect(text).toContain("calling Ada");
    expect(text).toContain("No price list");
    expect(text).not.toContain("built on Tavus");
  });

  it("attaches file search only when a collection id is supplied", () => {
    expect(voiceAgentTools("").every((tool) => tool.type === "function")).toBe(true);
    const session = voiceAgentSession({ name: "Ada", topic: "intake", collectionId: "col_1" });
    const search = session.tools.find((tool) => tool.type === "file_search");
    expect(search && "vector_store_ids" in search && search.vector_store_ids.includes("col_1")).toBe(true);
  });
});

  it("only promises a plan text when a catalogue plan is saved", () => {
    const text = voiceAgentInstructions("Ada", "hiring");
    expect(text).toContain("catalogue plan id was saved");
    expect(text).toContain("Recruiting, Social Narratives");
    expect(text).toMatch(/send_plan_text only for a caller who agreed to plan texts and has a saved catalogue plan id/);
  });
