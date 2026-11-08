import { describe, expect, it } from "vitest";
import { dryRunArgs, offlineEnv, PROMPT_TOKEN_LIMIT, promptTokens, VOICE_PROMPT_TOKEN_LIMIT, voiceDryRunArgs } from "./preflight";

describe("offlineEnv", () => {
  it("strips provider and credential keys while keeping unrelated keys", () => {
    const env = offlineEnv({
      NODE_ENV: "test",
      TAVUS_API_KEY: "live-key",
      TAVUS_PAL_ID: "p123",
      TAVUS_CONFERENCING: "on",
      TWILIO_AUTH_TOKEN: "sms-key",
      HINDSIGHT_API_KEY: "recall-key",
      XAI_API_KEY: "voice-key",
      CONVEX_DEPLOY_KEY: "deploy-key",
      RESEND_API_KEY: "resend-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-key",
      AI_GATEWAY_API_KEY: "gateway-key",
      GOOGLE_CLIENT_SECRET: "client-secret",
      GOOGLE_REFRESH_TOKEN: "refresh-token",
      CONTACT_WEBHOOK_URL: "https://hooks.example.test/in",
      SITE_URL: "https://example.test",
      SITE_SERVER_SECRET: "secret",
      CRON_SECRET: "cron-secret",
    });
    expect(env).toEqual({ NODE_ENV: "test", SITE_URL: "https://example.test" });
  });

  it("returns a fresh copy without mutating its input", () => {
    const base: NodeJS.ProcessEnv = { NODE_ENV: "test", TAVUS_API_KEY: "live-key", SITE_URL: "https://example.test" };
    const env = offlineEnv(base);
    expect(env).not.toBe(base);
    expect(env).toEqual({ NODE_ENV: "test", SITE_URL: "https://example.test" });
    expect(base).toEqual({ NODE_ENV: "test", TAVUS_API_KEY: "live-key", SITE_URL: "https://example.test" });
  });
});

describe("dryRunArgs", () => {
  it("always carries the dry-run and skip-documents flags, with outbound only for voice", () => {
    expect(dryRunArgs(false)).toEqual(["scripts/tavus-pal.mjs", "--dry-run", "--skip-documents"]);
    expect(dryRunArgs(true)).toEqual(["scripts/tavus-pal.mjs", "--dry-run", "--skip-documents", "--outbound"]);
    expect(voiceDryRunArgs()).toEqual(["scripts/voice-agent.mjs", "--check"]);
  });
});

describe("promptTokens", () => {
  it("parses the token count from the budget line", () => {
    expect(PROMPT_TOKEN_LIMIT).toBe(5000);
    expect(VOICE_PROMPT_TOKEN_LIMIT).toBe(3500);
    expect(
      promptTokens("System prompt: 19948 characters, about 4987 tokens (Tavus recommends staying under 5,000)."),
    ).toBe(4987);
  });

  it("returns null when the budget line is missing", () => {
    expect(promptTokens("dry run ok")).toBeNull();
  });
});
