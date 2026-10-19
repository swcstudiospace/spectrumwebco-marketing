import { beforeEach, describe, expect, it } from "vitest";
import { authorised, readToolBody, toolText } from "./tavus-tool-body";
import { legacyTavusKey, siteKey } from "./tavus";

beforeEach(() => {
  process.env.SITE_SERVER_SECRET = "tool-body-test-secret";
});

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

describe("authorised", () => {
  const url = "https://www.spectrumweb.co/api/tavus/tools/capture-beat";
  const withQuery = (key?: string) => {
    const u = new URL(url);
    if (key !== undefined) u.searchParams.set("key", key);
    return new Request(u, { method: "POST" });
  };
  const withHeader = (key?: string) => new Request(url, { method: "POST", headers: key === undefined ? {} : { "x-site-key": key } });

  it("accepts the header carrier with either key", () => {
    expect(authorised(withHeader(siteKey("tavus")))).toBe(true);
    expect(authorised(withHeader(legacyTavusKey()))).toBe(true);
  });

  it("accepts the query carrier with either key", () => {
    expect(authorised(withQuery(siteKey("tavus")))).toBe(true);
    expect(authorised(withQuery(legacyTavusKey()))).toBe(true);
  });

  it("rejects a missing or wrong key in both carriers", () => {
    expect(authorised(withQuery())).toBe(false);
    expect(authorised(withQuery("nope"))).toBe(false);
    expect(authorised(withHeader())).toBe(false);
    expect(authorised(withHeader("nope"))).toBe(false);
  });
});
