import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({
  convexCall: vi.fn(),
  ConvexUnavailable: class ConvexUnavailable extends Error {},
}));
vi.mock("@/lib/call-scene-ai", () => ({
  refineCallScene: vi.fn(async (scene: unknown) => scene),
}));

import { convexCall } from "@/lib/convex/server";
import { refineCallScene } from "@/lib/call-scene-ai";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const refine = vi.mocked(refineCallScene);
const TOKEN = "a".repeat(32);

function request(body: Record<string, unknown>) {
  return new Request("https://www.spectrumweb.co/api/meetings/genui", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  call.mockReset();
  refine.mockClear();
  refine.mockImplementation(async (scene) => scene);
});

describe("POST /api/meetings/genui", () => {
  it("rejects a token that is not a meeting card", async () => {
    const res = await POST(request({ token: "nope" }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "token" });
    expect(call).not.toHaveBeenCalled();
  });

  it("builds the deck from the card and does not echo the transcript", async () => {
    call.mockResolvedValue({ planId: "video-intake", goal: "One recap lands", shapeChoice: "a" });
    const secret = "visitor-only phrase about the recap inbox";
    const res = await POST(request({ token: TOKEN, lines: [{ who: "visitor", text: secret }] }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.planId).toBe("video-intake");
    expect(body.slides.map((slide: { kind: string }) => slide.kind)).toContain("architecture");
    expect(body.slides.find((slide: { kind: string }) => slide.kind === "outcome")?.lines).toEqual(["One recap lands"]);
    expect(JSON.stringify(body)).not.toContain(secret);
    expect(JSON.stringify(body)).not.toMatch(/\bprice\b/i);
  });

  it("prefers the staged plan, ignores a bad plan id, and still answers if Convex is down", async () => {
    call.mockRejectedValue(new Error("down"));
    const res = await POST(request({ token: TOKEN, planId: "rag-assistant", chapterSlug: "how-we-build" }));
    const body = await res.json();
    expect(body.planId).toBe("rag-assistant");
    expect(body.whiteboard.some((item: { id: string }) => item.id === "chapter")).toBe(true);
    const ignored = await POST(request({ token: TOKEN, planId: "not-a-plan" }));
    expect((await ignored.json()).planId).toBeNull();
  });

  it("drops a model scene that fails the banned-content guard", async () => {
    call.mockResolvedValue(null);
    refine.mockResolvedValue({
      source: "model",
      planId: null,
      slides: [{ kind: "brand", title: "Spectrum Web Co", lines: ["The price is $500"] }],
      whiteboard: [],
    });
    const res = await POST(request({ token: TOKEN }));
    const body = await res.json();
    expect(body.source).toBe("catalogue");
    expect(JSON.stringify(body)).not.toContain("$500");
  });
});
