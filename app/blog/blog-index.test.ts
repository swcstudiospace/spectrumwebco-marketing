import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogPage from "@/app/blog/page";
import { getPosts } from "@/lib/blog";
import { archiveWindows, expectedWindows } from "@/lib/listing-breathers.test-helpers";

describe("/blog archive", () => {
  it("breathes after every third older post, each window its own", () => {
    const rest = getPosts().length - 1;
    expect(rest, "the real archive has more than three posts, so breathers are exercised").toBeGreaterThan(3);
    const html = renderToStaticMarkup(BlogPage());
    expect(archiveWindows(html, "archive")).toEqual(expectedWindows("archive", rest));
  });
});
