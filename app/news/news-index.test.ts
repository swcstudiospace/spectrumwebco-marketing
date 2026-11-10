import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import NewsPage from "@/app/news/page";
import { archiveWindows, expectedWindows } from "@/lib/listing-breathers.test-helpers";
import { getNewsWithMedia } from "@/lib/news";

describe("/news archive", () => {
  it("breathes after every third story after the lead, each window its own", async () => {
    const rest = (await getNewsWithMedia()).length - 1;
    expect(rest, "the real archive has more than three stories, so breathers are exercised").toBeGreaterThan(3);
    const html = renderToStaticMarkup(await NewsPage());
    expect(archiveWindows(html, "archive")).toEqual(expectedWindows("archive", rest));
  });
});
