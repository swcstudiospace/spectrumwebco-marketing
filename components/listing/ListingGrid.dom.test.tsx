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
const originalMatchMedia = window.matchMedia;
let container: HTMLDivElement | undefined;
let root: Root | undefined;

function intersect(target: Element, isIntersecting = true): void {
  const owner = FakeIntersectionObserver.instances.find((observer) => observer.observed.has(target));
  if (!owner) throw new Error("target is not observed");
  const entry = { target, isIntersecting } as unknown as IntersectionObserverEntry;
  act(() => owner.callback([entry], owner as unknown as IntersectionObserver));
}

async function settle(): Promise<void> {
  await act(async () => {
    for (let turn = 0; turn < 5; turn++) {
      const { promise, resolve } = Promise.withResolvers<void>();
      setTimeout(resolve, 0);
      await promise;
    }
  });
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
};

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  FakeIntersectionObserver.instances.length = 0;
  router.push.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  vi.stubGlobal("fetch", fetchMock);
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

afterEach(() => {
  if (root) act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
  vi.unstubAllGlobals();
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: originalMatchMedia,
  });
});

describe("ListingGrid client feed", () => {
  it("dedupes repeated hrefs when appending a page", async () => {
    respondWith(["/news/bravo", "/news/charlie"]);
    mount(baseProps);

    intersect(sentinel());
    await settle();

    expect(fetchMock.mock.calls[0]?.[0]).toBe("/news/page/2");
    expect(cardHrefs()).toEqual(["/news/alpha", "/news/bravo", "/news/charlie"]);
    const appended = mounted().querySelectorAll("[data-listing-appended]");
    expect(appended).toHaveLength(1);
    expect(appended[0]?.querySelector("a")?.getAttribute("href")).toBe("/news/charlie");
  });

  it("intercepts a plain click on an appended same-origin card link", async () => {
    respondWith(["/news/charlie", "/news/delta"]);
    mount(baseProps);
    intersect(sentinel());
    await settle();

    const result = clickLink(appendedCard());

    expect(result.defaultPrevented).toBe(true);
    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith("/news/charlie");
  });

  it("leaves a ctrl-click on an appended card to the browser", async () => {
    respondWith(["/news/charlie", "/news/delta"]);
    mount(baseProps);
    intersect(sentinel());
    await settle();

    const result = clickLink(appendedCard(), { ctrlKey: true });

    expect(result.defaultPrevented).toBe(false);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("leaves a download link to the browser", async () => {
    respondWith(["/news/charlie"], " download");
    mount(baseProps);
    intersect(sentinel());
    await settle();

    const result = clickLink(appendedCard());

    expect(appendedCard().hasAttribute("download")).toBe(true);
    expect(result.defaultPrevented).toBe(false);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("arms the sentinel on mount and stops requesting once the last page has loaded", async () => {
    respondWith(["/news/charlie"]);
    const host = mount(baseProps);

    expect(host.querySelector(".listing")?.classList.contains("is-armed")).toBe(true);
    expect(FakeIntersectionObserver.instances.some((observer) => observer.observed.has(sentinel()))).toBe(true);

    intersect(sentinel());
    await settle();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(host.querySelector("[data-listing-end]")).not.toBeNull();
    expect(host.querySelector("[data-listing-status] .visually-hidden")).toBeNull();
    const hrefsAtEnd = cardHrefs();

    intersect(sentinel());
    await settle();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cardHrefs()).toEqual(hrefsAtEnd);
  });
});
