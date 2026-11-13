// Pure state transitions for infinite scroll over paged listing indexes.
// No React, DOM, or fetch here: the client drives these and performs the requests.
// Every transition returns a new state object; inputs are never mutated.
// A request is identified by requestId. Responses carrying a stale id, or arriving
// when the feed is not loading, are ignored so they cannot corrupt the list.

export type FeedStatus = "idle" | "loading" | "error" | "end";

export type FeedState = {
  status: FeedStatus;
  // Last page whose cards are in `keys` (1-based).
  page: number;
  pages: number;
  requestId: number;
  // Unique card keys in display order.
  keys: string[];
};

// Appends incoming keys that are not already present, keeping first-seen order.
function appendNew(existing: readonly string[], incoming: readonly string[]): string[] {
  const seen = new Set(existing);
  const out = [...existing];
  for (const key of incoming) {
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(key);
  }
  return out;
}

export function createFeed(page: number, pages: number, keys: readonly string[]): FeedState {
  return {
    status: page >= pages ? "end" : "idle",
    page,
    pages,
    requestId: 0,
    keys: appendNew([], keys),
  };
}

export function canRequest(state: FeedState): boolean {
  return state.status === "idle" && state.page < state.pages;
}

export function beginRequest(state: FeedState): { state: FeedState; requestId: number } {
  const requestId = state.requestId + 1;
  return { state: { ...state, status: "loading", requestId }, requestId };
}

export function receive(state: FeedState, requestId: number, keys: readonly string[]): FeedState {
  if (state.status !== "loading" || requestId !== state.requestId) return state;
  const page = state.page + 1;
  return {
    ...state,
    status: page >= state.pages ? "end" : "idle",
    page,
    keys: appendNew(state.keys, keys),
  };
}

export function fail(state: FeedState, requestId: number): FeedState {
  if (state.status !== "loading" || requestId !== state.requestId) return state;
  return { ...state, status: "error" };
}

// Only an errored feed can retry. Any other status returns the state unchanged with its
// current requestId, which receive() will ignore because the feed is not loading.
export function retry(state: FeedState): { state: FeedState; requestId: number } {
  if (state.status !== "error") return { state, requestId: state.requestId };
  return beginRequest(state);
}
