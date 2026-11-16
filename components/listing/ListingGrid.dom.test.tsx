// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ListingGrid, type ListingGridProps } from "@/components/listing/ListingGrid";

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: router.push,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

// Records every observer so a test can deliver an intersection to whichever observer watches a given element.
class FakeIntersectionObserver {
  static readonly instances: FakeIntersectionObserver[] = [];
  readonly root = null;
  readonly rootMargin: string;
  readonly thresholds: number[] = [];
  readonly callback: IntersectionObserverCallback;
  readonly observed = new Set<Element>();

  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback;
    this.rootMargin = options?.rootMargin ?? "";
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.observed.add(target);
  }

  unobserve(target: Element): void {
    this.observed.delete(target);
  }

  disconnect(): void {
    this.observed.clear();
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

const fetchMock = vi.fn<typeof fetch>();
let container: HTMLDivElement | undefined;
let root: Root | undefined;

function intersect(target: Element, isIntersecting = true): void {
  const owner = FakeIntersectionObserver.instances.find((observer) => observer.observed.has(target));
  if (!owner) throw new Error("target is not observed");
  const entry = { target, isIntersecting } as unknown as IntersectionObserverEntry;
  act(() => owner.callback([entry], owner as unknown as IntersectionObserver));
}

const SETTLE_TIMEOUT_MS = 2000;
const SETTLE_INTERVAL_MS = 5;

// Polls until the condition holds. Each step runs inside act so React commits the work scheduled since the last step.
// Throws at the deadline so a missed state fails here with a clear message instead of in a later assertion.
async function settle(condition: () => boolean): Promise<void> {
  const deadline = Date.now() + SETTLE_TIMEOUT_MS;
  for (;;) {
    await act(async () => {
      const { promise, resolve } = Promise.withResolvers<void>();
      setTimeout(resolve, SETTLE_INTERVAL_MS);
      await promise;
    });
    if (condition()) return;
    if (Date.now() >= deadline) throw new Error(`settle: condition not met within ${SETTLE_TIMEOUT_MS}ms`);
  }
}

function mount(props: ListingGridProps): HTMLDivElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const created = createRoot(host);
  container = host;
  root = created;
  act(() => created.render(createElement(ListingGrid, props)));
  return host;
}

function mounted(): HTMLDivElement {
  if (!container) throw new Error("ListingGrid is not mounted");
  return container;
}

function sentinel(): Element {
  const el = mounted().querySelector("[data-listing-sentinel]");
  if (!el) throw new Error("sentinel missing");
  return el;
}

function appendedCard(): HTMLAnchorElement {
  const anchor = mounted().querySelector<HTMLAnchorElement>("li[data-listing-appended] a[href]");
  if (!anchor) throw new Error("no appended card");
  return anchor;
}

function hasAppendedCard(): boolean {
  return mounted().querySelector("li[data-listing-appended] a[href]") !== null;
}

function cardHrefs(): (string | null)[] {
  return Array.from(mounted().querySelectorAll("ul.listing-grid > li.listing-grid__card a[href]"), (anchor) =>
    anchor.getAttribute("href"),
  );
}

// The next-page document carries the grid markup that fetchCards reads. anchorAttrs applies to every card anchor.
function gridHtml(hrefs: readonly string[], anchorAttrs = ""): string {
  const items = hrefs
    .map((href) => `<li class="listing-grid__item listing-grid__card"><a href="${href}"${anchorAttrs}>${href.split("/").pop()}</a></li>`)
    .join("");
  return `<!doctype html><html><body><ul class="listing-grid">${items}</ul></body></html>`;
}

function respondWith(hrefs: readonly string[], anchorAttrs = ""): void {
  fetchMock.mockImplementation(
    async () => new Response(gridHtml(hrefs, anchorAttrs), { status: 200, headers: { "content-type": "text/html" } }),
  );
}

// Dispatches a click on the target and reports whether ListingGrid prevented it. The document listener runs after
// React's root listener, so it sees the final defaultPrevented state. It then cancels the default action so the
// DOM never tries to navigate.
function clickLink(anchor: Element, init: MouseEventInit = {}): { defaultPrevented: boolean } {
  let seen = null as boolean | null;
  const record = (event: Event) => {
    seen = event.defaultPrevented;
    event.preventDefault();
  };
  document.addEventListener("click", record);
  try {
    anchor.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
  } finally {
    document.removeEventListener("click", record);
  }
  if (seen === null) throw new Error("click did not reach the document");
  return { defaultPrevented: seen };
}

const baseProps: ListingGridProps = {
  cards: ["alpha", "bravo"].map((slug) => createElement("a", { href: `/news/${slug}` }, slug)),
  basePath: "/news",
  page: 1,
  pages: 2,
  scene: "archive",
  chapter: "More stories",
};

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  FakeIntersectionObserver.instances.length = 0;
  router.push.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  if (root) act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
  vi.unstubAllGlobals();
});

