import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { callContext, findRoom, memoryOff, participantTag, startConsentedVoice, startRoom } from "./tavus";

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
  vi.stubEnv("SITE_SERVER_SECRET", "tavus-test-secret");
  delete process.env.TAVUS_MEMORY;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("participantTag", () => {
  it("maps case and spacing variants to one tag with no address in it", async () => {
    const a = await participantTag("Ove@Example.com");
    const b = await participantTag(" ove@example.com ");
    expect(a).toBe(b);
    expect(a).toMatch(/^swc-[0-9a-f]{24}$/);
    expect(a).not.toContain("@");
  });

  it("is keyed by the server secret, not a bare hash anyone can recompute from a candidate email", async () => {
    const tag = await participantTag("ove@example.com");
    const bare = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ove@example.com"));
    const bareHex = Array.from(new Uint8Array(bare), (byte) => byte.toString(16).padStart(2, "0")).join("");
    expect(tag).not.toBe(`swc-${bareHex.slice(0, 24)}`);
    vi.stubEnv("SITE_SERVER_SECRET", "another-secret");
    expect(await participantTag("ove@example.com")).not.toBe(tag);
  });

  it("refuses to derive a tag without the server secret", async () => {
    vi.stubEnv("SITE_SERVER_SECRET", "");
    await expect(participantTag("ove@example.com")).rejects.toThrow(/site_secret_missing/);
  });
});

describe("memoryOff", () => {
  it("is true only for exact off", () => {
    vi.stubEnv("TAVUS_MEMORY", "");
    expect(memoryOff()).toBe(false);
    vi.stubEnv("TAVUS_MEMORY", "OFF");
    expect(memoryOff()).toBe(false);
    vi.stubEnv("TAVUS_MEMORY", "  ");
    expect(memoryOff()).toBe(false);
    vi.stubEnv("TAVUS_MEMORY", "off");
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
    vi.stubEnv("TAVUS_MEMORY", "off");
    const calls = installFetch();
    await startConsentedVoice({ ...voice, verified: true });
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect("participant_tags" in body).toBe(false);
  });

  it("names the voice room with the meeting marker inside the name cap, under an abort signal", async () => {
    const calls = installFetch();
    await startConsentedVoice({ ...voice, name: "A".repeat(300), meetingId: "m1" });
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect(body.conversation_name.endsWith(" · voice:m1")).toBe(true);
    expect(body.conversation_name.length).toBeLessThanOrEqual(120);
    expect(calls[0]?.init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("surfaces an aborted create as tavus_timeout, so the caller reconciles instead of releasing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        const timedOut = new Error("The operation timed out");
        timedOut.name = "TimeoutError";
        throw timedOut;
      }),
    );
    await expect(startConsentedVoice({ ...voice })).rejects.toThrow("tavus_timeout");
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
    vi.stubEnv("TAVUS_MEMORY", "off");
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

type ActiveRow = { conversation_id: string; conversation_name: string; conversation_url: string };

describe("findRoom", () => {
  const row = (i: number, name: string): ActiveRow => ({
    conversation_id: `c${i}`,
    conversation_name: name,
    conversation_url: `https://tavus.daily.co/c${i}`,
  });
  // Serves the active list the way Tavus does: `limit` rows per page counted from page 1, with the total under the filter.
  function serve(rows: ActiveRow[]) {
    const pages: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const params = new URL(String(url)).searchParams;
        pages.push(params.get("page") ?? "");
        const page = Number(params.get("page"));
        const limit = Number(params.get("limit"));
        return Response.json({ data: rows.slice((page - 1) * limit, page * limit), total_count: rows.length });
      }),
    );
    return pages;
  }

  it("pages past the first 50 active conversations to adopt the marked room", async () => {
    const rows = Array.from({ length: 120 }, (_, i) => row(i, i === 75 ? "Browser call — Ada · m:meet-1" : `Other ${i}`));
    const pages = serve(rows);
    expect(await findRoom(" · m:meet-1")).toEqual({ id: "c75", url: "https://tavus.daily.co/c75" });
    expect(pages).toEqual(["1", "2"]);
  });

  it("never recovers a legacy voice room as video, even when it appears first", async () => {
    serve([
      row(1, "Voice follow-up — Ada · m:meet-1"),
      row(2, "Browser call — Ada · m:meet-1"),
    ]);
    expect(await findRoom(" · m:meet-1")).toEqual({ id: "c2", url: "https://tavus.daily.co/c2" });
  });

  it("matches the complete marker rather than a meeting id prefix", async () => {
    serve([row(1, "Browser call — Ada · m:meet-12")]);
    expect(await findRoom(" · m:meet-1")).toBeNull();
  });
  it("returns null once every row the count reports has been read without a match", async () => {
    const pages = serve(Array.from({ length: 60 }, (_, i) => row(i, `Other ${i}`)));
    expect(await findRoom(" · m:missing")).toBeNull();
    expect(pages).toEqual(["1", "2"]);
  });

  it("throws rather than report absence when the list is not exhausted within the page budget", async () => {
    const rows = Array.from({ length: 50 }, (_, i) => row(i, `Other ${i}`));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ data: rows, total_count: 1_000_000 })),
    );
    await expect(findRoom(" · m:missing")).rejects.toThrow("tavus_lookup_truncated");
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
