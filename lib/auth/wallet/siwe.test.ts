import { GoTrueClient } from "@supabase/auth-js";
import { describe, expect, it, vi } from "vitest";
import { buildSiweMessage, isEoaSignature, newNonce, toHex } from "./siwe";

const CHECKSUMMED = "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B";
const ISSUED_AT = new Date("2026-10-28T01:02:03.456Z");
const BASE = { origin: "https://www.spectrumweb.co", address: CHECKSUMMED, chainId: 1, statement: "Sign in to Spectrum Web Co.", issuedAt: ISSUED_AT, nonce: "abcDEF1234567890" };

describe("buildSiweMessage", () => {
  it("writes the EIP-4361 layout with a lower-case address", () => {
    expect(buildSiweMessage(BASE)).toBe(
      [
        "www.spectrumweb.co wants you to sign in with your Ethereum account:",
        CHECKSUMMED.toLowerCase(),
        "",
        "Sign in to Spectrum Web Co.",
        "",
        "URI: https://www.spectrumweb.co/",
        "Version: 1",
        "Chain ID: 1",
        "Nonce: abcDEF1234567890",
        "Issued At: 2026-10-28T01:02:03.456Z",
      ].join("\n"),
    );
  });

  it("takes the domain and the URI from the origin, including a port", () => {
    const message = buildSiweMessage({ ...BASE, origin: "http://127.0.0.1:3510" });
    expect(message.startsWith("127.0.0.1:3510 wants you")).toBe(true);
    expect(message).toContain("\nURI: http://127.0.0.1:3510/\n");
  });

  it("refuses what auth-js refuses and an address that is not 20 bytes of hex", () => {
    expect(() => buildSiweMessage({ ...BASE, statement: "two\nlines" })).toThrow();
    expect(() => buildSiweMessage({ ...BASE, nonce: "short" })).toThrow();
    expect(() => buildSiweMessage({ ...BASE, chainId: 1.5 })).toThrow();
    for (const address of ["", "0x123", `0x${"g".repeat(40)}`, CHECKSUMMED.slice(2), `${CHECKSUMMED}00`]) {
      expect(() => buildSiweMessage({ ...BASE, address })).toThrow();
    }
  });

  // The message the real library posts to GoTrue for the same inputs. GoTrue keys the identity on the address
  // exactly as written, so any drift (casing included) would create a second user for one wallet.
  it("is byte for byte the message @supabase/auth-js posts", async () => {
    const posted: { chain?: string; message?: string; signature?: string }[] = [];
    const client = new GoTrueClient({
      url: "https://gotrue.test/auth/v1",
      headers: {},
      storageKey: "siwe-equivalence",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      fetch: async (_url, init) => {
        posted.push(JSON.parse(String(init?.body)));
        return new Response(JSON.stringify({ code: 400, error_code: "validation_failed", msg: "stop here" }), { status: 400, headers: { "content-type": "application/json" } });
      },
    });
    const wallet = {
      address: CHECKSUMMED,
      on() {},
      removeListener() {},
      async request({ method }: { method: string }) {
        if (method === "eth_requestAccounts") return [CHECKSUMMED];
        if (method === "personal_sign") return `0x${"a".repeat(130)}`;
        throw new Error(method);
      },
    };
    await client.signInWithWeb3({
      chain: "ethereum",
      wallet,
      statement: BASE.statement,
      options: { url: BASE.origin, signInWithEthereum: { chainId: BASE.chainId, nonce: BASE.nonce, issuedAt: BASE.issuedAt } },
    });
    expect(posted).toHaveLength(1);
    expect(posted[0]?.chain).toBe("ethereum");
    expect(posted[0]?.message).toBe(buildSiweMessage(BASE));
  });
});

describe("newNonce", () => {
  const fill = (bytes: number[]): Pick<Crypto, "getRandomValues"> => ({
    getRandomValues<T extends ArrayBufferView | null>(array: T): T {
      if (array instanceof Uint8Array) array.set(bytes.slice(0, array.length));
      return array;
    },
  });

  it("returns 16 alphanumeric characters from the platform random source", () => {
    const nonce = newNonce(globalThis.crypto);
    expect(nonce).toMatch(/^[A-Za-z0-9]{16}$/);
    expect(newNonce(globalThis.crypto)).not.toBe(nonce);
  });

  it("throws the unsupported-environment failure when there is no crypto, instead of falling back to Math.random", () => {
    expect(() => newNonce({} as Crypto)).toThrowError(expect.objectContaining({ walletCode: "wallet_env_unsupported" }));
    vi.stubGlobal("crypto", undefined);
    try {
      expect(() => newNonce()).toThrowError(expect.objectContaining({ walletCode: "wallet_env_unsupported" }));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("skips bytes that would bias the alphabet", () => {
    // 248 and above are rejected (256 % 62 = 8). Taken at face value 255, 250 and 249 would give H, C and B.
    const bytes = [255, 250, 249, ...Array<number>(16).fill(0)];
    const nonce = newNonce(fill(bytes));
    expect(nonce).toBe("A".repeat(16));
  });
});

describe("toHex and isEoaSignature", () => {
  it("encodes UTF-8 like auth-js", () => {
    expect(toHex("Hi")).toBe("0x4869");
    expect(toHex("é")).toBe("0xc3a9");
    expect(toHex("")).toBe("0x");
  });

  it.each([
    [`0x${"a".repeat(130)}`, true],
    [`0x${"A1".repeat(65)}`, true],
    [`0x${"a".repeat(132)}`, false],
    [`0x${"a".repeat(128)}`, false],
    ["a".repeat(130), false],
    [`0x${"g".repeat(130)}`, false],
    [`0x${"a".repeat(1000)}`, false],
    ["", false],
    [undefined, false],
    [null, false],
    [123, false],
    [{}, false],
  ] as const)("signature %# is accepted: %s", (value, expected) => {
    expect(isEoaSignature(value)).toBe(expected);
  });
});
