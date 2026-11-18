import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import type * as NextServer from "next/server";
import { site } from "@/lib/content";
import { must } from "@/lib/must";
import type * as Recovery from "./route";

let POST: typeof Recovery.POST;

const mocks = vi.hoisted(() => ({
  after: [] as (() => unknown)[],
  generateLink: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  mailPasswordRecovery: vi.fn<(to: string, link: string) => Promise<boolean>>(),
  sleep: vi.fn<(ms: number) => Promise<void>>(),
}));

// after() needs a request scope; here the callback is parked so a test decides when the response "has gone".
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof NextServer>()),
  after: (task: () => unknown) => void mocks.after.push(task),
}));
// The padding sleep is recorded instead of waited on, so a test checks how long the route would hold its answer.
vi.mock("node:timers/promises", () => ({ setTimeout: mocks.sleep }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ auth: { admin: { generateLink: mocks.generateLink } } }) }));
vi.mock("@/lib/mailers", () => ({ mailPasswordRecovery: mocks.mailPasswordRecovery }));
vi.mock("@/lib/supabase/config", () => ({ supabaseUrl: "https://project.test" }));
vi.mock("@/lib/supabase/server", () => ({ serverSupabase: async () => ({ auth: { resetPasswordForEmail: mocks.resetPasswordForEmail } }) }));

const EMAIL = "priya@harbourlogistics.com.au";
const HASH = "pkce_9f3c+a/b=";
const LINK = `https://www.spectrumweb.co/auth/confirm?token_hash=${encodeURIComponent(HASH)}&type=recovery&next=%2Faccount`;

let client = 0;

