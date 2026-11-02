export type BoundedBytes = { ok: true; bytes: Uint8Array<ArrayBuffer> } | { ok: false; reason: "too_large" };
export type BoundedText = { ok: true; text: string } | { ok: false; reason: "too_large" };

// Bound actual stream bytes before parsing or decoding. Only accepted chunks are retained.
export async function readBoundedBytes(request: Request, maxBytes: number): Promise<BoundedBytes> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return { ok: false, reason: "too_large" };
  if (!request.body) return { ok: true, bytes: new Uint8Array(0) };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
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
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, bytes };
}

// Decode the whole accepted byte run once: split UTF-8 survives and the BOM remains
// visible to the existing signature verifiers.
export async function readBoundedText(request: Request, maxBytes: number): Promise<BoundedText> {
  const result = await readBoundedBytes(request, maxBytes);
  if (!result.ok) return result;
  return { ok: true, text: new TextDecoder("utf-8", { ignoreBOM: true }).decode(result.bytes) };
}
