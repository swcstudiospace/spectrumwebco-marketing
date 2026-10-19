import type { EntryConfig, HealthConfig, NamedEntry } from "../lib/login-entry";

// Login entry routing. Every value is config so an owner can change it without
// a code edit. Defaults are inert: no alias hostnames, so no request is
// redirected until the owner adds one and attaches it to the Vercel project.
// Secondary entries stay out of this list until the owner confirms the host.

export type LoginEntryConfig = EntryConfig & {
  entries: readonly NamedEntry[];
  health: HealthConfig;
  pinnedEntry: string | null;
};

export const loginEntry: LoginEntryConfig = {
  canonical: "https://www.spectrumweb.co",
  aliases: [],
  entries: [{ name: "primary", url: "https://www.spectrumweb.co" }],
  health: {
    path: "/login",
    expectStatus: [200, 302],
    marker: "Sign in",
    timeoutMs: 3000,
    intervalMs: 10000,
    unhealthyAfter: 3,
    healthyAfter: 5,
  },
  pinnedEntry: null,
};
