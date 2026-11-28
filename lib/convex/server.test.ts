import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({
  query: vi.fn(),
  mutation: vi.fn(),
  action: vi.fn(),
}));

vi.mock("convex/browser", () => ({
  ConvexHttpClient: class {
    query = fake.query;
    mutation = fake.mutation;
    action = fake.action;
  },
}));

vi.mock("convex/server", () => ({
  makeFunctionReference: (name: string) => ({ name }),
}));

import { CONVEX_CALL_TIMEOUT_MS, ConvexTimeout, ConvexUnavailable, convexCall, convexErrorName, recordIntake, runMutation } from "@/lib/convex/server";

// Records settlement without changing the outcome, so a test can check whether a call has finished.
function track(call: Promise<unknown>) {
  const state = { settled: false };
  const caught = call.then(
    (value) => {
      state.settled = true;
      return value;
    },
    (err: unknown) => {
      state.settled = true;
      return err;
    },
  );
  return { caught, state };
}

beforeEach(() => {
  vi.stubEnv("CONVEX_URL", "https://test-deployment.convex.cloud");
  fake.query.mockReset();
  fake.mutation.mockReset();
  fake.action.mockReset();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("convexCall deadline", () => {
  it("defaults to 10 seconds", () => {
    expect(CONVEX_CALL_TIMEOUT_MS).toBe(10_000);
  });

  it("rejects with ConvexTimeout at the default deadline when the call never settles", async () => {
    fake.query.mockReturnValue(Promise.withResolvers<never>().promise);
    const { caught, state } = track(convexCall("query", "draft:publicCard", {}));

    await vi.advanceTimersByTimeAsync(CONVEX_CALL_TIMEOUT_MS - 1);
    expect(state.settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    const err = await caught;
    expect(err).toBeInstanceOf(ConvexTimeout);
    expect((err as Error).name).toBe("ConvexTimeout");
    expect(fake.query).toHaveBeenCalledTimes(1);
  });

  it("respects an explicit timeoutMs", async () => {
    fake.mutation.mockReturnValue(Promise.withResolvers<never>().promise);
    const { caught, state } = track(convexCall("mutation", "meetings:book", {}, { timeoutMs: 250 }));

    await vi.advanceTimersByTimeAsync(249);
    expect(state.settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await expect(caught).resolves.toBeInstanceOf(ConvexTimeout);
    expect(fake.mutation).toHaveBeenCalledTimes(1);
  });

  it("returns a fast value unchanged and clears its timer", async () => {
    const value = { ok: true, ids: ["a"] };
    fake.query.mockResolvedValue(value);

    await expect(convexCall("query", "intake:list", { limit: 2 })).resolves.toBe(value);
    expect(fake.query).toHaveBeenCalledWith({ name: "intake:list" }, { limit: 2 });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("routes each kind to its client method", async () => {
    fake.action.mockResolvedValue("done");

    await expect(convexCall("action", "voice:start", { id: "m1" })).resolves.toBe("done");
    expect(fake.action).toHaveBeenCalledWith({ name: "voice:start" }, { id: "m1" });
    expect(fake.query).not.toHaveBeenCalled();
    expect(fake.mutation).not.toHaveBeenCalled();
  });
});

describe("runMutation", () => {
  it("logs once with the mutation name and error name only, then returns null", async () => {
    const err = new Error("failed for alice@example.com");
    err.name = "ConvexError";
    fake.mutation.mockRejectedValue(err);
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await runMutation("intake:recordIntake", {
      kind: "contact",
      payload: { email: "alice@example.com" },
    });

    expect(result).toBeNull();
    expect(spy).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(spy.mock.calls);
    expect(logged).toContain("intake:recordIntake");
    expect(logged).toContain("ConvexError");
    expect(logged).not.toContain("alice@example.com");
    expect(logged).not.toContain("contact");
  });
});

describe("recordIntake", () => {
  it("sends nothing when the server secret is unset, since Convex would refuse the write", () => {
    vi.stubEnv("SITE_SERVER_SECRET", "");
    recordIntake("contact", { email: "alice@example.com" });
    expect(fake.mutation).not.toHaveBeenCalled();
  });

  it("sends the intake once the client and the server secret are both ready", () => {
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    recordIntake("newsletter", { email: "alice@example.com" });
    expect(fake.mutation).toHaveBeenCalledTimes(1);
  });
});

describe("convexErrorName", () => {
  it("returns the timeout name for ConvexTimeout", () => {
    expect(convexErrorName(new ConvexTimeout())).toBe("ConvexTimeout");
  });
  it("returns the unavailable name for ConvexUnavailable via instanceof", () => {
    expect(new ConvexUnavailable().name).toBe("Error");
    expect(convexErrorName(new ConvexUnavailable())).toBe("ConvexUnavailable");
  });
  it("returns the built-in name for a plain Error", () => {
    expect(convexErrorName(new Error("private detail"))).toBe("Error");
  });
  it("returns Unknown for a non-Error without echoing content", () => {
    expect(convexErrorName("secret detail")).toBe("Unknown");
    expect(convexErrorName(undefined)).toBe("Unknown");
    expect(convexErrorName(null)).toBe("Unknown");
  });
});
