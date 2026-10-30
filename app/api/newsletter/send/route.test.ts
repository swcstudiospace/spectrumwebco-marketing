import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as Rpc from "@/lib/supabase/rpc";
import { RpcError } from "@/lib/supabase/rpc";
import { POST } from "./route";

const mocks = vi.hoisted(() => ({
  currentUser: vi.fn<() => Promise<{ email: string } | null>>(),
  dbReady: vi.fn<() => boolean>(),
  rpc: vi.fn<(fn: string) => Promise<unknown>>(),
  mailNewsletterIssue: vi.fn<(to: string, props: Record<string, unknown>) => Promise<boolean>>(),
}));

vi.mock("@/lib/supabase/server", () => ({ currentUser: mocks.currentUser }));
vi.mock("@/lib/mailers", () => ({ mailNewsletterIssue: mocks.mailNewsletterIssue }));
vi.mock("@/lib/supabase/rpc", async (importOriginal) => ({
  ...(await importOriginal<typeof Rpc>()),
  dbReady: mocks.dbReady,
  rpc: mocks.rpc,
}));

const OWNER = "owner@spectrumweb.co";
const SITE = "https://www.spectrumweb.co";
const ISSUE = {
  title: "Week 42",
  intro: "Three things worth reading.",
  items: [{ title: "Lidar", summary: "A short summary.", url: "https://example.com/lidar" }],
};

const recipients = [
  { email: "ada@example.com", token: "t-ada" },
  { email: "bo@example.com", token: "t-bo" },
];

function post(body: unknown) {
  return POST(
    new Request(`${SITE}/api/newsletter/send`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/newsletter/send", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
    vi.stubEnv("CONTACT_TO_EMAIL", OWNER);
    vi.stubEnv("RESEND_API_KEY", "re_test");
    mocks.currentUser.mockResolvedValue({ email: OWNER });
    mocks.dbReady.mockReturnValue(true);
    mocks.rpc.mockResolvedValue(recipients);
    mocks.mailNewsletterIssue.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  it("refuses a visitor who is not signed in and sends nothing", async () => {
    mocks.currentUser.mockResolvedValue(null);

    const res = await post(ISSUE);

    expect(res.status).toBe(401);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses a signed-in user whose email is not the owner address and sends nothing", async () => {
    mocks.currentUser.mockResolvedValue({ email: "reader@example.com" });

    const res = await post(ISSUE);

    expect(res.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("matches the owner address regardless of letter case", async () => {
    mocks.currentUser.mockResolvedValue({ email: "Owner@SpectrumWeb.co" });

    const res = await post(ISSUE);

    expect(res.status).toBe(200);
    expect(mocks.mailNewsletterIssue).toHaveBeenCalledTimes(recipients.length);
  });

  it("sends the issue once to every recipient the RPC returns and reports success", async () => {
    const many = Array.from({ length: 7 }, (_, i) => ({ email: `reader${i}@example.com`, token: `t${i}` }));
    mocks.rpc.mockResolvedValue(many);

    const res = await post(ISSUE);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toMatchObject({ ok: true, sent: 7, failed: 0, total: 7, failedEmails: [] });
    expect(mocks.rpc).toHaveBeenCalledWith("site_newsletter_recipients");
    expect(mocks.mailNewsletterIssue.mock.calls.map(([to]) => to).sort()).toEqual(many.map((r) => r.email).sort());
  });

  it("gives each recipient their own unsubscribe link and the issue content", async () => {
    await post(ISSUE);

    for (const { email, token } of recipients) {
      const call = mocks.mailNewsletterIssue.mock.calls.find(([to]) => to === email);
      expect(call?.[1]).toEqual({
        title: ISSUE.title,
        intro: ISSUE.intro,
        items: ISSUE.items,
        unsubscribeUrl: `${SITE}/newsletter/unsubscribe?token=${token}`,
      });
    }
  });

  it("reports the recipients whose send failed without claiming overall success", async () => {
    mocks.mailNewsletterIssue.mockImplementation(async (to) => to !== "bo@example.com");

    const body = await (await post(ISSUE)).json();

    expect(body).toMatchObject({ ok: false, sent: 1, failed: 1, total: 2, failedEmails: ["bo@example.com"] });
  });

  it("answers 503 and sends nothing when the recipient RPC is unavailable", async () => {
    mocks.rpc.mockRejectedValue(new RpcError("db_unavailable", "db_unavailable"));

    const res = await post(ISSUE);

    expect(res.status).toBe(503);
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("answers 503 and sends nothing when the newsletter store is not configured", async () => {
    mocks.dbReady.mockReturnValue(false);

    const res = await post(ISSUE);

    expect(res.status).toBe(503);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses an issue that breaks the item contract (non-http link) and sends nothing", async () => {
    const badLink = { ...ISSUE, items: [{ ...ISSUE.items[0], url: "javascript:alert(1)" }] };

    const res = await post(badLink);

    expect(res.status).toBe(422);
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses an issue with no items and sends nothing", async () => {
    const res = await post({ ...ISSUE, items: [] });

    expect(res.status).toBe(422);
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });

  it("refuses a body that is not valid JSON and sends nothing", async () => {
    const res = await post("{not json");

    expect(res.status).toBe(400);
    expect(mocks.mailNewsletterIssue).not.toHaveBeenCalled();
  });
});
