// The browser's last step of a text or wallet sign-in: the session cookies are set, so the member route can read the
// visitor. Best effort by design. A slow or failed call never holds the visitor on the sign-in screen, and /account
// still creates the row on arrival.
const MEMBER_TIMEOUT_MS = 3000;

export async function recordMember(): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MEMBER_TIMEOUT_MS);
  try {
    // keepalive lets the request finish if the page navigates to `next` before the reply arrives.
    await fetch("/auth/member", { method: "POST", credentials: "same-origin", cache: "no-store", keepalive: true, signal: controller.signal });
  } catch {
    // Nothing to report: the sign-in itself succeeded, and the account page creates the row on arrival.
  } finally {
    clearTimeout(timer);
  }
}
