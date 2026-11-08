import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { site } from "@/lib/content";
import { must } from "@/lib/must";
import { ownerEmail, sendEmail } from "./email";

const mail = {
  to: "visitor@example.test",
  subject: "Your draft",
  react: createElement("p", null, "Actual rendered draft content"),
};

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "isolated-test-key");
  vi.stubEnv("EMAIL_FROM", "Spectrum <sender@example.test>");
  vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.test");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("sendEmail HTTP boundary (isolated provider, no real mail)", () => {
  it("keeps provider idempotency separate from MIME headers and the full rendered body", async () => {
    const requests: Request[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      requests.push(new Request(url, init));
      return Response.json({ id: "isolated-email" });
    }));
    const mimeHeaders = { "List-Unsubscribe": "<https://example.test/unsubscribe>" };
    expect(await sendEmail({ ...mail, headers: mimeHeaders, idempotencyKey: "opaque-resource-key" })).toBe(true);
    expect(await sendEmail({ ...mail, headers: mimeHeaders })).toBe(true);
    const keyed = must(requests[0], "keyed request");
    const ordinary = must(requests[1], "ordinary request");
    expect(keyed.url).toBe("https://api.resend.com/emails");
    expect(keyed.method).toBe("POST");
    expect(keyed.headers.get("Idempotency-Key")).toBe("opaque-resource-key");
    expect(ordinary.headers.has("Idempotency-Key")).toBe(false);
    expect(ordinary.headers.get("Authorization")).toBe("Bearer isolated-test-key");
    expect(ordinary.headers.get("Content-Type")).toBe("application/json");
    const keyedBody = await keyed.text();
    expect(keyedBody).toBe(await ordinary.text());
    expect(JSON.parse(keyedBody)).toEqual({
      from: "Spectrum <sender@example.test>", to: [mail.to], subject: mail.subject,
      html: expect.stringContaining("Actual rendered draft content"),
      text: "Actual rendered draft content", reply_to: "owner@example.test", headers: mimeHeaders,
    });
    expect(keyedBody).not.toContain("opaque-resource-key");
    expect(keyedBody).not.toContain("idempotencyKey");
    expect(keyed.headers.has("List-Unsubscribe")).toBe(false);
    expect(keyedBody).not.toContain("bcc");
  });

  it("posts bcc verbatim when non-empty without disturbing idempotency or reply_to", async () => {
    const requests: Request[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      requests.push(new Request(url, init));
      return Response.json({ id: "isolated-email" });
    }));
    expect(await sendEmail({ ...mail, bcc: ["owner@example.test"], idempotencyKey: "bcc-key" })).toBe(true);
    expect(requests).toHaveLength(1);
    const request = must(requests[0], "bcc request");
    expect(request.headers.get("Idempotency-Key")).toBe("bcc-key");
    const body: Record<string, unknown> = JSON.parse(await request.text());
    expect(body.bcc).toEqual(["owner@example.test"]);
    expect(body.reply_to).toBe("owner@example.test");
  });

  it.each([undefined, []] as const)("omits the bcc key when bcc is %s", async (bcc) => {
    const requests: Request[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      requests.push(new Request(url, init));
      return Response.json({ id: "isolated-email" });
    }));
    expect(await sendEmail({ ...mail, bcc: bcc as unknown as string[] | undefined, idempotencyKey: "same-key" })).toBe(true);
    expect(requests).toHaveLength(1);
    const request = must(requests[0], "bcc-omitted request");
    const body: Record<string, unknown> = JSON.parse(await request.text());
    expect("bcc" in body).toBe(false);
    expect(request.headers.get("Idempotency-Key")).toBe("same-key");
    expect(body.reply_to).toBe("owner@example.test");
  });

  it.each([200, 201, 202, 204, 299])("accepts HTTP %i", async (status) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status })));
    expect(await sendEmail({ ...mail, idempotencyKey: "same-key" })).toBe(true);
  });

  it.each([
    [400, "invalid_request"], [401, "unauthorized"], [409, "invalid_idempotent_request"],
    [409, "concurrent_idempotent_requests"], [429, "rate_limited"], [500, "internal_error"], [503, "unavailable"],
  ])("refuses HTTP %i %s without issuing another attempt", async (status, name) => {
    const fetcher = vi.fn(async () => Response.json({ name }, { status: Number(status) }));
    vi.stubGlobal("fetch", fetcher);
    expect(await sendEmail({ ...mail, idempotencyKey: "same-key" })).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("refuses missing configuration and thrown fetch", async () => {
    const fetcher = vi.fn(async () => { throw new Error("isolated network failure"); });
    vi.stubGlobal("fetch", fetcher);
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await sendEmail(mail)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
    vi.stubEnv("RESEND_API_KEY", "isolated-test-key");
    expect(await sendEmail({ ...mail, idempotencyKey: "same-key" })).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe("ownerEmail", () => {
  it("trims a configured CONTACT_TO_EMAIL", () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "  owner@example.test \n");
    expect(ownerEmail()).toBe("owner@example.test");
  });

  it("falls back to the site address when CONTACT_TO_EMAIL is only whitespace", () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "   ");
    expect(ownerEmail()).toBe(site.email);
  });
});
