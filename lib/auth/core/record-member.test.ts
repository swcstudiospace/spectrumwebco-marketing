import { afterEach, describe, expect, it, vi } from "vitest";
import { recordMember } from "./record-member";

afterEach(() => vi.unstubAllGlobals());

describe("recordMember", () => {
  it("posts once to the member route with this origin's cookies", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    await recordMember();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/auth/member");
    expect(init).toMatchObject({ method: "POST", credentials: "same-origin", cache: "no-store", keepalive: true });
  });

  it("resolves when the call fails, so a sign-in is never held on the member write", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("offline");
      }),
    );
    await expect(recordMember()).resolves.toBeUndefined();
  });

  it("gives up after 3000 ms when the call never settles, and aborts it", async () => {
    vi.useFakeTimers();
    try {
      let signal: AbortSignal | undefined;
      // Like a real fetch: it stays pending until its signal aborts, then rejects.
      vi.stubGlobal(
        "fetch",
        vi.fn((_url: string, init: RequestInit) => {
          signal = init.signal ?? undefined;
          const { promise, reject } = Promise.withResolvers<Response>();
          signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
          return promise;
        }),
      );
      let settled = false;
      const done = recordMember().then(() => {
        settled = true;
      });
      await vi.advanceTimersByTimeAsync(2999);
      expect(settled).toBe(false);
      expect(signal?.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      await done;
      expect(settled).toBe(true);
      expect(signal?.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
