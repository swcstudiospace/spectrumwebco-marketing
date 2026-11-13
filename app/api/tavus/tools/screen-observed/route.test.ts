import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAY } from "@/convex/lib/draft";
import { siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST } from "./route";

const callTool = vi.mocked(convexCall);

function call(body: unknown, key?: string) {
  const url = new URL("https://www.spectrumweb.co/api/tavus/tools/screen-observed");
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (key !== undefined) headers["x-site-key"] = key;
  return new Request(url, { method: "POST", headers, body: JSON.stringify(body) });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/tavus/tools/screen-observed", () => {
  it("keeps malformed input on the spoken missing-card path without saving an observation", async () => {
    const request = new Request(call(null, siteKey("tavus")), {
      body: '{"conversation_id":"conv1","kind":"dashboard","summary":',
    });

    const res = await POST(request);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, reason: "missing" });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("keeps a failed body read on the spoken missing-card path without saving an observation", async () => {
    const request = new Request(call(null, siteKey("tavus")), {
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.error(new Error("body transport failed"));
        },
      }),
      duplex: "half",
    } as RequestInit);

    const res = await POST(request);

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, reason: "missing" });
    expect(callTool).not.toHaveBeenCalled();
  });

  it.each([
    { summary: "The price is $500", reason: "blocked" },
    { summary: " <>\n\t ", reason: "empty" },
  ])("refuses a $reason summary without saving an observation", async ({ summary, reason }) => {
    const res = await POST(call({ conversation_id: "conv1", kind: "dashboard", summary }, siteKey("tavus")));

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: false, reason });
    expect(callTool).not.toHaveBeenCalled();
  });

  it("cleans the screen description before storing it with its kind", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const res = await POST(
      call({ conversation_id: "conv1", kind: "diagram", summary: " <Service>\n\t connects   <Database> " }, siteKey("tavus")),
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, kind: "diagram" });
    expect(callTool).toHaveBeenCalledExactlyOnceWith("mutation", "draft:observeScreen", {
      secret: "route-test-secret",
      conversationId: "conv1",
      text: "diagram: Service connects Database",
    });
  });

  it("rejects a missing or wrong key", async () => {
    const payload = { conversation_id: "conv1", kind: "dashboard", summary: "Revenue chart" };
    for (const req of [call(payload), call(payload, "nope")]) {
      const res = await POST(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });

  it("asks what is on screen for an unknown kind", async () => {
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "whiteboard", summary: "Boxes" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: false, reason: "kind", say: SAY.screenKind });
    expect(callTool).not.toHaveBeenCalled();
    expect(JSON.stringify(body)).not.toContain("@");
  });

  it("stores the kind-prefixed summary and names the kind in reply", async () => {
    callTool.mockResolvedValueOnce({ ok: true });
    const body = await (
      await POST(call({ conversation_id: "conv1", kind: "dashboard", summary: "Revenue chart" }, siteKey("tavus")))
    ).json();
    expect(body).toEqual({ ok: true, kind: "dashboard", say: SAY.screenObserved("dashboard") });
    expect(body.say).toContain("dashboard");
    expect(callTool).toHaveBeenCalledTimes(1);
    expect(callTool.mock.calls[0]?.slice(0, 2)).toEqual(["mutation", "draft:observeScreen"]);
    expect(callTool.mock.calls[0]?.[2]).toMatchObject({ conversationId: "conv1", text: "dashboard: Revenue chart" });
    expect(JSON.stringify(body)).not.toContain("@");
  });
});
