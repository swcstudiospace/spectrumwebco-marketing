// The Cloudflare script must be fetched from this exact URL and never copied (Cloudflare's rule for Turnstile).
export const TURNSTILE_SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

const DEFAULT_TIMEOUT_MS = 10_000;

export type TurnstileRenderOptions = {
  sitekey: string;
  callback: (token: string) => void;
  "error-callback": (code?: string) => void;
  "expired-callback": () => void;
  theme?: "light" | "dark" | "auto";
  size?: "normal" | "flexible" | "compact";
};

export type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
  getResponse: (widgetId: string) => string | undefined;
};

export type TurnstileDeps = {
  document: Pick<Document, "createElement" | "head">;
  window: { turnstile?: TurnstileApi };
  timeoutMs?: number;
};

// One load per window, started on demand. A failure clears the cache, so a flaky mobile connection or an ad
// blocker cannot poison the rest of the session. The executor form stays: Promise.withResolvers needs Safari 17.4.
// The site key is read in TurnstileWidget.tsx as the literal process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY: Next
// inlines only that form at build time, and a change needs a rebuild.
const loads = new WeakMap<object, Promise<TurnstileApi>>();

export function loadTurnstile(deps: TurnstileDeps): Promise<TurnstileApi> {
  const cached = loads.get(deps.window);
  if (cached) return cached;

  const loading = new Promise<TurnstileApi>((resolve, reject) => {
    const script = deps.document.createElement("script");
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    const timer = setTimeout(() => settle(new Error("turnstile script timed out")), deps.timeoutMs ?? DEFAULT_TIMEOUT_MS);

    function settle(failure?: Error) {
      clearTimeout(timer);
      const api = deps.window.turnstile;
      if (!failure && api) return resolve(api);
      script.remove();
      reject(failure ?? new Error("turnstile script loaded without the API"));
    }

    script.addEventListener("load", () => settle());
    script.addEventListener("error", () => settle(new Error("turnstile script failed to load")));
    deps.document.head.appendChild(script);
  });

  loads.set(deps.window, loading);
  loading.catch(() => loads.delete(deps.window));
  return loading;
}
