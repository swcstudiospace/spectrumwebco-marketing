import type { SupabaseClient, User } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { displayName, ensureMember, identityLabel } from "./members";
import { authLog } from "@/lib/auth/core/log";

vi.mock("@/lib/mailers", () => ({ mailWelcome: vi.fn() }));
vi.mock("@/lib/auth/core/log", () => ({ authLog: vi.fn() }));

const user = (fields: Partial<User>) => ({ id: "u1", app_metadata: {}, aud: "authenticated", created_at: "", user_metadata: {}, ...fields }) as User;

type Row = { id: string; display_name: string | null };
type Failure = { select?: string; upsert?: string };

// Implements only what ensureMember calls. The awaits between the steps let concurrent callers interleave, so
// every caller sees "no row" before the first insert lands, as two simultaneous callbacks would.
function fakeClient(failure: Failure = {}) {
  const rows = new Map<string, Row>();
  const client = {
    from: (table: string) => {
      expect(table).toBe("site_profiles");
      return {
        select: () => ({
          eq: (_column: string, id: string) => ({
            maybeSingle: async () => {
              await Promise.resolve();
              return failure.select ? { data: null, error: { code: failure.select } } : { data: rows.get(id) ? { id } : null, error: null };
            },
          }),
        }),
        upsert: (row: Row, options: { onConflict: string; ignoreDuplicates: boolean }) => ({
          select: async () => {
            await Promise.resolve();
            if (failure.upsert) return { data: null, error: { code: failure.upsert } };
            expect(options).toEqual({ onConflict: "id", ignoreDuplicates: true });
            if (rows.has(row.id)) return { data: [], error: null };
            rows.set(row.id, row);
            return { data: [{ id: row.id }], error: null };
          },
        }),
      };
    },
  };
  return { client: client as unknown as SupabaseClient, rows };
}

describe("ensureMember", () => {
  it("creates the row once, mails once, and treats a later call as a plain read", async () => {
    const { client, rows } = fakeClient();
    const mail = vi.fn(async () => true);
    const member = user({ email: "a@b.test", user_metadata: { full_name: "Ada" } });

    expect(await ensureMember(client, member, mail)).toBe(true);
    expect(await ensureMember(client, member, mail)).toBe(false);
    expect(rows.get("u1")).toEqual({ id: "u1", display_name: "Ada" });
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mail).toHaveBeenCalledWith("a@b.test", "Ada");
  });

  it("gives one row, one winner and one mail when five callbacks race", async () => {
    const { client, rows } = fakeClient();
    const mail = vi.fn(async () => true);
    const results = await Promise.all(Array.from({ length: 5 }, () => ensureMember(client, user({ email: "a@b.test" }), mail)));

    expect(results.filter(Boolean)).toHaveLength(1);
    expect(rows.size).toBe(1);
    expect(mail).toHaveBeenCalledTimes(1);
  });

  it("creates a row for a member with no email and sends no mail", async () => {
    const { client, rows } = fakeClient();
    const mail = vi.fn(async () => true);

    expect(await ensureMember(client, user({ id: "w1", user_metadata: { custom_claims: { address: "0xabc", chain: "ethereum" } } }), mail)).toBe(true);
    expect(rows.get("w1")).toEqual({ id: "w1", display_name: null });
    expect(mail).not.toHaveBeenCalled();
  });

  it.each([{ select: "PGRST301" }, { upsert: "42501" }])("returns false without throwing or mailing when the database fails (%o)", async (failure) => {
    const { client, rows } = fakeClient(failure);
    const mail = vi.fn(async () => true);

    expect(await ensureMember(client, user({ email: "a@b.test" }), mail)).toBe(false);
    expect(rows.size).toBe(0);
    expect(mail).not.toHaveBeenCalled();
  });

  it("returns false when the client itself throws", async () => {
    const client = {
      from: () => {
        throw new Error("network down");
      },
    } as unknown as SupabaseClient;
    expect(await ensureMember(client, user({ email: "a@b.test" }), vi.fn())).toBe(false);
  });

  it("keeps the row and the sign-in when the mailer rejects", async () => {
    const { client, rows } = fakeClient();
    const mail = vi.fn(async () => {
      throw new Error("smtp");
    });

    expect(await ensureMember(client, user({ email: "a@b.test" }), mail)).toBe(true);
    expect(rows.has("u1")).toBe(true);
  });

  it("keeps the row and the sign-in when the mailer throws synchronously", async () => {
    const { client, rows } = fakeClient();
    // A plain function that throws before returning a promise must take the same welcome-mail path as an async rejection, never the outer profile miss.
    const mail = (() => {
      throw new Error("sync smtp");
    }) as unknown as (to: string, name?: string) => Promise<boolean>;

    expect(await ensureMember(client, user({ email: "a@b.test" }), mail)).toBe(true);
    expect(rows.has("u1")).toBe(true);
    expect(authLog).toHaveBeenCalledWith({ event: "callback", outcome: "failure", note: "welcome mail" });
  });

  it("logs a welcome mail that reports failure, and keeps the row and the sign-in", async () => {
    const { client, rows } = fakeClient();

    expect(await ensureMember(client, user({ email: "a@b.test" }), vi.fn(async () => false))).toBe(true);

    expect(rows.has("u1")).toBe(true);
    expect(authLog).toHaveBeenCalledWith({ event: "callback", outcome: "failure", note: "welcome mail" });
  });

  it("uses the first non-empty string name field and ignores non-string metadata", () => {
    expect(displayName(user({ user_metadata: { full_name: 42, name: "Ada Lovelace" } }))).toBe("Ada Lovelace");
    expect(displayName(user({ user_metadata: { full_name: "", user_name: "ada" } }))).toBe("ada");
    expect(displayName(user({ user_metadata: { full_name: ["x"] } }))).toBe("");
  });

  it("stores a cleaned display name: no control characters, at most 80 characters, null when empty", async () => {
    const stored = async (metadata: Record<string, unknown>) => {
      const { client, rows } = fakeClient();
      await ensureMember(client, user({ user_metadata: metadata }), vi.fn());
      return rows.get("u1")?.display_name;
    };

    const cleaned = await stored({ full_name: "Ada\u0000 \u001b[31mLovelace\n" });
    expect(cleaned).not.toMatch(/\p{Cc}/u);
    expect(cleaned).toMatch(/^Ada.*Lovelace$/);
    expect(await stored({ full_name: "x".repeat(200) })).toHaveLength(80);
    expect(await stored({ full_name: " \t\n " })).toBeNull();
    expect(await stored({})).toBeNull();
  });
});

