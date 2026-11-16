import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ListingGrid, type ListingGridProps } from "@/components/listing/ListingGrid";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

type Tag = {
  attrs: Record<string, string>;
  classes: string[];
  inner: string;
  text: string;
};

function textOf(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]*>/g, "");
}

function visibleText(inner: string): string {
  return textOf(inner.replace(/<span[^>]*visually-hidden[^>]*>[\s\S]*?<\/span>/g, "")).trim();
}

function hiddenText(inner: string): string {
  const match = /<span[^>]*visually-hidden[^>]*>([\s\S]*?)<\/span>/.exec(inner);
  if (!match) throw new Error("No visually hidden text in element");
  return textOf(match[1] ?? "");
}

function parseAttrs(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const match of source.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) {
    attrs[match[1] ?? ""] = match[2] ?? "";
  }
  return attrs;
}

function tags(markup: string, name: string): Tag[] {
  const pattern = new RegExp(`<${name}(\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "g");
  return Array.from(markup.matchAll(pattern), (match) => {
    const attrs = parseAttrs(match[1] ?? "");
    const inner = match[2] ?? "";
    return {
      attrs,
      classes: (attrs.class ?? "").split(" ").filter(Boolean),
      inner,
      text: textOf(inner),
    };
  });
}

function only(items: Tag[], what: string): Tag {
  const [first] = items;
  if (items.length !== 1 || first === undefined) throw new Error(`Expected exactly one ${what}, found ${items.length}`);
  return first;
}

function last<T>(items: T[]): T {
  const item = items[items.length - 1];
  if (item === undefined) throw new Error("Expected at least one item");
  return item;
}

type RenderProps = Omit<ListingGridProps, "scene" | "chapter"> & Partial<Pick<ListingGridProps, "scene" | "chapter">>;

function render(props: RenderProps): string {
  return renderToStaticMarkup(createElement(ListingGrid, { scene: "archive", chapter: "Archive", ...props }));
}

function gridItems(markup: string): Tag[] {
  const grid = only(
    tags(markup, "ul").filter((list) => list.classes.includes("listing-grid")),
    "listing grid",
  );
  return tags(grid.inner, "li");
}

function pager(markup: string): Tag {
  return only(tags(markup, "nav"), "pagination nav");
}

function pagerLink(markup: string, label: string): Tag {
  const link = tags(pager(markup).inner, "a").find((anchor) => anchor.attrs["aria-label"] === label);
  if (!link) throw new Error(`No pager link labelled "${label}"`);
  return link;
}

const cards = ["Alpha", "Bravo", "Charlie"].map((title) =>
  createElement("a", { href: `/news/${title.toLowerCase()}` }, title),
);

describe("ListingGrid", () => {
  it("renders each card as a grid card and a pager with a Previous item that is not a link on page 1", () => {
    const markup = render({ cards, basePath: "/news", page: 1, pages: 3 });

    const gridCards = gridItems(markup).filter((item) => item.classes.includes("listing-grid__card"));
    expect(gridCards.map((item) => item.text)).toEqual(["Alpha", "Bravo", "Charlie"]);

    const nav = pager(markup);
    expect(nav.attrs["aria-label"]).toBe("Pagination");

    const items = tags(nav.inner, "li");
    const previous = items[0];
    if (!previous) throw new Error("Pager has no items");
    expect(visibleText(previous.inner)).toBe("Previous");
    expect(tags(previous.inner, "a")).toEqual([]);

    expect(pagerLink(markup, "Next page").attrs.href).toBe("/news/page/2");
  });

  it("renders no Next link on the last page and a visually hidden 'no next page' on the Next item", () => {
    const markup = render({ cards, basePath: "/news", page: 3, pages: 3 });

    const nav = pager(markup);
    const nextLinks = tags(nav.inner, "a").filter((anchor) => anchor.attrs["aria-label"] === "Next page");
    expect(nextLinks).toEqual([]);

    const next = last(tags(nav.inner, "li"));
    expect(visibleText(next.inner)).toBe("Next");
    expect(hiddenText(next.inner)).toContain("no next page");
  });

  it("renders no pagination nav when there is only one page", () => {
    const markup = render({ cards, basePath: "/news", page: 1, pages: 1 });

    expect(tags(markup, "nav")).toEqual([]);
    expect(markup).not.toContain("Pagination");
    expect(gridItems(markup).filter((item) => item.classes.includes("listing-grid__card"))).toHaveLength(3);
  });

  it("marks the current page link with aria-current and points page 1 at the base path", () => {
    const markup = render({ cards, basePath: "/news", page: 2, pages: 3 });

    expect(pagerLink(markup, "Page 2").attrs["aria-current"]).toBe("page");
    expect(pagerLink(markup, "Page 2").attrs.href).toBe("/news/page/2");

    const firstPage = pagerLink(markup, "Page 1");
    expect(firstPage.attrs.href).toBe("/news");
    expect(firstPage.attrs.href).not.toContain("/page/1");
    expect(firstPage.attrs["aria-current"]).toBeUndefined();

    expect(pagerLink(markup, "Page 3").attrs["aria-current"]).toBeUndefined();
  });
});

describe("ListingGrid windows", () => {
  it("renders page 1 as one window chapter with no scene of its own and keys each card from the base scene", () => {
    const markup = render({ cards, basePath: "/news", page: 1, pages: 3 });

    const windows = tags(markup, "section").filter((section) => section.classes.includes("chapter--listing"));
    const frame = only(windows, "listing window");
    expect(frame.classes).toEqual(["chapter", "chapter--wide", "chapter--listing"]);
    expect(frame.attrs["data-scene"]).toBeUndefined();
    expect(frame.attrs["data-chapter"]).toBe("Archive");

    expect(gridItems(markup).map((item) => item.attrs["data-scene"])).toEqual(["archive-1", "archive-2", "archive-3"]);
    expect(markup).not.toContain("chapter--breather");
  });

  it("continues the scene count on a later page, past the breather slot before it", () => {
    const markup = render({ cards, basePath: "/guides", page: 2, pages: 3, scene: "all" });

    expect(gridItems(markup).map((item) => item.attrs["data-scene"])).toEqual(["all-11", "all-12", "all-13"]);
    expect(markup).not.toContain("chapter--breather");
  });

  it("places the intro before the window and the outro after the pager", () => {
    const markup = render({
      cards,
      basePath: "/news",
      page: 1,
      pages: 2,
      intro: createElement("p", { className: "eyebrow" }, "More stories"),
      outro: createElement("p", { className: "body-copy" }, "Disclaimer"),
    });

    const intro = markup.indexOf("More stories");
    const frame = markup.indexOf("chapter--listing");
    const nav = markup.indexOf("<nav");
    const outro = markup.indexOf("Disclaimer");
    expect(intro).toBeGreaterThan(-1);
    expect(intro).toBeLessThan(frame);
    expect(frame).toBeLessThan(nav);
    expect(nav).toBeLessThan(outro);
  });

  it("renders no fade state of its own: cards fade only through their reveals", () => {
    const markup = render({ cards, basePath: "/news", page: 1, pages: 2 });

    expect(markup).not.toContain("is-armed");
    expect(markup).not.toContain("is-visible");
  });
});
