import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import GuidesPage from "@/app/guides/page";
import { must } from "@/lib/must";
import { getGuides } from "@/lib/guides";
import { archiveWindows, expectedWindows } from "@/lib/listing-breathers.test-helpers";

const identity = vi.hoisted(() => ({ currentUser: vi.fn() }));

vi.mock("@/lib/supabase/server", () => ({ currentUser: identity.currentUser }));

vi.mock("@/lib/guides", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/guides")>();
  return { ...actual, getGuides: vi.fn(actual.getGuides) };
});

describe("/guides all", () => {
  it("breathes after every third guide after the featured one, each window its own", async () => {
    identity.currentUser.mockResolvedValue(null);
    // The real content has one rest guide, too few to show a breather, so the test lists eight copies of it.
    const sample = must(getGuides()[0], "sample guide");
    const guides = Array.from({ length: 8 }, (_, i) => ({ ...sample, slug: `guide-${i}`, title: `Guide ${i}` }));
    vi.mocked(getGuides).mockReturnValueOnce(guides);
    const rest = guides.length - 1;
    expect(rest, "more than three rest guides, so breathers are exercised").toBeGreaterThan(3);
    const html = renderToStaticMarkup(await GuidesPage());
    expect(archiveWindows(html, "all")).toEqual(expectedWindows("all", rest));
  });

  it.each([
    { user: null, expected: "Sign up in seconds.", unexpected: "Open your console" },
    { user: { id: "member" }, expected: "Open your console", unexpected: "Sign up in seconds." },
  ])("renders the correct access state for user $user", async ({ user, expected, unexpected }) => {
    identity.currentUser.mockResolvedValue(user);
    const html = renderToStaticMarkup(await GuidesPage());
    expect(html).toContain(expected);
    expect(html).not.toContain(unexpected);
  });
});