describe("displayName", () => {
  it("reads the first name field a provider fills", () => {
    expect(displayName(user({ user_metadata: { name: "N", preferred_username: "p" } }))).toBe("N");
    expect(displayName(user({}))).toBe("");
  });
});

describe("identityLabel", () => {
  const eth = `0x${"ab".repeat(20)}`;
  const sol = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";

  it.each([
    ["email beats everything", { email: "a@b.test", phone: "61400000000", user_metadata: { preferred_username: "h" } }, "a@b.test"],
    ["a phone with a plus", { phone: "+61400000000" }, "+61400000000"],
    ["a phone without a plus", { phone: "61400000000" }, "+61400000000"],
    ["an X handle", { user_metadata: { user_name: "spectrumweb" } }, "@spectrumweb"],
    ["an Ethereum wallet from the claims", { user_metadata: { custom_claims: { address: eth, chain: "ethereum" } } }, `Ethereum ${eth.slice(0, 6)}…${eth.slice(-4)}`],
    ["a Solana wallet from the claims", { user_metadata: { custom_claims: { address: sol, chain: "solana" } } }, `Solana ${sol.slice(0, 6)}…${sol.slice(-4)}`],
    ["a wallet from sub only", { user_metadata: { sub: `web3:ethereum:${eth}` } }, `Ethereum ${eth.slice(0, 6)}…${eth.slice(-4)}`],
    ["a wallet from an identity provider id only", { identities: [{ id: `web3:solana:${sol}`, identity_id: "i", user_id: "u1", provider: "web3" }] }, `Solana ${sol.slice(0, 6)}…${sol.slice(-4)}`],
    ["a wallet from identity data", { identities: [{ id: "x", identity_id: "i", user_id: "u1", provider: "web3", identity_data: { provider_id: `web3:ethereum:${eth}` } }] }, `Ethereum ${eth.slice(0, 6)}…${eth.slice(-4)}`],
    ["an unknown chain, capitalised", { user_metadata: { custom_claims: { address: eth, chain: "base" } } }, `Base ${eth.slice(0, 6)}…${eth.slice(-4)}`],
    ["nothing to show", {}, "Member"],
  ] as const)("%s", (_name, fields, expected) => {
    const label = identityLabel(user(fields as unknown as Partial<User>));
    expect(label).toBe(expected);
    expect(label).not.toContain("web3:");
  });
});
