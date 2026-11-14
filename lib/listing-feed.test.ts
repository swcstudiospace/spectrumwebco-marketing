import { describe, expect, it } from "vitest";
import {
  beginRequest,
  canRequest,
  createFeed,
  fail,
  receive,
  retry,
  type FeedState,
} from "./listing-feed";

const withStatus = (state: FeedState, status: FeedState["status"]): FeedState => ({ ...state, status });

describe("createFeed", () => {
  it("starts idle with requestId 0 when more pages remain", () => {
    expect(createFeed(1, 3, ["a", "b"])).toEqual({
      status: "idle",
      page: 1,
      pages: 3,
      requestId: 0,
      keys: ["a", "b"],
    });
  });

  it("starts at end when the first page is the last page", () => {
    expect(createFeed(2, 2, ["a"]).status).toBe("end");
  });

  it("drops duplicate keys while keeping first-seen order", () => {
    expect(createFeed(1, 3, ["a", "b", "a", "c", "b"]).keys).toEqual(["a", "b", "c"]);
  });

  it("does not alias the input keys array", () => {
    const keys = ["a"];
    const state = createFeed(1, 3, keys);
    keys.push("z");
    expect(state.keys).toEqual(["a"]);
  });
});

describe("canRequest", () => {
  it("is true only for idle with page below pages", () => {
    expect(canRequest(createFeed(1, 3, []))).toBe(true);
  });

  it("is false for idle when page equals pages", () => {
    expect(canRequest({ ...createFeed(1, 3, []), page: 3, status: "idle" })).toBe(false);
  });

  it("is false while loading", () => {
    const loading = beginRequest(createFeed(1, 3, [])).state;
    expect(canRequest(loading)).toBe(false);
  });

  it("is false in error", () => {
    expect(canRequest(withStatus(createFeed(1, 3, []), "error"))).toBe(false);
  });

  it("is false at end", () => {
    expect(canRequest(withStatus(createFeed(1, 3, []), "end"))).toBe(false);
  });
});

describe("beginRequest", () => {
  it("sets loading and increments requestId from 0 to 1", () => {
    const { state, requestId } = beginRequest(createFeed(1, 3, ["a"]));
    expect(requestId).toBe(1);
    expect(state).toEqual({ status: "loading", page: 1, pages: 3, requestId: 1, keys: ["a"] });
  });

  it("increments from an existing requestId", () => {
    const start = { ...createFeed(1, 3, []), requestId: 5 };
    expect(beginRequest(start).requestId).toBe(6);
    expect(beginRequest(start).state.requestId).toBe(6);
  });

  it("does not mutate the input state", () => {
    const start = createFeed(1, 3, []);
    beginRequest(start);
    expect(start.status).toBe("idle");
    expect(start.requestId).toBe(0);
  });
});

describe("receive", () => {
  it("appends only new keys in order and advances to idle before the last page", () => {
    const loading = beginRequest(createFeed(1, 3, ["a", "b"])).state;
    const next = receive(loading, 1, ["b", "c", "d"]);
    expect(next).toEqual({ status: "idle", page: 2, pages: 3, requestId: 1, keys: ["a", "b", "c", "d"] });
  });

  it("sets end when page reaches pages", () => {
    const loading = beginRequest(createFeed(1, 2, ["a"])).state;
    const next = receive(loading, 1, ["b"]);
    expect(next.page).toBe(2);
    expect(next.status).toBe("end");
    expect(canRequest(next)).toBe(false);
  });

  it("drops duplicate keys within the incoming batch", () => {
    const loading = beginRequest(createFeed(1, 3, ["a"])).state;
    expect(receive(loading, 1, ["c", "c", "d", "c"]).keys).toEqual(["a", "c", "d"]);
  });

  it("ignores a stale requestId and returns the same state", () => {
    const loading = beginRequest(createFeed(1, 3, ["a"])).state;
    const next = receive(loading, 0, ["c"]);
    expect(next).toBe(loading);
    expect(next.status).toBe("loading");
    expect(next.page).toBe(1);
    expect(next.keys).toEqual(["a"]);
  });

  it("ignores a matching requestId when the feed is not loading", () => {
    const idle = createFeed(1, 3, ["a"]);
    const next = receive(idle, 0, ["c"]);
    expect(next).toBe(idle);
    expect(next.page).toBe(1);
    expect(next.keys).toEqual(["a"]);
  });

  it("ignores a response that arrives after fail with the old id", () => {
    const loading = beginRequest(createFeed(1, 3, ["a"])).state;
    const errored = fail(loading, 1);
    const next = receive(errored, 1, ["c"]);
    expect(next).toBe(errored);
    expect(next.status).toBe("error");
    expect(next.page).toBe(1);
    expect(next.keys).toEqual(["a"]);
  });

  it("does not mutate the input state", () => {
    const loading = beginRequest(createFeed(1, 3, ["a"])).state;
    receive(loading, 1, ["b"]);
    expect(loading.keys).toEqual(["a"]);
    expect(loading.page).toBe(1);
    expect(loading.status).toBe("loading");
  });
});

describe("fail", () => {
  it("sets error and keeps page and keys for a matching id", () => {
    const loading = beginRequest(createFeed(1, 3, ["a", "b"])).state;
    expect(fail(loading, 1)).toEqual({
      status: "error",
      page: 1,
      pages: 3,
      requestId: 1,
      keys: ["a", "b"],
    });
  });

  it("ignores a stale id and returns the same state", () => {
    const loading = beginRequest(createFeed(1, 3, ["a"])).state;
    const next = fail(loading, 0);
    expect(next).toBe(loading);
    expect(next.status).toBe("loading");
  });
});

describe("retry", () => {
  it("from error starts a new request with requestId incremented", () => {
    const errored = fail(beginRequest(createFeed(1, 3, ["a"])).state, 1);
    const { state, requestId } = retry(errored);
    expect(requestId).toBe(2);
    expect(state).toEqual({ status: "loading", page: 1, pages: 3, requestId: 2, keys: ["a"] });
  });

  it("from idle returns the current requestId and leaves the state unchanged", () => {
    const idle = createFeed(1, 3, ["a"]);
    const { state, requestId } = retry(idle);
    expect(state).toBe(idle);
    expect(requestId).toBe(0);
  });

  it("from loading returns the current requestId and leaves the state unchanged", () => {
    const loading = beginRequest(createFeed(1, 3, ["a"])).state;
    const { state, requestId } = retry(loading);
    expect(state).toBe(loading);
    expect(requestId).toBe(1);
  });

  it("from end returns the current requestId and leaves the state unchanged", () => {
    const end = createFeed(3, 3, ["a"]);
    const { state, requestId } = retry(end);
    expect(state).toBe(end);
    expect(requestId).toBe(0);
  });
});
