export type BoundedText = { ok: true; text: string } | { ok: false; reason: "too_large" };

// Reads the request body through its stream and stops as soon as it passes maxBytes, so a chunked request with
// no content-length cannot make the server buffer up to the platform limit. The text is decoded once from the
// whole byte run (a multi-byte character split across chunks survives) and the BOM is kept, so a signature
// check sees exactly the bytes that were sent.
export async function readBoundedText(request: Request, maxBytes: number): Promise<BoundedText> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return { ok: false, reason: "too_large" };
  if (!request.body) return { ok: true, text: "" };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return { ok: false, reason: "too_large" };
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes) };
}
