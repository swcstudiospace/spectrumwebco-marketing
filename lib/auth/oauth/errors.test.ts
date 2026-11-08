import { AuthPKCECodeVerifierMissingError } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { fromSupabaseError } from "../core/errors";
import { REF_PATTERN } from "../core/log";
import { callbackFailure, loginRedirect, readCallbackParams } from "./errors";

const read = (query: string) => readCallbackParams(new URL(`https://site.test/auth/callback?${query}`));
const codeOf = async (query: string) => (await callbackFailure(read(query)))?.code ?? null;

describe("callbackFailure precedence", () => {
  const table: [string, string, string | null][] = [
    ["a code alone is not a failure", "code=abc", null],
    ["a lost verifier error_code", "error=server_error&error_code=pkce_code_verifier_not_found", "interrupted_flow"],
    ["an expired flow state", "error=invalid_request&error_code=flow_state_expired", "interrupted_flow"],
    ["a missing flow state", "error_code=flow_state_not_found&error=x", "interrupted_flow"],
    ["an unverified provider email", "error=server_error&error_code=provider_email_needs_verification", "email_needs_verification"],
    ["sign-ups closed", "error=access_denied&error_code=signup_disabled", "signup_disabled"],
    ["a rate limit", "error=server_error&error_code=over_request_rate_limit", "rate_limited"],
    ["cancel or deny", "error=access_denied", "cancelled"],
    ["access_denied labelled unexpected_failure by GoTrue", "error=access_denied&error_code=unexpected_failure", "cancelled"],
    ["access_denied echoed as the error_code", "error=access_denied&error_code=access_denied", "cancelled"],
    ["a verifier description without an error_code", "error=invalid_request&error_description=PKCE+code+verifier+not+found+in+storage", "interrupted_flow"],
    ["a flow state description in any case", "error=server_error&error_description=Invalid+Flow+State", "interrupted_flow"],
    ["a description with no error at all", "error_description=flow+state+not+found", "interrupted_flow"],
    ["a provider failure", "error=server_error&error_code=unexpected_failure", "provider_error"],
    ["an unknown error_code with an error", "error=server_error&error_code=something_new", "provider_error"],
    ["an unknown error alone", "error=whatever", "provider_error"],
    ["an unknown error_code alone", "error_code=something_new", "provider_error"],
    ["nothing at all", "", "callback_invalid"],
    ["a provider and nothing else", "provider=google", "callback_invalid"],
    ["an expired or reused email link, which names no provider", "error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired", "callback_invalid"],
    ["an expired email link that names a provider", "provider=google&error=access_denied&error_code=otp_expired", "callback_invalid"],
    ["a code with a provider error", "code=abc&error=access_denied", "cancelled"],
  ];

  it.each(table)("%s", async (_name, query, expected) => {
    expect(await codeOf(query)).toBe(expected);
  });

  it("names the method only for an allow-listed provider", async () => {
    expect((await callbackFailure(read("provider=google&error=access_denied")))?.method).toBe("google");
    expect((await callbackFailure(read("provider=x")))?.method).toBe("x");
    expect(await callbackFailure(read("provider=facebook&error=access_denied"))).not.toHaveProperty("method");
    expect(await callbackFailure(read("error=access_denied"))).not.toHaveProperty("method");
  });

  it("never carries the raw error description into the failure", async () => {
    const secret = "eyJhbGciOiJIUzI1NiJ9.payload.signature secret@example.com";
    for (const query of [`error=server_error&error_description=${encodeURIComponent(secret)}`, `error_description=${encodeURIComponent(`code verifier ${secret}`)}`]) {
      expect(JSON.stringify(await callbackFailure(read(query)))).not.toContain("secret");
    }
  });

  it("gives every failure its own reference", async () => {
    const [a, b] = [await callbackFailure(read("error=access_denied")), await callbackFailure(read("error=access_denied"))];
    expect(a?.ref).toMatch(REF_PATTERN);
    expect(a?.ref).not.toBe(b?.ref);
  });
});

describe("readCallbackParams", () => {
  it("trims values, turns blanks into null and ignores an unlisted provider", () => {
    const params = read("code=%20abc%20&error=&error_code=%20%20&provider=facebook");
    expect(params).toEqual({ code: "abc", error: null, errorCode: null, errorDescription: null, provider: null });
    expect(read("provider=x").provider).toBe("x");
  });

  it("caps oversized values", () => {
    const params = read(`code=${"a".repeat(5000)}&error_description=${"b".repeat(5000)}`);
    expect(params.code).toHaveLength(512);
    expect(params.errorDescription).toHaveLength(512);
  });
});

describe("exchange errors", () => {
  it("maps the real missing-verifier error to interrupted_flow", async () => {
    expect((await fromSupabaseError(new AuthPKCECodeVerifierMissingError(), { method: "google" })).code).toBe("interrupted_flow");
  });
});

describe("loginRedirect", () => {
  it("parses back to the code, a reference and the original next", async () => {
    const failed = await callbackFailure(read("error=access_denied"));
    if (!failed) throw new Error("expected a failure");
    const url = new URL(loginRedirect("https://site.test", failed, "/a?b=1&c=2"));
    expect(url.pathname).toBe("/login");
    expect(url.searchParams.get("error")).toBe("cancelled");
    expect(url.searchParams.get("ref")).toBe(failed.ref);
    expect(url.searchParams.get("ref")).toMatch(REF_PATTERN);
    expect(url.searchParams.get("next")).toBe("/a?b=1&c=2");
  });
});
