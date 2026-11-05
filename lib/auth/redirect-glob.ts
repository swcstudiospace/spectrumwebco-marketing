import { must } from "@/lib/must";

// The redirect allow-list rules of Supabase Auth (GoTrue: IsRedirectURLValid and glob.MustCompile(entry, '.', '/')),
// so the doctor can say whether a real return URL would be accepted. Documented at
// https://supabase.com/docs/guides/auth/redirect-urls

const NON_SEPARATOR = "[^./]";

// Glob syntax: `*` a run of non-separators, `**` any run, `?` one non-separator, `[a-z]` / `[!a-z]` one character
// (not) in the set, `{a,b}` alternatives, `\c` the character c. Separators are `.` and `/`. A pattern that does not
// compile matches nothing (GoTrue refuses to start with one; the doctor must not throw).
export function globToRegExp(pattern: string): RegExp | null {
  let source = "";
  let braces = 0;
  for (let i = 0; i < pattern.length; i++) {
    const c = must(pattern[i], "pattern character");
    if (c === "\\") {
      i += 1;
      if (i >= pattern.length) return null;
      source += escapeLiteral(must(pattern[i], "escaped pattern character"));
    } else if (c === "*") {
      if (pattern[i + 1] === "*") {
        i += 1;
        source += "[\\s\\S]*";
      } else source += `${NON_SEPARATOR}*`;
    } else if (c === "?") {
      source += NON_SEPARATOR;
    } else if (c === "[") {
      const close = pattern.indexOf("]", i + 2);
      if (close === -1) return null;
      let set = pattern.slice(i + 1, close);
      const negated = set.startsWith("!");
      if (negated) set = set.slice(1);
      if (!set) return null;
      source += `[${negated ? "^" : ""}${set.replace(/[\\\]^]/g, "\\$&")}]`;
      i = close;
    } else if (c === "{") {
      braces += 1;
      source += "(?:";
    } else if (c === "}" && braces > 0) {
      braces -= 1;
      source += ")";
    } else if (c === "," && braces > 0) {
      source += "|";
    } else {
      source += escapeLiteral(c);
    }
  }
  if (braces !== 0) return null;
  try {
    return new RegExp(`^${source}$`);
  } catch {
    return null;
  }
}

function escapeLiteral(c: string): string {
  return c.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");
}

// GoTrue matches the whole URL string, query included, with the fragment cut off. So `/auth/callback` does not cover
// `/auth/callback?next=...`, while `/auth/callback*` and `/**` do.
export function matchesAllowEntry(entry: string, url: string): boolean {
  const withoutFragment = must(url.split("#", 1)[0], "URL before fragment");
  return globToRegExp(entry.trim())?.test(withoutFragment) ?? false;
}

function parse(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

// A URL on the Site URL (same scheme, host and port) is always accepted; anything else must match an entry.
export function isRedirectAllowed(url: string, siteUrl: string, allowList: string): boolean {
  const target = parse(url);
  const site = parse(siteUrl);
  if (target && site && target.protocol === site.protocol && target.hostname === site.hostname && target.port === site.port) return true;
  return allowList.split(",").some((entry) => entry.trim() !== "" && matchesAllowEntry(entry, url));
}
