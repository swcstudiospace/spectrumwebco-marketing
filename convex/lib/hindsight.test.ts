import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BANNED, type DraftCard } from "./draft";
import {
  callNotes,
  failureReason,
  HINDSIGHT_BANKS,
  hindsightConfig,
  isHindsightBank,
  isTransientHindsightFailure,
  recallNotes,
  retainNotes,
} from "./hindsight";

const DRAFT: DraftCard = {
  goal: "Shape the draft card during the call",
  constraints: "One shared surface for notes",
  candidateArchitecture: "A Convex backend with a Next.js surface",
  firstSlice: "A booking flow that writes to Convex",
  openQuestion: "Which slice lands first",
  confirmed: "The draft stays editable",
};

function installFetch(respond: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const calls: { url: string; init?: RequestInit }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return respond(String(url), init);
    }),
  );
  return calls;
}

beforeEach(() => {
  vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example.test");
  vi.stubEnv("HINDSIGHT_API_KEY", "hindsight-key");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("callNotes", () => {
  it("splits the six beats across the two banks under fixed headers", () => {
    const items = callNotes(DRAFT);
    expect(items.map((item) => item.bank).sort()).toEqual([...HINDSIGHT_BANKS].sort());
    const customer = items.find((item) => item.bank === "swc-customer-communication")?.content ?? "";
    expect(customer).toContain("Goal: Shape the draft card during the call");
    expect(customer).toContain("Constraints: One shared surface for notes");
    expect(customer).toContain("Open question: Which slice lands first");
    expect(customer).toContain("The visitor confirmed: The draft stays editable");
    const architect = items.find((item) => item.bank === "swc-solutions-architect")?.content ?? "";
    expect(architect).toContain("Candidate architecture: A Convex backend with a Next.js surface");
    expect(architect).toContain("First slice: A booking flow that writes to Convex");
  });

  it("drops banned, empty and email-bearing beats whole", () => {
    const items = callNotes({
      goal: "Write to ada@example.com after the call",
      constraints: "team of 4 engineers",
      openQuestion: "   ",
      confirmed: "The draft stays editable",
    });
    expect(items).toHaveLength(1);
    expect(items[0].bank).toBe("swc-customer-communication");
    expect(items[0].content).toContain("The visitor confirmed: The draft stays editable");
    expect(items[0].content).not.toContain("Goal:");
    expect(items[0].content).not.toContain("Constraints:");
    expect(items[0].content).not.toContain("Open question:");
    expect(items[0].content).not.toContain("@");
  });

  it("drops an address obfuscated with angle brackets before cleaning", () => {
    const items = callNotes({
      goal: "reach me at ada@<x>example.com after the call",
      confirmed: "The draft stays editable",
    });
    expect(items).toHaveLength(1);
    expect(items[0].content).toContain("The visitor confirmed: The draft stays editable");
    expect(items[0].content).not.toContain("Goal:");
    expect(items[0].content).not.toContain("@");
  });

  it("drops whitespace-split and full-width addresses whole", () => {
    const items = callNotes({
      goal: "reach ada@\nexample.com after the call",
      constraints: "ping ada @example.com tomorrow",
      confirmed: "reach ada＠example.com any time",
      openQuestion: "The draft stays editable",
    });
    expect(items).toHaveLength(1);
    expect(items[0].content).toContain("Open question: The draft stays editable");
    expect(items[0].content).not.toContain("Goal:");
    expect(items[0].content).not.toContain("Constraints:");
    expect(items[0].content).not.toContain("The visitor confirmed:");
    expect(items[0].content).not.toContain("@");
  });

  it("yields no item for a bank with no surviving beat and none for an empty draft", () => {
    expect(callNotes({ splitA: "Two positions from the call", observedOnScreen: "Screen contents" })).toEqual([]);
    expect(callNotes({})).toEqual([]);
    expect(callNotes(undefined)).toEqual([]);
  });

  it("emits no BANNED match", () => {
    for (const item of callNotes(DRAFT)) {
      expect(BANNED.test(item.content)).toBe(false);
    }
  });
});

describe("isHindsightBank", () => {
  it("accepts only the two recall banks", () => {
    for (const bank of HINDSIGHT_BANKS) expect(isHindsightBank(bank)).toBe(true);
    expect(isHindsightBank("swc-other")).toBe(false);
    expect(isHindsightBank("")).toBe(false);
  });
});

describe("failureReason", () => {
  it("maps responses and errors to the closed set", () => {
    expect(failureReason(new Response(null, { status: 503 }))).toBe("status_503");
    expect(failureReason(new Response(null, { status: 401 }))).toBe("status_401");
    const timedOut = new Error("timed out");
    timedOut.name = "TimeoutError";
    expect(failureReason(timedOut)).toBe("timeout");
    const aborted = new Error("aborted");
    aborted.name = "AbortError";
    expect(failureReason(aborted)).toBe("timeout");
    expect(failureReason(new TypeError("fetch failed"))).toBe("network");
  });

  it("marks only transient reasons for the single retry", () => {
    for (const reason of ["timeout", "network", "status_408", "status_429", "status_500", "status_503"] as const) {
      expect(isTransientHindsightFailure(reason)).toBe(true);
    }
    for (const reason of ["status_400", "status_401", "status_404", "status_422", "bad_response"] as const) {
      expect(isTransientHindsightFailure(reason)).toBe(false);
    }
  });
});

describe("hindsightConfig", () => {
  it("reads the blank-safe env and strips a trailing slash", () => {
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example.test/");
    expect(hindsightConfig()).toEqual({ base: "https://hindsight.example.test", key: "hindsight-key" });
  });

  it("returns null when either value is missing or blank", () => {
    vi.stubEnv("HINDSIGHT_API_URL", "");
    expect(hindsightConfig()).toBeNull();
    vi.stubEnv("HINDSIGHT_API_URL", "   ");
    expect(hindsightConfig()).toBeNull();
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example.test");
    vi.stubEnv("HINDSIGHT_API_KEY", "  ");
    expect(hindsightConfig()).toBeNull();
  });

  it("strips every trailing slash and rejects a plain-http base", () => {
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example.test//");
    expect(hindsightConfig()).toEqual({ base: "https://hindsight.example.test", key: "hindsight-key" });
    vi.stubEnv("HINDSIGHT_API_URL", "https://hindsight.example.test///");
    expect(hindsightConfig()).toEqual({ base: "https://hindsight.example.test", key: "hindsight-key" });
    vi.stubEnv("HINDSIGHT_API_URL", "http://hindsight.example.test");
    expect(hindsightConfig()).toBeNull();
  });
});

describe("retainNotes", () => {
  it("posts one item with tag, document id and unset timestamp, never throwing", async () => {
    const calls = installFetch(() => Response.json({}));
    const out = await retainNotes(
      { base: "https://hindsight.example.test", key: "hindsight-key" },
      "swc-customer-communication",
      "swc-tag",
      "call-123",
      "Goal: Shape the draft card",
    );
    expect(out).toEqual({ ok: true });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://hindsight.example.test/v1/default/banks/swc-customer-communication/memories");
    expect(calls[0].init?.headers).toMatchObject({ Authorization: "Bearer hindsight-key" });
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({
      items: [
        {
          content: "Goal: Shape the draft card",
          context: "Spectrum Web Co intro call notes",
          tags: ["swc-tag"],
          document_id: "call-123",
          timestamp: "unset",
        },
      ],
    });
  });

  it("maps failure to a reason instead of throwing", async () => {
    installFetch(() => new Response("nope", { status: 500 }));
    expect(
      await retainNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "t", "d", "c"),
    ).toEqual({ ok: false, reason: "status_500" });

    installFetch(() => {
      const err = new Error("slow");
      err.name = "TimeoutError";
      throw err;
    });
    expect(
      await retainNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "t", "d", "c"),
    ).toEqual({ ok: false, reason: "timeout" });
  });
});

