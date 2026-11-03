import { describe, expect, it } from "vitest";
import { isAuthErrorCode } from "../core/catalog";
import { isUserCancel, normalizeWalletError, WalletFlowError, type WalletStep } from "./errors";

const online = (step: WalletStep) => ({ step, online: true });

describe("normalizeWalletError", () => {
  it.each([
    [4001, "request_rejected"],
    [4100, "wallet_locked"],
    [4200, "wallet_env_unsupported"],
    [-32002, "request_pending"],
    [5000, "request_rejected"],
    [5003, "request_rejected"],
    [5100, "unsupported_account"],
    [5101, "unsupported_account"],
    [5102, "unsupported_account"],
    [5103, "unsupported_account"],
    [5104, "unsupported_account"],
  ] as const)("maps the wallet error code %i to %s", (code, expected) => {
    expect(normalizeWalletError({ code, message: "x" }, online("signing"))).toBe(expected);
    expect(normalizeWalletError(Object.assign(new Error("wrapped"), { cause: { code } }), online("signing"))).toBe(expected);
  });

  it.each([
    ["@supabase/auth-js: No compatible Ethereum wallet interface on the window object (window.ethereum) detected.", "no_wallet_detected"],
    ["@supabase/auth-js: No compatible Solana wallet interface on the window object (window.solana) detected.", "no_wallet_detected"],
    ["@supabase/auth-js: No accounts available. Please ensure the wallet is connected.", "wallet_locked"],
    ["@supabase/auth-js: Wallet method eth_requestAccounts is missing or invalid", "wallet_env_unsupported"],
    ["@supabase/auth-js: Wallet does not have a compatible signMessage() and publicKey.toBase58() API", "unsupported_account"],
    ["@supabase/auth-js: Wallet signMessage() API returned an recognized value", "unsupported_account"],
    ["@supabase/auth-js: Wallet method signIn() returned unrecognized value", "unsupported_account"],
    ["@supabase/auth-js: Wallet method signIn() API returned object without signedMessage and signature fields", "unsupported_account"],
  ] as const)("maps the fixed auth-js text %#", (message, expected) => {
    expect(normalizeWalletError(new Error(message), online("connecting"))).toBe(expected);
  });

  it.each([
    ["Ethereum message was issued too long ago"],
    ["Ethereum message was issued too far in the future"],
    ["Solana message was issued too long ago"],
    ["Solana message was issued too far in the future"],
  ])("reads GoTrue's clock window rejection %#", (message) => {
    const error = { name: "AuthApiError", status: 400, code: "validation_failed", message };
    expect(normalizeWalletError(error, online("verifying"))).toBe("device_clock_off");
    expect(normalizeWalletError(new Error(message), online("signing"))).not.toBe("device_clock_off");
  });

  it("leaves the other GoTrue message rejections as a failed signature", () => {
    const error = { name: "AuthApiError", status: 400, code: "validation_failed", message: "Signature does not match address in message" };
    expect(normalizeWalletError(error, online("verifying"))).toBe("signature_invalid");
  });

  it.each([
    [Object.assign(new Error("Loading chunk 123 failed."), { name: "ChunkLoadError" })],
    [new TypeError("Failed to fetch dynamically imported module: https://x.test/a.js")],
    [new Error("error loading dynamically imported module")],
    [new Error("Importing a module script failed.")],
  ])("reads a library load failure %#", (error) => {
    expect(normalizeWalletError(error, online("connecting"))).toBe("wallet_library_failed");
  });

  it("puts a library load failure before being offline and offline before everything else", () => {
    expect(normalizeWalletError(new Error("Importing a module script failed."), { step: "connecting", online: false })).toBe("wallet_library_failed");
    expect(normalizeWalletError({ code: 4001 }, { step: "signing", online: false })).toBe("offline");
  });

  it("returns the code a WalletFlowError carries, for every step", () => {
    for (const step of ["connecting", "handoff", "signing", "verifying"] as const) {
      expect(normalizeWalletError(new WalletFlowError("connection_timeout"), online(step))).toBe("connection_timeout");
    }
    expect(normalizeWalletError(new WalletFlowError("unsupported_account"), online("signing"))).toBe("unsupported_account");
  });

  it("ignores a forged walletCode that is not a known code", () => {
    expect(normalizeWalletError({ name: "WalletFlowError", walletCode: "not_a_code" }, online("signing"))).toBe("unexpected");
  });

  it("maps timer-like aborts to a timeout, in the wallet steps and while verifying", () => {
    const abort = Object.assign(new Error("aborted"), { name: "AbortError" });
    expect(normalizeWalletError(abort, online("connecting"))).toBe("connection_timeout");
    expect(normalizeWalletError(abort, online("handoff"))).toBe("connection_timeout");
    expect(normalizeWalletError(abort, online("verifying"))).toBe("timeout");
  });

  it("sends Supabase-shaped errors through the shared Supabase table", () => {
    expect(normalizeWalletError({ name: "AuthApiError", code: "validation_failed", status: 400, message: "bad" }, online("verifying"))).toBe("signature_invalid");
    expect(normalizeWalletError({ name: "AuthApiError", code: "web3_provider_disabled", status: 400, message: "off" }, online("verifying"))).toBe("wallet_server_failed");
    expect(normalizeWalletError({ name: "AuthApiError", code: "web3_unsupported_chain", status: 400, message: "chain" }, online("verifying"))).toBe("wallet_server_failed");
    expect(normalizeWalletError({ name: "AuthApiError", code: "over_request_rate_limit", status: 429, message: "slow" }, online("verifying"))).toBe("rate_limited");
    expect(normalizeWalletError({ name: "AuthRetryableFetchError", status: 0, message: "offline" }, online("verifying"))).toBe("network");
  });

  it("treats a dropped connection as a network failure only while verifying", () => {
    expect(normalizeWalletError(new TypeError("Failed to fetch"), online("verifying"))).toBe("network");
    expect(normalizeWalletError(new TypeError("Failed to fetch"), online("signing"))).toBe("unexpected");
  });

  it("survives anything that can be thrown and never echoes it", () => {
    const secret = "0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef";
    const inputs: unknown[] = [undefined, null, 0, BigInt(1), secret, true, [], {}, Symbol("s"), () => undefined, { code: secret, message: secret }, { message: { nested: secret } }, Object.create(null)];
    for (const input of inputs) {
      for (const step of ["connecting", "handoff", "signing", "verifying"] as const) {
        const code = normalizeWalletError(input, online(step));
        expect(isAuthErrorCode(code)).toBe(true);
        expect(code).not.toContain(secret);
      }
    }
    expect(normalizeWalletError("something odd", online("signing"))).toBe("unexpected");
    expect(normalizeWalletError({ message: "something odd" }, online("signing"))).toBe("unexpected");
  });

  it("does not throw on a hostile getter", () => {
    const hostile = {
      get code(): number {
        throw new Error("boom");
      },
    };
    expect(() => normalizeWalletError(hostile, online("signing"))).not.toThrow();
  });
});

describe("isUserCancel", () => {
  it("is true for a declined request and a cancelled flow only", () => {
    expect(isUserCancel("request_rejected")).toBe(true);
    expect(isUserCancel("cancelled")).toBe(true);
    for (const code of ["request_pending", "wallet_locked", "connection_timeout", "unsupported_account", "unexpected"] as const) expect(isUserCancel(code)).toBe(false);
  });
});
