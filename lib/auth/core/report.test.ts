import { describe, expect, it, vi } from "vitest";
import { must } from "@/lib/must";
import { AUTH_EVENT_PATH, reportAuthEvent, type ReportableEvent } from "./report";

const event: ReportableEvent = { event: "sign_in", method: "wallet", outcome: "failure", code: "request_rejected", ref: "abcd2345" };

describe("reportAuthEvent", () => {
  it("sends one JSON beacon to the endpoint and stops there when it is accepted", async () => {
    const beacon = vi.fn().mockReturnValue(true);
    const fetch = vi.fn();
    reportAuthEvent(event, { beacon, fetch });
    expect(beacon).toHaveBeenCalledTimes(1);
    expect(must(beacon.mock.calls[0], "beacon call")[0]).toBe(AUTH_EVENT_PATH);
    expect(JSON.parse(await (must(beacon.mock.calls[0], "beacon call")[1] as Blob).text())).toEqual(event);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("falls back to a keepalive fetch when the beacon is missing, refuses or throws", () => {
    for (const beacon of [undefined, () => false, () => { throw new Error("blocked"); }] as const) {
      const fetch = vi.fn().mockResolvedValue(undefined);
      reportAuthEvent(event, { ...(beacon ? { beacon } : {}), fetch });
      expect(fetch).toHaveBeenCalledWith(AUTH_EVENT_PATH, expect.objectContaining({ method: "POST", keepalive: true, body: JSON.stringify(event) }));
    }
  });

  it("honours a custom url", () => {
    const beacon = vi.fn().mockReturnValue(true);
    reportAuthEvent(event, { beacon, url: "/elsewhere" });
    expect(must(beacon.mock.calls[0], "beacon call")[0]).toBe("/elsewhere");
  });

  it("never throws or returns a promise, whatever fails", async () => {
    const rejected = vi.fn().mockRejectedValue(new Error("offline"));
    expect(reportAuthEvent(event, { beacon: () => false, fetch: rejected })).toBeUndefined();
    expect(() => reportAuthEvent(event, { beacon: () => false, fetch: () => { throw new Error("sync"); } })).not.toThrow();
    expect(() => reportAuthEvent(event)).not.toThrow();
    await Promise.resolve();
  });

  it("sends nothing when the event is over 1 KB", () => {
    const beacon = vi.fn().mockReturnValue(true);
    const fetch = vi.fn();
    reportAuthEvent({ ...event, ref: "a".repeat(2000) }, { beacon, fetch });
    expect(beacon).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
});