describe("recallNotes", () => {
  it("sends any_strict and keeps only tag-matching results", async () => {
    const calls = installFetch(() =>
      Response.json({
        results: [
          { text: "  Ada note  ", tags: ["swc-ada"] },
          { text: "Ada follow-up", tags: ["swc-ada", "swc-other"] },
          { text: "Someone else", tags: ["swc-other"] },
          { text: "Untagged note" },
        ],
      }),
    );
    const out = await recallNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "q", "swc-ada");
    expect(out).toEqual({ ok: true, text: "Ada note Ada follow-up" });
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({
      query: "q",
      types: ["world", "experience"],
      tags: ["swc-ada"],
      tags_match: "any_strict",
    });
  });

  it("caps two results at 500 characters and maps bad JSON to bad_response", async () => {
    installFetch(() =>
      Response.json({
        results: [
          { text: "a".repeat(400), tags: ["t"] },
          { text: "b".repeat(400), tags: ["t"] },
          { text: "c".repeat(400), tags: ["t"] },
        ],
      }),
    );
    const out = await recallNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "q", "t");
    if (!out.ok) throw new Error("expected recall to succeed");
    expect(out.text?.length).toBe(500);
    expect(out.text).toBe(`${"a".repeat(400)} ${"b".repeat(99)}`);

    installFetch(() => new Response("not json", { status: 200 }));
    expect(await recallNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "q", "t")).toEqual({
      ok: false,
      reason: "bad_response",
    });
  });

  it("maps status and transport failures to reasons", async () => {
    installFetch(() => new Response("nope", { status: 500 }));
    expect(await recallNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "q", "t")).toEqual({
      ok: false,
      reason: "status_500",
    });

    installFetch(() => {
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    });
    expect(await recallNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "q", "t")).toEqual({
      ok: false,
      reason: "timeout",
    });
  });

  it("fails closed with bad_response on null, non-array or null-item results", async () => {
    for (const results of [null, { text: "Ada note", tags: ["t"] }, [{ text: "Ada note", tags: ["t"] }, null]]) {
      installFetch(() => Response.json({ results }));
      expect(await recallNotes({ base: "https://hindsight.example.test", key: "k" }, "swc-customer-communication", "q", "t")).toEqual({
        ok: false,
        reason: "bad_response",
      });
    }
  });
});
