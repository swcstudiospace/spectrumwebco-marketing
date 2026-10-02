import { NextResponse } from "next/server";
import { origin } from "@/lib/http";
import { isToken, unsubscribe } from "@/lib/newsletter";

async function run(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!isToken(token)) return false;
  try {
    return await unsubscribe(token as string);
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const ok = await run(request);
  return NextResponse.redirect(`${origin(request)}/newsletter?status=${ok ? "unsubscribed" : "invalid"}`);
}

export async function POST(request: Request) {
  const ok = await run(request);
  return new Response(null, { status: ok ? 200 : 400 });
}
