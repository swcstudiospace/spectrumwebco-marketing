import { describe, expect, it } from "vitest";
import { auth } from "@/lib/content";
import { callbackCodes, oauthCodes, supabaseCodes as oauthTable } from "../oauth/codes";
import { smsCodes, supabaseCodes as smsTable } from "../sms/codes";
import { supabaseCodes as walletTable, walletCodes } from "../wallet/codes";
import { authErrorCodes, authMessages, isAuthErrorCode } from "./catalog";
import { commonCodes, describe as describeFailure, describeLazy, failure, fromCallbackParams, fromSupabaseError, type AuthErrorCode } from "./errors";
import { parseLoginFailure } from "./login-failure";
import { REF_PATTERN } from "./log";
import type { AuthMethod } from "./types";

const api = (code: string | undefined, status = 400, message = "provider says no") => ({ name: "AuthApiError", message, status, code });
const TONES = ["ok", "error", "neutral"];
const KINDS = ["retry", "other_method", "open_browser", "open_wallet", "unlock_wallet", "wait", "none"];

describe("catalog", () => {
  it("has a complete, well-formed message for every code", () => {
    for (const code of authErrorCodes) {
      const message = authMessages[code];
      expect(message.text.length).toBeGreaterThan(0);
      expect(message.text.length).toBeLessThanOrEqual(140);
      expect(TONES).toContain(message.tone);
      expect(typeof message.retryable).toBe("boolean");
      expect(message.action?.label.length).toBeGreaterThan(0);
      expect(KINDS).toContain(message.action?.kind);
      expect(message.text).not.toMatch(/supabase|gotrue|auth-js|undefined/i);
      expect(code).toMatch(/^[a-z]+(_[a-z]+)*$/);
    }
  });

  it("keeps the four code families disjoint and free of duplicates", () => {
    expect(new Set(authErrorCodes).size).toBe(authErrorCodes.length);
    expect(authErrorCodes.length).toBe(commonCodes.length + oauthCodes.length + walletCodes.length + smsCodes.length);
    expect(Object.keys(authMessages).sort()).toEqual([...authErrorCodes].sort());
  });

  it("reuses the existing login copy by reference", () => {
    expect(authMessages.unexpected.text).toBe(auth.states.failed);
    expect(authMessages.not_configured.text).toBe(auth.states.unavailable);
    expect(authMessages.invalid_phone.text).toBe(auth.states.phoneFormat);
  });

  it("says something different for the failures the owner should see explained", () => {
    for (const code of ["rate_limited", "offline", "timeout"] as const) expect(authMessages[code].text).not.toBe(auth.states.failed);
  });

  it("builds failures with a fresh reference and no undefined keys", () => {
    const a = failure("cancelled", "google");
    expect(a.ref).toMatch(REF_PATTERN);
    expect(a.ref).not.toBe(failure("cancelled", "google").ref);
    expect(Object.keys(failure("unexpected")).sort()).toEqual(["code", "ref"]);
    expect(isAuthErrorCode("otp_invalid")).toBe(true);
    expect(isAuthErrorCode("toString")).toBe(false);
  });
});

describe("wallet copy is loaded with the wallet lane", () => {
  it("has no copy for a wallet code until it is loaded", () => {
    expect(describeFailure(failure("wallet_locked", "wallet"))).toBeUndefined();
  });

  it("resolves a wallet code's copy on demand, identical to the catalog", async () => {
    expect(await describeLazy(failure("wallet_locked", "wallet"))).toEqual(authMessages.wallet_locked);
  });

  it("keeps a non-wallet code's copy synchronous", () => {
    expect(describeFailure(failure("offline"))).toEqual(authMessages.offline);
  });
});

