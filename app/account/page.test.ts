import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));

vi.mock("@/components/GuideCard", () => ({ GuideCard: () => null }));
vi.mock("@/components/account/MemberStudio", () => ({ MemberStudio: () => null }));
vi.mock("@/components/account/SignOutForm", async () => {
  const React = await import("react");
  return { SignOutForm: ({ children }: { children?: React.ReactNode }) => React.createElement("form", null, children) };
});
vi.mock("@/components/Spine", async () => {
  const React = await import("react");
  const passthrough = ({ children }: { children?: React.ReactNode }) => React.createElement("div", null, children);
  return { SpinePage: passthrough, Chapter: passthrough, IntroChapter: passthrough, Outro: () => null };
});

vi.mock("@/lib/guides", () => ({ getGuides: () => [] }));
vi.mock("@/lib/members", () => ({
  ensureMember: vi.fn(async () => true),
  identityLabel: (user: { email?: string }) => user.email ?? "member",
}));
vi.mock("@/lib/newsletter", () => ({ lookup: vi.fn() }));
vi.mock("@/lib/rigs/states", () => ({ isDark: () => false }));
vi.mock("@/lib/supabase/config", () => ({ supabaseReady: true }));

const dbReadyMock = vi.hoisted(() => vi.fn(() => true));
vi.mock("@/lib/supabase/rpc", () => ({ dbReady: dbReadyMock }));

vi.mock("@/lib/supabase/server", () => ({
  serverSupabase: vi.fn(async () => ({
    auth: { getUser: async () => ({ data: { user: { id: "u1", email: "ada@example.com" } } }) },
    from: () => {
      const builder: Record<string, unknown> = {};
      const result = { data: [], error: null };
      builder.select = () => builder;
      builder.eq = () => builder;
      builder.order = () => builder;
      builder.limit = () => builder;
      builder.maybeSingle = async () => ({ data: null, error: null });
      builder.then = (resolve: (value: unknown) => void) => resolve(result);
      return builder;
    },
  })),
}));

import { account } from "@/lib/content";
import { lookup } from "@/lib/newsletter";
import AccountPage from "./page";

const lookupMock = vi.mocked(lookup);

const render = async () => renderToStaticMarkup(await AccountPage());

beforeEach(() => {
  vi.clearAllMocks();
  dbReadyMock.mockReturnValue(true);
  lookupMock.mockResolvedValue({ status: "none" });
});

describe("/account newsletter state (WR-03)", () => {
  it("renders the unavailable hold, not 'not subscribed', when the store is down", async () => {
    dbReadyMock.mockReturnValue(false);
    const html = await render();
    expect(html).toContain(account.newsletter.unavailable);
    expect(html).not.toContain(account.newsletter.none);
    expect(lookupMock).not.toHaveBeenCalled();
  });

  it("renders 'not subscribed' only when the store answers none", async () => {
    dbReadyMock.mockReturnValue(true);
    lookupMock.mockResolvedValue({ status: "none" });
    const html = await render();
    expect(html).toContain(account.newsletter.none);
    expect(html).not.toContain(account.newsletter.unavailable);
    expect(html).toContain(account.newsletter.on);
  });

  it("renders the unavailable hold when the lookup throws", async () => {
    dbReadyMock.mockReturnValue(true);
    lookupMock.mockRejectedValue(new Error("rpc down"));
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const html = await render();
      expect(html).toContain(account.newsletter.unavailable);
      expect(html).not.toContain(account.newsletter.none);
    } finally {
      errors.mockRestore();
    }
  });
});
