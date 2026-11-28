// @vitest-environment happy-dom
import { act, createElement, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider, queryClient } from "@/components/QueryProvider";
import { NewsFeed } from "@/components/news/NewsFeed";
import type { FeedStory } from "@/lib/news-filter";

let container: HTMLDivElement | undefined;
let root: Root | undefined;

function story(slug: string): FeedStory {
  return {
    slug,
    title: `Story ${slug}`,
    summary: `Summary ${slug}`,
    category: "Tech",
    tags: ["agents"],
    date: "2026-11-17",
    published: "2026-11-17T00:00:00.000Z",
    image: null,
  };
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  queryClient.clear();
});

afterEach(() => {
  if (root) act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("NewsFeed listing windows (TanStack Virtual parity)", () => {
  it("renders every first-page window without containment before measurement", async () => {
    const stories = Array.from({ length: 18 }, (_, i) => story(`s-${i}`));
    vi.stubGlobal(
      "fetch",
      async () => new Response(JSON.stringify(stories), { status: 200, headers: { "Content-Type": "application/json" } }),
    );
    const host = document.createElement("div");
    document.body.appendChild(host);
    const created = createRoot(host);
    container = host;
    root = created;
    act(() =>
      created.render(
        createElement(
          QueryProvider,
          null,
          createElement(NewsFeed, {
            src: "/news/feed.json",
            basePath: "/news",
            leadSlug: null,
            first: stories.slice(0, 9),
            pages: 2,
            total: 18,
            topTags: [{ key: "agents", label: "Agents", count: 18 }],
            desks: ["Tech"],
            scene: "listing",
            chapter: "News",
            cta: "Read",
          }),
        ),
      ),
    );
    // happy-dom has no layout, so the virtualizer never measures: the
    // fallback renders the server window exactly as before.
    expect(host.querySelectorAll(".listing__windows .listing-grid__item, .listing__windows [data-index]").length).toBeGreaterThan(0);
    expect(host.querySelectorAll(".listing__windows a[href^='/news/s-']").length).toBe(9);
  });

  it("debounces the search box (Pacer) instead of filtering on every keystroke", async () => {
    vi.useFakeTimers();
    let debouncedText = "";
    function Probe() {
      const [text, setText] = useState("");
      const [debounced] = useDebouncedValue(text, { wait: 150 });
      debouncedText = debounced;
      return createElement("input", {
        id: "probe",
        value: text,
        onChange: (e: { target: { value: string } }) => setText(e.target.value),
      });
    }
    const host = document.createElement("div");
    document.body.appendChild(host);
    const created = createRoot(host);
    container = host;
    root = created;
    act(() => created.render(createElement(Probe)));
    const input = host.querySelector<HTMLInputElement>("#probe");
    expect(input).not.toBeNull();
    await act(async () => {
      if (input) {
        const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value");
        descriptor?.set?.call(input, "agents");
        input.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
      }
    });
    // Before the 150ms wait, the debounced value is still empty.
    expect(debouncedText).toBe("");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(150);
    });
    expect(debouncedText).toBe("agents");
  });
});
