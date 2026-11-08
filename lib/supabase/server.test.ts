import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { serverSupabase } from "./server";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("@supabase/ssr", () => ({ createServerClient: vi.fn(() => ({})) }));
vi.mock("@/lib/supabase/config", () => ({ supabaseUrl: "https://project.test", supabaseKey: "dummy-key", supabaseReady: true }));

type CookieOptions = Parameters<typeof createServerClient>[2]["cookies"];
type SetAll = NonNullable<Extract<CookieOptions, { setAll?: unknown }>["setAll"]>;

const NO_STORE = { "Cache-Control": "private, no-cache, no-store, must-revalidate, max-age=0", Expires: "0", Pragma: "no-cache" };
const LIST = [{ name: "sb-token", value: "v", options: { path: "/" } }];

async function setAllFor(store: { getAll: () => unknown[]; set: (...args: unknown[]) => void }, sink?: Headers): Promise<SetAll> {
  vi.mocked(cookies).mockResolvedValue(store as never);
  await serverSupabase(sink);
  const options = vi.mocked(createServerClient).mock.calls.at(-1)?.[2];
  const setAll = (options?.cookies as { setAll?: SetAll } | undefined)?.setAll;
  if (!setAll) throw new Error("setAll was not registered");
  return setAll;
}

describe("serverSupabase", () => {
  beforeEach(() => {
    vi.mocked(createServerClient).mockClear();
  });

  it("copies the no-store headers from a cookie write onto the sink and still writes the cookies", async () => {
    const written: unknown[][] = [];
    const sink = new Headers({ "x-keep": "1" });
    const setAll = await setAllFor({ getAll: () => [], set: (...args) => written.push(args) }, sink);
    await setAll(LIST, NO_STORE);
    for (const [name, value] of Object.entries(NO_STORE)) expect(sink.get(name)).toBe(value);
    expect(sink.get("x-keep")).toBe("1");
    expect(written).toEqual([["sb-token", "v", { path: "/" }]]);
  });

  it("replaces a header already on the sink rather than appending to it", async () => {
    const sink = new Headers({ "Cache-Control": "public, max-age=60" });
    const setAll = await setAllFor({ getAll: () => [], set: () => undefined }, sink);
    await setAll(LIST, NO_STORE);
    expect(sink.get("Cache-Control")).toBe(NO_STORE["Cache-Control"]);
  });

  it("still copies the headers when the cookie store refuses the write (a Server Component)", async () => {
    const sink = new Headers();
    const setAll = await setAllFor(
      {
        getAll: () => [],
        set: () => {
          throw new Error("Cookies can only be modified in a Server Action or Route Handler");
        },
      },
      sink,
    );
    await expect(Promise.resolve(setAll(LIST, NO_STORE))).resolves.toBeUndefined();
    expect(sink.get("Pragma")).toBe("no-cache");
  });

  it("leaves everything untouched when no sink is given", async () => {
    const written: unknown[][] = [];
    const setAll = await setAllFor({ getAll: () => [], set: (...args) => written.push(args) });
    await setAll(LIST, NO_STORE);
    expect(written).toHaveLength(1);
  });

  it("logs a refused cookie write by error name only, never the cookie value", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const setAll = await setAllFor({
      getAll: () => [],
      set: () => {
        throw new TypeError("refused sb-token=secret-value");
      },
    });
    await expect(Promise.resolve(setAll(LIST, NO_STORE))).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledWith("supabase cookie write refused", { hop: "supabase-cookie", error: "TypeError" });
    expect(JSON.stringify(warn.mock.calls)).not.toContain("secret-value");
    warn.mockRestore();
  });
});
