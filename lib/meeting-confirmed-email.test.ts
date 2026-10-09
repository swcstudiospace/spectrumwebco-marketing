import { describe, expect, it } from "vitest";
import { render } from "@react-email/components";
import { createElement } from "react";
import MeetingConfirmed from "../emails/MeetingConfirmed";

const base = {
  name: "Jordan Lee",
  when: "Thursday 9 October, 10:30 am",
  timezone: "Australia/Sydney",
  meetUrl: "https://meet.google.com/abc-defg-hij",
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