function post(body: unknown, headers: Record<string, string> = {}) {
  client += 1;
  return POST(
    new Request("https://preview-abc.vercel.app/api/auth/recovery", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${client}`, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

const flush = async () => {
  for (const task of mocks.after.splice(0)) await task();
};

describe("POST /api/auth/recovery", () => {
  let log: MockInstance;

  beforeEach(async () => {
    // A fresh module per test gives each test its own limiter state, so no reset export is needed.
    vi.resetModules();
    ({ POST } = await import("./route"));
    mocks.after.length = 0;
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-test-value");
    mocks.generateLink.mockResolvedValue({ data: { properties: { action_link: "https://project.test/auth/v1/verify?token=abc&type=recovery", hashed_token: HASH } }, error: null });
    mocks.sleep.mockResolvedValue(undefined);
    mocks.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
    mocks.mailPasswordRecovery.mockResolvedValue(true);
    log = vi.spyOn(console, "info").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it("mails a /auth/confirm token_hash link on the canonical origin, never GoTrue's action_link or a forged Origin header", async () => {
    const res = await post({ email: EMAIL }, { origin: "https://evil.example" });
    expect(await res.json()).toEqual({ ok: true });
    await flush();
    expect(mocks.generateLink).toHaveBeenCalledWith({ type: "recovery", email: EMAIL });
    expect(mocks.mailPasswordRecovery).toHaveBeenCalledWith(EMAIL, LINK);
    const link = new URL(must(mocks.mailPasswordRecovery.mock.calls[0], "mail call")[1]);
    expect(link.searchParams.get("token_hash")).toBe(HASH);
    expect(link.searchParams.get("type")).toBe("recovery");
    expect(link.searchParams.get("next")).toBe("/account");
  });

  it("mails nothing when GoTrue returns no hashed token", async () => {
    mocks.generateLink.mockResolvedValue({ data: { properties: { action_link: "https://project.test/auth/v1/verify" } }, error: null });
    await post({ email: EMAIL });
    await flush();
    expect(mocks.mailPasswordRecovery).not.toHaveBeenCalled();
  });

  it("builds the fallback redirect from the canonical origin too", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    await post({ email: EMAIL }, { origin: "https://evil.example" });
    await flush();
    expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith(EMAIL, { redirectTo: "https://www.spectrumweb.co/auth/callback" });
    expect(mocks.generateLink).not.toHaveBeenCalled();
  });

  it("sends the fallback before the response, not in after(), because its verifier cookie cannot be set later", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const order: string[] = [];
    mocks.resetPasswordForEmail.mockImplementation(async () => {
      order.push("sent");
      return { data: {}, error: null };
    });
    mocks.sleep.mockImplementation(async () => void order.push("padded"));
    const res = await post({ email: EMAIL });
    order.push("answered");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(order).toEqual(["sent", "padded", "answered"]);
    expect(mocks.after).toHaveLength(0);
  });

  describe("response timing", () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-10-28T00:00:00Z"));
    });

    it("holds a fallback answer to 900 ms from arrival, so GoTrue's time on a real account does not show", async () => {
      vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
      mocks.resetPasswordForEmail.mockImplementation(async () => {
        vi.setSystemTime(new Date("2026-10-28T00:00:00.300Z"));
        return { data: {}, error: null };
      });
      expect(await (await post({ email: EMAIL })).json()).toEqual({ ok: true });
      expect(mocks.sleep).toHaveBeenCalledExactlyOnceWith(600);
    });

    it("does not wait again once the work itself took longer than the minimum", async () => {
      vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
      mocks.resetPasswordForEmail.mockImplementation(async () => {
        vi.setSystemTime(new Date("2026-10-28T00:00:01.200Z"));
        return { data: {}, error: null };
      });
      expect((await post({ email: EMAIL })).status).toBe(200);
      expect(mocks.sleep).not.toHaveBeenCalled();
    });

    it("pads every other answer too: a bad address, a service-role send, an oversized body and a refusal", async () => {
      const same = { "x-forwarded-for": "203.0.113.60" };
      const statuses: number[] = [];
      statuses.push((await post({ email: "not an address" })).status);
      statuses.push((await post({ email: EMAIL })).status);
      statuses.push((await post("x".repeat(2048))).status);
      for (let i = 0; i < 6; i += 1) statuses.push((await post({ email: EMAIL }, same)).status);
      expect(statuses).toEqual([200, 200, 413, 200, 200, 200, 200, 200, 429]);
      expect(mocks.sleep.mock.calls).toEqual(statuses.map(() => [900]));
    });
  });

  it("still answers { ok: true } and logs a fixed note when the fallback fails", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    mocks.resetPasswordForEmail.mockResolvedValueOnce({ data: null, error: { message: `rejected ${EMAIL}` } });
    mocks.resetPasswordForEmail.mockRejectedValueOnce(new Error(`down for ${EMAIL}`));
    for (let i = 0; i < 2; i += 1) expect(await (await post({ email: EMAIL })).json()).toEqual({ ok: true });
    expect(log).toHaveBeenCalledTimes(2);
    expect(log.mock.calls.map(String).join("\n")).not.toContain(EMAIL);
  });

  it("falls back to the content site url, never the request's origin or a forged Origin header, when no site url is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    await post({ email: EMAIL }, { origin: "https://evil.example" });
    await flush();
    const link = must(mocks.mailPasswordRecovery.mock.calls[0], "mail call")[1];
    expect(link.startsWith(`${site.url.replace(/\/+$/, "")}/auth/confirm?`)).toBe(true);
    expect(link).not.toContain("preview-abc.vercel.app");
    expect(link).not.toContain("evil.example");
  });

  it("builds the link from the configured canonical origin, dropping any path on the site url", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.spectrumweb.co/some/path/");
    await post({ email: EMAIL });
    await flush();
    expect(mocks.mailPasswordRecovery).toHaveBeenCalledWith(EMAIL, LINK);
  });

  it("sends no link when the configured site url is not an absolute http(s) url", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "not a url");
    expect(await (await post({ email: EMAIL })).json()).toEqual({ ok: true });
    await flush();
    expect(mocks.generateLink).not.toHaveBeenCalled();
    expect(mocks.resetPasswordForEmail).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledTimes(1);
    expect(log.mock.calls.map(String).join("\n")).not.toContain(EMAIL);
  });

  it("answers before any mail work happens, so the response does not depend on the account", async () => {
    mocks.generateLink.mockImplementation(() => new Promise(() => undefined));
    const res = await post({ email: EMAIL });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.generateLink).not.toHaveBeenCalled();
    expect(mocks.after).toHaveLength(1);
  });

  it("answers { ok: true } for an unknown address, a bad address and a body that is not JSON, and sends nothing", async () => {
    mocks.generateLink.mockResolvedValue({ data: null, error: { code: "user_not_found" } });
    for (const body of [{ email: "nobody@example.com" }, { email: "not an address" }, {}, "not json"]) {
      const res = await post(body);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    }
    await flush();
    expect(mocks.mailPasswordRecovery).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });

  describe("body size", () => {
    // An address padded with spaces inside the JSON string, so the body is exactly `size` bytes.
    const json = (size: number) => {
      const frame = JSON.stringify({ email: EMAIL });
      return frame.slice(0, -2) + " ".repeat(size - frame.length) + frame.slice(-2);
    };

    it("refuses a body over 1 KiB with a bodyless 413 and sends no mail", async () => {
      const res = await post(json(1025));
      expect(res.status).toBe(413);
      expect(await res.text()).toBe("");
      await flush();
      expect(mocks.after).toHaveLength(0);
      expect(mocks.generateLink).not.toHaveBeenCalled();
      expect(mocks.resetPasswordForEmail).not.toHaveBeenCalled();
    });

    it("accepts a body of exactly 1 KiB", async () => {
      const body = json(1024);
      expect(new TextEncoder().encode(body)).toHaveLength(1024);
      const res = await post(body);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
      await flush();
      expect(mocks.mailPasswordRecovery).toHaveBeenCalledWith(EMAIL, LINK);
    });

    it("refuses a chunked body with no content-length once it passes the limit", async () => {
      client += 1;
      const chunk = new TextEncoder().encode(" ".repeat(600));
      let sent = 0;
      const body = new ReadableStream<Uint8Array>({
        pull(controller) {
          sent += 1;
          if (sent > 10) return controller.close();
          controller.enqueue(chunk);
        },
      });
      const res = await POST(
        new Request("https://preview-abc.vercel.app/api/auth/recovery", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${client}` },
          body,
          duplex: "half",
        } as RequestInit),
      );
      expect(res.status).toBe(413);
      // The read stops at the first chunk past the limit rather than draining the stream.
      expect(sent).toBeLessThan(10);
      await flush();
      expect(mocks.after).toHaveLength(0);
    });
  });

  it("logs a failed send with a fixed code and no address, link or secret, and still answers { ok: true }", async () => {
    mocks.mailPasswordRecovery.mockResolvedValue(false);
    const res = await post({ email: EMAIL });
    expect(await res.json()).toEqual({ ok: true });
    await flush();
    const line = String(log.mock.calls[0]?.[0]);
    expect(JSON.parse(line)).toMatchObject({ scope: "auth", event: "sign_in", method: "recovery", outcome: "failure", code: "unexpected" });
    for (const secret of [EMAIL, "harbourlogistics", HASH, encodeURIComponent(HASH), "service-role-test-value"]) expect(line).not.toContain(secret);
  });

  it("logs a provider error or a throw and never lets it reach the caller", async () => {
    mocks.generateLink.mockResolvedValueOnce({ data: null, error: { code: "unexpected_failure", message: `boom for ${EMAIL}` } });
    mocks.generateLink.mockRejectedValueOnce(new Error(`network down for ${EMAIL}`));
    for (let i = 0; i < 2; i += 1) {
      expect(await (await post({ email: EMAIL })).json()).toEqual({ ok: true });
      await flush();
    }
    expect(log).toHaveBeenCalledTimes(2);
    expect(log.mock.calls.map(String).join("\n")).not.toContain(EMAIL);
  });

  it("limits one address to 5 requests per 10 minutes with a bodyless 429, without affecting another client", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-28T00:00:00Z"));
    const same = { "x-forwarded-for": "203.0.113.50, 10.0.0.1" };
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post({ email: EMAIL }, same)).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    const refused = await post({ email: EMAIL }, same);
    expect(refused.status).toBe(429);
    expect(await refused.text()).toBe("");
    expect((await post({ email: EMAIL })).status).toBe(200);
    // A refused request schedules no mail.
    expect(mocks.after).toHaveLength(6);
    vi.setSystemTime(new Date("2026-10-28T00:10:01Z"));
    expect((await post({ email: EMAIL }, same)).status).toBe(200);
  });
});
