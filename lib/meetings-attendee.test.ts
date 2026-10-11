import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn(), mailBuildPlanPdf: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { mailBuildPlanPdf } from "@/lib/mailers";
import { sendAttendeePdf, type Meeting } from "./meetings";

const call = vi.mocked(convexCall);
const mailPdf = vi.mocked(mailBuildPlanPdf);

const TOKEN = "ab".repeat(16);

function meeting(over: Partial<Meeting> = {}): Meeting {
  return {
    _id: "meet1",
    name: "Ada Lovelace",
    email: "ada@example.com",
    topic: "Shape the intake flow",
    mode: "now",
    startsAt: Date.now(),
    endsAt: Date.now() + 1_800_000,
    timezone: "Australia/Sydney",
    siteUrl: "https://example.test",
    cardToken: TOKEN,
    status: "completed",
    lastError: "",
    draft: { planId: "video-intake", goal: "Shape the intake flow" },
    transcript: [{ role: "user", content: "Hello from the intro call" }],
    ...over,
  };
}

beforeEach(() => {
  call.mockReset();
  mailPdf.mockReset();
  mailPdf.mockResolvedValue(true);
  call.mockImplementation(async (_kind, name: string) => {
    if (name === "meetings:claimBuildPlanPdf") return { claimed: true, duplicate: false };
    if (name === "meetings:get") return { buildPlanPdfClaimedAt: 123 };
    return null;
  });
});

describe("sendAttendeePdf", () => {
  it("skips silently when no plan sits on the draft card", async () => {
    expect(await sendAttendeePdf(meeting({ draft: { goal: "Shape the intake flow" } }))).toBe(true);
    expect(call).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it("skips silently when neither transcript nor beats exist", async () => {
    expect(await sendAttendeePdf(meeting({ draft: { planId: "video-intake" }, transcript: [] }))).toBe(true);
    expect(call).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it("skips silently when the meeting has no email", async () => {
    expect(await sendAttendeePdf(meeting({ email: "" }))).toBe(true);
    expect(call).not.toHaveBeenCalled();
    expect(mailPdf).not.toHaveBeenCalled();
  });

  it("sends once on first claim and confirms the sent marker", async () => {
    expect(await sendAttendeePdf(meeting())).toBe(true);
    expect(mailPdf).toHaveBeenCalledTimes(1);
    expect(mailPdf).toHaveBeenCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      planId: "video-intake",
      deckUrl: "https://example.test/ming/presentations/video-intake.pdf",
      draft: { planId: "video-intake", goal: "Shape the intake flow" },
      cardUrl: `https://example.test/meeting/${TOKEN}`,
      idempotencyKey: "swc-build-plan-meet1",
    });
    expect(call.mock.calls.map(([, name]) => name)).toEqual([
      "meetings:claimBuildPlanPdf",
      "meetings:markBuildPlanPdfSent",
    ]);
  });

  it("sends never when the claim reports a duplicate", async () => {
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:claimBuildPlanPdf") return { claimed: false, duplicate: true };
      return null;
    });
    expect(await sendAttendeePdf(meeting())).toBe(true);
    expect(mailPdf).not.toHaveBeenCalled();
    expect(call.mock.calls.map(([, name]) => name)).toEqual(["meetings:claimBuildPlanPdf"]);
  });

  it("releases the claim and reports false when the mail fails", async () => {
    mailPdf.mockResolvedValue(false);
    expect(await sendAttendeePdf(meeting())).toBe(false);
    expect(call.mock.calls.map(([, name]) => name)).toEqual([
      "meetings:claimBuildPlanPdf",
      "meetings:get",
      "meetings:releaseBuildPlanPdf",
    ]);
    expect(call.mock.calls.find(([, name]) => name === "meetings:releaseBuildPlanPdf")?.[2]).toMatchObject({
      id: "meet1",
      claimedAt: 123,
    });
  });

  it("releases the claim and reports false when the mail throws", async () => {
    mailPdf.mockRejectedValue(new Error("smtp down"));
    expect(await sendAttendeePdf(meeting())).toBe(false);
    expect(call.mock.calls.map(([, name]) => name)).toContain("meetings:releaseBuildPlanPdf");
  });

  it("still emails when the card token is missing, omitting the card url", async () => {
    expect(await sendAttendeePdf(meeting({ cardToken: undefined }))).toBe(true);
    expect(mailPdf).toHaveBeenCalledTimes(1);
    expect(mailPdf.mock.calls[0]?.[0]).toMatchObject({ cardUrl: undefined });
  });

  it("releases the claim and reports false for blocked draft content", async () => {
    mailPdf.mockResolvedValue(false);
    const blocked = meeting({ draft: { planId: "video-intake", goal: "The price is $40" } });
    expect(await sendAttendeePdf(blocked)).toBe(false);
    expect(call.mock.calls.map(([, name]) => name)).toContain("meetings:releaseBuildPlanPdf");
  });
});
