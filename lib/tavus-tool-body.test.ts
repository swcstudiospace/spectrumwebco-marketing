import { beforeEach, describe, expect, it, vi } from "vitest";
import { authorised, loadTool, readToolBody, readToolRequest, toolText } from "./tavus-tool-body";
import { TAVUS_BILLING, TAVUS_RATE_LIMITED } from "@/convex/lib/draft";
import { legacyTavusKey, siteKey } from "./tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";

const call = vi.mocked(convexCall);

beforeEach(() => {
  process.env.SITE_SERVER_SECRET = "tool-body-test-secret";
});

beforeEach(() => {
  call.mockReset();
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

const limit = 32 * 1024;
const encoder = new TextEncoder();
const requestUrl = "https://www.spectrumweb.co/api/tavus/tools/capture-beat";
const empty = { ok: true, conversationId: "", args: {} };

function jsonRequest(text: string, contentType?: string) {
  return new Request(requestUrl, {
    method: "POST",
    headers: contentType === undefined ? {} : { "content-type": contentType },
    body: encoder.encode(text),
  });
}

function streamed(chunks: Uint8Array[], headers: Record<string, string> = {}, rejectCancel = false) {
  let pulls = 0;
  const cancel = vi.fn(() => rejectCancel ? Promise.reject(new Error("cancel failed")) : undefined);
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const chunk = chunks[pulls++];
      if (chunk) controller.enqueue(chunk);
      else controller.close();
    },
    cancel,
  }, { highWaterMark: 0 });
  const request = new Request(requestUrl, { method: "POST", headers, body, duplex: "half" } as RequestInit);
  return { request, body, cancel, pulls: () => pulls };
}

