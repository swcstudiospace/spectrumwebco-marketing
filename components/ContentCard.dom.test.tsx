// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ContentCard } from "@/components/ContentCard";

let container: HTMLDivElement | undefined;
let root: Root | undefined;

function mount(): HTMLDivElement {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const created = createRoot(host);
  container = host;
  root = created;
  act(() =>
    created.render(
      createElement(
        "div",
        null,
        createElement(ContentCard, {
          href: "/blog/first",
          title: "First post",
          excerpt: "An excerpt",
          meta: "Nov 1, 2026",
          tag: "Guide",
          tags: ["ai", "design"],
          readingTime: "4 min read",
          cta: "Read post",
          cover: { label: "Field notes", seed: "first" },
        }),
        createElement(ContentCard, { href: "/blog/second", title: "Second post", meta: "Nov 2, 2026", cta: "Read post" }),
      ),
    ),
  );
  return host;
}

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(() => {
  if (root) act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
});

describe("ContentCard", () => {
  it("names each card link by its title alone", () => {
    const host = mount();
    const links = Array.from(host.querySelectorAll<HTMLAnchorElement>("a.content-card"));
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["/blog/first", "/blog/second"]);

    const ids = links.map((link) => link.getAttribute("aria-labelledby"));
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(2);

    const names = links.map((link) => {
      const title = host.ownerDocument.getElementById(link.getAttribute("aria-labelledby") ?? "");
      expect(title?.classList.contains("content-card__title")).toBe(true);
      expect(link.contains(title)).toBe(true);
      return title?.textContent;
    });
    expect(names).toEqual(["First post", "Second post"]);
  });
});
