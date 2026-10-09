import { beforeEach, describe, expect, it, vi } from "vitest";
import { joinMeeting, participantTag, startConsentedVoice } from "./tavus";

const visit = {
  meetingUrl: "https://meet.google.com/abc",
  name: "Ove Hansen",
  email: "ove@example.com",
  topic: "Ship a Product",
  mode: "now" as const,
  startsAt: Date.now(),
  endsAt: Date.now() + 30 * 60_000,
  timezone: "Australia/Sydney",
  callbackUrl: "https://www.spectrumweb.co/api/tavus/webhook?key=k",
  maxSeconds: 1800,
};

function installFetch() {
  const calls: { url: string; init?: RequestInit }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      const voice = String(init?.body).includes("audio_only");
      return new Response(JSON.stringify(voice ? { conversation_id: "v1", conversation_url: "https://tavus.daily.co/v1" } : { conversation_id: "c1" }), {
        status: 200,
      });
    }),
  );
  return calls;
}

beforeEach(() => {
  vi.stubEnv("TAVUS_API_KEY", "key");
  vi.stubEnv("TAVUS_PAL_ID", "pal");
  vi.stubEnv("TAVUS_OUTBOUND_PAL_ID", "voice-pal");
  delete process.env.TAVUS_MEMORY;
});

describe("participantTag", () => {
  it("maps case and spacing variants to one tag with no address in it", async () => {
    const a = await participantTag("Ove@Example.com");
    const b = await participantTag(" ove@example.com ");
    expect(a).toBe(b);
    expect(a).toMatch(/^swc-[0-9a-f]{24}$/);
    expect(a).not.toContain("@");
  });
});

describe("joinMeeting", () => {
  it("sends participant_tags by default", async () => {
    const calls = installFetch();
    await joinMeeting(visit);
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect(body.participant_tags).toEqual([await participantTag(visit.email)]);
  });

  it("omits participant_tags when TAVUS_MEMORY is off", async () => {
    process.env.TAVUS_MEMORY = "off";
    const calls = installFetch();
    await joinMeeting(visit);
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect("participant_tags" in body).toBe(false);
  });
});

describe("startConsentedVoice", () => {
  const voice = {
    name: visit.name,
    email: visit.email,
    topic: visit.topic,
    mode: visit.mode,
    startsAt: visit.startsAt,
    endsAt: visit.endsAt,
    timezone: visit.timezone,
    callbackUrl: visit.callbackUrl,
    maxSeconds: visit.maxSeconds,
  };

  it("sends participant_tags by default", async () => {
    const calls = installFetch();
    await startConsentedVoice(voice);
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect(body.participant_tags).toEqual([await participantTag(visit.email)]);
  });

  it("omits participant_tags when TAVUS_MEMORY is off", async () => {
    process.env.TAVUS_MEMORY = "off";
    const calls = installFetch();
    await startConsentedVoice(voice);
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect("participant_tags" in body).toBe(false);
  });
});
