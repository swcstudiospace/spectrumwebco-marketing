export function handoffUrl(origin: string, next: string): string {
  return `${origin}/login?next=${encodeURIComponent(next)}`;
}

// `;` separates the intent's own fields, so a literal one in the path or query is escaped.
const escapeSemicolons = (value: string) => value.replace(/;/g, "%3B");

// Opens the URL in Chrome and falls back to the https URL when Chrome is missing. https only, so a non-https origin never produces an intent.
export function androidChromeIntent(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  const target = `${parsed.host}${escapeSemicolons(parsed.pathname)}${escapeSemicolons(parsed.search)}`;
  return `intent://${target}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;
}
