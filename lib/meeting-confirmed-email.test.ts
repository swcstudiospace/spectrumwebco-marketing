import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/components";
import { createElement } from "react";
import MeetingConfirmed from "../emails/MeetingConfirmed";
import { mailMeeting } from "./mailers";
import { sendEmail } from "./email";

vi.mock("./email", () => ({
  sendEmail: vi.fn(async () => true),
  ownerEmail: () => "owner@spectrumweb.co",
}));

const sendEmailMock = vi.mocked(sendEmail);

const base = {
  name: "Jordan Lee",
  when: "Thursday 9 October, 10:30 am",
  timezone: "Australia/Sydney",
  roomUrl: "https://tavus.daily.co/c1",
  topic: "AI intake assistant for a clinic network",
} as const;

const facts = [
  "shared screen",
  "same email",
  "look up your business",
  "chapter deck",
  "Video is not recorded",
  "Ove at Spectrum Web Co",
];

describe("MeetingConfirmed honesty copy", () => {
  it("states the five honesty facts in scheduled mode", async () => {
    const html = await render(createElement(MeetingConfirmed, { ...base, mode: "scheduled" }));
    for (const fact of facts) expect(html).toContain(fact);
    expect(html).not.toMatch(/transcript-only/i);
  });

  it("states the five honesty facts in now mode", async () => {
    const html = await render(createElement(MeetingConfirmed, { ...base, mode: "now" }));
    for (const fact of facts) expect(html).toContain(fact);
    expect(html).not.toMatch(/transcript-only/i);
  });
});

describe("mailMeeting visitor email", () => {
  const owner = {
    name: "Jordan Lee",
    email: "jordan@example.com",
    when: "Thursday 9 October, 10:30 am",
    timezone: "Australia/Sydney",
    roomUrl: "https://tavus.daily.co/c1",
    mode: "scheduled" as const,
    topic: "AI intake assistant for a clinic network",
  };

  afterEach(() => sendEmailMock.mockClear());

  it("renders the invitation around the /meeting/ card URL", async () => {
    const cardUrl = `https://www.spectrumweb.co/meeting/${"ab".repeat(16)}`;
    await mailMeeting({ ...owner, cardUrl }, owner);
    const visitorMail = sendEmailMock.mock.calls.map((args) => args[0]).find((mail) => mail.to === "jordan@example.com");
    expect(visitorMail?.subject).toContain("You're invited: 30 minutes with Ming");
    const html = await render(visitorMail!.react);
    expect(html).toContain(cardUrl);
    expect(html).toContain("Join the meeting");
    expect(html).toContain("What to expect");
  });

  it("keeps the confirmation copy when no card URL exists", async () => {
    await mailMeeting(owner, owner);
    const visitorMail = sendEmailMock.mock.calls.map((args) => args[0]).find((mail) => mail.to === "jordan@example.com");
    expect(visitorMail?.subject).toContain("Confirmed: your intro call");
    expect(visitorMail?.subject).not.toContain("You're invited");
  });
});
