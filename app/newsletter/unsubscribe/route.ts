import { NextResponse } from "next/server";
import { origin } from "@/lib/http";
import { isToken, unsubscribe } from "@/lib/newsletter";

type Outcome = "unsubscribed" | "invalid" | "failed";

// A store outage is not a bad token: it reports failed (503) so the opt-out can be retried rather than treated as invalid.
async function run(token: string | null): Promise<Outcome> {
  if (!isToken(token)) return "invalid";
  try {
    return (await unsubscribe(token)) ? "unsubscribed" : "invalid";
  } catch {
    return "failed";
  }
}

// GET never changes state: mail security scanners prefetch every link in a message, and a prefetch must not opt the
// reader out. The link opens a confirm page whose form posts back here.
export async function GET(request: Request) {
  const base = origin(request);
  const token = new URL(request.url).searchParams.get("token");
  if (!isToken(token)) return NextResponse.redirect(`${base}/newsletter?status=invalid`);
  return NextResponse.redirect(`${base}/newsletter/unsubscribe/confirm?token=${token}`);
}

const POST_STATUS: Record<Outcome, number> = { unsubscribed: 200, invalid: 400, failed: 503 };

// Two callers post here. A mail client's RFC 8058 one-click unsubscribe gets a bare status. The confirm page's form
// adds from=page and gets a 303 to the newsletter page, so the browser lands on a readable result.
export async function POST(request: Request) {
  const params = new URL(request.url).searchParams;
  const outcome = await run(params.get("token"));
  if (params.get("from") === "page") return NextResponse.redirect(`${origin(request)}/newsletter?status=${outcome}`, 303);
  return new Response(null, { status: POST_STATUS[outcome] });
}
