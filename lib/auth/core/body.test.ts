import { describe, expect, it } from "vitest";
import { readBoundedText } from "./body";

const encoder = new TextEncoder();

// A body delivered as separate chunks and no content-length, as a chunked upload arrives.
function chunked(chunks: Uint8Array[], headers: Record<string, string> = {}) {
  let sent = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const next = chunks[sent];
      sent += 1;
      if (next) controller.enqueue(next);
      else controller.close();
    },
  });
  const request = new Request("https://www.spectrumweb.co/x", { method: "POST", headers, body, duplex: "half" } as RequestInit);
  return { request, pulled: () => sent };
}

const plain = (text: string) => new Request("https://www.spectrumweb.co/x", { method: "POST", body: text });

describe("readBoundedText", () => {
  it("returns a body exactly at the limit", async () => {
    expect(await readBoundedText(plain("a".repeat(16)), 16)).toEqual({ ok: true, text: "a".repeat(16) });
  });

  it("refuses a body one byte over the limit", async () => {
    expect(await readBoundedText(plain("a".repeat(17)), 16)).toEqual({ ok: false, reason: "too_large" });
  });

  it("refuses an oversize declared length without reading the stream", async () => {
    const { request } = chunked([encoder.encode("ok")], { "content-length": "999" });
    expect(await readBoundedText(request, 16)).toEqual({ ok: false, reason: "too_large" });
    expect(request.body?.locked).toBe(false);
  });

  it("counts a chunked body with no content-length and stops reading once past the limit", async () => {
    const chunk = encoder.encode("a".repeat(10));
    const { request, pulled } = chunked([chunk, chunk, chunk, chunk, chunk]);
    expect(request.headers.get("content-length")).toBeNull();
    expect(await readBoundedText(request, 16)).toEqual({ ok: false, reason: "too_large" });
    expect(pulled()).toBeLessThan(5);
  });

  it("accepts a chunked body within the limit and joins the chunks in order", async () => {
    const { request } = chunked([encoder.encode("hel"), encoder.encode("lo "), encoder.encode("world")]);
    expect(await readBoundedText(request, 16)).toEqual({ ok: true, text: "hello world" });
  });

  it("returns an empty string for an empty body and for no body", async () => {
    expect(await readBoundedText(plain(""), 16)).toEqual({ ok: true, text: "" });
    expect(await readBoundedText(new Request("https://www.spectrumweb.co/x", { method: "POST" }), 16)).toEqual({ ok: true, text: "" });
  });

  it("decodes a multi-byte character split across chunks", async () => {
    const bytes = encoder.encode("café €5 😀");
    const { request } = chunked(Array.from(bytes, (byte) => Uint8Array.of(byte)));
    expect(await readBoundedText(request, bytes.length)).toEqual({ ok: true, text: "café €5 😀" });
  });

  it("counts bytes, not characters", async () => {
    expect(await readBoundedText(plain("€€€€€€"), 17)).toEqual({ ok: false, reason: "too_large" });
    expect(await readBoundedText(plain("€€€€€€"), 18)).toEqual({ ok: true, text: "€€€€€€" });
  });

  it("keeps a leading byte order mark so a signature sees the bytes that were sent", async () => {
    const result = await readBoundedText(plain("\uFEFF{}"), 16);
    expect(result).toEqual({ ok: true, text: "\uFEFF{}" });
  });
});
