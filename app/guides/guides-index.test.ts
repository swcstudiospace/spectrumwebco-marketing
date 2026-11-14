import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import GuidesPage from "@/app/guides/page";

const identity = vi.hoisted(() => ({ currentUser: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock("@/lib/supabase/server", () => ({ currentUser: identity.currentUser }));

describe("/guides all", () => {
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
