import type { User } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { identityLabel } from "./members";

vi.mock("@/lib/mailers", () => ({ mailWelcome: vi.fn() }));

const user = (fields: Partial<User>) => ({ id: "u1", app_metadata: {}, aud: "authenticated", created_at: "", user_metadata: {}, ...fields }) as User;

describe("identityLabel", () => {
  it("prefers the email, then the phone, over any username", () => {
    const metadata = { preferred_username: "handle" };
    expect(identityLabel(user({ email: "a@b.test", phone: "61400000000", user_metadata: metadata }))).toBe("a@b.test");
    expect(identityLabel(user({ phone: "61400000000", user_metadata: metadata }))).toBe("+61400000000");
  });

  it("labels an email-less X account by its handle, not by its numeric id", () => {
    const label = identityLabel(user({ user_metadata: { preferred_username: "spectrumweb", user_name: "other", sub: "1234567890123456789" } }));
    expect(label).toBe("@spectrumweb");
  });

  it("falls back to user_name, and never doubles a leading @", () => {
    expect(identityLabel(user({ user_metadata: { user_name: "handle", sub: "1234567890" } }))).toBe("@handle");
    expect(identityLabel(user({ user_metadata: { preferred_username: "@handle" } }))).toBe("@handle");
    expect(identityLabel(user({ user_metadata: { preferred_username: "  ", user_name: "second" } }))).toBe("@second");
  });

  it("caps a very long handle", () => {
    expect(identityLabel(user({ user_metadata: { preferred_username: "h".repeat(200) } }))).toHaveLength(41);
  });

  it("still clips a wallet address, which carries no username", () => {
    const address = `0x${"ab".repeat(20)}`;
    expect(identityLabel(user({ user_metadata: { custom_claims: { address }, sub: address } }))).toBe(`${address.slice(0, 6)}…${address.slice(-4)}`);
  });

  it("is Member when there is nothing to show", () => {
    expect(identityLabel(user({}))).toBe("Member");
    expect(identityLabel(user({ user_metadata: { preferred_username: 42 } }))).toBe("Member");
  });
});
