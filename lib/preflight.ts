// Offline helpers shared by the dry-run script guards and the pre-provisioning gate.
// Node-only: no framework imports and no at-slash path aliases, so
// scripts/preflight.mjs can load this module through tsImport without
// tsconfig paths.

/** Prompt budget both profiles must stay strictly under (Tavus guideline). */
export const PROMPT_TOKEN_LIMIT = 5000;
/** Phone agent prompt budget. The gate and the voice agent runtime both enforce it, so it lives here once. */
export const VOICE_PROMPT_TOKEN_LIMIT = 3500;

// Provider, deploy and server credentials the gate strips from every child process
// env. Kept as string names and prefixes, never member reads, so the
// env-name scanner stays quiet.
const PROVIDER_ENV_PREFIXES = ["TAVUS_", "TWILIO_", "HINDSIGHT_", "XAI_"];
const CREDENTIAL_ENV_NAMES = [
  "CONVEX_DEPLOY_KEY",
  "RESEND_API_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "AI_GATEWAY_API_KEY",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REFRESH_TOKEN",
  "CONTACT_WEBHOOK_URL",
  "SITE_SERVER_SECRET",
  "SUPABASE_ACCESS_TOKEN",
  "SEND_EMAIL_HOOK_SECRET",
  "SEND_SMS_HOOK_SECRET",
  "CRON_SECRET",
];

/** Copy of base without provider or deploy credentials; the input is untouched. */
export function offlineEnv(base: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const env = { ...base };
  for (const key of Object.keys(env)) {
    if (PROVIDER_ENV_PREFIXES.some((prefix) => key.startsWith(prefix)) || CREDENTIAL_ENV_NAMES.includes(key)) {
      delete env[key];
    }
  }
  return env;
}

/** PAL script invocation for one offline dry-run profile. */
export function dryRunArgs(outbound: boolean): string[] {
  return ["scripts/tavus-pal.mjs", "--dry-run", "--skip-documents", ...(outbound ? ["--outbound"] : [])];
}

/** Phone agent dry-run. No provider credentials. */
export function voiceDryRunArgs(): string[] {
  return ["scripts/voice-agent.mjs", "--check"];
}

const BUDGET_LINE = /System prompt:\s+(\d+)\s+characters,\s+about\s+(\d+)\s+tokens/;

/** Token count from the dry-run budget line, or null when it is missing. */
export function promptTokens(output: string): number | null {
  const match = output.match(BUDGET_LINE);
  return match ? Number(match[2]) : null;
}
