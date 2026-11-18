import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BodyError, readBody, sameOriginRequest } from "./http";

const encoder = new TextEncoder();
const url = "https://attacker.test/input";
const json = (body: string, headers: Record<string, string> = {}) => new Request(url, {
  method: "POST", headers: { "content-type": "application/json; charset=utf-8", ...headers }, body,
});

function chunked(bytes: Uint8Array, headers: Record<string, string> = {}) {
  let offset = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === bytes.length) controller.close();
      else controller.enqueue(bytes.subarray(offset, ++offset));
    },
  }, { highWaterMark: 0 });
  return new Request(url, { method: "POST", headers, body, duplex: "half" } as RequestInit);
}

async function expectBodyError(result: Promise<unknown>, reason: "invalid_body" | "too_large", status: 400 | 413) {
  await expect(result).rejects.toBeInstanceOf(BodyError);
  await expect(result).rejects.toMatchObject({ reason, status });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("readBody (AC-1/AC-2)", () => {
  it("accepts records, preserving native JSON member types without field coercion", async () => {
    const value = { email: "a@example.test", consent: true, count: 2, nested: { x: null }, list: [1] };
    expect(await readBody(json(JSON.stringify(value)))).toEqual(value);
    expect(await readBody(json("{}"))).toEqual({});
  });

  it.each(["null", "[]", "[{}]", "true", "42", '"text"', "", "{bad"])("rejects invalid/non-record JSON %j with typed 400", async (value) => {
    await expectBodyError(readBody(json(value)), "invalid_body", 400);
  });

  it("accepts a UTF-8 BOM using native JSON semantics", async () => {
    expect(await readBody(json('\uFEFF{"name":"café 😀"}'))).toEqual({ name: "café 😀" });
  });

  it("uses the default 64KiB byte limit at and immediately beyond its boundary", async () => {
    const body = JSON.stringify({ message: "x".repeat(65536 - 14) });
    expect(encoder.encode(body).byteLength).toBe(65536);
    expect(await readBody(json(body))).toEqual({ message: "x".repeat(65536 - 14) });
    await expectBodyError(readBody(json(`${body} `)), "too_large", 413);
  });

  it("supports an explicit larger caller budget without changing the default", async () => {
    const value = { message: "x".repeat(70000) };
    const body = JSON.stringify(value);
    expect(await readBody(json(body), 131072)).toEqual(value);
    await expectBodyError(readBody(json(body)), "too_large", 413);
  });

  it("counts split UTF-8 bytes, not characters, for exact/chunked and understated lengths", async () => {
    const value = { message: "café € 😀" };
    const bytes = encoder.encode(JSON.stringify(value));
    const headers = { "content-type": "application/json", "content-length": "1" };
    expect(await readBody(chunked(bytes, headers), bytes.length)).toEqual(value);
    await expectBodyError(readBody(chunked(bytes, headers), bytes.length - 1), "too_large", 413);
    await expectBodyError(readBody(chunked(bytes, { "content-type": "application/json" }), bytes.length - 1), "too_large", 413);
  });

  it("rejects a declared oversize body before stream access", async () => {
    let pulls = 0;
    const body = new ReadableStream<Uint8Array>({
      pull() { pulls += 1; throw new Error("must not read"); },
    }, { highWaterMark: 0 });
    const request = new Request(url, {
      method: "POST", headers: { "content-type": "application/json", "content-length": "17" }, body, duplex: "half",
    } as RequestInit);
    await expectBodyError(readBody(request, 16), "too_large", 413);
    expect(pulls).toBe(0);
    expect(body.locked).toBe(false);
  });

  it("maps stream failures into the typed parse boundary and releases reader ownership", async () => {
    const body = new ReadableStream<Uint8Array>({
      pull() { throw new Error("connection lost"); },
    }, { highWaterMark: 0 });
    const request = new Request(url, {
      method: "POST", headers: { "content-type": "application/json" }, body, duplex: "half",
    } as RequestInit);
    await expectBodyError(readBody(request), "invalid_body", 400);
    expect(body.locked).toBe(false);
  });

  it("keeps native urlencoded decoding, empty values and last-entry-wins semantics", async () => {
    const body = "name=first&name=caf%C3%A9+%F0%9F%98%80&consent=on&empty=&plus=%2B&__proto__=field";
    const request = new Request(url, {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" }, body,
    });
    const record = await readBody(request, encoder.encode(body).byteLength);
    expect(record).toEqual({ name: "café 😀", consent: "on", empty: "", plus: "+", ["__proto__"]: "field" });
    expect(Object.getPrototypeOf(record)).toBe(Object.prototype);
  });

  it("counts encoded form bytes before decoding", async () => {
    const body = "name=%F0%9F%98%80";
    const headers = { "content-type": "application/x-www-form-urlencoded", "content-length": "1" };
    await expectBodyError(readBody(chunked(encoder.encode(body), headers), body.length - 1), "too_large", 413);
  });

  it("preserves multipart binary files, unicode fields and duplicate last-entry-wins behavior", async () => {
    const form = new FormData();
    form.append("name", "first");
    form.append("name", "café 😀");
    form.append("empty", "");
    form.append("attachment", new Blob(["obsolete"]), "old.txt");
    const binary = Uint8Array.of(0, 255, 128, 239, 187, 191, 13, 10, 195, 169);
    form.append("attachment", new Blob([binary], { type: "application/octet-stream" }), "proof.bin");
    const source = new Request(url, { method: "POST", body: form });
    const contentType = source.headers.get("content-type")!;
    const bytes = new Uint8Array(await source.arrayBuffer());
    const record = await readBody(chunked(bytes, { "content-type": contentType }), bytes.length);
    expect(record.name).toBe("café 😀");
    expect(record.empty).toBe("");
    const file = record.attachment as File;
    expect(file.name).toBe("proof.bin");
    expect(file.type).toBe("application/octet-stream");
    expect(file.size).toBe(binary.byteLength);
    expect(new Uint8Array(await file.arrayBuffer())).toEqual(binary);
    await expectBodyError(readBody(chunked(bytes, { "content-type": contentType, "content-length": "1" }), bytes.length - 1), "too_large", 413);
  });

  it.each([
    ["text/plain", "name=value"],
    ["multipart/form-data", "missing-boundary"],
    ["multipart/form-data; boundary=test", "not-a-multipart-body"],
  ])("maps native form failures for %s to typed 400", async (type, body) => {
    await expectBodyError(readBody(new Request(url, { method: "POST", headers: { "content-type": type }, body })), "invalid_body", 400);
  });

  it("keeps an empty native urlencoded form as an empty record", async () => {
    expect(await readBody(new Request(url, {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "",
    }))).toEqual({});
  });
});

describe("canonicalOrigin and browser origin (AC-3)", () => {
  // Dynamic imports intentionally exercise content.ts's import-time site.url
  // configuration boundary; a static import would retain a preceding env fixture.
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    vi.resetModules();
  });

  it("emits the existing site default with no request authority input", async () => {
    const { canonicalOrigin, origin } = await import("./http");
    const hostile = new Request("https://attacker.test/path", {
      headers: { host: "other-attacker.test", origin: "https://evil.test", "x-forwarded-host": "proxy-attacker.test" },
    });
    expect(origin(hostile)).toBe("https://attacker.test");
    expect(canonicalOrigin()).toBe("https://www.spectrumweb.co");
  });

  it.each(["", "   "])("treats blank canonical configuration %j as unset", async (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    const { canonicalOrigin } = await import("./http");
    expect(canonicalOrigin()).toBe("https://www.spectrumweb.co");
  });

  it.each([
    ["  HTTPS://EXAMPLE.TEST:443/path/?q=value#section  ", "https://example.test"],
    ["http://localhost:3000/app", "http://localhost:3000"],
    ["https://example.test:8443/", "https://example.test:8443"],
  ])("normalizes configured URL %s to its http(s) origin", async (value, expected) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    const { canonicalOrigin } = await import("./http");
    expect(canonicalOrigin()).toBe(expected);
  });

  it.each(["not a URL", "/relative", "//example.test", "ftp://example.test/path", "javascript:alert(1)", "data:text/plain,hello"])("throws for invalid canonical configuration %s rather than falling back", async (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    const { canonicalOrigin } = await import("./http");
    expect(() => canonicalOrigin()).toThrow("NEXT_PUBLIC_SITE_URL");
  });

  it.each(["http://localhost:3000", "https://preview-branch.example.test"])("preserves request-origin browser/PKCE behavior on %s", async (base) => {
    const { origin } = await import("./http");
    expect(origin(new Request(`${base}/auth/start/google`))).toBe(base);
    expect(origin(new Request(`${base}/auth/callback?code=123`))).toBe(base);
  });

  it("uses the valid configured browser origin ahead of the local request origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://configured.test");
    const { origin } = await import("./http");
    expect(origin(new Request("http://localhost:3000/auth/start/google"))).toBe("https://configured.test");
    expect(origin(new Request("http://localhost:3000/auth/callback?code=123"))).toBe("https://configured.test");
  });
});

