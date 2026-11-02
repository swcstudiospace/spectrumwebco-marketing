import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as Route from "./route";

let route: typeof Route;

const IOS_SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1";
const VALID = { event: "sign_in", method: "wallet", outcome: "failure", code: "request_rejected", ref: "abcd2345" };

let client = 0;

function post(body: unknown, headers: Record<string, string> = {}) {
  client += 1;
  return route.POST(
    new Request("https://www.spectrumweb.co/api/auth/event", {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": IOS_SAFARI, "x-forwarded-for": `198.51.100.${client}`, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/auth/event", () => {
  let log: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    // A fresh module per test gives each test its own limiter state, so no reset export is needed.
    vi.resetModules();
    route = await import("./route");
    log = vi.spyOn(console, "info").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("logs one redacted line with the user agent class from the header and answers 204", async () => {
    const res = await post(VALID);
    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
    expect(log).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(log.mock.calls[0][0]))).toMatchObject({ scope: "auth", ...VALID, uaClass: "ios-safari" });
    expect(String(log.mock.calls[0][0])).not.toContain("Mozilla");
  });

  it("exports POST only", () => {
    expect("GET" in route).toBe(false);
  });

  it("accepts the minimal event", async () => {
    expect((await post({ event: "notice", outcome: "info" })).status).toBe(204);
  });

  it("rejects a uaClass sent by the client", async () => {
    expect((await post({ ...VALID, uaClass: "spoofed" })).status).toBe(400);
    expect(log).not.toHaveBeenCalled();
  });

  it("never logs the client address or a hostile code", async () => {
    await post(VALID, { "x-forwarded-for": "203.0.113.77" });
    await post({ ...VALID, code: "<script>" });
    expect(log).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0][0])).not.toContain("203.0.113.77");
  });

  it.each([
    ["not json", "{nope"],
    ["unknown event", { ...VALID, event: "login_complete" }],
    ["unknown method", { ...VALID, method: "carrier-pigeon" }],
    ["bad outcome", { ...VALID, outcome: "great" }],
    ["unknown code", { ...VALID, code: "sign_in_exploded" }],
    ["code with free text", { ...VALID, code: "Sign in failed for ove@spectrumweb.co" }],
    ["hostile code", { ...VALID, code: "<script>alert(1)</script>" }],
    ["bad ref", { ...VALID, ref: "../../etc/passwd" }],
    ["free text note", { ...VALID, note: "hello" }],
    ["array", [VALID]],
    ["empty body", ""],
    ["number", "42"],
  ])("answers 400 with no detail for %s", async (_name, body) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect(await res.text()).toBe("");
    expect(log).not.toHaveBeenCalled();
  });

  it("answers 413 above 1 KB, by header or by body", async () => {
    const big = JSON.stringify({ ...VALID, code: "a".repeat(1100) });
    expect((await post(big)).status).toBe(413);
    expect((await post(big, { "content-length": String(big.length) })).status).toBe(413);
    expect((await post(JSON.stringify(VALID), { "content-length": "5000" })).status).toBe(413);
    expect(log).not.toHaveBeenCalled();
  });

  it("answers 413 for a chunked body with no content-length, and accepts one exactly at the limit", async () => {
    const stream = (text: string) =>
      new ReadableStream<Uint8Array>({
        start(controller) {
          const bytes = new TextEncoder().encode(text);
          controller.enqueue(bytes.slice(0, 10));
          controller.enqueue(bytes.slice(10));
          controller.close();
        },
      });
    const chunkedPost = (text: string) => {
      client += 1;
      return route.POST(
        new Request("https://www.spectrumweb.co/api/auth/event", {
          method: "POST",
          headers: { "x-forwarded-for": `198.51.100.${client}` },
          body: stream(text),
          duplex: "half",
        } as RequestInit),
      );
    };
    const exact = JSON.stringify({ event: "notice", outcome: "info" }).padEnd(1024, " ");
    expect((await chunkedPost(exact)).status).toBe(204);
    expect((await chunkedPost(`${exact} `)).status).toBe(413);
  });

  it("limits one client per minute, per instance, without affecting another client", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-28T00:00:00Z"));
    const same = { "x-forwarded-for": "203.0.113.9, 10.0.0.1" };
    const statuses: number[] = [];
    for (let i = 0; i < 31; i += 1) statuses.push((await post(VALID, same)).status);
    expect(statuses.slice(0, 30).every((s) => s === 204)).toBe(true);
    expect(statuses[30]).toBe(429);
    expect((await post(VALID)).status).toBe(204);
    vi.setSystemTime(new Date("2026-10-28T00:01:01Z"));
    expect((await post(VALID, same)).status).toBe(204);
  });
});