describe("ListingGrid client feed", () => {
  it("dedupes repeated hrefs when appending a page", async () => {
    respondWith(["/news/bravo", "/news/charlie"]);
    mount(baseProps);

    intersect(sentinel());
    await settle(hasAppendedCard);

    expect(fetchMock.mock.calls[0]?.[0]).toBe("/news/page/2");
    expect(cardHrefs()).toEqual(["/news/alpha", "/news/bravo", "/news/charlie"]);
    const appended = mounted().querySelectorAll("[data-listing-appended]");
    expect(appended).toHaveLength(1);
    expect(appended[0]?.querySelector("a")?.getAttribute("href")).toBe("/news/charlie");
    // Charlie is the second card of page 2 as the server numbered it, so the skipped duplicate does not shift its scene.
    expect(appended[0]?.getAttribute("data-scene")).toBe("archive-12");
  });

  it("appends a fetched page as a breather and a window whose scenes continue the count", async () => {
    respondWith(["/news/charlie", "/news/delta"]);
    const host = mount(baseProps);
    intersect(sentinel());
    await settle(hasAppendedCard);

    const windows = host.querySelectorAll("section.chapter--listing");
    expect(windows).toHaveLength(2);
    const added = windows[1];
    if (!added) throw new Error("no appended window");
    expect(added.className).toBe("chapter chapter--wide chapter--listing");
    expect(added.hasAttribute("data-scene")).toBe(false);
    expect(added.getAttribute("data-chapter")).toBe("More stories");

    const breather = added.previousElementSibling;
    expect(breather?.className).toBe("chapter chapter--breather");
    expect(breather?.getAttribute("data-scene")).toBe("archive-10");
    expect(breather?.getAttribute("aria-hidden")).toBe("true");

    const scenes = (frame: Element) =>
      Array.from(frame.querySelectorAll("ul.listing-grid > li"), (li) => li.getAttribute("data-scene"));
    expect(scenes(added)).toEqual(["archive-11", "archive-12"]);
    const first = windows[0];
    if (!first) throw new Error("no server window");
    expect(scenes(first)).toEqual(["archive-1", "archive-2"]);
  });

  it("appends no empty window when every fetched card is already on screen", async () => {
    respondWith(["/news/alpha", "/news/bravo"]);
    const host = mount(baseProps);
    intersect(sentinel());
    await settle(() => host.querySelector("[data-listing-end]") !== null);

    expect(host.querySelectorAll("section.chapter--listing")).toHaveLength(1);
    expect(host.querySelector(".chapter--breather")).toBeNull();
  });

  it("moves focus to the first appended card after a successful retry", async () => {
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    const host = mount(baseProps);
    intersect(sentinel());
    await settle(() => host.querySelector("[data-listing-retry]") !== null);

    respondWith(["/news/charlie"]);
    const button = host.querySelector<HTMLButtonElement>("[data-listing-retry]");
    act(() => button?.click());
    await settle(hasAppendedCard);

    const first = host.querySelector("li[data-listing-appended]");
    expect(first).not.toBeNull();
    expect(document.activeElement).toBe(first);
  });

  it("moves focus to the status line after a retry that brings only cards already on screen", async () => {
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    const host = mount(baseProps);
    intersect(sentinel());
    await settle(() => host.querySelector("[data-listing-retry]") !== null);

    respondWith(["/news/alpha", "/news/bravo"]);
    const button = host.querySelector<HTMLButtonElement>("[data-listing-retry]");
    act(() => button?.click());
    await settle(() => host.querySelector("[data-listing-end]") !== null);

    expect(host.querySelector("li[data-listing-appended]")).toBeNull();
    expect(document.activeElement).toBe(host.querySelector("[data-listing-status]"));
  });

  it("intercepts a plain click on an appended same-origin card link", async () => {
    respondWith(["/news/charlie", "/news/delta"]);
    mount(baseProps);
    intersect(sentinel());
    await settle(hasAppendedCard);

    const result = clickLink(appendedCard());

    expect(result.defaultPrevented).toBe(true);
    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith("/news/charlie");
  });

  it("leaves a ctrl-click on an appended card to the browser", async () => {
    respondWith(["/news/charlie", "/news/delta"]);
    mount(baseProps);
    intersect(sentinel());
    await settle(hasAppendedCard);

    const result = clickLink(appendedCard(), { ctrlKey: true });

    expect(result.defaultPrevented).toBe(false);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("leaves a download link to the browser", async () => {
    respondWith(["/news/charlie"], " download");
    mount(baseProps);
    intersect(sentinel());
    await settle(hasAppendedCard);

    const result = clickLink(appendedCard());

    expect(appendedCard().hasAttribute("download")).toBe(true);
    expect(result.defaultPrevented).toBe(false);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("watches the sentinel on mount and stops requesting once the last page has loaded", async () => {
    respondWith(["/news/charlie"]);
    const host = mount(baseProps);

    expect(FakeIntersectionObserver.instances.some((observer) => observer.observed.has(sentinel()))).toBe(true);
    // Cards fade through their reveal.ts reveals, so no observer here watches them. (next/link's viewport-prefetch
    // observers on the pager links are also counted in instances, so the check is on what is observed, not how many.)
    const watched = FakeIntersectionObserver.instances.flatMap((observer) => Array.from(observer.observed));
    expect(watched.filter((el) => el.closest(".listing-grid"))).toEqual([]);
    expect(watched.filter((el) => el.hasAttribute("data-listing-sentinel"))).toHaveLength(1);
    expect(host.querySelector(".is-armed, .is-visible")).toBeNull();

    intersect(sentinel());
    await settle(() => host.querySelector("[data-listing-end]") !== null);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(host.querySelector("[data-listing-end]")?.textContent).toBe("You have reached the end.");
    const hrefsAtEnd = cardHrefs();

    intersect(sentinel());
    await settle(() => host.querySelector("[data-listing-end]") !== null);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cardHrefs()).toEqual(hrefsAtEnd);
  });
});
