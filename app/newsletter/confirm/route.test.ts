import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { subject as welcomeSubject } from "@/emails/NewsletterWelcome";
import type { GET as ConfirmGet } from "./route";
import { must } from "@/lib/must";

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/rpc", () => ({ rpc: mocks.rpc }));

let GET: typeof ConfirmGet;
const TOKEN = "3f1c2a9e-8d4b-4c7a-9e2f-1b6d5a7c8e90";
const UNSUBSCRIBE_TOKEN = "8e90c2a9-1d4b-4c7a-9e2f-3b6d5a7c1f20";
const EMAIL = "reader@example.test";
const deliveries: Request[] = [];
const transport = vi.fn<typeof fetch>();

function request(token: string | null = TOKEN, base = "https://preview.example.test") {
  const url = new URL("/newsletter/confirm", base);
  if (token !== null) url.searchParams.set("token", token);
  return new Request(url, {
    headers: {
      host: "host-attacker.test",
      origin: "https://origin-attacker.test",
      "x-forwarded-host": "proxy-attacker.test",
      "x-forwarded-proto": "http",
      forwarded: "host=forwarded-attacker.test;proto=http",
    },
  });
}

beforeEach(async () => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
  vi.stubEnv("RESEND_API_KEY", "isolated-test-key");
  vi.stubEnv("EMAIL_FROM", "Spectrum <sender@example.test>");
  vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.test");
  // Load the real route, confirmation, mailer and renderer without ambient site configuration.
  vi.resetModules();
  ({ GET } = await import("./route"));
  mocks.rpc.mockResolvedValue({ status: "confirmed", email: EMAIL, token: UNSUBSCRIBE_TOKEN });
  deliveries.length = 0;
  transport.mockImplementation(async (input, init) => {
    deliveries.push(new Request(input, init));
    return Response.json({ id: "isolated-welcome" });
  });
  vi.stubGlobal("fetch", transport);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("GET /newsletter/confirm", () => {
  it.each([
    [undefined, "https://www.spectrumweb.co", "https://preview.example.test/newsletter?status=confirmed"],
    ["", "https://www.spectrumweb.co", "https://preview.example.test/newsletter?status=confirmed"],
    ["https://news.example.test:8443/local", "https://news.example.test:8443", "https://news.example.test:8443/local/newsletter?status=confirmed"],
  ])("AC-1 emits a real canonical welcome with configuration %j while retaining the browser redirect", async (configured, canonical, redirect) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", configured);
    const response = await GET(request());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(redirect);
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_newsletter_confirm", { p_token: TOKEN });
    expect(transport).toHaveBeenCalledOnce();
    expect(deliveries).toHaveLength(1);
    const delivery = must(deliveries[0], "welcome delivery");
    expect(delivery.url).toBe("https://api.resend.com/emails");
    expect(delivery.method).toBe("POST");
    const mail = await delivery.json();
    const unsubscribe = `${canonical}/newsletter/unsubscribe?token=${UNSUBSCRIBE_TOKEN}`;
    expect(mail.to).toEqual([EMAIL]);
    expect(mail.subject).toBe(welcomeSubject);
    expect(mail.headers).toEqual({
      "List-Unsubscribe": `<${unsubscribe}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    });
    expect(mail.html).toContain(`href="${unsubscribe}"`);
    expect(mail.text).toContain(unsubscribe);
    for (const authority of ["preview.example.test", "host-attacker.test", "origin-attacker.test", "proxy-attacker.test", "forwarded-attacker.test"]) {
      expect(mail.html).not.toContain(authority);
      expect(mail.text).not.toContain(authority);
      expect(mail.headers["List-Unsubscribe"]).not.toContain(authority);
    }
    expect(mail.html).not.toContain(TOKEN);
    expect(mail.text).not.toContain(TOKEN);
  });

  it("AC-1 keeps the local browser authority while emailing public unsubscribe links", async () => {
    const response = await GET(request(TOKEN, "http://localhost:4321"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:4321/newsletter?status=confirmed");
    expect(deliveries).toHaveLength(1);
    const mail = await must(deliveries[0], "welcome delivery").json();
    const unsubscribe = `https://www.spectrumweb.co/newsletter/unsubscribe?token=${UNSUBSCRIBE_TOKEN}`;
    expect(mail.html).toContain(`href="${unsubscribe}"`);
    expect(mail.text).toContain(unsubscribe);
    expect(mail.headers["List-Unsubscribe"]).toBe(`<${unsubscribe}>`);
  });

  it.each([null, "", "not-a-token", TOKEN.slice(1), `${TOKEN}a`, "z".repeat(36)])(
    "AC-2 rejects invalid token %j before database or mail transport",
    async (token) => {
      const response = await GET(request(token));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe("https://preview.example.test/newsletter?status=invalid");
      expect(mocks.rpc).not.toHaveBeenCalled();
      expect(transport).not.toHaveBeenCalled();
    },
  );

  it.each([
    { status: "missing" },
    { status: "none" },
    { status: "pending", email: EMAIL, token: UNSUBSCRIBE_TOKEN },
    { status: "unsubscribed", email: EMAIL, token: UNSUBSCRIBE_TOKEN },
    { status: "confirmed", token: UNSUBSCRIBE_TOKEN },
    { status: "confirmed", email: "", token: UNSUBSCRIBE_TOKEN },
  ])("AC-2 sends no welcome for an unconfirmed or recipient-less result %j", async (row) => {
    mocks.rpc.mockResolvedValue(row);
    const response = await GET(request());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://preview.example.test/newsletter?status=invalid");
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_newsletter_confirm", { p_token: TOKEN });
    expect(transport).not.toHaveBeenCalled();
  });

  it("AC-2 keeps the failed redirect and emits no welcome when the database fails", async () => {
    mocks.rpc.mockRejectedValue(new Error("isolated database failure"));
    const response = await GET(request());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://preview.example.test/newsletter?status=failed");
    expect(transport).not.toHaveBeenCalled();
  });

  it.each(["http", "network"])("AC-2 keeps confirmation successful when welcome transport fails via %s", async (failure) => {
    transport.mockImplementation(async () => {
      if (failure === "network") throw new Error("isolated mail failure");
      return Response.json({ error: "isolated mail rejection" }, { status: 503 });
    });
    const response = await GET(request());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://preview.example.test/newsletter?status=confirmed");
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("site_newsletter_confirm", { p_token: TOKEN });
    expect(transport).toHaveBeenCalledOnce();
  });

  it("AC-2 confirms without sending when mail is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const response = await GET(request());
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://preview.example.test/newsletter?status=confirmed");
    expect(transport).not.toHaveBeenCalled();
  });
});
