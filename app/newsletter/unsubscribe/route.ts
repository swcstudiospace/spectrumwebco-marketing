import { NextResponse } from "next/server";
import { origin } from "@/lib/http";
import { isToken, unsubscribe } from "@/lib/newsletter";

type Outcome = "unsubscribed" | "invalid" | "failed";

// A store outage is not a bad token: it reports failed (503) so the opt-out can be retried rather than treated as invalid.
async function run(request: Request): Promise<Outcome> {
  const token = new URL(request.url).searchParams.get("token");
  if (!isToken(token)) return "invalid";
  try {
    return (await unsubscribe(token)) ? "unsubscribed" : "invalid";
  } catch {
    return "failed";
  }
}

export async function GET(request: Request) {
  const outcome = await run(request);
  return NextResponse.redirect(`${origin(request)}/newsletter?status=${outcome}`);
}

const POST_STATUS: Record<Outcome, number> = { unsubscribed: 200, invalid: 400, failed: 503 };

export async function POST(request: Request) {
  return new Response(null, { status: POST_STATUS[await run(request)] });
}
