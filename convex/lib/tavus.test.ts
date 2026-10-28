import { beforeEach, describe, expect, it, vi } from "vitest";
import { callContext, memoryOff, participantTag, startConsentedVoice, startRoom } from "./tavus";

const visit = {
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
      return new Response(
        JSON.stringify(
          voice
            ? { conversation_id: "v1", conversation_url: "https://tavus.daily.co/v1" }
            : { conversation_id: "c1", conversation_url: "https://tavus.daily.co/c1" },
        ),
        { status: 200 },
      );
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

describe("memoryOff", () => {
  it("is true only for exact off", () => {
    delete process.env.TAVUS_MEMORY;
    expect(memoryOff()).toBe(false);
    process.env.TAVUS_MEMORY = "OFF";
    expect(memoryOff()).toBe(false);
    process.env.TAVUS_MEMORY = "  ";
    expect(memoryOff()).toBe(false);
    process.env.TAVUS_MEMORY = "off";
    expect(memoryOff()).toBe(true);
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

  it("sends participant_tags for a verified meeting", async () => {
    const calls = installFetch();
    await startConsentedVoice({ ...voice, verified: true });
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect(body.participant_tags).toEqual([await participantTag(visit.email)]);
  });

  it("omits participant_tags for an unverified meeting", async () => {
    for (const candidate of [{ ...voice }, { ...voice, verified: false }]) {
      const calls = installFetch();
      await startConsentedVoice(candidate);
      expect("participant_tags" in JSON.parse(String(calls[0]?.init?.body))).toBe(false);
    }
  });

  it("omits participant_tags when TAVUS_MEMORY is off", async () => {
    process.env.TAVUS_MEMORY = "off";
    const calls = installFetch();
    await startConsentedVoice({ ...voice, verified: true });
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect("participant_tags" in body).toBe(false);
  });
});

describe("startRoom", () => {
  const room = {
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

  it("creates the intro call without a meeting URL, with live captions on and nothing recorded", async () => {
    const calls = installFetch();
    expect(await startRoom({ ...room, verified: true })).toEqual({ id: "c1", url: "https://tavus.daily.co/c1" });
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect(body).toMatchObject({
      pal_id: "pal",
      callback_url: visit.callbackUrl,
      properties: { max_call_duration: 1800, enable_closed_captions: true, enable_recording: false, participant_absent_timeout: 300 },
    });
    expect(body.meeting_url).toBeUndefined();
    expect(body.audio_only).toBeUndefined();
    expect(body.participant_tags).toEqual([await participantTag(visit.email)]);
    expect(body.conversation_name).toBe("Browser call — Ove Hansen");
  });

  it("omits participant_tags for an unverified meeting", async () => {
    for (const candidate of [{ ...room }, { ...room, verified: false }]) {
      const calls = installFetch();
      await startRoom(candidate);
      expect("participant_tags" in JSON.parse(String(calls[0]?.init?.body))).toBe(false);
    }
  });

  it("omits participant_tags when TAVUS_MEMORY is off", async () => {
    process.env.TAVUS_MEMORY = "off";
    const calls = installFetch();
    await startRoom({ ...room, verified: true });
    expect("participant_tags" in JSON.parse(String(calls[0]?.init?.body))).toBe(false);
  });

  it("surfaces a Tavus failure and refuses a response with no room URL", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    await expect(startRoom(room)).rejects.toThrow(/^tavus_500:nope$/);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ conversation_id: "c1" }), { status: 200 })));
    await expect(startRoom(room)).rejects.toThrow("tavus_no_room_url");
  });
});

describe("callContext channels", () => {
  const brief = {
    name: visit.name,
    topic: visit.topic,
    mode: visit.mode,
    startsAt: visit.startsAt,
    endsAt: visit.endsAt,
    timezone: visit.timezone,
  };

  it("tells Ming the browser room has slides and live captions, with no Meet fallback", () => {
    const room = callContext({ ...brief, channel: "room" });
    expect(room).toContain("in a Tavus video room that the visitor opened in their browser");
    expect(room).toContain("meeting you here in their browser right now");
    expect(room).toContain("a build plan you look up loads onto that page");
    expect(room).toContain("your presentation skill may also show a chapter slide");
    expect(room).toContain("only say a slide is up if you started one");
    expect(room).not.toContain("Google Meet");
    expect(room).not.toContain("do not claim slides are visible");

    const def = callContext(brief);
    expect(def).toContain("intro call for Spectrum Web Co in a Tavus video room");
    expect(def).toContain("your presentation skill may also show a chapter slide");
    expect(def).not.toContain("Google Meet");
  });

  it("keeps the voice follow-up wording unchanged", () => {
    const voice = callContext({ ...brief, channel: "voice" });
    expect(voice).toContain("voice-only follow-up");
    expect(voice).toContain("not a call on the phone network");
    expect(voice).not.toContain("presentation skill may also show a chapter slide");
  });
});

describe("Social Narratives track status", () => {
  it("tells Ming the service is live, not coming soon", () => {
    const text = callContext({
      ...visit,
      topic: "Social Narratives interest",
      channel: "room",
    });
    expect(text).toMatch(/Social Narratives\. Live monthly service/);
    expect(text).not.toMatch(/coming soon/i);
  });
});