describe("fromSupabaseError", () => {
  const laneRows: [string, AuthMethod, AuthErrorCode][] = [
    ...Object.entries(oauthTable).map(([code, expected]) => [code, "google", expected] as [string, AuthMethod, AuthErrorCode]),
    ...Object.entries(walletTable).map(([code, expected]) => [code, "wallet", expected] as [string, AuthMethod, AuthErrorCode]),
    ...Object.entries(smsTable).map(([code, expected]) => [code, "phone", expected] as [string, AuthMethod, AuthErrorCode]),
  ];

  it.each(laneRows)("maps lane code %s for %s to %s", async (code, method, expected) => {
    expect(await fromSupabaseError(api(code), { method })).toMatchObject({ code: expected, method });
  });

  it.each<[string, AuthErrorCode]>([
    ["over_request_rate_limit", "rate_limited"],
    ["over_email_send_rate_limit", "rate_limited"],
    ["over_sms_send_rate_limit", "rate_limited"],
    ["request_timeout", "timeout"],
    ["hook_timeout", "timeout"],
    ["provider_disabled", "not_configured"],
    ["email_provider_disabled", "not_configured"],
    ["phone_provider_disabled", "not_configured"],
    ["oauth_provider_not_supported", "not_configured"],
    ["unexpected_failure", "unexpected"],
  ])("maps common code %s to %s without a method", async (code, expected) => {
    expect((await fromSupabaseError(api(code, code.startsWith("over") ? 429 : 400))).code).toBe(expected);
  });

  it("resolves validation_failed by method and never guesses without one", async () => {
    expect((await fromSupabaseError(api("validation_failed"), { method: "wallet" })).code).toBe("signature_invalid");
    expect((await fromSupabaseError(api("validation_failed"), { method: "phone" })).code).toBe("invalid_phone");
    expect((await fromSupabaseError(api("validation_failed"))).code).toBe("unexpected");
  });

  it("finds a code owned by exactly one other lane", async () => {
    expect((await fromSupabaseError(api("sms_send_failed", 500), { method: "wallet" })).code).toBe("sms_unavailable");
    expect((await fromSupabaseError(api("captcha_failed"))).code).toBe("captcha_failed");
  });

  it("leaves a code owned by two lanes unmapped without a method", async () => {
    expect((await fromSupabaseError(api("otp_expired", 403))).code).toBe("unexpected");
    expect((await fromSupabaseError(api("otp_expired", 403), { method: "phone" })).code).toBe("otp_expired");
    expect((await fromSupabaseError(api("otp_expired", 403), { method: "email" })).code).toBe("callback_invalid");
  });

  it("answers synchronously when the method's own lane or the common table decides, and waits for the wallet table otherwise", async () => {
    expect(fromSupabaseError(api("otp_expired", 403), { method: "phone" })).not.toBeInstanceOf(Promise);
    expect(fromSupabaseError(api("over_request_rate_limit", 429, "slow down"))).not.toBeInstanceOf(Promise);
    expect(fromSupabaseError(api("captcha_failed"), { method: "phone" })).not.toBeInstanceOf(Promise);
    expect(fromSupabaseError(api("captcha_failed"))).toBeInstanceOf(Promise);
    expect((await fromSupabaseError(api("captcha_failed"))).code).toBe("captcha_failed");
  });

  it("maps statuses and network shapes", async () => {
    expect((await fromSupabaseError(api(undefined, 429))).code).toBe("rate_limited");
    expect((await fromSupabaseError(api(undefined, 504))).code).toBe("timeout");
    expect((await fromSupabaseError(api(undefined, 503))).code).toBe("network");
    expect((await fromSupabaseError({ name: "AuthRetryableFetchError", message: "Failed to fetch", status: 0 })).code).toBe("network");
    expect((await fromSupabaseError(new TypeError("Load failed"))).code).toBe("network");
    expect((await fromSupabaseError({ name: "TimeoutError" })).code).toBe("timeout");
  });

  it("reports offline whatever the error, when the device says so", async () => {
    expect((await fromSupabaseError(new TypeError("Failed to fetch"), { online: false })).code).toBe("offline");
    expect((await fromSupabaseError(api("signup_disabled"), { online: false, method: "google" })).code).toBe("offline");
    expect((await fromSupabaseError(null, { online: true })).code).toBe("unexpected");
  });

  it("falls back to the legacy regex only when there is no code", async () => {
    expect((await fromSupabaseError({ message: "Unsupported provider: provider is not enabled" })).code).toBe("not_configured");
    expect((await fromSupabaseError(api("something_new", 418, "provider is not enabled"))).code).toBe("unexpected");
  });

  it("never throws and always returns a fresh reference", async () => {
    for (const input of [undefined, null, "boom", 42, {}, [], api("something_new", 418)]) {
      const f = await fromSupabaseError(input);
      expect(f.code).toBe("unexpected");
      expect(f.ref).toMatch(REF_PATTERN);
    }
  });

  it("carries a clamped retry delay for rate limits only", async () => {
    expect((await fromSupabaseError(api("over_sms_send_rate_limit", 429, "For security purposes, you can only request this after 52 seconds."))).retryAfterSeconds).toBe(52);
    expect((await fromSupabaseError({ status: 429, retryAfterSeconds: 99_999 })).retryAfterSeconds).toBe(3600);
    expect((await fromSupabaseError(api("over_request_rate_limit", 429, "slow down"))).retryAfterSeconds).toBeUndefined();
    expect(describeFailure(await fromSupabaseError({ status: 429, retryAfterSeconds: 30 }))?.action?.kind).toBe("wait");
  });

  describe("the email quota", () => {
    const projectWide = { status: 429, code: "over_email_send_rate_limit", message: "email rate limit exceeded" };
    const perUser = { ...projectWide, message: "For security purposes, you can only request this after 52 seconds." };

    it.each<AuthMethod>(["email", "recovery"])("offers another method, not a minute's wait, for the project-wide limit on %s", async (method) => {
      const shown = describeFailure(await fromSupabaseError(projectWide, { method }));
      expect(shown?.action?.kind).toBe("other_method");
      expect(shown?.text).not.toMatch(/minute/i);
      expect(shown?.text).toMatch(/another method/i);
    });

    it.each<AuthMethod>(["email", "recovery"])("keeps the counted wait for the per-user limit on %s", async (method) => {
      const f = await fromSupabaseError(perUser, { method });
      expect(f.retryAfterSeconds).toBe(52);
      expect(describeFailure(f)?.action).toEqual({ kind: "wait", label: "Try again in 52 seconds" });
    });

    it("keeps the generic wait for a limit with no number on any other method", async () => {
      for (const method of ["google", "wallet", undefined] as const) expect(describeFailure(await fromSupabaseError(projectWide, { method }))?.action?.kind).toBe("wait");
    });
  });

  it("never surfaces the raw error message", async () => {
    const secret = "user 0xAbCdEf0123456789AbCdEf0123456789AbCdEf01 +61412345678 a@b.co";
    const f = await fromSupabaseError(api("whatever", 400, secret), { method: "wallet" });
    const text = JSON.stringify([f, describeFailure(f)]);
    for (const part of ["0xAbCd", "61412345678", "a@b.co"]) expect(text).not.toContain(part);
  });
});

