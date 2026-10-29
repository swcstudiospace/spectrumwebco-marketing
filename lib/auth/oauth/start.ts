import { OAUTH_PROVIDERS, type OAuthProvider } from "./codes";

export function isOAuthProvider(value: string): value is OAuthProvider {
  return (OAUTH_PROVIDERS as readonly string[]).includes(value);
}

// A plain same-tab link: the keys keep working when the page never hydrates. `next` must already be validated.
export function startHref(provider: OAuthProvider, next: string): string {
  return `/auth/start/${provider}?next=${encodeURIComponent(next)}`;
}

// `provider` is not echoed back by Supabase, so it rides along on the callback URL to name the method in logs and messages.
export function callbackUrl(base: string, next: string, provider: OAuthProvider): string {
  return `${base}/auth/callback?next=${encodeURIComponent(next)}&provider=${provider}`;
}

// No redirect-suppressing flag: on the server auth-js ignores it except to forward an extra query parameter to the identity provider.
export function oauthOptions(provider: OAuthProvider, base: string, next: string) {
  return {
    redirectTo: callbackUrl(base, next, provider),
    // A phone signed in to several Google accounts must not silently pick one.
    queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
  };
}
