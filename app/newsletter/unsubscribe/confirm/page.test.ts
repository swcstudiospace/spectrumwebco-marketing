import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { newsletterPage } from "@/lib/content";
import UnsubscribeConfirmPage, { metadata } from "./page";

const TOKEN = "3f1c2b8e-0a4d-4c5e-9f6a-1b2c3d4e5f60";

const render = async (searchParams: Record<string, string | string[] | undefined>) =>
  renderToStaticMarkup(await UnsubscribeConfirmPage({ searchParams: Promise.resolve(searchParams) }));

describe("/newsletter/unsubscribe/confirm page", () => {
  it("renders a form that posts the token back to the unsubscribe handler", async () => {
    const html = await render({ token: TOKEN });
    expect(html).toContain(`action="/newsletter/unsubscribe?token=${TOKEN}&amp;from=page"`);
    expect(html).toContain('method="post"');
    expect(html).toContain('type="submit"');
    expect(html).toContain('href="/newsletter"');
  });

  it.each([{}, { token: "not-a-token" }, { token: [TOKEN, TOKEN] }])("shows the invalid notice and no form for %j", async (params) => {
    const html = await render(params);
    expect(html).not.toContain("<form");
    expect(html).toContain(newsletterPage.states.invalid);
  });

  it("is kept out of search indexes", () => {
    expect(metadata.robots).toMatchObject({ index: false });
  });
});
