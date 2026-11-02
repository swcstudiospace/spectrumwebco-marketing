import { describe, expect, it } from "vitest";
import { readBoundedBytes, readBoundedText } from "./body";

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

describe("readBoundedBytes (AC-1/AC-2)", () => {
  it("preserves binary bytes and their order across chunks at the exact limit", async () => {
    const bytes = Uint8Array.of(0xef, 0xbb, 0xbf, 0, 0xff, 0x80, 0xc3, 0xa9);
    const { request } = chunked([bytes.subarray(0, 4), bytes.subarray(4)]);
    expect(await readBoundedBytes(request, bytes.length)).toEqual({ ok: true, bytes });
    expect(request.body?.locked).toBe(false);
  });

  it("returns empty bytes for a missing body and a zero-byte limit", async () => {
    expect(await readBoundedBytes(new Request("https://www.spectrumweb.co/x"), 0)).toEqual({
      ok: true,
      bytes: new Uint8Array(0),
    });
    expect(await readBoundedBytes(plain(""), 0)).toEqual({ ok: true, bytes: new Uint8Array(0) });
    expect(await readBoundedBytes(plain("a"), 0)).toEqual({ ok: false, reason: "too_large" });
  });

  it.each(["1", "not-a-number", "Infinity"])("counts actual bytes despite content-length %s", async (length) => {
    const { request } = chunked([encoder.encode("abc"), encoder.encode("def")], { "content-length": length });
    expect(await readBoundedBytes(request, 5)).toEqual({ ok: false, reason: "too_large" });
    expect(request.body?.locked).toBe(false);
  });

  it("rejects an excessive declared length without acquiring a reader", async () => {
    let pulls = 0;
    const body = new ReadableStream<Uint8Array>({
      pull() {
        pulls += 1;
        throw new Error("must not read");
      },
    }, { highWaterMark: 0 });
    const request = new Request("https://www.spectrumweb.co/x", {
      method: "POST", headers: { "content-length": "6" }, body, duplex: "half",
    } as RequestInit);
    expect(await readBoundedBytes(request, 5)).toEqual({ ok: false, reason: "too_large" });
    expect(pulls).toBe(0);
    expect(body.locked).toBe(false);
  });

  it("stops at the first over-limit chunk and releases the reader even if cancellation rejects", async () => {
    let pulls = 0;
    let cancellations = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls += 1;
        controller.enqueue(encoder.encode("abc"));
      },
      cancel() {
        cancellations += 1;
        return Promise.reject(new Error("cancel failed"));
      },
    }, { highWaterMark: 0 });
    const request = new Request("https://www.spectrumweb.co/x", { method: "POST", body, duplex: "half" } as RequestInit);
    expect(await readBoundedBytes(request, 5)).toEqual({ ok: false, reason: "too_large" });
    expect(pulls).toBe(2);
    expect(cancellations).toBe(1);
    expect(body.locked).toBe(false);
  });

  it("propagates transport errors and releases the reader", async () => {
    const failure = new Error("transport failed");
    const body = new ReadableStream<Uint8Array>({
      pull() { throw failure; },
    }, { highWaterMark: 0 });
    const request = new Request("https://www.spectrumweb.co/x", { method: "POST", body, duplex: "half" } as RequestInit);
    await expect(readBoundedBytes(request, 5)).rejects.toBe(failure);
    expect(body.locked).toBe(false);
  });
});