describe("fromCallbackParams", () => {
  it("maps provider and GoTrue callback codes", async () => {
    expect((await fromCallbackParams({ error: "access_denied" })).code).toBe("cancelled");
    expect((await fromCallbackParams({ error: "server_error", error_description: "boom" })).code).toBe("provider_error");
    expect((await fromCallbackParams({ error_code: "provider_email_needs_verification" })).code).toBe("email_needs_verification");
    for (const [code, expected] of Object.entries(callbackCodes)) expect((await fromCallbackParams({ error_code: code })).code).toBe(expected);
  });

  it("lets error_code beat error", async () => {
    expect((await fromCallbackParams({ error: "access_denied", error_code: "signup_disabled" })).code).toBe("signup_disabled");
  });

  it("reads a lost PKCE verifier from the description", async () => {
    expect((await fromCallbackParams({ error: "invalid_grant", error_description: "PKCE code verifier not found in storage" })).code).toBe("interrupted_flow");
  });

  it("calls an unknown error a provider error and an empty one unexpected", async () => {
    expect((await fromCallbackParams({ error: "weird_thing" })).code).toBe("provider_error");
    expect((await fromCallbackParams({})).code).toBe("unexpected");
    expect((await fromCallbackParams({ error: null, error_code: "", error_description: null })).code).toBe("unexpected");
  });
});

describe("parseLoginFailure", () => {
  it("returns null without an error parameter", () => {
    expect(parseLoginFailure({})).toBeNull();
    expect(parseLoginFailure(new URLSearchParams("next=/account"))).toBeNull();
    expect(parseLoginFailure({ error: "" })).toBeNull();
  });

  it("round-trips every code with a valid reference", () => {
    for (const code of authErrorCodes) expect(parseLoginFailure({ error: code, ref: "abcd2345" })).toMatchObject({ code, ref: "abcd2345" });
  });

  it("carries the copy of a wallet failure and no copy for any other code", () => {
    expect(parseLoginFailure({ error: "wallet_locked" })?.message).toEqual(authMessages.wallet_locked);
    expect(parseLoginFailure({ error: "offline" })?.message).toBeUndefined();
  });

  it("maps the legacy values written by the callback and confirm routes", () => {
    expect(parseLoginFailure({ error: "callback" })?.code).toBe("unexpected");
    expect(parseLoginFailure({ error: "confirm" })?.code).toBe("callback_invalid");
  });

  it("never echoes hostile input", () => {
    const f = parseLoginFailure({ error: "<script>alert(1)</script>", ref: "<img src=x>" });
    expect(f?.code).toBe("unexpected");
    expect(JSON.stringify(f)).not.toMatch(/script|img/);
    expect(f?.ref).toMatch(REF_PATTERN);
    expect(parseLoginFailure({ error: "toString" })?.code).toBe("unexpected");
  });

  it("uses the first value of an array parameter and replaces a bad reference", () => {
    expect(parseLoginFailure({ error: ["offline", "timeout"] })?.code).toBe("offline");
    expect(parseLoginFailure({ error: "offline", ref: ["../x"] })?.ref).toMatch(REF_PATTERN);
    expect(parseLoginFailure(new URLSearchParams("error=rate_limited&ref=abcd2345"))).toMatchObject({ code: "rate_limited", ref: "abcd2345" });
  });
});