describe("readToolRequest (AC-1/AC-2)", () => {
  it.each([undefined, "application/json", "text/plain", "application/x-www-form-urlencoded"])(
    "parses native JSON regardless of content-type %s",
    async (contentType) => {
      const args = { conversation_id: "conv1", consent: true, text: "Ship it" };
      const request = jsonRequest(JSON.stringify(args), contentType);
      expect(await readToolRequest(request)).toEqual({ ok: true, conversationId: "conv1", args });
      expect(request.bodyUsed).toBe(true);
      expect(request.body?.locked).toBe(false);
    },
  );

  it.each(["top-level", "arguments object", "arguments string", "args object", "args string"])(
    "preserves the %s envelope and native consent",
    async (envelope) => {
      const fields = { conversationId: "camel", consent: true, text: "nested" };
      const body = envelope === "top-level" ? fields : {
        text: "outer",
        consent: "true",
        [envelope.startsWith("arguments") ? "arguments" : "args"]: envelope.endsWith("string") ? JSON.stringify(fields) : fields,
      };
      expect(await readToolRequest(jsonRequest(JSON.stringify(body)))).toEqual({
        ok: true, conversationId: "camel", args: fields,
      });
    },
  );

  it("keeps arguments-before-args and nested-before-top-level precedence without mutating pure input", async () => {
    const body = {
      conversation_id: "outer",
      consent: false,
      text: "outer",
      arguments: { conversation_id: "nested", consent: true, text: "nested" },
      args: { conversation_id: "ignored", consent: false },
    };
    const expected = { conversationId: "nested", args: { conversation_id: "nested", consent: true, text: "nested" } };
    expect(readToolBody(body)).toEqual(expected);
    expect(body.arguments).toEqual({ conversation_id: "nested", consent: true, text: "nested" });
    expect(body.args).toEqual({ conversation_id: "ignored", consent: false });
    expect(await readToolRequest(jsonRequest(JSON.stringify(body)))).toEqual({ ok: true, ...expected });
  });

  it("falls back from null arguments to args, preserving the snake-case conversation alias priority", async () => {
    const body = { conversation_id: "snake", conversationId: "camel", arguments: null, args: { consent: true } };
    expect(await readToolRequest(jsonRequest(JSON.stringify(body)))).toEqual({
      ok: true, conversationId: "snake", args: { conversation_id: "snake", conversationId: "camel", consent: true },
    });
  });

  it.each([true, false, "true", "false", 1, null])("does not coerce consent %s", async (consent) => {
    expect(await readToolRequest(jsonRequest(JSON.stringify({ conversation_id: "conv1", arguments: { consent } })))).toEqual({
      ok: true, conversationId: "conv1", args: { conversation_id: "conv1", consent },
    });
  });

  it.each(["not-json", "null", "[]", "42", '"text"'])("retains top-level fields for invalid nested arguments %s", async (argumentsText) => {
    const body = { conversation_id: "conv1", text: "outer", arguments: argumentsText, args: { text: "ignored" } };
    expect(await readToolRequest(jsonRequest(JSON.stringify(body)))).toEqual({
      ok: true, conversationId: "conv1", args: { conversation_id: "conv1", text: "outer" },
    });
  });

  it.each(["", "{", "consent=true", "null", "[]", "true", "42", '"text"'])(
    "keeps the empty-parser result for malformed or non-record body %s",
    async (text) => {
      expect(await readToolRequest(jsonRequest(text, "application/x-www-form-urlencoded"))).toEqual(empty);
    },
  );

  it("keeps the empty-parser result for no body and for a rejected transport read", async () => {
    expect(await readToolRequest(new Request(requestUrl, { method: "POST" }))).toEqual(empty);
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("transport failed"); },
    }, { highWaterMark: 0 });
    const request = new Request(requestUrl, { method: "POST", body, duplex: "half" } as RequestInit);
    expect(await readToolRequest(request)).toEqual(empty);
    expect(body.locked).toBe(false);
  });

  it("strips a leading BOM and preserves multibyte text split at every byte as native JSON does", async () => {
    const args = { conversation_id: "conv-é", text: "café €5 😀", consent: true };
    const bytes = encoder.encode(`\uFEFF${JSON.stringify(args)}`);
    const { request, body } = streamed(Array.from(bytes, (byte) => Uint8Array.of(byte)));
    expect(await readToolRequest(request)).toEqual({ ok: true, conversationId: "conv-é", args });
    expect(body.locked).toBe(false);
  });

  it("preserves native JSON replacement for invalid UTF-8", async () => {
    const prefix = encoder.encode('{"text":"');
    const suffix = encoder.encode('"}');
    const { request } = streamed([prefix, Uint8Array.of(0xff), suffix]);
    expect(await readToolRequest(request)).toEqual({ ok: true, conversationId: "", args: { text: "\uFFFD" } });
  });

  it("accepts exactly 32KiB and refuses one extra byte", async () => {
    const prefix = '{"conversation_id":"conv1","padding":"';
    const text = `${prefix}${"a".repeat(limit - encoder.encode(prefix).byteLength - 2)}"}`;
    const result = await readToolRequest(jsonRequest(text));
    expect(result).toEqual({ ok: true, conversationId: "conv1", args: JSON.parse(text) });
    expect(await readToolRequest(jsonRequest(`${text} `))).toEqual({ ok: false, reason: "too_large" });
  });

  it("counts UTF-8 bytes rather than JavaScript characters", async () => {
    const text = JSON.stringify({ text: "😀".repeat(limit / 4) });
    expect(text.length).toBeLessThan(limit);
    expect(await readToolRequest(jsonRequest(text))).toEqual({ ok: false, reason: "too_large" });
  });

  it.each([undefined, "1", "not-a-number"])("bounds actual chunks despite content-length %s", async (length) => {
    const headers: Record<string, string> = length === undefined ? {} : { "content-length": length };
    const { request, body, cancel, pulls } = streamed([
      encoder.encode(" ".repeat(limit)), encoder.encode("x"), encoder.encode("unread"),
    ], headers);
    expect(await readToolRequest(request)).toEqual({ ok: false, reason: "too_large" });
    expect(pulls()).toBe(2);
    expect(cancel).toHaveBeenCalledOnce();
    expect(body.locked).toBe(false);
  });

  it("keeps size refusal even when cancellation rejects and releases the reader", async () => {
    const { request, body, cancel, pulls } = streamed([
      encoder.encode(" ".repeat(limit)), encoder.encode("x"), encoder.encode("unread"),
    ], {}, true);
    expect(await readToolRequest(request)).toEqual({ ok: false, reason: "too_large" });
    expect(cancel).toHaveBeenCalledOnce();
    expect(pulls()).toBe(2);
    expect(body.locked).toBe(false);
  });

  it("refuses an oversized declaration without acquiring or reading the stream", async () => {
    const { request, body, cancel, pulls } = streamed([encoder.encode("{}")], { "content-length": String(limit + 1) });
    expect(await readToolRequest(request)).toEqual({ ok: false, reason: "too_large" });
    expect(pulls()).toBe(0);
    expect(cancel).not.toHaveBeenCalled();
    expect(body.locked).toBe(false);
    expect(request.bodyUsed).toBe(false);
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
  const queryOnly = { allowQueryKey: true };

  it("accepts the header carrier with the site key", () => {
    expect(authorised(withHeader(siteKey("tavus")))).toBe(true);
  });

  it("refuses the legacy derived key in the header and query carriers", () => {
    expect(authorised(withHeader(legacyTavusKey()))).toBe(false);
    expect(authorised(withQuery(legacyTavusKey()), queryOnly)).toBe(false);
  });

  it("refuses the query key by default", () => {
    expect(authorised(withQuery(siteKey("tavus")))).toBe(false);
  });

  it("accepts only the webhook-purpose query key, and only when allowQueryKey is set", () => {
    expect(authorised(withQuery(siteKey("tavus-webhook")), queryOnly)).toBe(true);
    expect(authorised(withQuery(siteKey("tavus-webhook")), { allowQueryKey: false })).toBe(false);

    expect(authorised(withQuery(siteKey("tavus")), queryOnly)).toBe(false);
  });

  it("rejects a missing or wrong key in both carriers", () => {
    expect(authorised(withQuery(), queryOnly)).toBe(false);
    expect(authorised(withQuery("nope"), queryOnly)).toBe(false);
    expect(authorised(withHeader())).toBe(false);
    expect(authorised(withHeader("nope"))).toBe(false);
  });
});