describe("origin without a configured site URL, and the same-origin guard", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    vi.resetModules();
  });

  it.each(["", "   "])("ignores the Host header on the production deployment when the configured site URL is %j", async (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    const { origin } = await import("./http");
    const spoofed = new Request("https://attacker.test/auth/start/google", { headers: { host: "other-attacker.test" } });
    expect(origin(spoofed)).toBe("https://www.spectrumweb.co");
  });

  it.each(["", "   "])("keeps the request host on a Vercel preview with the site URL %j, though previews run in production mode", async (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    const { origin } = await import("./http");
    expect(origin(new Request("https://feature-branch-abc.example.test/auth/start/google"))).toBe("https://feature-branch-abc.example.test");
    expect(origin(new Request("https://feature-branch-abc.example.test/auth/callback?code=123"))).toBe("https://feature-branch-abc.example.test");
  });

  it.each(["", "   "])("treats blank configuration %j as unset outside production, keeping the request origin", async (value) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
    const { origin } = await import("./http");
    expect(origin(new Request("http://localhost:3000/auth/start/google"))).toBe("http://localhost:3000");
  });

  it("trims a configured site URL before using it, even in production", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "  https://configured.test  ");
    vi.stubEnv("NODE_ENV", "production");
    const { origin } = await import("./http");
    expect(origin(new Request("https://attacker.test/auth/callback"))).toBe("https://configured.test");
  });

  it.each([
    ["no origin headers, as from a server-to-server caller", {}, true],
    ["same-origin Sec-Fetch-Site", { "sec-fetch-site": "same-origin" }, true],
    ["same-site Sec-Fetch-Site", { "sec-fetch-site": "same-site" }, true],
    ["an Origin matching this request", { origin: "https://www.spectrumweb.co" }, true],
    ["cross-site Sec-Fetch-Site", { "sec-fetch-site": "cross-site" }, false],
    ["an Origin that differs from this request", { origin: "https://evil.test" }, false],
    ["an opaque null Origin", { origin: "null" }, false],
  ])("same-origin guard with %s allows: %s", (_name, headers, allowed) => {
    expect(sameOriginRequest(new Request("https://www.spectrumweb.co/api/newsletter/send", { method: "POST", headers }))).toBe(allowed);
  });

  it("compares the Origin with the host the request arrived on, not request.url's rewritten host", () => {
    const arrived = (origin: string, host: Record<string, string>) =>
      sameOriginRequest(new Request("http://localhost:3468/auth/signout", { method: "POST", headers: { origin, ...host } }));
    expect(arrived("http://127.0.0.1:3468", { host: "127.0.0.1:3468" })).toBe(true);
    expect(arrived("https://www.spectrumweb.co", { host: "internal:3000", "x-forwarded-host": "www.spectrumweb.co" })).toBe(true);
    expect(arrived("https://evil.test", { host: "127.0.0.1:3468" })).toBe(false);
    expect(arrived("https://evil.test", { "x-forwarded-host": "www.spectrumweb.co" })).toBe(false);
  });
});
