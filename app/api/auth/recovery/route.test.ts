import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as SupabaseConfig from "@/lib/supabase/config";
import { POST } from "./route";

const SITE = "https://www.spectrumweb.co";
const ATTACKER = "https://attacker.example";
const EMAIL = "owner@example.test";

const mocks = vi.hoisted(() => ({
  generateLink: vi.fn(),
  createClient: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  serverSupabase: vi.fn(),
  mailPasswordRecovery: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/server", () => ({ serverSupabase: mocks.serverSupabase }));
vi.mock("@/lib/mailers", () => ({ mailPasswordRecovery: mocks.mailPasswordRecovery }));
vi.mock("@/lib/supabase/config", async (importOriginal) => ({
  ...(await importOriginal<typeof SupabaseConfig>()),
  supabaseUrl: "https://project.supabase.test",
}));

function recoveryRequest(origin: string) {
  return new Request(`${SITE}/api/auth/recovery`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email: EMAIL }),
  });
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE);
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
  mocks.generateLink.mockReset().mockResolvedValue({
    data: { properties: { action_link: "https://project.supabase.test/verify?token=test" } },
  });
  mocks.createClient.mockReset().mockReturnValue({ auth: { admin: { generateLink: mocks.generateLink } } });
  mocks.resetPasswordForEmail.mockReset().mockResolvedValue({ data: {}, error: null });
  mocks.serverSupabase.mockReset().mockResolvedValue({ auth: { resetPasswordForEmail: mocks.resetPasswordForEmail } });
  mocks.mailPasswordRecovery.mockReset().mockResolvedValue(true);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/auth/recovery redirect origin", () => {
  it("uses the configured site origin, not the request Origin, with the service role key", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-test-key");

    const res = await POST(recoveryRequest(ATTACKER));

    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.generateLink).toHaveBeenCalledTimes(1);
    const redirectTo = mocks.generateLink.mock.calls[0][0].options.redirectTo as string;
    expect(redirectTo).toBe(`${SITE}/auth/confirm`);
    expect(redirectTo.startsWith(SITE)).toBe(true);
    expect(redirectTo).not.toContain("attacker.example");
    expect(mocks.mailPasswordRecovery).toHaveBeenCalledWith(EMAIL, "https://project.supabase.test/verify?token=test");
  });

  it("uses the configured site origin, not the request Origin, without the service role key", async () => {
    const res = await POST(recoveryRequest(ATTACKER));

    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.resetPasswordForEmail).toHaveBeenCalledTimes(1);
    const redirectTo = mocks.resetPasswordForEmail.mock.calls[0][1].redirectTo as string;
    expect(redirectTo).toBe(`${SITE}/auth/callback`);
    expect(redirectTo.startsWith(SITE)).toBe(true);
    expect(redirectTo).not.toContain("attacker.example");
  });
});
