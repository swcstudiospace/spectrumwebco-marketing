import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn(), convexReady: () => true }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn(), mailBuildPlanPdf: vi.fn() }));
vi.mock("@/lib/recap", () => ({ recapEmail: vi.fn(() => ({})), voiceRecapEmail: vi.fn(() => ({})) }));

import { convexCall } from "@/lib/convex/server";
import { mailMeetingRecap } from "@/lib/mailers";
import { sendRecap, sendVoiceRecap, type Meeting } from "./meetings";

const call = vi.mocked(convexCall);
const mail = vi.mocked(mailMeetingRecap);

const meeting = (extra: Partial<Meeting> = {}): Meeting => ({
  _id: "meet1",
  name: "Alice",
  email: "alice@example.com",
  topic: "Intro",
  mode: "scheduled",
  startsAt: 0,
  endsAt: 0,
  timezone: "Australia/Sydney",
  status: "completed",
  lastError: "",
  ...extra,
});

beforeEach(() => {
  call.mockReset();
  mail.mockReset();
});

describe("recap delivery", () => {
  it("marks a delivered recap once and logs nothing", async () => {
    mail.mockResolvedValue(true);
    call.mockResolvedValue(null);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await sendRecap(meeting())).toBe(true);
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith("mutation", "meetings:markRecapSent", expect.objectContaining({ id: "meet1" }));
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("reports a delivered recap as sent when its marker write fails, and logs that case on its own", async () => {
    mail.mockResolvedValue(true);
    call.mockRejectedValue(Object.assign(new Error("convex unreachable for alice@example.com"), { name: "ConvexError" }));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await sendRecap(meeting())).toBe(true);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("meeting recap sent but marker write failed", {
      hop: "recap-marker",
      id: "meet1",
      channel: "meet",
      error: "ConvexError",
    });
    expect(JSON.stringify(error.mock.calls)).not.toContain("alice@example.com");
    error.mockRestore();
  });

  it("skips the voice claim release when a failed send holds no claim", async () => {
    mail.mockResolvedValue(false);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await sendVoiceRecap(meeting())).toBe(false);
    expect(call).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("releases exactly the voice claim a failed send held", async () => {
    mail.mockResolvedValue(false);
    call.mockResolvedValue(null);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await sendVoiceRecap(meeting({ voiceRecapClaimedAt: 1_700_000_000_000 }))).toBe(false);
    expect(call).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledWith(
      "mutation",
      "meetings:releaseVoiceRecap",
      expect.objectContaining({ id: "meet1", claimedAt: 1_700_000_000_000 }),
    );
    error.mockRestore();
  });

  it("does not release an intro recap claim after a failed send", async () => {
    mail.mockResolvedValue(false);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await sendRecap(meeting({ voiceRecapClaimedAt: 1_700_000_000_000 }))).toBe(false);
    expect(call).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
