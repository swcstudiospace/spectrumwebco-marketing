// Rate limit trust boundary: lib/auth/core/rate-limit.ts keys on the rightmost x-forwarded-for hop (the
// client address the platform appends), so a client rotating its own header prefix shares one bucket.
import { createLimiter } from "@/lib/auth/core/rate-limit";
import { readBoundedText } from "@/lib/auth/core/body";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_LOGGED = 20;
const limited = createLimiter({ windowMs: 60_000, max: 60, maxTracked: 5000 });

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields => typeof value === "object" && value !== null;
// First non-empty string among the candidates, so a present-but-malformed field still falls back to the next key.
const text = (...values: unknown[]) => values.find((value): value is string => typeof value === "string" && value !== "") ?? "";

// Browsers post either the report-uri shape ({"csp-report": {...}}, kebab-case keys) or the Reporting API shape
// ([{type: "csp-violation", body: {...}}], camelCase keys); both reduce to the violation bodies.
function violations(json: unknown): Fields[] {
  if (Array.isArray(json)) {
    return json.flatMap((report: unknown) => (isObject(report) && report.type === "csp-violation" && isObject(report.body) ? [report.body] : []));
  }
  return isObject(json) && isObject(json["csp-report"]) ? [json["csp-report"]] : [];
}

// Report fields are attacker-controlled and URLs can carry tokens in paths or queries, so only a directive or keyword
// token, the blocked origin and the document origin reach the log.
const token = (value: string) => {
  const first = value.split(" ")[0] ?? "";
  return /^[a-z-]{1,40}$/.test(first) ? first : "";
};

function blockedSource(value: string): string {
  try {
    const url = new URL(value);
    return url.origin === "null" ? url.protocol : url.origin;
  } catch {
    return token(value);
  }
}

function documentOrigin(value: string): string {
  try {
    return new URL(value).origin;
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  if (limited(request, Date.now())) return new Response(null, { status: 429 });

  const read = await readBoundedText(request, MAX_BODY_BYTES);
  if (!read.ok) return new Response(null, { status: 413 });

  let json: unknown;
  try {
    json = JSON.parse(read.text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const found = violations(json);
  if (found.length === 0) return new Response(null, { status: 400 });

  for (const report of found.slice(0, MAX_LOGGED)) {
    console.warn("csp violation", {
      directive: token(text(report.effectiveDirective, report["effective-directive"], report["violated-directive"])),
      blocked: blockedSource(text(report.blockedURL, report["blocked-uri"])),
      document: documentOrigin(text(report.documentURL, report["document-uri"])),
      disposition: token(text(report.disposition)),
    });
  }
  return new Response(null, { status: 204 });
}
