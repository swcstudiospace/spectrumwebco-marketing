import { describe, expect, it } from "vitest";
import { render } from "@react-email/components";
import { createElement } from "react";
import MeetingInvite, { subject } from "../emails/MeetingInvite";

const TOKEN = "ab".repeat(16);
const MEETING_URL = `https://www.spectrumweb.co/meeting/${TOKEN}`;

const beats = ["good outcome", "First slice, sketched live", "Written next steps"];

const base = { name: "Jordan Lee", meetingUrl: MEETING_URL } as const;

describe("MeetingInvite subject", () => {
  it("names the booked time when startsAt exists", () => {
    expect(subject({ startsAt: "Thursday 9 October, 10:30 am" })).toBe(
      "You're invited: 30 minutes with Ming, Thursday 9 October, 10:30 am",
    );
  });

  it("falls back to the timeless subject without startsAt", () => {
    expect(subject({})).toBe("You're invited: 30 minutes with Ming");
  });
});

describe("MeetingInvite render", () => {
  it("links the /meeting/<token> room with a join button, agenda, phone line and draft note", async () => {
    const html = await render(createElement(MeetingInvite, { ...base, startsAt: "Thursday 9 October, 10:30 am" }));
    expect(html).toMatch(/\/meeting\/[a-f0-9]{32}/);
    expect(html).toContain(MEETING_URL);
    expect(html).toContain("Join the meeting");
    for (const beat of beats) expect(html).toContain(beat);
    expect(html).toContain("join from your phone");
    expect(html).toContain("not a quote or a commitment");
    expect(html).toContain("link in your email");
    expect(html).toContain("book this call");
  });

  it("keeps the link, agenda and phone line without startsAt", async () => {
    const html = await render(createElement(MeetingInvite, base));
    expect(html).toContain(MEETING_URL);
    expect(html).toContain("Join the meeting");
    for (const beat of beats) expect(html).toContain(beat);
    expect(html).toContain("join from your phone");
  });

  it("carries the meeting URL and agenda into plain text without markup", async () => {
    const text = await render(createElement(MeetingInvite, base), { plainText: true });
    expect(text).toContain(MEETING_URL);
    for (const beat of beats) expect(text).toContain(beat);
    expect(text).not.toMatch(/<[a-z][^>]*>/i);
  });
});