describe("loadTool (PII-safe hop log)", () => {
  it("logs the error name only, never the error text", async () => {
    const failure = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      call.mockRejectedValueOnce(new Error("store unavailable for conv1"));
      await expect(loadTool("mutation", "meetings:recordBeat", { conversationId: "conv1" })).resolves.toEqual({ ok: false, timedOut: false });
      expect(failure).toHaveBeenCalledExactlyOnceWith("tavus tool failed", { name: "meetings:recordBeat", error: "Error" });
      expect(JSON.stringify(failure.mock.calls)).not.toContain("store unavailable");
    } finally {
      failure.mockRestore();
    }
  });

  it("keeps a ConvexTimeout deadline as timedOut with the name-only log", async () => {
    const failure = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const timeout = new Error("deadline exceeded");
      timeout.name = "ConvexTimeout";
      call.mockRejectedValueOnce(timeout);
      await expect(loadTool("query", "meetings:get", { conversationId: "conv1" })).resolves.toEqual({ ok: false, timedOut: true });
      expect(failure).toHaveBeenCalledExactlyOnceWith("tavus tool failed", { name: "meetings:get", error: "ConvexTimeout" });
      expect(JSON.stringify(failure.mock.calls)).not.toContain("deadline exceeded");
    } finally {
      failure.mockRestore();
    }
  });

  it.each([TAVUS_RATE_LIMITED, TAVUS_BILLING])("forwards the allowlisted typed voice error %s", async (code) => {
    const failure = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      call.mockRejectedValueOnce(new Error(code));
      await expect(loadTool("action", "voice:startVoice", { id: "meet1" })).resolves.toEqual({ ok: false, timedOut: false, typedError: code });
      expect(failure).toHaveBeenCalledExactlyOnceWith("tavus tool failed", { name: "voice:startVoice", error: "Error" });
    } finally {
      failure.mockRestore();
    }
  });

  it("omits the typed error for a generic failure and never leaks provider detail", async () => {
    const failure = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      call.mockRejectedValueOnce(new Error("tavus_500:provider secret detail https://private.example.test"));
      const result = await loadTool("action", "voice:startVoice", { id: "meet1" });
      expect(result).toEqual({ ok: false, timedOut: false });
      expect(JSON.stringify(result)).not.toContain("provider secret detail");
      expect(JSON.stringify(failure.mock.calls)).not.toContain("provider secret detail");
      expect(JSON.stringify(failure.mock.calls)).not.toContain("private.example.test");
    } finally {
      failure.mockRestore();
    }
  });
});
